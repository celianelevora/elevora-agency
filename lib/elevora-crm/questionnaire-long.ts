/**
 * Questionnaire détaillé « Quelle offre pour moi ? » (retour du 24/12/2026) : questions, règles et phrases. Aucune IA :
 * les mêmes réponses donnent toujours le même conseil, et deux parcours différents donnent deux textes différents.
 *
 * Règles obligatoires : à partir de deux personnes, offre Entreprise ; l'offre conseillée couvre toujours chaque besoin
 * exprimé, d'après le tableau comparatif et les droits du logiciel ; le volume suit les devis préparés par l'IA.
 * Ce qu'aucune offre ne fait (stock, salariés, liaison avec d'autres logiciels) mène vers le CRM/ERP sur mesure.
 * Aucun module hors vente n'est cité, aucun montant n'est écrit ici : les prix sont lus dans le catalogue par la page.
 *
 * Le nombre de questions est fixe (retour du 24/12/2026 au soir) : une question qui dépend d'une réponse est une précision
 * (`sous`), ouverte dans la même étape, sous la question d'où elle vient. Le compteur ne bouge donc jamais.
 *
 * Fichier sans import d'exécution : il est aussi chargé par `node` dans les contrôles.
 */

export type Reponses = Record<string, string[]>;
export type OffrePersonnelle = 'essentiel' | 'croissance' | 'pilotage';
export type OffreConseillee = OffrePersonnelle | 'entreprise';

export const RANG: Record<OffrePersonnelle, number> = { essentiel: 0, croissance: 1, pilotage: 2 };
export const NOMS: Record<OffreConseillee, string> = { essentiel: 'Essentiel', croissance: 'Croissance', pilotage: 'Pilotage', entreprise: 'Entreprise' };

/** Ce que la personne veut faire : offre minimale qui le permet, et poids pour le citer en premier. `texte` est un infinitif. */
export const BESOINS = {
  devis: { offre: 'essentiel', points: 3, texte: 'gérer votre facturation' },
  relances: { offre: 'essentiel', points: 2, texte: 'relancer les retards de paiement' },
  suiviCa: { offre: 'essentiel', points: 1, texte: 'suivre ce qui reste à encaisser' },
  a2f: { offre: 'essentiel', points: 1, texte: 'protéger la connexion par un second code' },
  pipeline: { offre: 'croissance', points: 5, texte: 'suivre chaque prospect jusqu’à la signature' },
  rdv: { offre: 'croissance', points: 4, texte: 'proposer la prise de rendez-vous en ligne' },
  formulaire: { offre: 'croissance', points: 3, texte: 'recevoir les demandes par un formulaire' },
  signature: { offre: 'croissance', points: 5, texte: 'faire signer vos devis en ligne' },
  recurrent: { offre: 'croissance', points: 4, texte: 'facturer des contrats qui reviennent' },
  depenses: { offre: 'croissance', points: 4, texte: 'suivre vos dépenses' },
  champs10: { offre: 'croissance', points: 2, texte: 'ajouter vos propres informations sur les fiches' },
  vocabulaire: { offre: 'croissance', points: 1, texte: 'renommer les menus avec vos mots' },
  corrections: { offre: 'croissance', points: 3, texte: 'faire corriger vos devis par l’IA' },
  previsionnel: { offre: 'pilotage', points: 5, texte: 'prévoir votre chiffre d’affaires' },
  precompta: { offre: 'pilotage', points: 5, texte: 'préparer un export pour votre comptable' },
  automatisations: { offre: 'pilotage', points: 4, texte: 'enchaîner des actions automatiquement' },
  relancesClients: { offre: 'pilotage', points: 4, texte: 'relancer vos anciens clients' },
  rapports: { offre: 'pilotage', points: 4, texte: 'lire des rapports chiffrés chaque mois' },
  objectifs: { offre: 'pilotage', points: 3, texte: 'fixer des objectifs à chaque personne' },
  statuts: { offre: 'pilotage', points: 3, texte: 'créer vos propres étapes' },
  champs30: { offre: 'pilotage', points: 3, texte: 'ajouter plus de dix informations par fiche' },
  journal: { offre: 'pilotage', points: 3, texte: 'contrôler les appareils connectés' },
  reprise: { offre: 'pilotage', points: 2, texte: 'faire reprendre vos données' },
} as const satisfies Record<string, { offre: OffrePersonnelle; points: number; texte: string }>;

export type Besoin = keyof typeof BESOINS;

interface Choix {
  v: string;
  t: string;
  /** Choix montré seulement si la condition est remplie. */
  si?: (r: Reponses) => boolean;
  /** Choix multiple : « aucun » décoche les autres. */
  seul?: boolean;
}

export interface Question {
  id: string;
  titre: string;
  aide?: string;
  type: 'unique' | 'multiple' | 'nombre';
  choix?: readonly Choix[];
  si?: (r: Reponses) => boolean;
  /** Précision : posée dans la même étape que cette question, juste dessous. */
  sous?: string;
}

const a = (r: Reponses, id: string, v: string): boolean => (r[id] ?? []).includes(v);
const enEquipe = (r: Reponses): boolean => a(r, 'equipe', 'equipe') || a(r, 'equipe', 'plus50');

export const PERSONNES = { min: 2, max: 50 } as const;

export const QUESTIONS: readonly Question[] = [
  {
    id: 'activite', titre: 'Quelle est votre activité ?', type: 'multiple', aide: 'Plusieurs réponses possibles.',
    choix: [
      { v: 'batiment', t: 'Bâtiment et travaux' },
      { v: 'entretien', t: 'Entretien et espaces verts' },
      { v: 'immobilier', t: 'Immobilier' },
      { v: 'hebergement', t: 'Camping ou hébergement' },
      { v: 'restauration', t: 'Restauration, traiteur, événementiel' },
      { v: 'conseil', t: 'Juridique ou conseil' },
      { v: 'commerce', t: 'Commerce' },
      { v: 'autre', t: 'Une autre activité' },
    ],
  },
  {
    id: 'equipe', titre: 'Qui se servira du CRM ?', type: 'unique',
    aide: 'Chaque personne qui se connecte a son propre profil.',
    choix: [
      { v: 'seul', t: 'Moi seul' },
      { v: 'equipe', t: 'Entre 2 et 50 personnes' },
      { v: 'plus50', t: 'Plus de 50 personnes' },
    ],
  },
  { id: 'personnes', sous: 'equipe', titre: 'Combien de personnes se connecteront ?', type: 'nombre', aide: 'De 2 à 50 personnes.', si: (r) => a(r, 'equipe', 'equipe') },
  {
    id: 'clients', titre: 'Aujourd’hui, où sont vos clients ?', type: 'multiple', aide: 'Plusieurs réponses possibles.',
    choix: [
      { v: 'papier', t: 'Sur papier ou dans ma tête' },
      { v: 'tableur', t: 'Dans un tableur' },
      { v: 'logiciel', t: 'Dans un autre logiciel' },
      { v: 'demarrage', t: 'Je démarre mon activité', seul: true },
    ],
  },
  {
    id: 'reprise', sous: 'clients', titre: 'Voulez-vous reprendre ces données ?', type: 'unique', si: (r) => a(r, 'clients', 'tableur') || a(r, 'clients', 'logiciel'),
    choix: [
      { v: 'moi', t: 'Oui, je m’en occupe' },
      { v: 'aide', t: 'Oui, avec l’aide d’Elevora' },
      { v: 'neuf', t: 'Non, je repars de zéro' },
    ],
  },
  {
    id: 'volume', titre: 'Combien de devis préparez-vous par mois ?', type: 'unique',
    choix: [
      { v: 'v10', t: 'Moins de 10' },
      { v: 'v25', t: 'De 10 à 25' },
      { v: 'v50', t: 'De 26 à 50' },
      { v: 'v100', t: 'De 51 à 100' },
      { v: 'v200', t: 'Plus de 100' },
    ],
  },
  {
    id: 'ia', titre: 'Voulez-vous que l’IA prépare vos devis ?', type: 'unique',
    choix: [
      { v: 'souvent', t: 'Oui, la plupart' },
      { v: 'correction', t: 'Oui, et qu’elle m’aide à les corriger' },
      { v: 'parfois', t: 'De temps en temps' },
      { v: 'non', t: 'Non, je les écris moi-même' },
    ],
  },
  {
    id: 'signature', titre: 'Comment vos clients disent-ils oui à un devis ?', type: 'multiple', aide: 'Plusieurs réponses possibles.',
    choix: [
      { v: 'papier', t: 'Sur papier, et cela me convient' },
      { v: 'enligne', t: 'Je veux la signature en ligne' },
      { v: 'sans', t: 'Ils ne signent pas', seul: true },
    ],
  },
  {
    id: 'facturation', titre: 'Qu’attendez-vous de la facturation ?', type: 'multiple', aide: 'Plusieurs réponses possibles.',
    choix: [
      { v: 'ponctuel', t: 'Des devis et des factures à la prestation' },
      { v: 'recurrent', t: 'Des contrats ou abonnements facturés régulièrement' },
      { v: 'retards', t: 'Des relances quand un paiement tarde' },
    ],
  },
  {
    id: 'contact', titre: 'Comment les nouveaux clients arrivent-ils ?', type: 'multiple', aide: 'Plusieurs réponses possibles.',
    choix: [
      { v: 'bouche', t: 'Téléphone et bouche-à-oreille' },
      { v: 'formulaire', t: 'Un formulaire à remplir' },
      { v: 'rdv', t: 'Un rendez-vous pris en ligne' },
      { v: 'pipeline', t: 'Je veux suivre chaque piste jusqu’à la signature' },
    ],
  },
  {
    id: 'commerce', titre: 'Pour développer vos ventes, que vous faut-il ?', type: 'multiple', aide: 'Plusieurs réponses possibles.',
    choix: [
      { v: 'anciens', t: 'Relancer mes anciens clients' },
      { v: 'objectifs', t: 'Des objectifs par personne', si: enEquipe },
      { v: 'auto', t: 'Des règles automatiques : quand ceci arrive, fais cela' },
      { v: 'rien', t: 'Rien de tout cela', seul: true },
    ],
  },
  {
    id: 'argent', titre: 'Côté argent, que voulez-vous voir ?', type: 'multiple', aide: 'Plusieurs réponses possibles.',
    choix: [
      { v: 'encaisse', t: 'Le facturé, l’encaissé, l’impayé' },
      { v: 'depenses', t: 'Mes dépenses et justificatifs' },
      { v: 'previsionnel', t: 'Une prévision de mon chiffre d’affaires' },
      { v: 'rapports', t: 'Des rapports chiffrés chaque mois' },
    ],
  },
  {
    id: 'compta', sous: 'argent', titre: 'Qui tient votre comptabilité ?', type: 'unique',
    si: (r) => a(r, 'argent', 'depenses') || a(r, 'argent', 'previsionnel') || a(r, 'argent', 'rapports'),
    choix: [
      { v: 'moi', t: 'Moi-même' },
      { v: 'comptable', t: 'Un comptable, je lui transmets les pièces' },
      { v: 'export', t: 'Un comptable, et je veux un export prêt pour lui' },
    ],
  },
  {
    id: 'perso', titre: 'Voulez-vous adapter l’outil à votre façon de travailler ?', type: 'multiple', aide: 'Plusieurs réponses possibles.',
    choix: [
      { v: 'champs', t: 'Ajouter mes propres informations sur les fiches' },
      { v: 'menus', t: 'Renommer les menus avec mes mots' },
      { v: 'statuts', t: 'Créer mes propres statuts et étapes' },
      { v: 'rien', t: 'Non, tel quel', seul: true },
    ],
  },
  {
    id: 'champs', sous: 'perso', titre: 'Combien d’informations en plus par fiche ?', type: 'unique', si: (r) => a(r, 'perso', 'champs'),
    choix: [
      { v: 'dix', t: 'Jusqu’à 10' },
      { v: 'trente', t: 'De 11 à 30' },
      { v: 'plus', t: 'Plus de 30' },
    ],
  },
  {
    id: 'securite', titre: 'Et pour la sécurité ?', type: 'multiple', aide: 'Plusieurs réponses possibles.',
    choix: [
      { v: 'a2f', t: 'Un second code à la connexion' },
      { v: 'journal', t: 'Voir qui s’est connecté et limiter les appareils' },
      { v: 'rien', t: 'Rien de particulier', seul: true },
    ],
  },
  {
    id: 'ailleurs', titre: 'Avez-vous aussi besoin de ceci ?', type: 'multiple', aide: 'Plusieurs réponses possibles.',
    choix: [
      { v: 'stock', t: 'Gérer un stock' },
      { v: 'salaries', t: 'Gérer des salariés : congés, plannings' },
      { v: 'logiciels', t: 'Relier le CRM à vos autres logiciels' },
      { v: 'site', t: 'Un site internet ou une boutique' },
      { v: 'rien', t: 'Rien de tout cela', seul: true },
    ],
  },
  {
    id: 'assistant', titre: 'Aimeriez-vous demander à un assistant « qui me doit de l’argent ? » ?', type: 'unique',
    choix: [
      { v: 'souvent', t: 'Oui, souvent' },
      { v: 'parfois', t: 'De temps en temps' },
      { v: 'non', t: 'Non' },
    ],
  },
];

/** Les étapes du questionnaire : toujours les mêmes, quelles que soient les réponses. */
export const ETAPES: readonly Question[] = QUESTIONS.filter((q) => !q.sous);
/** La précision à ouvrir sous une question, s'il y en a une pour ces réponses. */
export const precisionDe = (q: Question, r: Reponses): Question | undefined => QUESTIONS.find((p) => p.sous === q.id && (!p.si || p.si(r)));
export const choixVisibles = (q: Question, r: Reponses): readonly Choix[] => (q.choix ?? []).filter((c) => !c.si || c.si(r));

/** Une réponse est complète : au moins un choix connu, ou un nombre entier dans les bornes. */
export function estRepondue(q: Question, r: Reponses): boolean {
  const v = r[q.id] ?? [];
  if (q.type === 'nombre') return v.length === 1 && /^\d+$/.test(v[0]) && Number(v[0]) >= PERSONNES.min && Number(v[0]) <= PERSONNES.max;
  const connus = choixVisibles(q, r).map((c) => c.v);
  const seuls = v.some((x) => q.choix?.find((c) => c.v === x)?.seul);
  return v.length > 0 && (v.length === 1 || (q.type === 'multiple' && !seuls)) && v.every((x) => connus.includes(x));
}

/** L'étape entière : la question, et sa précision quand elle est ouverte. */
export function etapeComplete(q: Question, r: Reponses): boolean {
  const p = precisionDe(q, r);
  return estRepondue(q, r) && (!p || estRepondue(p, r));
}

/** Rang de la première étape à remplir, ou -1 quand tout est répondu. */
export const premiereIncomplete = (r: Reponses): number => ETAPES.findIndex((q) => !etapeComplete(q, r));

/**
 * Les réponses qui comptent : questions visibles seulement, valeurs connues seulement (réponses reprises après rechargement
 * comprises). Rangées dans l'ordre des choix : l'ordre des clics ne change pas le conseil. Un choix « seul » cède aux autres.
 */
export function reponsesUtiles(r: Reponses): Reponses {
  const out: Reponses = {};
  for (const q of QUESTIONS) {
    if (q.si && !q.si(out)) continue;
    const v = Array.isArray(r[q.id]) ? r[q.id].filter((x) => typeof x === 'string') : [];
    if (q.type === 'nombre') {
      if (v.length) out[q.id] = v.slice(0, 1);
      continue;
    }
    const pris = choixVisibles(q, out).filter((c) => v.includes(c.v));
    const garde = pris.length > 1 ? pris.filter((c) => !c.seul) : pris;
    if (garde.length) out[q.id] = garde.map((c) => c.v);
  }
  return out;
}

/** Les besoins exprimés, les plus importants d'abord. */
export function besoinsDe(r: Reponses): Besoin[] {
  const oui = new Set<Besoin>();
  const si = (cond: boolean, b: Besoin) => { if (cond) oui.add(b); };
  si(a(r, 'facturation', 'ponctuel') || a(r, 'facturation', 'recurrent'), 'devis');
  si(a(r, 'facturation', 'recurrent'), 'recurrent');
  si(a(r, 'facturation', 'retards'), 'relances');
  si(a(r, 'contact', 'formulaire'), 'formulaire');
  si(a(r, 'contact', 'rdv'), 'rdv');
  si(a(r, 'contact', 'pipeline'), 'pipeline');
  si(a(r, 'signature', 'enligne'), 'signature');
  si(a(r, 'ia', 'correction'), 'corrections');
  si(a(r, 'commerce', 'anciens'), 'relancesClients');
  si(a(r, 'commerce', 'objectifs') && enEquipe(r), 'objectifs');
  si(a(r, 'commerce', 'auto'), 'automatisations');
  si(a(r, 'argent', 'encaisse'), 'suiviCa');
  si(a(r, 'argent', 'depenses'), 'depenses');
  si(a(r, 'argent', 'previsionnel'), 'previsionnel');
  si(a(r, 'argent', 'rapports'), 'rapports');
  si(a(r, 'compta', 'export'), 'precompta');
  si(a(r, 'perso', 'champs') && a(r, 'champs', 'dix'), 'champs10');
  si(a(r, 'perso', 'champs') && (a(r, 'champs', 'trente') || a(r, 'champs', 'plus')), 'champs30');
  si(a(r, 'perso', 'menus'), 'vocabulaire');
  si(a(r, 'perso', 'statuts'), 'statuts');
  si(a(r, 'securite', 'a2f'), 'a2f');
  si(a(r, 'securite', 'journal'), 'journal');
  si(a(r, 'reprise', 'aide'), 'reprise');
  return [...oui].sort((x, y) => BESOINS[y].points - BESOINS[x].points);
}

export interface Contexte {
  /** Volume de départ de chaque offre à un profil (catalogue). */
  bases: Record<OffrePersonnelle, number>;
  /** Offre que le catalogue propose pour ce volume et cette offre minimale (`recommended_by_features_offer`). */
  offrePour: (volume: number, minimum: OffrePersonnelle) => string;
  /** Documents IA par licence et par mois (offre Entreprise du catalogue). */
  documentsParLicence: number;
}

export interface Conseil {
  offre: OffreConseillee;
  /** Documents IA par mois retenus (offres à un profil), ou mis en commun (Entreprise). */
  volume: number;
  /** Licences (Entreprise) ; null pour une personne seule ou au-delà de 50. */
  sieges: number | null;
  /** Au-delà de 50 licences : pas de prix affiché, projet préparé avec l'agence. */
  depasse50: boolean;
  phrases: string[];
  bulle: 'conseillee' | 'possible' | 'non';
  /** Ce qu'aucune offre ne fait : mène au CRM/ERP sur mesure. */
  surMesure: string[];
  /** Site ou boutique : prestation de l'agence, hors du logiciel. */
  site: boolean;
}

const VOLUMES: Record<string, { valeur: number; texte: string }> = {
  v10: { valeur: 10, texte: 'moins de 10 devis' },
  v25: { valeur: 25, texte: '10 à 25 devis' },
  v50: { valeur: 50, texte: '26 à 50 devis' },
  v100: { valeur: 100, texte: '51 à 100 devis' },
  v200: { valeur: 150, texte: 'plus de 100 devis' },
};

const DANS: Record<string, string> = {
  batiment: 'dans le bâtiment',
  entretien: 'dans l’entretien et les espaces verts',
  immobilier: 'dans l’immobilier',
  hebergement: 'dans l’hébergement',
  restauration: 'dans la restauration et l’événementiel',
  conseil: 'dans le juridique ou le conseil',
  commerce: 'dans le commerce',
  autre: 'dans votre activité',
};

/** « dans le bâtiment », « dans le bâtiment et dans l'immobilier » ; au-delà de trois, on ne récite pas la liste. */
function metiers(activites: readonly string[]): string {
  if (activites.length > 3) return 'dans plusieurs activités';
  const connues = activites.filter((x) => x in DANS);
  return liste(connues.map((x) => (x === 'autre' && connues.length > 1 ? 'dans une autre activité' : DANS[x]))) || DANS.autre;
}

/** « a », « a et b », « a, b et c ». */
export function liste(mots: readonly string[]): string {
  if (mots.length < 2) return mots.join('');
  return `${mots.slice(0, -1).join(', ')} et ${mots[mots.length - 1]}`;
}

const textes = (b: readonly Besoin[]) => liste(b.map((x) => BESOINS[x].texte));

export function conseiller(brutes: Reponses, ctx: Contexte): Conseil {
  const r = reponsesUtiles(brutes);
  const un = (id: string) => r[id]?.[0] ?? '';
  const depasse50 = un('equipe') === 'plus50';
  const sieges = un('equipe') === 'equipe' ? Math.min(PERSONNES.max, Math.max(PERSONNES.min, Number(un('personnes')) || PERSONNES.min)) : null;
  const equipe = sieges !== null || depasse50;
  const besoins = besoinsDe(r);
  const ia = un('ia') !== 'non' && un('ia') !== '';
  const demande = VOLUMES[un('volume')] ?? VOLUMES.v10;

  const minimum = (['pilotage', 'croissance', 'essentiel'] as const).find((o) => besoins.some((b) => BESOINS[b].offre === o)) ?? 'essentiel';
  let offre: OffreConseillee = 'entreprise';
  let volume = ctx.documentsParLicence * (sieges ?? PERSONNES.max);
  if (!equipe) {
    // « De temps en temps » : le volume de départ suffit, on ne conseille pas une offre plus chère pour cela.
    const vise = Math.max(ctx.bases[minimum], ia && un('ia') !== 'parfois' ? demande.valeur : 0);
    const propose = ctx.offrePour(vise, minimum);
    const perso: OffrePersonnelle = propose in RANG && RANG[propose as OffrePersonnelle] >= RANG[minimum] ? (propose as OffrePersonnelle) : minimum;
    offre = perso;
    volume = Math.max(vise, ctx.bases[perso]);
  }

  const phrases: string[] = [];
  const dans = metiers(r.activite ?? []);

  // 1. Qui vous êtes : la règle d'équipe et de métier.
  if (depasse50) {
    phrases.push(`Vous serez plus de ${PERSONNES.max} à vous connecter ${dans} : au-delà, le nombre de licences et le prix se préparent avec nous.`);
  } else if (sieges !== null) {
    // Rien sur les modules métier : ils ne sont pas encore en vente.
    phrases.push(`Vous serez ${sieges} à vous connecter ${dans} : c’est l’offre Entreprise, un profil et des droits pour chacun.`);
  } else {
    phrases.push(`Vous travaillez seul ${dans} : un seul profil de connexion suffit, sans licence à ajouter.`);
  }

  // 2 et 3. Ce qui décide de l'offre, puis ce qui vient avec.
  let autres: Besoin[] = [];
  if (equipe) {
    const premiers = besoins.slice(0, 3);
    autres = besoins.slice(3, 7);
    phrases.push(premiers.length
      ? `L’offre Entreprise reprend tout le contenu de Pilotage, dont ce qui vous permet de ${textes(premiers)}.`
      : 'L’offre Entreprise reprend tout le contenu de Pilotage.');
  } else {
    const perso = offre as OffrePersonnelle;
    const decisifs = besoins.filter((b) => BESOINS[b].offre === perso);
    autres = besoins.filter((b) => !decisifs.includes(b)).slice(0, 4);
    if (RANG[perso] > RANG[minimum]) {
      phrases.push(`Pour votre volume de devis, ${NOMS[perso]} est l’offre proposée, et elle comprend ce que vous demandez.`);
    } else if (perso === 'essentiel') {
      phrases.push(besoins.length
        ? `Tout ce que vous demandez est déjà dans l’Essentiel : ${textes(besoins)}.`
        : 'Vos réponses ne demandent rien au-delà de l’Essentiel.');
      autres = [];
    } else {
      phrases.push(`Vous voulez ${textes(decisifs.slice(0, 3))} : c’est ${NOMS[perso]} qui le permet.`);
    }
  }
  if (autres.length) phrases.push(`Vous aurez aussi de quoi ${textes(autres)}.`);

  // 4. Le volume de devis et l'IA.
  if (depasse50) {
    phrases.push(`Avec ${demande.texte} par mois, les documents d’IA sont comptés par licence et mis en commun.`);
  } else if (sieges !== null) {
    phrases.push(ia
      ? `Vos ${sieges} licences donnent ${volume} documents d’IA par mois, mis en commun, pour ${demande.texte}.`
      : `Vos ${demande.texte} par mois s’écrivent à la main sans limite ; les ${volume} documents d’IA restent à disposition de l’équipe.`);
  } else if (!ia) {
    phrases.push(`Vous écrivez vous-même vos devis, ${demande.texte} par mois : à la main, ils sont illimités.`);
  } else if (un('ia') === 'parfois') {
    phrases.push(`Sur vos ${demande.texte} par mois, l’IA en préparera une partie : ${volume} documents par mois, que vous pouvez augmenter, et le reste à la main sans limite.`);
  } else {
    const corrige = un('ia') === 'correction';
    // Quand l'offre comprend plus que la demande, on le dit comme une marge.
    phrases.push(volume > demande.valeur
      ? `Pour vos ${demande.texte} par mois avec l’IA, ${NOMS[offre]} comprend déjà ${volume} documents par mois : vous avez de la marge.${corrige ? ' L’IA vous aide à corriger chaque devis trois fois au plus.' : ''}`
      : `Avec ${demande.texte} par mois préparés par l’IA, nous retenons ${volume} documents par mois${corrige ? ', avec au plus trois corrections par devis' : ''}.`);
  }

  // 5. D'où vous partez.
  const papier = a(r, 'clients', 'papier'), tableur = a(r, 'clients', 'tableur'), logiciel = a(r, 'clients', 'logiciel');
  /** Les endroits d'où l'on part, dans les mots de la phrase. */
  const departs = (p: string, t: string, l: string) => liste([papier ? p : '', tableur ? t : '', logiciel ? l : ''].filter(Boolean));
  if (un('reprise') === 'aide') {
    phrases.push(`Pour reprendre ${liste([tableur ? 'vos tableurs' : '', logiciel ? 'les données de votre logiciel' : ''].filter(Boolean))}, notre aide est offerte avec ${equipe ? 'Entreprise' : NOMS[offre]}, sur étude de vos fichiers.${papier ? ' Ce qui est sur papier se ressaisit vite : la fiche d’un client professionnel se remplit à partir de son SIREN.' : ''}`);
  } else if (papier && !tableur && !logiciel) {
    phrases.push('Vous partez du papier : la fiche d’un client professionnel se remplit à partir de son SIREN.');
  } else if (a(r, 'clients', 'demarrage')) {
    phrases.push('Vous démarrez : la vue du jour et les rappels du matin vous montrent quoi faire en premier.');
  } else if (un('reprise') === 'neuf') {
    phrases.push(`Vous quittez ${departs('le papier', 'le tableur', 'votre logiciel')} et repartez de zéro : chaque client professionnel se remplit à partir de son SIREN.`);
  } else {
    phrases.push(`Vous venez ${departs('du papier', 'd’un tableur', 'd’un autre logiciel')} : en rassemblant vos fiches, les doublons vous sont signalés.`);
  }

  // 6. Ce qui ne change pas.
  const surPapier = a(r, 'signature', 'papier');
  const habitudes = [
    // Papier et en ligne à la fois : la signature en ligne s'ajoute, elle ne remplace rien.
    surPapier && a(r, 'signature', 'enligne') ? 'ceux de vos clients qui signent sur papier peuvent continuer' : surPapier ? 'vos clients signent sur papier' : a(r, 'signature', 'sans') ? 'vos devis partent sans signature' : '',
    un('compta') === 'moi' ? 'vous tenez vous-même vos comptes' : un('compta') === 'comptable' ? 'votre comptable garde la main' : '',
    a(r, 'contact', 'bouche') ? 'vos clients arrivent par le téléphone et le bouche-à-oreille' : '',
  ].filter(Boolean);
  if (habitudes.length) phrases.push(`Rien à changer à vos habitudes : ${liste(habitudes)}.`);

  const surMesure = [
    a(r, 'ailleurs', 'stock') ? 'la gestion d’un stock' : '',
    a(r, 'ailleurs', 'salaries') ? 'la gestion des salariés' : '',
    a(r, 'ailleurs', 'logiciels') ? 'la liaison avec vos autres logiciels' : '',
    a(r, 'perso', 'champs') && a(r, 'champs', 'plus') ? 'plus de 30 informations par fiche' : '',
    depasse50 ? `plus de ${PERSONNES.max} licences` : '',
  ].filter(Boolean);

  return {
    offre,
    volume,
    sieges,
    depasse50,
    phrases: phrases.slice(0, 6),
    bulle: un('assistant') === 'souvent' ? 'conseillee' : un('assistant') === 'parfois' ? 'possible' : 'non',
    surMesure,
    site: a(r, 'ailleurs', 'site'),
  };
}
