/**
 * Elevora CRM — formes des réponses de l'API publique du SaaS (lecture seule).
 * Source : `src/Signup/SitePricing.php` et `src/Signup/Http/ReadPublicPricing.php`
 * du dépôt du SaaS (mission 2, 08/12/2026). Le site n'invente aucun prix : tout
 * montant affiché vient de ces réponses.
 */

export type IndividualOfferCode = 'essentiel' | 'croissance' | 'pilotage';

export interface EnterpriseBundle {
  included_seats: number;
  extra_seat_monthly_ht_cents: number;
  /** Clés : nombre de licences (1 à 50), en chaîne dans le JSON. */
  totals: Record<string, { ht_cents: number; ttc_cents: number }>;
  /** Même forme, prix annuel pour n licences, quand le serveur le publie (sinon le site applique la règle des mois payés en annuel). */
  yearly_totals?: Record<string, { ht_cents: number; ttc_cents: number }>;
}

export interface CatalogOffer {
  offer: string;
  label: string;
  per_seat: boolean;
  min_seats: number;
  max_seats: number;
  ai_documents_per_license: number | null;
  /** Volume de départ de l'offre (documents IA par mois), null pour Entreprise. */
  ai_volume: number | null;
  monthly_price_ht_cents: number;
  monthly_price_ttc_cents: number;
  yearly_price_ht_cents: number | null;
  yearly_price_ttc_cents: number | null;
  enterprise_bundle?: EnterpriseBundle;
}

export type CardPosition = 'proposed' | 'above' | 'below';

export interface StepCard {
  offer: string;
  range_start: number;
  range_end: number;
  position: CardPosition;
  monthly_price_ht_cents: number;
  yearly_price_ht_cents: number;
  monthly_price_ttc_cents: number;
  yearly_price_ttc_cents: number;
}

export interface CatalogStep {
  volume: number;
  proposed_offer: string;
  /** Offre recommandée pour ce volume, selon l'offre demandée par les fonctions. */
  recommended_by_features_offer: Record<string, string>;
  offers: StepCard[];
  /** Vrai au volume maximum : la carte « sur devis » s'ajoute. */
  quote_card: boolean;
}

export interface CatalogModule {
  code: string;
  name: string;
  family: string;
  /** Null pour la famille IA : aucune taille de prix. */
  size: string | null;
  description: string;
  /** Null pour les modules d'IA (gratuit, à l'usage ou abonnement à part). */
  monthly_ht_cents: number | null;
  requires: string[];
  /** `subscription` : Bulle (IA5), abonnement à part qui ne s'ajoute pas au prix de la composition. */
  pricing_mode: 'monthly' | 'usage' | 'free' | 'subscription';
}

export interface Catalog {
  offers: CatalogOffer[];
  vat_rate_basis_points: number;
  slider: { min: number; max: number; positions: number[] };
  steps: CatalogStep[];
  version: number;
  modules: CatalogModule[];
  /** Null : aucune grille de modules publiée. */
  composition: Record<string, unknown> | null;
  questions: string[];
}

export interface QuoteLine {
  code: string;
  quantity?: number;
  name?: string;
  size?: string;
  base_monthly_cents?: number;
  discount_basis_points?: number;
  monthly_cents: number;
}

export interface Quote {
  choice: { offer: string; modules: string; seats: number; volume: number; answers: string; version: number };
  recommended_offer: string;
  lines: QuoteLine[];
  ht_cents: number;
  vat_cents: number;
  ttc_cents: number;
  usage: Record<string, string>;
  receipt?: string;
  expires_at?: string;
}

export interface QuoteParams {
  /** Vide : le serveur prend l'offre recommandée. */
  selectedOffer: string;
  modules?: string[];
  seats?: number;
  volume?: number | null;
  /** '' ou trois chiffres 0/1 (prospects, dépenses, banque). */
  answers?: string;
}
