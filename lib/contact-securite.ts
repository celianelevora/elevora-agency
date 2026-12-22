/**
 * lib/contact-securite.ts : contrôles de sécurité du formulaire (app/api/contact).
 * Fichier SANS import : il est aussi chargé par `node` dans tests/securite/.
 * Tout ce qui arrive ici vient d'un inconnu : rien n'est cru sur parole.
 */

export const MAX_ATTACHMENT_BYTES = 5 * 1024 * 1024; // 5 Mo
/** Corps JSON ou formulaire simple : très au-delà de tous les champs remplis au maximum. */
export const MAX_TEXT_BODY_BYTES = 256 * 1024;
/** Formulaire avec pièce jointe : la pièce, plus la place des champs. */
export const MAX_MULTIPART_BODY_BYTES = MAX_ATTACHMENT_BYTES + 512 * 1024;

const ALLOWED_ORIGINS = ['https://elevora-agency.com', 'https://www.elevora-agency.com'];

/**
 * Le navigateur dit lui-même d'où part la requête (`Sec-Fetch-Site`), une page ne peut pas le falsifier.
 * `same-origin` vaut donc pour tout domaine qui sert le site (prévisualisation Infomaniak comprise),
 * sans liste à tenir et sans ouvrir la porte aux autres sites du même hébergeur.
 */
export function isAllowedOrigin(origin: string, host: string | null, fetchSite: string | null, production: boolean): boolean {
  if (fetchSite === 'same-origin') return true;
  if (ALLOWED_ORIGINS.includes(origin)) return true;
  if (fetchSite === 'cross-site' || fetchSite === 'same-site') return false;
  // Navigateur ancien, sans Sec-Fetch-Site : l'origine doit correspondre à l'hôte servi.
  try {
    if (host && new URL(origin).host === host) return true;
  } catch {
    /* origine illisible : on retombe sur les règles ci-dessous */
  }
  // En développement seulement : localhost et adresses du réseau local (essai depuis un téléphone).
  return !production && /^https?:\/\/(localhost|127\.0\.0\.1|0\.0\.0\.0|\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})(:\d+)?$/.test(origin);
}

export type ContentKind = 'json' | 'multipart' | 'urlencoded';

export function contentKind(header: string | null): ContentKind | null {
  const type = (header ?? '').split(';')[0].trim().toLowerCase();
  if (type === 'application/json') return 'json';
  if (type === 'multipart/form-data') return 'multipart';
  if (type === 'application/x-www-form-urlencoded') return 'urlencoded';
  return null;
}

/** Lit le corps sans jamais dépasser `max` octets en mémoire ; null s'il est plus gros. */
export async function readBodyCapped(request: Request, max: number): Promise<Uint8Array<ArrayBuffer> | null> {
  const announced = Number(request.headers.get('content-length'));
  if (Number.isFinite(announced) && announced > max) return null;
  const reader = request.body?.getReader();
  if (!reader) return new Uint8Array(0);
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > max) {
      await reader.cancel().catch(() => {});
      return null;
    }
    chunks.push(value);
  }
  const out = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return out;
}

/** Les champs du corps, un couple par occurrence ; null si le corps est illisible. */
export async function parseEntries(kind: ContentKind, contentType: string, bytes: Uint8Array<ArrayBuffer>): Promise<Array<[string, unknown]> | null> {
  try {
    if (kind === 'json') {
      const data: unknown = JSON.parse(new TextDecoder().decode(bytes));
      if (typeof data !== 'object' || data === null || Array.isArray(data)) return null;
      return Object.entries(data);
    }
    const form = await new Response(bytes, { headers: { 'content-type': contentType } }).formData();
    const entries: Array<[string, unknown]> = [];
    form.forEach((value, key) => entries.push([key, value]));
    return entries;
  } catch {
    return null;
  }
}

// Plafonds de longueur par champ (anti-abus / e-mails géants). Les mêmes valeurs sont en `maxLength` dans les formulaires.
const FIELD_MAX: Record<string, number> = {
  first_name: 100, last_name: 100, email: 200, subject: 200,
  phone: 40, phone_full: 40,
  message: 5000, description: 5000, inspirations: 5000, content: 5000, extra_message: 5000,
};
const FIELD_MAX_DEFAULT = 1000;

/** Champs d'une seule ligne : ils peuvent finir dans un en-tête d'e-mail, aucun retour à la ligne n'y passe. */
const SINGLE_LINE = new Set([
  'form_type', 'first_name', 'last_name', 'email', 'phone', 'phone_country_code', 'phone_full', 'subject', 'company', 'sector',
  'project_type', 'objective', 'pages', 'deadline', 'branding', 'inspirations', 'content', 'budget', 'rgpd',
]);
const MULTI_LINE = new Set(['message', 'description', 'extra_message']);
const MAX_FEATURES = 30;
const MAX_FEATURE_LENGTH = 100;

// Caractères de contrôle (dont retours à la ligne), séparateurs Unicode et inversions du sens de lecture.
const CONTROLS = /[\u0000-\u001F\u007F-\u009F\u2028\u2029\u202A-\u202E\u2066-\u2069]+/g;
// Même liste, en gardant la tabulation et le retour à la ligne.
const CONTROLS_MULTILINE = /[\u0000-\u0008\u000B-\u001F\u007F-\u009F\u2028\u2029\u202A-\u202E\u2066-\u2069]+/g;

export const cleanLine = (v: string) => v.replace(CONTROLS, ' ').trim();
// Le navigateur compte un retour à la ligne pour un caractère, mais l'envoie comme deux : on revient à un.
export const cleanText = (v: string) => v.replace(/\r\n?/g, '\n').replace(CONTROLS_MULTILINE, '');

export type ContactData = Record<string, string> & { features?: never };

export type Normalised =
  | { ok: true; bot: true }
  | { ok: true; bot: false; data: Record<string, string>; features: string[]; file: File | null }
  | { ok: false; error: 'invalid' | 'too_long' };

const isFile = (v: unknown): v is File => typeof v === 'object' && v !== null && typeof (v as File).arrayBuffer === 'function';

/** Ne garde que les champs attendus, en texte, nettoyés et bornés. Tout le reste est refusé ou ignoré. */
export function normalise(entries: Array<[string, unknown]>): Normalised {
  // Pot de miel « confirm_field » : invisible pour un humain. Rempli, quelle que soit sa forme : robot.
  const bot = entries.some(([k, v]) => k === 'confirm_field' && !(v === null || v === undefined || v === false || (typeof v === 'string' && v.trim() === '')));
  if (bot) return { ok: true, bot: true };

  const data: Record<string, string> = {};
  const features: string[] = [];
  let file: File | null = null;
  for (const [key, value] of entries) {
    if (isFile(value)) {
      if (value.size === 0) continue; // champ fichier laissé vide
      if (key !== 'attachment' || file) return { ok: false, error: 'invalid' };
      file = value;
      continue;
    }
    if (key === 'features') {
      for (const item of Array.isArray(value) ? value : [value]) {
        if (typeof item !== 'string') return { ok: false, error: 'invalid' };
        features.push(cleanLine(item));
        if (features.length > MAX_FEATURES || item.length > MAX_FEATURE_LENGTH) return { ok: false, error: 'too_long' };
      }
      continue;
    }
    if (!SINGLE_LINE.has(key) && !MULTI_LINE.has(key)) continue; // champ inconnu : jamais lu
    if (Object.hasOwn(data, key)) return { ok: false, error: 'invalid' }; // champ répété
    if (key === 'rgpd' && value === true) {
      data.rgpd = 'on';
      continue;
    }
    if (value === null || value === false) continue;
    if (typeof value !== 'string') return { ok: false, error: 'invalid' };
    const clean = MULTI_LINE.has(key) ? cleanText(value) : cleanLine(value);
    if (clean.length > (FIELD_MAX[key] ?? FIELD_MAX_DEFAULT)) return { ok: false, error: 'too_long' };
    data[key] = clean;
  }
  return { ok: true, bot: false, data, features, file };
}

const EMAIL_LOCAL = /^[\p{L}\p{N}._%+'-]{1,64}$/u;
const DOMAIN_LABEL = /^[\p{L}\p{N}](?:[\p{L}\p{N}-]{0,61}[\p{L}\p{N}])?$/u;

/**
 * Une seule adresse, simple : ni nom affiché (`<…>`), ni liste (`,` `;`), ni paramètres (`?` `&` `=`)
 * qui ajouteraient des destinataires cachés au bouton « Répondre ».
 */
export function isValidEmail(value: string): boolean {
  if (value.length > 200) return false;
  const at = value.indexOf('@');
  if (at < 1 || value.indexOf('@', at + 1) !== -1) return false;
  const labels = value.slice(at + 1).split('.');
  if (!EMAIL_LOCAL.test(value.slice(0, at)) || labels.length < 2 || !labels.every((l) => DOMAIN_LABEL.test(l))) return false;
  const tld = labels[labels.length - 1];
  return /^\p{L}{2,63}$/u.test(tld) || /^xn--[a-z0-9-]{2,59}$/i.test(tld);
}

export const mailtoHref = (email: string) => `mailto:${encodeURIComponent(email).replace(/%40/g, '@')}`;

// Une adresse de site, un e-mail ou un numéro : ce qu'un fraudeur glisserait dans la confirmation envoyée à un tiers.
const LINK = /:\/\/|www\.|@|[\p{L}\p{N}][.。][\p{L}]{2,}/iu;
const PHONE_LIKE = /(?:\d[\s.\-()]*){8,}/;

/**
 * La confirmation part vers l'adresse saisie, qui peut être celle de n'importe qui : elle ne doit pas
 * servir à faire envoyer un message piégé sous la signature d'Elevora. Un texte douteux n'est pas repris.
 */
export function textForThirdParty(value: string | undefined, max = 120): string {
  const v = value ?? '';
  if (v.length > max) return '';
  const flat = v.normalize('NFKC');
  return LINK.test(flat) || PHONE_LIKE.test(flat) ? '' : v;
}

/** Le prénom n'est repris que s'il ressemble à un prénom. */
export function nameForThirdParty(value: string | undefined): string {
  const v = (value ?? '').trim();
  return /^[\p{L}\p{M}' ’.-]{1,40}$/u.test(v) && !LINK.test(v) && v.split(/\s+/).length <= 4 ? v : '';
}

const ALLOWED_ATTACHMENT_TYPES = new Set([
  'application/pdf',
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
]);

const startsWith = (bytes: Uint8Array, signature: number[], offset = 0) => signature.every((b, i) => bytes[offset + i] === b);
const ascii = (s: string) => [...s].map((c) => c.charCodeAt(0));

/** Les extensions compatibles avec le CONTENU du fichier (le type annoncé par le navigateur se falsifie). */
function extensionsFor(bytes: Uint8Array): string[] {
  if (startsWith(bytes, ascii('%PDF-'))) return ['pdf'];
  if (startsWith(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return ['png'];
  if (startsWith(bytes, [0xff, 0xd8, 0xff])) return ['jpg', 'jpeg'];
  if (startsWith(bytes, ascii('RIFF')) && startsWith(bytes, ascii('WEBP'), 8)) return ['webp'];
  if (startsWith(bytes, ascii('GIF87a')) || startsWith(bytes, ascii('GIF89a'))) return ['gif'];
  if (startsWith(bytes, [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1])) return ['doc'];
  if (startsWith(bytes, [0x50, 0x4b, 0x03, 0x04])) return new TextDecoder('latin1').decode(bytes).includes('word/document.xml') ? ['docx'] : [];
  return bytes.includes(0) ? [] : ['txt'];
}

/**
 * Nom de fichier à joindre, ou null si la pièce n'est pas acceptée : type annoncé autorisé, extension
 * autorisée ET contenu cohérent avec elle. Un programme renommé ou annoncé « PDF » ne passe pas.
 */
export function safeAttachmentName(name: string, declaredType: string, bytes: Uint8Array): string | null {
  if (!ALLOWED_ATTACHMENT_TYPES.has(declaredType)) return null;
  const base = name.replace(CONTROLS, ' ').split(/[\\/]/).pop() ?? '';
  const dot = base.lastIndexOf('.');
  const extension = dot < 0 ? '' : base.slice(dot + 1).toLowerCase();
  if (!extensionsFor(bytes).includes(extension)) return null;
  const stem = base.slice(0, dot).replace(/[^\p{L}\p{M}\p{N} _().-]+/gu, '_').replace(/^[. ]+/, '').slice(0, 80).trim();
  return `${stem || 'piece-jointe'}.${extension}`;
}
