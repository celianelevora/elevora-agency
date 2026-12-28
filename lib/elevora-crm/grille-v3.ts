/**
 * Elevora CRM — GRILLE TARIFAIRE V3 ÉCRITE DANS LE SITE : repli affiché quand le serveur du SaaS ne répond pas
 * (S6, 20/12/2026 : app.elevora-agency.com n'est pas encore en ligne). Dès que le serveur répond, ses prix
 * remplacent ce repli (EcrmExplorer).
 *
 * Sources, recopiées sans changement (lecture seule, copie `elevora-crm-visuel-finition` du SaaS, 20/12/2026) :
 * - offres, document supplémentaire, curseur, TVA, mois payés en annuel : `migrations/202611251802_fill_volume_pricing.sql` ;
 * - socle, modules, remises par tranche, Entreprise, licences : `config/module-pricing-v3.json` ;
 * - taille de prix de chaque module vendu : `config/modules.json` (`price_size`) ;
 * - Bulle, offre unique « Lire et agir » et ses paliers de questions : `migrations/202612171845_bulle_two_offers.sql` (lignes `act_*`) ;
 * - famille IA : jamais de taille ni de prix de module (`src/Signup/SitePricing.php`) ; Bulle (IA5) se paie par son abonnement à part.
 * Le contrôle `tests/elevora-crm/elevora-crm.check.mjs` (groupe 15) relit ces fichiers et échoue au moindre écart.
 *
 * Le catalogue construit ici suit la forme et les règles de `GET /public/site/catalog`
 * (`src/Signup/Http/ReadPublicPricing.php`, `src/Billing/Pricing/PricingCalculator.php`, `src/Modules/ModulePricingGrid.php`).
 * Il ne sert jamais à un devis : les montants d'une sélection et le reçu d'essai viennent toujours du serveur.
 * Seuls `import type` : chargé aussi par les contrôles `node`.
 */
import type { Catalog, CatalogModule, CatalogStep } from './types';

/** À la carte, le socle ne se prend pas seul (27/12/2026) : le moins cher est le socle avec le plus petit module payant. */
export function minimumALaCarteHtCents(): number {
  return GRILLE_V3.modules.socleMensuelHtCents + Math.min(...Object.values(GRILLE_V3.modules.parTaille));
}

/** Montants en centimes HT. */
export const GRILLE_V3 = {
  tvaPointsDeBase: 2000,
  // 21/12/2026 (décision de Célian) : 1 mois offert en paiement annuel pour TOUTES les offres (11 mois payés ; avant : 10).
  moisPayesEnAnnuel: 11,
  // Règles du 27/12/2026, relues contre le SaaS par le contrôle « règles de prix du 27/12 » : factures électroniques comprises chaque mois
  // en Essentiel (envoyées et reçues, rien n'est bloqué au-delà ; 28/12 : 0,10 € HT par facture envoyée en plus, 20 € HT par mois au plus), et les deux options de visio, pas encore en vente.
  facturesElectroniques: { essentielParMois: 100, supplementHtCents: 10, plafondMensuelHtCents: 2000 },
  visio: { compteRenduHtCents: 600, integreeHtCents: 900, heuresIncluses: 4, heureSupHtCents: 200 },
  documentSupplementaire: { mensuelHtCents: 50, annuelHtCents: 550 },
  // 21/12/2026 (décision de Célian) : volumes de départ 10, 25 et 50 devis par IA par mois (avant : 10, 50 et 100), prix inchangés.
  // La position 25 est ajoutée au curseur pour que le volume de départ de Croissance soit une position réelle. À reporter dans la
  // migration des prix par volume du SaaS : le groupe 15 du contrôle le signale tant que ce n'est pas fait.
  curseur: { min: 10, max: 200, positions: [10, 20, 25, 30, 40, 50, 60, 75, 90, 100, 125, 150, 175, 200] },
  offres: [
    { code: 'essentiel', libelle: 'Essentiel', volumeDepart: 10, mensuelHtCents: 1250, annuelHtCents: 13750 },
    { code: 'croissance', libelle: 'Croissance', volumeDepart: 25, mensuelHtCents: 3250, annuelHtCents: 35750 },
    { code: 'pilotage', libelle: 'Pilotage', volumeDepart: 50, mensuelHtCents: 5750, annuelHtCents: 63250 },
  ],
  modules: {
    statut: 'validated',
    socleMensuelHtCents: 900,
    parTaille: { small: 300, medium: 600, large: 1000 } as Record<string, number>,
    remises: [
      { aPartirDe: 1, pointsDeBase: 0 },
      { aPartirDe: 6, pointsDeBase: 1000 },
      { aPartirDe: 11, pointsDeBase: 1500 },
      { aPartirDe: 21, pointsDeBase: 2500 },
      { aPartirDe: 31, pointsDeBase: 3000 },
    ],
    surMesureAuDela: 25,
  },
  // 21/12/2026 (décision de Célian) : l'offre Entreprise a, comme les trois autres, 1 mois offert en paiement annuel. Même règle que les
  // trois autres offres : le prix annuel = le prix mensuel x `moisPayesEnAnnuel` mois (11 : 1 mois offert), TVA arrondie de la même façon.
  entreprise: { mensuelHtCents: 9900, moisPayesEnAnnuel: 11, licencesIncluses: 2, licenceSupplementaireHtCents: 2000, licencesMin: 2, licencesMax: 50, documentsParLicence: 100 },
  // Abonnement à part : il ne s'ajoute jamais au prix d'une composition. Les paliers sont en option (choix du 20/12/2026, à confirmer).
  bulle: {
    offre: 'Lire et agir',
    questionsParMois: 200,
    mensuelHtCents: 1900,
    paliers: [
      { questions: 400, mensuelHtCents: 2500 },
      { questions: 500, mensuelHtCents: 2800 },
      { questions: 750, mensuelHtCents: 3400 },
      { questions: 1000, mensuelHtCents: 4000 },
    ],
  },
} as const;

/**
 * Taille de prix des modules vendus par le SaaS HORS famille IA (`config/modules.json`, `price_size`).
 * La famille IA n'a ni taille ni prix de module : voir `modeModuleIa`.
 */
export const TAILLES_V3: Readonly<Record<string, 'small' | 'medium' | 'large'>> = {
  V1: 'medium',
  V2: 'small',
  V3: 'medium',
  V4: 'medium',
  F1: 'large',
  F2: 'medium',
  F3: 'medium',
  F4: 'small',
  P1: 'small',
  P2: 'medium',
  P3: 'small',
  O8: 'small',
  I1: 'small',
};

/** Mode de paiement d'un module de la famille IA, comme le serveur (SitePricing::catalog) : IA3 inclus, IA5 (Bulle) abonnement à part, IA10 (Planificateur, sans volume d'IA) au mois en taille moyenne le jour où il est en vente, les autres à l'usage. */
export function modeModuleIa(code: string): 'free' | 'usage' | 'subscription' | 'monthly' {
  return code === 'IA3' ? 'free' : code === 'IA5' ? 'subscription' : code === 'IA10' ? 'monthly' : 'usage';
}

/** Module tel que le site le connaît (instantané `lib/modules-site.ts`), avant prix. */
export interface ModuleRepli {
  code: string;
  famille: string;
  nom: string;
  phrase: string;
  requiert: string[];
}

const QUESTIONS = [
  'Je veux suivre mes prospects (pipeline, formulaire de contact, prise de rendez-vous en ligne)',
  'Je veux suivre mes dépenses, faire signer mes devis en ligne ou facturer en récurrence',
  'Je veux prévoir ma trésorerie ou préparer ma comptabilité',
];

/** TVA arrondie au centime le plus proche, moitié vers le haut (PricingCalculator::ttcCents). */
export function ttcCents(ht: number): number {
  return ht + Math.floor((ht * GRILLE_V3.tvaPointsDeBase + 5000) / 10000);
}

function rangDuVolume(volume: number): number {
  let rang = 0;
  GRILLE_V3.offres.forEach((o, i) => {
    if (o.volumeDepart <= volume) rang = i;
  });
  return rang;
}

function plage(rang: number): [number, number] {
  const offres = GRILLE_V3.offres;
  const debut = rang === 0 ? Math.min(GRILLE_V3.curseur.min, offres[0].volumeDepart) : offres[rang].volumeDepart;
  const fin = rang + 1 < offres.length ? offres[rang + 1].volumeDepart - 1 : GRILLE_V3.curseur.max;
  return [debut, fin];
}

function prix(rang: number, volume: number, periode: 'mensuel' | 'annuel'): number {
  const o = GRILLE_V3.offres[rang];
  const sup = Math.max(0, volume - o.volumeDepart);
  return periode === 'mensuel'
    ? o.mensuelHtCents + GRILLE_V3.documentSupplementaire.mensuelHtCents * sup
    : o.annuelHtCents + GRILLE_V3.documentSupplementaire.annuelHtCents * sup;
}

function etapes(): CatalogStep[] {
  return GRILLE_V3.curseur.positions.map((volume) => {
    const propose = rangDuVolume(volume);
    const recommandees: Record<string, string> = {};
    const offers = GRILLE_V3.offres.map((o, rang) => {
      const [debut, fin] = plage(rang);
      recommandees[o.code] = GRILLE_V3.offres[Math.max(propose, rang)].code;
      const m = prix(rang, volume, 'mensuel');
      const a = prix(rang, volume, 'annuel');
      return {
        offer: o.code,
        range_start: debut,
        range_end: fin,
        position: (rang === propose ? 'proposed' : rang > propose ? 'above' : 'below') as 'proposed' | 'above' | 'below',
        monthly_price_ht_cents: m,
        yearly_price_ht_cents: a,
        monthly_price_ttc_cents: ttcCents(m),
        yearly_price_ttc_cents: ttcCents(a),
      };
    });
    return {
      volume,
      proposed_offer: GRILLE_V3.offres[propose].code,
      recommended_by_features_offer: recommandees,
      offers,
      quote_card: volume === GRILLE_V3.curseur.max,
    };
  });
}

/** Prix Entreprise pour n licences (ModulePricingGrid::enterpriseMonthlyCents). */
export function entrepriseHtCents(licences: number): number {
  const e = GRILLE_V3.entreprise;
  return e.mensuelHtCents + Math.max(0, licences - e.licencesIncluses) * e.licenceSupplementaireHtCents;
}

/** Prix Entreprise annuel pour n licences : le prix mensuel x les mois payés en annuel (même règle que les trois autres offres). */
export function entrepriseAnnuelHtCents(licences: number): number {
  return entrepriseHtCents(licences) * GRILLE_V3.entreprise.moisPayesEnAnnuel;
}

function tauxEnPourcent(pointsDeBase: number): string {
  return String(pointsDeBase / 100).replace('.', ',');
}

/**
 * Catalogue de repli, de même forme que la réponse du serveur. `modules` : les modules que le site présente à la vente ;
 * un module hors IA sans taille connue de la grille n'est pas proposé (jamais de prix inventé) ; un module IA n'a ni taille ni prix.
 */
export function catalogueGrilleV3(modules: readonly ModuleRepli[]): Catalog {
  const e = GRILLE_V3.entreprise;
  const g = GRILLE_V3.modules;
  const modeDe = (m: ModuleRepli) => (m.famille === 'IA' ? modeModuleIa(m.code) : 'monthly');
  const tailleDe = (m: ModuleRepli) => (m.code === 'IA10' ? 'medium' : TAILLES_V3[m.code]);
  const totals: Record<string, { ht_cents: number; ttc_cents: number }> = {};
  const yearlyTotals: Record<string, { ht_cents: number; ttc_cents: number }> = {};
  for (let s = 1; s <= e.licencesMax; s++) {
    totals[String(s)] = { ht_cents: entrepriseHtCents(s), ttc_cents: ttcCents(entrepriseHtCents(s)) };
    yearlyTotals[String(s)] = { ht_cents: entrepriseAnnuelHtCents(s), ttc_cents: ttcCents(entrepriseAnnuelHtCents(s)) };
  }
  const catalogModules: CatalogModule[] = modules
    .filter((m) => m.famille === 'IA' || TAILLES_V3[m.code] !== undefined)
    .map((m) => ({
      code: m.code,
      name: m.nom,
      family: m.famille,
      size: modeDe(m) === 'monthly' ? tailleDe(m) : null,
      description: m.phrase,
      monthly_ht_cents: modeDe(m) === 'monthly' ? g.parTaille[tailleDe(m)] : null,
      requires: [...m.requiert],
      pricing_mode: modeDe(m),
    }));
  return {
    offers: [
      ...GRILLE_V3.offres.map((o) => ({
        offer: o.code,
        label: o.libelle,
        per_seat: false,
        min_seats: 1,
        max_seats: 1,
        ai_documents_per_license: null,
        ai_volume: Math.max(o.volumeDepart, GRILLE_V3.curseur.min),
        monthly_price_ht_cents: o.mensuelHtCents,
        monthly_price_ttc_cents: ttcCents(o.mensuelHtCents),
        yearly_price_ht_cents: o.annuelHtCents,
        yearly_price_ttc_cents: ttcCents(o.annuelHtCents),
      })),
      {
        offer: 'entreprise',
        label: 'Entreprise',
        per_seat: true,
        min_seats: e.licencesMin,
        max_seats: e.licencesMax,
        ai_documents_per_license: e.documentsParLicence,
        ai_volume: null,
        monthly_price_ht_cents: totals[String(e.licencesMin)].ht_cents,
        monthly_price_ttc_cents: totals[String(e.licencesMin)].ttc_cents,
        yearly_price_ht_cents: yearlyTotals[String(e.licencesMin)].ht_cents,
        yearly_price_ttc_cents: yearlyTotals[String(e.licencesMin)].ttc_cents,
        enterprise_bundle: { included_seats: e.licencesIncluses, extra_seat_monthly_ht_cents: e.licenceSupplementaireHtCents, totals, yearly_totals: yearlyTotals },
      },
    ],
    vat_rate_basis_points: GRILLE_V3.tvaPointsDeBase,
    slider: { min: GRILLE_V3.curseur.min, max: GRILLE_V3.curseur.max, positions: [...GRILLE_V3.curseur.positions] },
    steps: etapes(),
    // 0 : repli du site, jamais envoyé au serveur (le serveur donne le numéro de sa configuration publiée).
    version: 0,
    modules: catalogModules,
    composition: {
      classification_status: g.statut,
      core_monthly_cents: g.socleMensuelHtCents,
      module_monthly_cents: { ...g.parTaille },
      discounts: g.remises.map((r) => ({ from: r.aPartirDe, basis_points: r.pointsDeBase, rate_percent: tauxEnPourcent(r.pointsDeBase) })),
      enterprise_monthly_cents: e.mensuelHtCents,
      included_seats: e.licencesIncluses,
      extra_seat_monthly_cents: e.licenceSupplementaireHtCents,
      custom_after_modules: g.surMesureAuDela,
      enterprise_examples: [2, 3, 10].map((seats) => ({ seats, monthly_ht_cents: entrepriseHtCents(seats) })),
    },
    questions: [...QUESTIONS],
  };
}
