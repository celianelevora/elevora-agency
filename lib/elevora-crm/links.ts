/**
 * Elevora CRM — adresses de l'application et de l'API publique.
 * Fichier SANS import (chargé aussi par les contrôles `node`).
 *
 * Liens vers l'application : jamais de `?`, le choix passe dans le fragment `#…`
 * (lu par `public/assets/public/parcours.js` du SaaS : `#devis=<reçu>` en priorité,
 * sinon `#offer=<code>` et `#seats=<n>`).
 */

export const DEFAULT_CRM_API_BASE = 'https://app.elevora-agency.com';

/**
 * Adresse de base normalisée : https obligatoire (http accepté seulement pour
 * localhost, en développement). Toute autre valeur revient à l'adresse par défaut.
 */
export function normalizeApiBase(raw: string | undefined | null): string {
  if (!raw) return DEFAULT_CRM_API_BASE;
  try {
    const url = new URL(raw);
    const local = url.hostname === 'localhost' || url.hostname === '127.0.0.1';
    if (url.protocol !== 'https:' && !(local && url.protocol === 'http:')) return DEFAULT_CRM_API_BASE;
    if (url.username || url.password || url.search || url.hash) return DEFAULT_CRM_API_BASE;
    return url.origin + url.pathname.replace(/\/+$/, '');
  } catch {
    return DEFAULT_CRM_API_BASE;
  }
}

/** Inscription avec le reçu signé du devis du site. */
export function signupWithReceipt(base: string, receipt: string): string {
  return `${base}/signup#devis=${encodeURIComponent(receipt)}`;
}

/** Inscription sans reçu (repli) : offre et licences dans le fragment. */
export function signupFallback(base: string, offer?: string, seats?: number): string {
  if (!offer) return `${base}/signup`;
  const seatsPart = offer === 'entreprise' && seats ? `&seats=${seats}` : '';
  return `${base}/signup#offer=${encodeURIComponent(offer)}${seatsPart}`;
}

/**
 * Ce que le lien de repli ne transporte pas de la sélection, en mots pour le visiteur. Le repli ne porte que l'offre et les licences :
 * ni volume, ni modules, ni réponses. Ces paramètres non signés ne valent pas un devis. `baseVolume` : volume de départ de l'offre,
 * que l'inscription reprend d'elle-même.
 */
export function lostSelection(
  params: { selectedOffer: string; modules?: string[]; seats?: number; volume?: number | null; answers?: string },
  fallbackHref: string,
  baseVolume?: number,
): string[] {
  const fragment = new URLSearchParams(fallbackHref.split('#')[1] ?? '');
  const lost: string[] = [];
  const composed = (params.modules?.length ?? 0) > 0;
  if (composed) lost.push('les modules choisis');
  else if (params.selectedOffer && fragment.get('offer') !== params.selectedOffer) lost.push('l’offre choisie');
  if (params.selectedOffer === 'entreprise' && params.seats !== undefined && fragment.get('seats') !== String(params.seats)) lost.push('le nombre de licences choisi');
  if (params.volume !== undefined && params.volume !== null && params.volume !== baseVolume) lost.push('le volume de documents choisi');
  if (params.answers?.includes('1')) lost.push('vos réponses au questionnaire');
  return lost;
}

/** Demande de devis personnalisé (page publique de l'application). */
export function quoteRequestUrl(base: string): string {
  return `${base}/quote-request`;
}

/** Adresse de l'appel `GET /public/site/quote` (le `?` est permis ici : appel d'API, pas lien). */
export function quoteApiUrl(
  base: string,
  params: { selectedOffer: string; modules?: string[]; seats?: number; volume?: number | null; answers?: string },
): string {
  const q = new URLSearchParams();
  if (params.selectedOffer) q.set('selected_offer', params.selectedOffer);
  if (params.modules && params.modules.length > 0) q.set('modules', params.modules.join(','));
  if (params.seats !== undefined) q.set('seats', String(params.seats));
  if (params.volume !== undefined && params.volume !== null) q.set('volume', String(params.volume));
  if (params.answers) q.set('answers', params.answers);
  return `${base}/public/site/quote?${q.toString()}`;
}

export function catalogApiUrl(base: string): string {
  return `${base}/public/site/catalog`;
}
