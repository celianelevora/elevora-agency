/**
 * Elevora CRM — lectures pures dans le catalogue renvoyé par le serveur.
 * Aucune formule de prix ici : chaque montant est LU dans le catalogue ou dans un
 * devis du serveur. Seule exception (21/12/2026) : le prix ANNUEL d'Entreprise, quand le serveur
 * ne le publie pas, est le prix mensuel publié x les mois payés en annuel (même règle que les trois
 * autres offres) ; la règle (mois payés, TVA) est passée par l'appelant, qui la lit dans `GRILLE_V3`.
 * Seuls `import type` (chargé aussi par les contrôles `node`).
 */
import type { Catalog, CatalogOffer, CatalogStep, EnterpriseBundle, IndividualOfferCode, StepCard } from './types';

export type Period = 'monthly' | 'yearly';
export type Answer = boolean | null;

/** Les trois offres du curseur, dans l'ordre des volumes de départ. */
export function individualOffers(catalog: Catalog): CatalogOffer[] {
  return catalog.offers
    .filter((o) => !o.per_seat && o.ai_volume !== null)
    .sort((a, b) => (a.ai_volume ?? 0) - (b.ai_volume ?? 0));
}

export function enterpriseOffer(catalog: Catalog): CatalogOffer | null {
  return catalog.offers.find((o) => o.offer === 'entreprise') ?? null;
}

/** L'étape du catalogue pour une position du curseur (la plus proche si absente). */
export function stepFor(catalog: Catalog, volume: number): CatalogStep {
  let best = catalog.steps[0];
  for (const step of catalog.steps) {
    if (Math.abs(step.volume - volume) < Math.abs(best.volume - volume)) best = step;
  }
  return best;
}

/** Plus petite position du curseur au moins égale au volume (la dernière sinon). */
export function positionAtLeast(positions: readonly number[], volume: number): number {
  for (const p of positions) if (p >= volume) return p;
  return positions[positions.length - 1];
}

/**
 * Offre demandée par les fonctions : la plus haute offre dont une question a reçu
 * « Oui » (table « Offre minimum si oui » du plan v3, 2.2) ; Essentiel sans « Oui ».
 * L'offre RECOMMANDÉE finale est ensuite lue dans le catalogue
 * (`recommended_by_features_offer`), jamais calculée ici.
 */
export function featuresOffer(
  answers: readonly Answer[],
  offerIfYes: readonly IndividualOfferCode[],
  ordered: readonly string[],
): string {
  let rank = 0;
  answers.forEach((a, i) => {
    if (a === true) rank = Math.max(rank, ordered.indexOf(offerIfYes[i]));
  });
  return ordered[Math.max(0, rank)];
}

/** Réponses au format du serveur : '' sans réponse, sinon trois chiffres (Non = 0). */
export function answersCode(answers: readonly Answer[]): string {
  if (answers.every((a) => a === null)) return '';
  return answers.map((a) => (a === true ? '1' : '0')).join('');
}

/** Volume inclus d'une carte : une offre prend au moins son volume de départ. */
export function includedVolume(volume: number, offerStart: number): number {
  return Math.max(volume, offerStart);
}

export function cardPrice(card: StepCard, period: Period): { ht: number; ttc: number } {
  return period === 'monthly'
    ? { ht: card.monthly_price_ht_cents, ttc: card.monthly_price_ttc_cents }
    : { ht: card.yearly_price_ht_cents, ttc: card.yearly_price_ttc_cents };
}

/** Prix d'entrée : le plus petit prix mensuel publié parmi les offres du curseur. */
export function entryPrice(catalog: Catalog): { ht: number; ttc: number } | null {
  const offers = individualOffers(catalog);
  if (offers.length === 0) return null;
  const min = offers.reduce((a, b) => (b.monthly_price_ttc_cents < a.monthly_price_ttc_cents ? b : a));
  return { ht: min.monthly_price_ht_cents, ttc: min.monthly_price_ttc_cents };
}

/** Règle du prix annuel quand le serveur ne le publie pas : mois payés en annuel et TVA (points de base). */
export interface YearlyRule {
  monthsPaid: number;
  vatBasisPoints: number;
}

/**
 * Prix Entreprise pour n licences, lu dans le forfait publié (null si non publié).
 * Annuel : le total annuel publié s'il existe ; sinon le total mensuel publié x les mois payés en annuel, TVA arrondie au centime
 * le plus proche, moitié vers le haut (même règle et même arrondi que les prix annuels des trois autres offres).
 */
export function enterpriseTotal(
  offer: CatalogOffer,
  seats: number,
  period: Period = 'monthly',
  rule?: YearlyRule,
): { ht: number; ttc: number } | null {
  const bundle = offer.enterprise_bundle;
  if (period === 'yearly') {
    const published = bundle?.yearly_totals?.[String(seats)];
    if (published) return { ht: published.ht_cents, ttc: published.ttc_cents };
    const monthly = bundle?.totals[String(seats)];
    if (!monthly || !rule) return null;
    const ht = monthly.ht_cents * rule.monthsPaid;
    return { ht, ttc: ht + Math.floor((ht * rule.vatBasisPoints + 5000) / 10000) };
  }
  const row = bundle?.totals[String(seats)];
  return row ? { ht: row.ht_cents, ttc: row.ttc_cents } : null;
}

/** Prix HT d'une licence au-delà des licences comprises : par mois, ou par an (publié, sinon x les mois payés en annuel). */
export function enterpriseExtraSeat(bundle: EnterpriseBundle, period: Period = 'monthly', monthsPaid = 1): number {
  if (period === 'monthly') return bundle.extra_seat_monthly_ht_cents;
  const next = bundle.yearly_totals?.[String(bundle.included_seats + 1)];
  const base = bundle.yearly_totals?.[String(bundle.included_seats)];
  return next && base && next.ht_cents >= base.ht_cents ? next.ht_cents - base.ht_cents : bundle.extra_seat_monthly_ht_cents * monthsPaid;
}

/** Un nombre de licences saisi : des chiffres, rien d'autre. « 2e1 », « 2,5 » ou « -3 » ne sont lus comme aucun nombre. */
export function readSeats(raw: string): number | null {
  const text = raw.trim();
  return /^\d{1,6}$/.test(text) ? Number(text) : null;
}

/** Nombre de licences ramené dans les bornes de l'offre. Saisie illisible ou vide : `fallback` (la dernière valeur validée). */
export function clampSeats(raw: string | number, min: number, max: number, fallback: number = min): number {
  const n = typeof raw === 'number' ? raw : readSeats(raw);
  if (n === null || !Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.trunc(n)));
}

/** Volume envoyé au serveur pour une carte : borné à la plage de l'offre (le serveur refuse au-delà). */
export function volumeForCard(card: StepCard, volume: number): number {
  return Math.min(Math.max(volume, card.range_start), card.range_end);
}
