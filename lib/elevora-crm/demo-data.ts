/**
 * Elevora CRM — JEU DE RÉPONSES D'EXEMPLE (données FICTIVES), utilisé seulement
 * quand `NEXT_PUBLIC_CRM_API_DEMO=1` (développement local : le serveur du SaaS
 * n'accepte que l'origine https://elevora-agency.com).
 *
 * Tiré des exemples du compte rendu `2026-12-08-passage-site-crm.md` et des prix
 * connus au 09/12/2026 : Essentiel 15 € TTC, Croissance 39 €, Pilotage 69 € ;
 * Entreprise 99 € HT pour 2 licences (décision de Célian du 17/12, avant : 99 € TTC) puis
 * 20 € HT par licence (décision du 09/12) ; grille v3 des modules (socle 9 €, petit 3 €,
 * moyen 6 €, grand 10 € HT, remises par tranche).
 *
 * Les fonctions ci-dessous IMITENT le serveur pour que la démonstration réponde à
 * toutes les combinaisons. Elles ne servent JAMAIS en production : en vrai, chaque
 * montant vient de `GET /public/site/catalog` et `GET /public/site/quote`.
 */
import type { Catalog, CatalogModule, CatalogStep, Quote, QuoteLine, QuoteParams } from './types';

const VAT_BP = 2000;
// 21/12/2026 (décision de Célian) : volumes de départ 10, 25 et 50 (avant : 10, 50 et 100) ; position 25 ajoutée au curseur.
const POSITIONS = [10, 20, 25, 30, 40, 50, 60, 75, 90, 100, 125, 150, 175, 200];
const MIN = 10;
const MAX = 200;
const EXTRA = { monthly: 50, yearly: 550 };
const OFFERS = [
  { code: 'essentiel', label: 'Essentiel', start: 10, monthly: 1250, yearly: 13750 },
  { code: 'croissance', label: 'Croissance', start: 25, monthly: 3250, yearly: 35750 },
  { code: 'pilotage', label: 'Pilotage', start: 50, monthly: 5750, yearly: 63250 },
] as const;
// 21/12/2026 : `monthsPaid` = mois payés en annuel (11, comme les trois autres offres : 1 mois offert).
const ENTERPRISE = { base: 9900, included: 2, extraSeat: 2000, min: 2, max: 50, docsPerSeat: 100, monthsPaid: 11 };
const GRID = { core: 900, sizes: { small: 300, medium: 600, large: 1000 } as Record<string, number> };
// Remises par tranche de la grille v3 validée (config/module-pricing-v3.json du SaaS, lue le 20/12/2026) : S9, mêmes prix partout.
const DISCOUNTS = [
  { from: 1, bp: 0 },
  { from: 6, bp: 1000 },
  { from: 11, bp: 1500 },
  { from: 21, bp: 2500 },
  { from: 31, bp: 3000 },
];

const QUESTIONS = [
  'Je veux suivre mes prospects (pipeline, formulaire de contact, prise de rendez-vous en ligne)',
  'Je veux suivre mes dépenses, faire signer mes devis en ligne ou facturer en récurrence',
  'Je veux prévoir ma trésorerie ou préparer ma comptabilité',
];

/** Extrait de `config/modules.json` du SaaS (noms et phrases recopiés). */
const MODULES: CatalogModule[] = (
  [
    ['V1', 'Prospects et pipeline', 'V', 'medium', 'Chaque affaire à sa place, de la première prise de contact à la signature.', []],
    ['V2', 'Formulaire de contact et demandes entrantes', 'V', 'small', 'Les demandes de votre site arrivent directement dans le CRM/ERP.', []],
    ['V3', 'Agendas et prise de rendez-vous', 'V', 'medium', "Vos clients réservent seuls un créneau, l'agenda se remplit sans échange de mails.", []],
    ['V4', 'Contrats et signature électronique', 'V', 'medium', 'Devis et contrats signés en ligne, avec une preuve opposable.', []],
    ['F1', 'Devis et factures', 'F', 'large', 'Des devis et des factures conformes, en quelques clics.', []],
    ['F2', 'Factures récurrentes et abonnements', 'F', 'medium', 'Les factures qui reviennent chaque mois partent toutes seules.', ['F1']],
    ['F4', 'Dépenses et justificatifs', 'F', 'small', 'Toutes les dépenses au même endroit, avec leur justificatif.', []],
    ['F5', 'Banque et trésorerie', 'F', 'medium', 'Préparez votre trésorerie et vérifiez les opérations déjà enregistrées.', ['F1']],
    ['F6', 'Pré-comptabilité, TVA et export comptable', 'F', 'medium', 'Un dossier propre à remettre au comptable chaque mois.', ['F1', 'F4']],
    ['P1', 'Tableau de bord', 'P', 'small', 'Les chiffres qui comptent pour vous, sans tableur.', ['F1']],
    ['P2', 'Prévisionnel et trésorerie', 'P', 'medium', 'Ce qui va probablement rentrer, et quand.', ['V1', 'F1']],
    ['O8', 'Sécurité renforcée', 'O', 'small', "Savoir qui se connecte, d'où, et limiter les appareils.", []],
    ['IA1', 'Devis par IA', 'IA', 'large', 'Une description, éventuellement un budget : le devis est prêt à relire.', ['F1']],
    ['IA2', 'Rédaction, correction et synthèse', 'IA', 'medium', 'Reformuler un texte, corriger un devis, résumer un besoin.', []],
    ['IA3', 'Saisie vocale', 'IA', 'small', 'Parler au lieu de taper : le texte arrive dans le champ, prêt à relire.', []],
    ['IA5', 'Bulle, l’assistant IA', 'IA', 'large', 'Une seule offre, Lire et agir : vous posez une question au CRM/ERP comme à un collègue, Bulle répond et prépare la suite.', []],
  ] as const
).map(([code, name, family, size, description, requires]) => ({
  code,
  name,
  family,
  // Famille IA : ni taille ni prix de module (le `size` du tableau ci-dessus n'est qu'une donnée de format).
  size: family === 'IA' ? null : size,
  description,
  requires: [...requires],
  monthly_ht_cents: family === 'IA' ? null : GRID.sizes[size],
  pricing_mode: family === 'IA' ? (code === 'IA3' ? 'free' : code === 'IA5' ? 'subscription' : 'usage') : 'monthly',
}));

function ttc(ht: number): number {
  // TVA arrondie au centime le plus proche, moitié vers le haut (comme le serveur).
  return ht + Math.floor((ht * VAT_BP + 5000) / 10000);
}

function rankForVolume(volume: number): number {
  let rank = 0;
  OFFERS.forEach((o, i) => {
    if (o.start <= volume) rank = i;
  });
  return rank;
}

function rangeOf(rank: number): [number, number] {
  const start = rank === 0 ? Math.min(MIN, OFFERS[0].start) : OFFERS[rank].start;
  const end = rank + 1 < OFFERS.length ? OFFERS[rank + 1].start - 1 : MAX;
  return [start, end];
}

function priceAt(rank: number, volume: number, period: 'monthly' | 'yearly'): number {
  const o = OFFERS[rank];
  return o[period] + EXTRA[period] * Math.max(0, volume - o.start);
}

function buildSteps(): CatalogStep[] {
  return POSITIONS.map((volume) => {
    const proposed = rankForVolume(volume);
    const recommended: Record<string, string> = {};
    const offers = OFFERS.map((o, rank) => {
      const [start, end] = rangeOf(rank);
      recommended[o.code] = OFFERS[Math.max(proposed, rank)].code;
      const m = priceAt(rank, volume, 'monthly');
      const y = priceAt(rank, volume, 'yearly');
      return {
        offer: o.code,
        range_start: start,
        range_end: end,
        position: (rank === proposed ? 'proposed' : rank > proposed ? 'above' : 'below') as 'proposed' | 'above' | 'below',
        monthly_price_ht_cents: m,
        yearly_price_ht_cents: y,
        monthly_price_ttc_cents: ttc(m),
        yearly_price_ttc_cents: ttc(y),
      };
    });
    return { volume, proposed_offer: OFFERS[proposed].code, recommended_by_features_offer: recommended, offers, quote_card: volume === MAX };
  });
}

function enterpriseHt(seats: number): number {
  return ENTERPRISE.base + Math.max(0, seats - ENTERPRISE.included) * ENTERPRISE.extraSeat;
}

const TOTALS: Record<string, { ht_cents: number; ttc_cents: number }> = {};
const YEARLY_TOTALS: Record<string, { ht_cents: number; ttc_cents: number }> = {};
for (let s = 1; s <= ENTERPRISE.max; s++) {
  TOTALS[String(s)] = { ht_cents: enterpriseHt(s), ttc_cents: ttc(enterpriseHt(s)) };
  YEARLY_TOTALS[String(s)] = { ht_cents: enterpriseHt(s) * ENTERPRISE.monthsPaid, ttc_cents: ttc(enterpriseHt(s) * ENTERPRISE.monthsPaid) };
}

export const DEMO_CATALOG: Catalog = {
  offers: [
    ...OFFERS.map((o) => ({
      offer: o.code,
      label: o.label,
      per_seat: false,
      min_seats: 1,
      max_seats: 1,
      ai_documents_per_license: null,
      ai_volume: o.start,
      monthly_price_ht_cents: o.monthly,
      monthly_price_ttc_cents: ttc(o.monthly),
      yearly_price_ht_cents: o.yearly,
      yearly_price_ttc_cents: ttc(o.yearly),
    })),
    {
      offer: 'entreprise',
      label: 'Entreprise',
      per_seat: true,
      min_seats: ENTERPRISE.min,
      max_seats: ENTERPRISE.max,
      ai_documents_per_license: ENTERPRISE.docsPerSeat,
      ai_volume: null,
      monthly_price_ht_cents: TOTALS[String(ENTERPRISE.min)].ht_cents,
      monthly_price_ttc_cents: TOTALS[String(ENTERPRISE.min)].ttc_cents,
      yearly_price_ht_cents: YEARLY_TOTALS[String(ENTERPRISE.min)].ht_cents,
      yearly_price_ttc_cents: YEARLY_TOTALS[String(ENTERPRISE.min)].ttc_cents,
      enterprise_bundle: { included_seats: ENTERPRISE.included, extra_seat_monthly_ht_cents: ENTERPRISE.extraSeat, totals: TOTALS, yearly_totals: YEARLY_TOTALS },
    },
  ],
  vat_rate_basis_points: VAT_BP,
  slider: { min: MIN, max: MAX, positions: POSITIONS },
  steps: buildSteps(),
  version: 3,
  modules: MODULES,
  composition: {
    classification_status: 'proposed',
    core_monthly_cents: GRID.core,
    module_monthly_cents: GRID.sizes,
    discounts: DISCOUNTS.map((d) => ({ from: d.from, basis_points: d.bp })),
    enterprise_monthly_cents: ENTERPRISE.base,
    included_seats: ENTERPRISE.included,
    extra_seat_monthly_cents: ENTERPRISE.extraSeat,
  },
  questions: QUESTIONS,
};

export class DemoChooseOffer extends Error {}

function withDeps(codes: string[]): string[] {
  const out = new Set<string>();
  const visit = (code: string) => {
    const m = MODULES.find((x) => x.code === code);
    if (!m || out.has(code)) return;
    out.add(code);
    m.requires.forEach(visit);
  };
  codes.forEach(visit);
  return [...out].sort();
}

/** Imitation du serveur pour la démonstration (voir l'avertissement en tête de fichier). */
export function demoQuote(p: QuoteParams): Quote {
  const answers = p.answers ?? '';
  if (answers !== '' && !/^[01]{3}$/.test(answers)) throw new DemoChooseOffer();
  const volumeIn = p.volume ?? null;
  if (volumeIn !== null && (volumeIn < 0 || volumeIn > MAX)) throw new DemoChooseOffer();
  const featuresRank = answers === '' ? 0 : answers[2] === '1' ? 2 : answers.includes('1') ? 1 : 0;
  const recommended = OFFERS[Math.max(featuresRank, rankForVolume(Math.max(MIN, volumeIn ?? MIN)))].code;
  const offer = p.selectedOffer || recommended;
  const seats = p.seats ?? 1;
  const lines: QuoteLine[] = [];
  let ht = 0;
  let volume = volumeIn ?? 0;
  let modules = '';
  const usage: Record<string, string> = {};
  if (offer === 'composition') {
    if (!p.modules || p.modules.length === 0) throw new DemoChooseOffer();
    const selection = withDeps(p.modules);
    // Comme le serveur (27/12/2026) : le socle ne se prend pas seul, il faut au moins un module payant.
    if (!selection.some((code) => MODULES.find((m) => m.code === code)!.monthly_ht_cents !== null)) {
      throw new DemoChooseOffer('Ajoutez au moins un module payant : le socle et les modules gratuits ne se prennent pas seuls.');
    }
    modules = selection.join(',');
    const priced = selection
      .map((code) => MODULES.find((m) => m.code === code)!)
      .filter((m) => {
        if (m.monthly_ht_cents === null) usage[m.code] = m.pricing_mode;
        return m.monthly_ht_cents !== null;
      })
      .sort((a, b) => (b.monthly_ht_cents! - a.monthly_ht_cents!) || a.code.localeCompare(b.code));
    const extraSeats = Math.max(0, seats - ENTERPRISE.included);
    ht = GRID.core + extraSeats * ENTERPRISE.extraSeat;
    lines.push({ code: 'core', quantity: 1, monthly_cents: GRID.core });
    priced.forEach((m, i) => {
      const bp = [...DISCOUNTS].reverse().find((d) => i + 1 >= d.from)!.bp;
      const net = m.monthly_ht_cents! - Math.floor((m.monthly_ht_cents! * bp + 5000) / 10000);
      lines.push({ code: m.code, name: m.name, size: m.size ?? undefined, base_monthly_cents: m.monthly_ht_cents!, discount_basis_points: bp, monthly_cents: net });
      ht += net;
    });
    if (extraSeats > 0) lines.push({ code: 'seats', quantity: extraSeats, monthly_cents: extraSeats * ENTERPRISE.extraSeat });
  } else if (offer === 'entreprise') {
    if (seats < ENTERPRISE.min || seats > ENTERPRISE.max) throw new DemoChooseOffer();
    lines.push({ code: 'entreprise', quantity: 1, monthly_cents: ENTERPRISE.base });
    const extra = Math.max(0, seats - ENTERPRISE.included);
    if (extra > 0) lines.push({ code: 'seats', quantity: extra, monthly_cents: extra * ENTERPRISE.extraSeat });
    ht = enterpriseHt(seats);
  } else {
    const rank = OFFERS.findIndex((o) => o.code === offer);
    if (rank < 0 || seats !== 1) throw new DemoChooseOffer();
    const base = OFFERS[rank].start;
    const [, end] = rangeOf(rank);
    if (volumeIn === null || volumeIn < base) volume = Math.max(base, MIN);
    else if (volumeIn > end) throw new DemoChooseOffer();
    ht = priceAt(rank, volume, 'monthly');
    lines.push({ code: offer, quantity: 1, monthly_cents: OFFERS[rank].monthly });
    if (ht > OFFERS[rank].monthly) lines.push({ code: 'documents', quantity: volume - base, monthly_cents: ht - OFFERS[rank].monthly });
  }
  const total = ttc(ht);
  return {
    choice: { offer, modules, seats, volume, answers, version: 3 },
    recommended_offer: recommended,
    lines,
    ht_cents: ht,
    vat_cents: total - ht,
    ttc_cents: total,
    usage,
    receipt: `demo-${offer}-${Date.now().toString(36)}`,
    expires_at: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
  };
}
