/**
 * Rate limiter in-memory (sans dépendance externe).
 * Adapté à un serveur Node.js unique (Infomaniak). Le compteur est réinitialisé
 * au redémarrage du process et n'est pas partagé entre instances — suffisant pour
 * protéger un endpoint de formulaire contre les abus/spam basiques.
 *
 * Portée exacte (contrainte d'exploitation, relecture du 22/12/2026, W4) :
 * - un seul processus : avec plusieurs instances (ou processus), chacune compte de son côté et les
 *   plafonds se multiplient d'autant. Avant de répartir le site, centraliser le comptage ;
 * - au redémarrage ou à chaque mise en ligne, tous les compteurs repartent de zéro, y compris le plafond
 *   des confirmations par destinataire sur 24 heures ;
 * - au-delà de 10 000 compteurs par visiteur ou destinataire, les plus anciens sont oubliés ; les plafonds
 *   d'ensemble (par heure) sont gardés à part et restent le dernier rempart.
 * Le nombre de processus lancés par l'hébergeur n'a pas été vérifié sur place.
 */
import { isIP } from 'node:net';

interface Bucket {
  count: number;
  resetAt: number;
}

/** Compteurs par visiteur ou par destinataire : nombre borné, les plus anciens partent les premiers. */
const buckets = new Map<string, Bucket>();
/** Compteurs d'ensemble (quelques clés fixes) : à part, pour qu'un afflux de visiteurs ne les chasse pas. */
const fixedBuckets = new Map<string, Bucket>();
const MAX_BUCKETS = 10_000;

// Purge des entrées expirées puis, s'il le faut, des plus anciennes : la mémoire reste bornée.
function makeRoom(now: number): void {
  if (buckets.size < MAX_BUCKETS) return;
  for (const [key, b] of buckets) {
    if (b.resetAt <= now) buckets.delete(key);
  }
  while (buckets.size >= MAX_BUCKETS) {
    const oldest = buckets.keys().next().value;
    if (oldest === undefined) break;
    buckets.delete(oldest);
  }
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  /** Secondes avant réinitialisation (utile pour l'en-tête Retry-After). */
  retryAfter: number;
}

export function rateLimit(
  key: string,
  options: { limit: number; windowMs: number; fixed?: boolean },
): RateLimitResult {
  const { limit, windowMs, fixed } = options;
  const now = Date.now();
  const store = fixed ? fixedBuckets : buckets;

  const existing = store.get(key);
  if (!existing || existing.resetAt <= now) {
    if (!fixed) makeRoom(now);
    store.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: limit - 1, retryAfter: 0 };
  }

  existing.count += 1;
  const retryAfter = Math.ceil((existing.resetAt - now) / 1000);
  if (existing.count > limit) {
    return { allowed: false, remaining: 0, retryAfter };
  }
  return { allowed: true, remaining: Math.max(0, limit - existing.count), retryAfter };
}

/** Adresse sous une seule forme ; en IPv6, le préfixe /64 (un abonné en a des milliards). */
function normaliseIp(raw: string): string {
  let ip = raw.toLowerCase();
  if (ip.startsWith('[')) ip = ip.slice(1, ip.indexOf(']'));
  else if (/^\d{1,3}(\.\d{1,3}){3}:\d+$/.test(ip)) ip = ip.slice(0, ip.indexOf(':'));
  if (ip.startsWith('::ffff:') && isIP(ip.slice(7)) === 4) ip = ip.slice(7);
  const version = isIP(ip);
  if (version === 4) return ip;
  if (version !== 6) return 'unknown';
  if (ip.includes('.')) return ip;
  const [head, tail = ''] = ip.split('%')[0].split('::');
  const h = head ? head.split(':') : [];
  const t = tail ? tail.split(':') : [];
  const zeros = ip.includes('::') ? Array<string>(Math.max(0, 8 - h.length - t.length)).fill('0') : [];
  return [...h, ...zeros, ...t].slice(0, 4).map((g) => g.replace(/^0+(?=.)/, '')).join(':') + '::/64';
}

/**
 * Adresse du visiteur derrière le proxy (Infomaniak).
 *
 * Le début de `x-forwarded-for` est écrit par le visiteur lui-même : le croire permet de contourner
 * tout plafond. On lit donc par la FIN, là où nos propres proxys ajoutent l'adresse qu'ils voient.
 * `TRUSTED_PROXY_HOPS` : nombre de proxys devant le site (1 par défaut).
 */
export function getClientIp(request: Request, hops: number = Number(process.env.TRUSTED_PROXY_HOPS || 1)): string {
  const list = (request.headers.get('x-forwarded-for') ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const depth = Number.isInteger(hops) && hops >= 1 ? hops : 1;
  return normaliseIp(list[Math.max(0, list.length - depth)] ?? '');
}
