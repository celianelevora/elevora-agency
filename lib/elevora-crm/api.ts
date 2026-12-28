/**
 * Elevora CRM — appels à l'API publique du SaaS (lecture seule, GET, sans cookie).
 *
 * - Adresse de base : `NEXT_PUBLIC_CRM_API_BASE` (défaut https://app.elevora-agency.com).
 * - `NEXT_PUBLIC_CRM_API_DEMO=1` : jeu de réponses d'exemple (`demo-data.ts`), pour le
 *   développement local. NE JAMAIS l'activer en production (un bandeau le signale).
 * - Le serveur répond 403 à une autre origine que https://elevora-agency.com, 429 au-delà
 *   de dix lectures par minute (reprise après `Retry-After`), 503 si les prix ne sont pas
 *   lisibles, 422 `choose_offer` (ou `paid_module_required`) pour une sélection refusée ;
 *   sa phrase (`message`) est gardée dans `detail` pour l'afficher.
 * - Chaque réponse est contrôlée avant usage : une forme inattendue = service indisponible.
 * - Un serveur muet (8 s), une réponse énorme (1 Mo) ou une redirection = service indisponible.
 */
import { DEMO_CATALOG, DemoChooseOffer, demoQuote } from './demo-data';
import { catalogApiUrl, normalizeApiBase, quoteApiUrl } from './links';
import { CRM_OUVERT } from './ouverture';
import { parseCatalog, parseQuote } from './parse';
import type { Catalog, Quote, QuoteParams } from './types';
import { horsVenteSurLeSite, MODULES as MODULES_SITE, TEXTES_SITE } from '../modules-site';
import { catalogueGrilleV3 } from './grille-v3';

/** Décisions du 17/12/2026 (lib/modules-site.ts) : un module non promis ou « Bientôt disponible » n'est jamais proposé à l'achat sur le site.
 *  Décision du 20/12/2026 : Bulle n'a qu'une offre ; le nom et la phrase d'un module dont le site a son propre texte remplacent ceux du serveur. */
function pourLeSite(catalog: Catalog): Catalog {
  return {
    ...catalog,
    modules: catalog.modules
      .filter((m) => !horsVenteSurLeSite(m.code))
      .map((m) => (TEXTES_SITE[m.code] ? { ...m, name: TEXTES_SITE[m.code].nom, description: TEXTES_SITE[m.code].phrase } : m)),
  };
}

export { parseCatalog, parseQuote };

/**
 * S6 (20/12/2026) : grille v3 écrite dans le site (`grille-v3.ts`), affichée quand le serveur ne répond pas.
 * Seulement les modules que le site présente à la vente. Le serveur, dès qu'il répond, la remplace.
 */
export const CATALOGUE_REPLI: Catalog = pourLeSite(catalogueGrilleV3(MODULES_SITE.filter((m) => m.enVente)));

export const CRM_API_BASE = normalizeApiBase(process.env.NEXT_PUBLIC_CRM_API_BASE);
export const CRM_API_DEMO = process.env.NEXT_PUBLIC_CRM_API_DEMO === '1';

export type ApiErrorKind = 'unavailable' | 'choose_offer' | 'too_many';

export class CrmApiError extends Error {
  /** Phrase du serveur pour une sélection refusée (affichée telle quelle, sans balisage possible : React l'échappe). */
  constructor(public kind: ApiErrorKind, public retryAfter = 0, public detail = '') {
    super(kind);
  }
}

/** Seules les réponses de refus connues donnent une phrase, bornée. */
export function phraseDuRefus(body: unknown): string {
  const b = body as { code?: unknown; message?: unknown } | null;
  if (b?.code !== 'choose_offer' && b?.code !== 'paid_module_required') return '';
  return typeof b.message === 'string' ? b.message.slice(0, 300) : '';
}

const wait = (ms: number, signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const t = setTimeout(resolve, ms);
    signal?.addEventListener('abort', () => {
      clearTimeout(t);
      reject(new DOMException('Aborted', 'AbortError'));
    });
  });

const BROWSER_TIMEOUT_MS = 8000;
const MAX_RESPONSE_BYTES = 1_000_000;

/** Lit le JSON sans jamais garder plus de 1 Mo en mémoire. */
async function readJson(res: Response): Promise<unknown> {
  if (!res.body) return res.json();
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let text = '';
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_RESPONSE_BYTES) {
      void reader.cancel().catch(() => {});
      throw new CrmApiError('unavailable');
    }
    text += decoder.decode(value, { stream: true });
  }
  return JSON.parse(text + decoder.decode());
}

async function getJson(url: string, signal?: AbortSignal, retried = false): Promise<unknown> {
  // Délai propre à l'appel : sans lui, un serveur muet bloquait le bouton d'essai sans fin.
  const own = new AbortController();
  const stop = () => own.abort();
  const timer = setTimeout(stop, BROWSER_TIMEOUT_MS);
  signal?.addEventListener('abort', stop);
  if (signal?.aborted) own.abort();
  let res: Response;
  let body: unknown;
  try {
    res = await fetch(url, { method: 'GET', credentials: 'omit', mode: 'cors', redirect: 'error', headers: { Accept: 'application/json' }, signal: own.signal });
    if (res.ok) body = await readJson(res);
    else if (res.status === 422) body = await readJson(res).catch(() => null);
  } catch {
    // Abandon demandé par l'appelant : silencieux ; délai dépassé, réseau ou contenu illisible : indisponible.
    if (signal?.aborted) throw new DOMException('Aborted', 'AbortError');
    throw new CrmApiError('unavailable');
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', stop);
  }
  if (res.status === 429) {
    const after = Math.min(30, Math.max(1, Number.parseInt(res.headers.get('Retry-After') ?? '5', 10) || 5));
    if (!retried && after <= 10) {
      await wait(after * 1000, signal);
      return getJson(url, signal, true);
    }
    throw new CrmApiError('too_many', after);
  }
  if (res.status === 422) throw new CrmApiError('choose_offer', 0, phraseDuRefus(body));
  if (!res.ok) throw new CrmApiError('unavailable');
  return body;
}

/** Catalogue public (navigateur). */
export async function loadCatalog(signal?: AbortSignal): Promise<Catalog> {
  if (CRM_API_DEMO) {
    await wait(250, signal);
    return pourLeSite(DEMO_CATALOG);
  }
  if (!CRM_OUVERT) return CATALOGUE_REPLI; // logiciel fermé : aucune demande au serveur
  const catalog = parseCatalog(await getJson(catalogApiUrl(CRM_API_BASE), signal));
  if (!catalog) throw new CrmApiError('unavailable');
  return pourLeSite(catalog);
}

/** Devis signé du serveur (navigateur) : lignes, HT, TVA, TTC et reçu pour l'essai. */
export async function requestQuote(params: QuoteParams, signal?: AbortSignal): Promise<Quote> {
  if (CRM_API_DEMO) {
    await wait(200, signal);
    try {
      return demoQuote(params);
    } catch (e) {
      if (e instanceof DemoChooseOffer) throw new CrmApiError('choose_offer', 0, e.message);
      throw e;
    }
  }
  if (!CRM_OUVERT) throw new CrmApiError('unavailable');
  const quote = parseQuote(await getJson(quoteApiUrl(CRM_API_BASE, params), signal));
  if (!quote) throw new CrmApiError('unavailable');
  return quote;
}

/**
 * Catalogue lu côté serveur Next (titre de la page, données structurées, carte Tarifs).
 * Mis en cache une heure ; null si l'API ne répond pas (la page reste servie, sans prix).
 */
export async function serverCatalog(): Promise<Catalog | null> {
  if (CRM_API_DEMO) return pourLeSite(DEMO_CATALOG);
  // Logiciel fermé : aucune demande au serveur (ni attente à la construction), comme s'il ne répondait pas.
  if (!CRM_OUVERT) return null;
  try {
    const res = await fetch(catalogApiUrl(CRM_API_BASE), {
      headers: { Accept: 'application/json' },
      next: { revalidate: 3600 },
      redirect: 'error', // le serveur du site ne suit pas une redirection vers ailleurs
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return null;
    const catalog = parseCatalog(await readJson(res));
    return catalog ? pourLeSite(catalog) : null;
  } catch {
    return null;
  }
}
