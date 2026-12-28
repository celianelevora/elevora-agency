/**
 * Elevora CRM — TOUS les textes de la page /elevora-crm, de la carte Tarifs et de l'encart.
 *
 * Source : livret de textes v2 du 06/12/2026 (`Elevora_H1_Livret-de-textes_v2.md`,
 * sections 1.1 à 1.8, 2.1 et 2.2), recopié au caractère près. Le livret v2 est plus
 * récent que la fiche 10 du 28/11 : c'est lui qui fait foi ici, SAUF l'essai. Décision de
 * Célian du 17/12/2026 : l’essai dure 30 jours, SANS carte bancaire, partout (le livret disait « avec
 * carte bancaire, sans débit »). Même jour : plus d'abonnement annuel affiché pour le CRM/ERP sur
 * mesure, « Transport et logistique » retiré des métiers, facture électronique « Bientôt disponible ».
 *
 * Les REMPLACEMENTS imposés par les décisions de Célian (prix hors taxes en grand et TTC en petit depuis le 24/12/2026, plus de prix ni de
 * quota d'avant le tarif par volume) viennent de la fiche 10, décisions D1 à D10, et
 * portent le commentaire `// À RELIRE`. Un texte absent du livret reste « À ÉCRIRE ».
 * Aucun montant n'est écrit ici : les nombres viennent du serveur (`{…}` remplis à l'affichage) ou de la grille v3 (`grille-v3.ts`).
 *
 * 27/12/2026, règles de prix de Célian : un seul « premier mois offert » (l'essai, 30 jours, sans carte bancaire), le bouton s'appelle
 * « Essayer gratuitement » ; un code ajoute un mois au plus ; le socle ne se prend pas seul ; Essentiel : 100 factures électroniques par mois.
 */
import type { IndividualOfferCode } from './types';
import { CODE_UN_MOIS_DE_PLUS, DUREE_ESSAI_JOURS, JOURS_EFFACEMENT_APRES_ESSAI, NOM_PRODUIT, PAGES_PRODUIT, PREMIER_MOIS_OFFERT } from '../produit';
import { formatEuros } from './format';
import { selonOuverture } from './ouverture';
import { GRILLE_V3, minimumALaCarteHtCents } from './grille-v3';

/** Fonctions « [si en service] » du livret : retirées tant qu'elles ne sont pas en service (D9). */
export const IN_SERVICE = { bank: false, googleAgenda: false, googleMeet: false } as const;
/** FAQ « Et la facture électronique ? » : texte « [tant que non branchée] ». */
export const E_INVOICING_CONNECTED = false;
/** Page « Sécurité, données et conformité » (16/12/2026). Mettre `null` pour afficher le mot sans lien. */
export const SECURITY_PAGE_URL: string | null = PAGES_PRODUIT.securite;

export const TODO = 'À ÉCRIRE';

/** Remplit `{clé}` dans un texte. */
export function fill(text: string, values: Record<string, string | number>): string {
  return text.replace(/\{(\w+)\}/g, (m, k: string) => (k in values ? String(values[k]) : m));
}

export const SEO = {
  // À RELIRE (D3) : le titre du livret dit « dès 15 € HT par mois », prix d'avant le tarif par volume.
  titleWithPrice: selonOuverture(`${NOM_PRODUIT} : devis, factures, relances dès {entryHt} HT/mois`, `${NOM_PRODUIT}, ouverture prochaine : devis et factures`),
  // À RELIRE : titre de repli quand le prix n'a pas pu être lu au moment de la construction.
  titleFallback: selonOuverture(`${NOM_PRODUIT} : devis, factures et suivi des clients`, `${NOM_PRODUIT}, ouverture prochaine : devis et factures`),
  description: selonOuverture(
    'Devis, factures conformes, relances de paiement et suivi de vos clients dans un seul CRM. Premier mois offert, sans carte bancaire.',
    'Devis, factures conformes, relances de paiement et suivi de vos clients dans un seul CRM. Ouverture prochaine, premier mois offert à l’ouverture.',
  ),
};

export const HERO = {
  eyebrow: `${NOM_PRODUIT}`, // À RELIRE : petit intitulé au-dessus du titre (nom du produit)
  title: 'Un CRM simple pour gérer vos clients, vos devis et vos factures',
  // Le même titre, coupé pour la mise en forme (fin en italique) : à garder identique à `title`.
  titleStart: 'Un CRM simple pour gérer ',
  titleEnd: 'vos clients, vos devis et vos factures',
  secondary: 'Voir les offres', // À RELIRE : bouton secondaire vers les offres (absent du livret)
  subtitle:
    `${NOM_PRODUIT} réunit le suivi de vos clients, vos devis, vos factures et vos relances de paiement. ${selonOuverture('Votre premier mois est offert', 'À l’ouverture, le premier mois sera offert')}\u00a0: ${DUREE_ESSAI_JOURS} jours, sans carte bancaire.`,
  button: 'Essayer gratuitement',
  belowButton: selonOuverture('Sans carte bancaire à l’inscription.', 'Ouverture prochaine.'),
};

export const TRUST = {
  title: `Qui est derrière ${NOM_PRODUIT}`,
  text: `Elevora est une agence numérique française basée dans la région de Nantes et Saint-Nazaire. Nous concevons des sites, des CRM et des outils de gestion sur mesure pour des artisans, des indépendants et des entreprises. ${NOM_PRODUIT} est le même savoir-faire, proposé en abonnement.`,
  guarantees: [
    selonOuverture(PREMIER_MOIS_OFFERT, `À l’ouverture : premier mois offert (${DUREE_ESSAI_JOURS} jours), sans carte bancaire`),
    // À RELIRE (D8) : le livret dit « Prix affichés hors taxes, sans frais de mise en service ».
    'Prix affichés hors taxes, avec le montant TTC à côté, sans frais de mise en service',
    'Vos données restent les vôtres et sont exportables à tout moment',
    'Une équipe qui répond : nous visons une réponse sous 2 jours ouvrés',
  ],
  payment:
    'Paiement par carte bancaire ou par prélèvement SEPA, sur la page sécurisée de notre prestataire de paiement. Elevora ne voit ni ne conserve votre numéro de carte.',
  contactBefore: 'Une question avant de vous lancer ? Écrivez-nous depuis la ',
  contactLink: 'page de contact',
  contactAfter: '.',
  links: [
    { label: 'Mentions légales', href: '/mentions-legales' },
    // 21/12/2026 : les CGV du service sont celles de l'application (`/legal/cgv`, adresse complétée par EcrmTrust), pas celles de l'agence (`/cgv`).
    { label: 'Conditions générales de vente', href: null, legal: 'cgv' },
    { label: 'Conditions générales d’utilisation', href: null, legal: 'cgu' },
    { label: 'Politique de confidentialité', href: null, legal: 'privacy' },
    { label: 'Sécurité', href: SECURITY_PAGE_URL },
  ],
  captures: [
    'La vue du jour : ce qui compte aujourd\'hui, dès l\'ouverture',
    'Un devis en quelques minutes, par IA ou à la main',
    'Vos factures et vos relances de paiement',
    'Le suivi de vos prospects, de la demande à la signature',
  ],
  capturePlaceholder: 'Capture d\'écran à ajouter',
  // S4 (20/12/2026) : vraies captures du CRM local, compte de démonstration, données 100 % fictives (public/produit/ecrans/).
  // Mêmes positions que les images ; « planning » : l'écran Calendrier, qui montre la semaine (le planning des ressources est vide en démonstration).
  ecrans: [
    { legende: 'La vue d\'ensemble : ce qui a été facturé, encaissé, et ce qui reste à faire', image: '/produit/ecrans/vue-ensemble-1440.webp' },
    { legende: 'Le suivi de vos prospects, de la demande à la signature', image: '/produit/ecrans/pipeline-1440.webp' },
    { legende: 'Votre planning : rendez-vous et tâches de la semaine, jour par jour', image: '/produit/ecrans/planning-1440.webp' },
    { legende: 'Vos factures, avec les mentions obligatoires, prêtes à envoyer', image: '/produit/ecrans/facture-1440.webp' },
  ],
  ecransNote: 'Captures du produit, avec des données fictives.',
};

export const OFFERS = {
  eyebrow: 'Les offres', // À RELIRE : petit intitulé de section
  title: 'Choisissez votre offre',
  // À RELIRE (D8) : le livret dit « Prix en euros, hors taxes. … ».
  subtitle: `${selonOuverture('Prix en euros', 'Prix à l’ouverture, en euros')} hors taxes, avec le montant TTC en dessous. Paiement mensuel sans engagement, ou annuel avec 1 mois offert.`,
  tabsLabel: 'Type d\'offre', // À RELIRE : nom accessible du choix d'onglet
  tabIndependent: 'Indépendant',
  tabEnterprise: 'Entreprise',
  periodLabel: 'Périodicité de paiement', // À RELIRE : nom accessible de la bascule
  monthly: 'Mensuel',
  yearly: 'Annuel (1 mois offert)',
  perMonth: 'par mois',
  perYear: 'par an',
  ttc: 'TTC',
  ht: 'HT',
  recommended: 'Recommandé',
  // À RELIRE (D5)
  sliderLabel: 'Volume de documents IA par mois',
  sliderValue: '{volume} documents par mois',
  sliderHelp:
    'Une offre vous donne au moins son volume de départ : choisir une offre avec un volume plus bas revient à prendre ce volume.',
  // À RELIRE (D1) : le plan donne « Plus avantageux au-dessus de X documents », qui semble inversé pour l'offre du dessous.
  thresholdAbove: selonOuverture('Disponible à partir de {x} documents', 'Proposé à partir de {x} documents'),
  thresholdBelow: 'Plus avantageux jusqu\'à {x} documents',
  // À RELIRE (D4)
  quoteCard: {
    title: 'Sur devis',
    text: 'Au-delà de {max} documents par mois, passez à l\'offre Entreprise ou demandez un devis personnalisé.',
    button: 'Demander un devis personnalisé',
  },
  belowCards: 'Devis et factures faits à la main : illimités dans les trois offres. Pas de frais de mise en service.',
  promotionsLabel: 'Promotions',
  promotions:
    selonOuverture('', 'Prévu à l’ouverture. ') + 'Chaque année, à la date anniversaire de votre abonnement, 25 % de remise sur le mois suivant en paiement mensuel, sauf si une autre remise est déjà en cours. Parrainez un confrère et gagnez des mois offerts, au prix hors taxes de votre offre : conditions dans le règlement du parrainage. ' + CODE_UN_MOIS_DE_PLUS,
  // 24/12/2026 : vérifié dans le logiciel (inscription, « Composer mon CRM »).
  aLaCarte: `Vous préférez choisir module par module ? ${selonOuverture('Vous pouvez composer votre CRM au moment de créer votre compte', 'À l’ouverture, vous pourrez composer votre CRM en créant votre compte')}. Le socle ne se prend pas seul : il faut au moins un module payant, à partir de ${formatEuros(minimumALaCarteHtCents())} HT par mois.`,
  moreBefore: 'Besoin de quelque chose en plus ? ',
  moreLink: 'Demandez un devis personnalisé',
  loading: 'Chargement des tarifs…', // À RELIRE
  unavailable: 'Les tarifs sont momentanément indisponibles.', // consigne de Célian du 09/12
  unavailableContact: 'Écrivez-nous depuis la page de contact.',
  retry: 'Réessayer', // À RELIRE
  demoBanner: 'Données d\'exemple : ces prix ne viennent pas du serveur.', // À RELIRE (mode démonstration seulement)
  opening: 'Ouverture de l\'essai…', // À RELIRE : état du bouton pendant la demande du devis
  // Lot 44 (22/12/2026) : devis indisponible au clic et lien de repli incomplet. {perte} : ce que l'inscription ne reprendra pas.
  lost: 'Votre sélection n’a pas pu être transmise. Si vous continuez, l’inscription s’ouvrira sans {perte}.', // À RELIRE
  lostContinue: 'Continuer sans ma sélection', // À RELIRE
  // S6 (20/12/2026) : serveur injoignable, la grille v3 écrite dans le site s'affiche (lib/elevora-crm/grille-v3.ts).
  // Bulle (décisions des 17 et 20/12/2026) : abonnement à part, une seule offre ; le serveur ne publie pas son prix (monthly_ht_cents nul), il vient de la grille v3 du site (lib/elevora-crm/bulle.ts).
  bulleLabel: 'Bulle, l’assistant IA',
  bulle: 'Abonnement à part : {prix} HT par mois, {questions} questions (offre « {offre} »). Paliers en option : {paliers} HT par mois.',
};

export interface IndependentCardCopy {
  code: IndividualOfferCode;
  hook: string;
  button: string;
  points: string[];
  // À RELIRE (D6) : remplace « Devis par IA : 20 / 100 / 300 documents par mois » du livret.
  volumeLine: string;
}

export const CARDS: IndependentCardCopy[] = [
  {
    code: 'essentiel',
    hook: 'Pour démarrer avec des devis et des factures conformes',
    button: 'Essayer l\'Essentiel',
    points: [
      'Clients, contacts, historique et tâches',
      'Devis, factures, avoirs et relances de paiement',
      '{volumeLine}',
      'Vue du jour et rappels du matin',
      'Fiches clients remplies à partir du SIREN',
      // 27/12/2026 : quota d'Essentiel, dit sur la carte avant l'achat. Rien n'est bloqué au-delà.
      `${GRILLE_V3.facturesElectroniques.essentielParMois} factures électroniques par mois, envoyées et reçues${E_INVOICING_CONNECTED ? '' : ' (bientôt disponible)'}`,
    ],
    volumeLine: 'Devis par IA : {n} documents par mois',
  },
  {
    code: 'croissance',
    hook: 'Pour développer votre activité et suivre vos prospects',
    button: 'Essayer Croissance',
    points: [
      'Tout l\'Essentiel',
      'Pipeline, formulaire de contact et rendez-vous en ligne',
      'Signature électronique des devis et relance des devis consultés',
      'Dépenses, factures récurrentes et filtres enregistrés',
      '{volumeLine}',
    ],
    // 21/12/2026 : l'IA aide à corriger un devis 3 fois au plus (Croissance, Pilotage, Entreprise) ; sans promettre plus.
    volumeLine: 'Devis par IA : {n} documents par mois, avec questions et corrections (3 au plus par devis)',
  },
  {
    code: 'pilotage',
    hook: 'Pour piloter votre activité et préparer votre comptabilité',
    button: 'Essayer Pilotage',
    points: [
      'Tout Croissance',
      'Prévisionnel et pilotage de votre chiffre d\'affaires',
      'Pré-comptabilité avec export pour votre comptable',
      // Ligne du livret retirée tant que la banque n'est pas en service (D9) :
      // « Connexion bancaire et rapprochement avec vos factures [si en service] »
      ...(IN_SERVICE.bank ? ['Connexion bancaire et rapprochement avec vos factures'] : []),
      'Statuts et étapes personnalisés, journal des connexions',
      // 21/12/2026 (décision de Célian) : six points ajoutés à Pilotage, sans changer son prix. À RELIRE (phrases courtes, tirées du livret des modules).
      'Automatisations : « quand ceci arrive, fais cela »',
      'Rapports d\'activité chiffrés, mois par mois',
      'Objectifs commerciaux par personne',
      'Relances commerciales et réactivation des anciens clients',
      'Sécurité renforcée : connexions et appareils',
      // I1 : import CSV ouvert dès l'ouverture ; la reprise offerte par Elevora reste sur étude (ne pas promettre davantage).
      'Reprise de vos données offerte, sur étude',
      '{volumeLine}',
    ],
    volumeLine: 'Devis par IA : {n} documents par mois',
  },
];

export const ENTERPRISE = {
  cardTitle: 'Abonnement par licence',
  hook: 'Pour les équipes, avec des rôles et des droits',
  // À RELIRE (D8, règle 15) : le livret dit « 49 € HT par licence et par mois, ou 490 € HT par licence et par an ».
  // Prix du forfait publié par le serveur (décision du 09/12 : 2 licences comprises, puis un prix par licence).
  forSeats: 'par mois pour {n} licences',
  // 21/12/2026 (décision de Célian) : l'offre Entreprise se paie aussi à l'année, avec 1 mois offert, comme les trois autres offres. À RELIRE.
  forSeatsYearly: 'par an pour {n} licences',
  extraSeat: 'puis {price} HT par licence supplémentaire au-delà de {included}', // À RELIRE
  extraSeatYearly: 'puis {price} HT par licence supplémentaire et par an, au-delà de {included}',
  perSeatMonthly: 'par licence et par mois',
  perSeatYearly: 'par licence et par an',
  // 21/12/2026 (lot 35) : le prix annuel Entreprise est affiché (publié par le serveur, ou calculé par le site comme les autres offres).
  //   Ce texte ne sert plus que si le catalogue ne donne aucun total pour le nombre de licences choisi. À RELIRE.
  yearlyMissing: 'Le prix annuel de ce nombre de licences n\'est pas disponible pour le moment : le prix mensuel est affiché dans l\'onglet « Mensuel ».',
  minimum: 'Minimum : 2 licences',
  seatsLabel: 'Nombre de licences', // À RELIRE (D5)
  points: [
    'Tout le contenu de l\'offre Pilotage',
    'Rôles patron, manager et employé, avec droits réglables',
    'Un dossier, un client ou une tâche attribué à une personne',
    'Un CRM adapté à votre métier, parmi neuf',
    // À RELIRE (D8) : le livret dit « 300 documents IA par mois et par licence, mis en commun ».
    '{docs} documents IA par mois et par licence, mis en commun',
  ],
  button: 'Essayer gratuitement',
  note: 'Une licence correspond à une personne qui a un profil de connexion. Un indépendant n\'a qu\'un profil : dès que plusieurs personnes utilisent le CRM, l\'offre Entreprise s\'applique.',
  custom: {
    title: 'CRM/ERP sur mesure',
    // 20/12/2026 : un projet de l'agence ne se vend plus « sur devis » ; il commence par « Démarrer un projet ». (« Sur devis » reste pour la carte du configurateur au-delà du volume maximum : vrai devis du SaaS.)
    text: `Votre besoin dépasse ${NOM_PRODUIT} ? Elevora conçoit un CRM/ERP sur mesure : démarrez un projet avec l’agence.`,
    button: 'Démarrer un projet',
  },
  tradesTitle: 'Les neuf métiers de l\'offre Entreprise',
  trades: [
    'Maçonnerie et gros œuvre',
    'Électricité, plomberie, chauffage',
    'Menuiserie, charpente, couverture',
    'Entretien et espaces verts',
    'Agences immobilières',
    'Campings et hébergements',
    'Restauration et événementiel',
    'Cabinets juridiques et conseil',
    'Commerce de proximité',
  ],
  tradesOther: 'Autre métier : CRM entreprise de base.',
};

type Cell = string;
export const TABLE = {
  eyebrow: 'Comparatif', // À RELIRE : petit intitulé de section
  title: 'Tableau comparatif', // À RELIRE : le livret n'a pas de titre pour le tableau
  regionLabel: 'Tableau comparatif des offres Essentiel, Croissance et Pilotage', // À RELIRE : nom accessible
  head: ['Fonction', 'Essentiel', 'Croissance', 'Pilotage'],
  // À RELIRE (D6) : la ligne « Devis par IA, par mois » du livret (20 / 100 / 300 documents) devient le volume de départ.
  aiRowLabel: 'Devis par IA, par mois',
  aiRowCell: 'À partir de {n} documents',
  rows: [
    ['Clients, contacts, historique, tâches, recherche, export complet', 'Oui', 'Oui', 'Oui'],
    ['Fiches remplies à partir du SIREN, détection des doublons', 'Oui', 'Oui', 'Oui'],
    ['Vue du jour et rappels du matin', 'Oui', 'Oui', 'Oui'],
    ['Devis, factures conformes, avoirs, numérotation continue', 'Oui', 'Oui', 'Oui'],
    ['Relances de paiement progressives', 'Oui', 'Oui', 'Oui'],
    [`Factures électroniques, envoyées et reçues${E_INVOICING_CONNECTED ? '' : ' (bientôt disponible)'}`, `${GRILLE_V3.facturesElectroniques.essentielParMois} par mois`, 'Oui', 'Oui'],
    ['Droits RGPD intégrés et double authentification', 'Oui', 'Oui', 'Oui'],
    ['Logo, couleurs, nom et modèles de documents à votre image', 'Oui', 'Oui', 'Oui'],
    ['Vue du chiffre d\'affaires', 'Facturé, encaissé, impayé', 'Et devisé, dépenses', 'Et prévisionnel, pilotage'],
    ['{aiRow}', '', '', ''],
    ['Questions et corrections IA d\'un devis (3 corrections au plus), synthèse de besoin', 'Non', 'Oui', 'Oui'],
    ['Pipeline, origine du prospect, formulaire de contact, rendez-vous en ligne', 'Non', 'Oui', 'Oui'],
    ...(IN_SERVICE.googleAgenda ? [['Agenda Google', 'Non', 'Oui', 'Oui']] : []),
    ['Devis consulté et relance, signature électronique des devis', 'Non', 'Oui', 'Oui'],
    ['Dépenses, filtres enregistrés, factures récurrentes', 'Non', 'Oui', 'Oui'],
    ['Menus et vocabulaire renommables', 'Non', 'Oui', 'Oui'],
    ['Champs personnalisés', 'Non', 'Jusqu\'à 10', 'Jusqu\'à 30'],
    ['Statuts et étapes personnalisés', 'Non', 'Non', 'Oui'],
    ['Pré-comptabilité avec export CSV pour le comptable', 'Non', 'Non', 'Oui'],
    ...(IN_SERVICE.bank ? [['Connexion bancaire et rapprochement avec les factures', 'Non', 'Non', 'Oui']] : []),
    ...(IN_SERVICE.googleMeet ? [['Réunion Meet transformée en tâches, rapports d\'activité chiffrés', 'Non', 'Non', 'Oui']] : []),
    ['Journal des connexions, limite d\'appareils', 'Non', 'Non', 'Oui'],
    // 21/12/2026 (décision de Célian) : lignes des six points ajoutés à Pilotage (À RELIRE).
    ['Automatisations (déclencheur, condition, action, journal)', 'Non', 'Non', 'Oui'],
    ['Rapports d\'activité chiffrés, mensuels et annuels', 'Non', 'Non', 'Oui'],
    ['Objectifs commerciaux par personne, réalisé et écart', 'Non', 'Non', 'Oui'],
    ['Relances commerciales et réactivation des anciens clients', 'Non', 'Non', 'Oui'],
    ['Sécurité renforcée : consulter les connexions, limiter les sessions par membre', 'Non', 'Non', 'Oui'],
    ['Reprise de vos données offerte, sur étude', 'Non', 'Non', 'Oui'],
  ] as Cell[][],
  notes: [
    'Les devis et factures faits à la main sont illimités dans les trois offres. Le devis par IA est un choix : vous pouvez le désactiver.',
    `Factures électroniques en Essentiel : au-delà de ${GRILLE_V3.facturesElectroniques.essentielParMois} dans le mois, rien n’est bloqué ; chaque facture envoyée en plus coûte ${formatEuros(GRILLE_V3.facturesElectroniques.supplementHtCents)} HT, ${formatEuros(GRILLE_V3.facturesElectroniques.plafondMensuelHtCents)} HT par mois au maximum.`,
    // 21/12/2026 (décision de Célian) : seul le devis généré compte dans le volume ; 3 corrections par l'IA au plus ; la main sans limite.
    'Seul le devis généré par l\'IA compte dans le volume mensuel. Avec Croissance et Pilotage, l\'IA vous aide à corriger un devis 3 fois au plus ; vous pouvez toujours le modifier à la main, sans limite.',
    ...(IN_SERVICE.googleMeet ? ['La réunion Meet demande un compte Google Workspace de votre côté.'] : []),
    'Sur la facture électronique, voir la question qui lui est consacrée dans la FAQ.',
  ],
};

/** Le questionnaire détaillé (retour du 24/12/2026). Les questions et les phrases sont dans questionnaire-long.ts. À RELIRE. */
export const QUIZ_LONG = {
  titre: 'Un conseil plus précis',
  intro: '14 questions à cocher, environ 3 minutes. Aucune donnée personnelle demandée ; vos réponses restent dans cet onglet.',
  ouvrir: 'Répondre au questionnaire détaillé',
  avancement: 'Question {n} sur {total}',
  /** Lu par les lecteurs d'écran quand une précision s'ouvre sous la question. */
  precision: 'Une précision s’ouvre sous cette question : {titre}',
  precedent: 'Précédent',
  suivant: 'Suivant',
  voir: 'Voir mon offre',
  modifier: 'Modifier mes réponses',
  recommencer: 'Recommencer',
  resultat: 'Votre résultat',
  bulle: { conseillee: 'Bulle, l’assistant IA : conseillée pour vous', possible: 'Bulle, l’assistant IA : à ajouter si vous voulez' },
  surMesure: 'Aucune offre ne couvre ceci : {quoi}. Un projet sur mesure avec l’agence le permet.',
  site: 'Le site internet ou la boutique est un travail de l’agence, à part de l’abonnement.',
  siteLien: 'Voir les tarifs de l’agence',
  voirEntreprise: 'Voir l’offre Entreprise en détail',
};

export const QUIZ = {
  eyebrow: 'Quelle offre pour moi ?', // titre du livret, repris en intitulé
  title: 'Quelle offre pour moi ?',
  intro: 'Trois questions pour vous conseiller. C\'est un conseil : vous restez libre de choisir.',
  yes: 'Oui',
  no: 'Non',
  conseil: 'Nous vous conseillons',
  questions: [
    'Je veux suivre mes prospects (pipeline, formulaire de contact, prise de rendez-vous en ligne)',
    'Je veux suivre mes dépenses, faire signer mes devis en ligne ou facturer en récurrence',
    IN_SERVICE.bank
      ? 'Je veux relier ma banque, prévoir ma trésorerie ou préparer ma comptabilité'
      : 'Je veux prévoir ma trésorerie ou préparer ma comptabilité',
  ],
  /** Offre minimum demandée par un « Oui » (plan v3, 2.2 ; compte rendu du 08/12). */
  offerIfYes: ['croissance', 'croissance', 'pilotage'] as IndividualOfferCode[],
  phrases: {
    essentiel: 'Nous vous conseillons Essentiel. Il couvre vos clients, vos devis, vos factures et vos relances de paiement.',
    croissance:
      'Nous vous conseillons Croissance. Elle ajoute le suivi de vos prospects, la signature électronique des devis, les dépenses et les factures récurrentes.',
    // Fragment « la connexion bancaire [si en service] » retiré (D8, D9).
    pilotage: IN_SERVICE.bank
      ? 'Nous vous conseillons Pilotage. Il ajoute la pré-comptabilité, la connexion bancaire et le pilotage de votre activité.'
      : 'Nous vous conseillons Pilotage. Il ajoute la pré-comptabilité et le pilotage de votre activité.',
  } as Record<string, string>,
  // Livret v2 tel quel : l'inscription reprend désormais l'offre du devis signé (reçu `#devis=`), la phrase est donc juste.
  below: selonOuverture('Votre essai s\'ouvrira sur cette offre. Vous pourrez en changer à tout moment pendant l\'essai.', 'Ce conseil vaudra à l’ouverture. Vous pourrez changer d’offre pendant l’essai.'),
  button: 'Essayer gratuitement',
  // À RELIRE : libellés du récapitulatif du devis du serveur (absents du livret).
  summaryTitle: 'Votre sélection',
  summaryOffer: '{offer}, {volume} documents par mois',
  summaryHt: 'Total HT par mois',
  summaryVat: 'TVA',
  summaryTtc: 'Total TTC par mois',
  summaryLoading: 'Calcul du prix…',
  summaryError: 'Le prix de cette sélection n\'a pas pu être calculé.',
  volumeMoved: 'Le curseur est passé à {volume} documents par mois, le volume de départ de cette offre.',
};

export const COMPOSER = {
  // Aucun texte du livret pour la composition module par module : emplacements visibles.
  eyebrow: 'À la carte', // À RELIRE
  // 21/12/2026 (lot 30) : textes écrits à la place des marqueurs « À ÉCRIRE » visibles sur le site, sans aucun montant (les prix viennent du serveur). À RELIRE.
  title: 'Composez votre CRM module par module',
  intro: `Vous ne prenez que les modules dont vous avez besoin : un socle, puis chaque module à son prix, avec une remise par tranche à mesure que vous en ajoutez. Le socle ne se prend pas seul : au moins un module payant, à partir de ${formatEuros(minimumALaCarteHtCents())} HT par mois. Le total s'affiche aussitôt.`,
  legend: 'Modules', // À RELIRE : nom accessible de la liste de cases à cocher
  perMonth: 'HT par mois', // À RELIRE
  usage: 'Facturé à l\'usage', // À RELIRE
  subscription: 'Abonnement à part', // Bulle (IA5) : jamais ajouté au prix de la composition
  free: 'Gratuit', // À RELIRE
  core: 'Socle', // À RELIRE : ligne du socle dans le devis
  extraSeats: 'Licences supplémentaires', // À RELIRE
  discount: 'remise {rate}', // À RELIRE
  usageTitle: 'Fonctions d\'IA, à part', // À RELIRE
  empty: 'Cochez au moins un module payant pour voir le prix : le socle ne se prend pas seul.', // À RELIRE
  // 27/12/2026 : même phrase que le serveur (`modules.paid_module_choose`), affichée tant qu'aucun module payant n'est choisi.
  paidRequired: 'Ajoutez au moins un module payant : le socle et les modules gratuits ne se prennent pas seuls.',
  button: 'Essayer gratuitement',
  videoButton: 'Voir la vidéo', // fenêtre de la vidéo d'un module (28/12/2026)
  videoClose: 'Fermer',
};

export interface FaqEntry {
  q: string;
  a: string;
}
export interface FaqGroup {
  title: string;
  items: FaqEntry[];
}

export const FAQ_TITLE = 'Questions fréquentes'; // À RELIRE : le livret n'a pas de titre pour la FAQ
export const FAQ: FaqGroup[] = [
  {
    title: 'Prix',
    items: [
      // À RELIRE (D8) : remplace « Les prix sont-ils hors taxes ? ».
      {
        q: 'Les prix incluent-ils la TVA ?',
        a: 'Les prix sont affichés hors taxes (HT), avec le montant toutes taxes comprises (TTC) en plus petit à côté. La TVA s\'ajoute donc au prix HT : sur votre facture, elle figure sur une ligne séparée.',
      },
      { q: 'Y a-t-il des frais de mise en service ?', a: `Non. ${NOM_PRODUIT} n'a pas de frais de mise en service.` },
      // À RELIRE (D8) : réponse sans les prix d'avant le tarif par volume.
      { q: 'Quel est l\'avantage du paiement annuel ?', a: 'Vous payez 11 mois au lieu de 12, quel que soit le volume choisi. Il en va de même pour l\'offre Entreprise, quel que soit le nombre de licences.' },
      {
        q: 'Puis-je prendre le socle seul ?',
        a: `Non. À la carte, le socle, c’est-à-dire la base du logiciel, ne se prend pas seul : il faut au moins un module payant, soit ${formatEuros(minimumALaCarteHtCents())} HT par mois au minimum. Les modules gratuits ou payés à part ne comptent pas.`,
      },
      {
        q: 'La visio est-elle comprise ?',
        a: `${IN_SERVICE.googleMeet ? 'Le lien Google Meet d’un rendez-vous est compris avec l’agenda, sans supplément.' : 'Le lien Google Meet d’un rendez-vous sera compris avec l’agenda, sans supplément (bientôt disponible).'} Deux options payantes sont bientôt disponibles, pas encore en vente. Le compte rendu d’une réunion Google Meet (résumé et tâches) : ${formatEuros(GRILLE_V3.visio.compteRenduHtCents)} HT par mois, avec un compte Google Workspace qui transcrit les réunions. La visio intégrée au logiciel : ${formatEuros(GRILLE_V3.visio.integreeHtCents)} HT par mois avec ${GRILLE_V3.visio.heuresIncluses} heures, puis ${formatEuros(GRILLE_V3.visio.heureSupHtCents)} HT de l’heure.`,
      },
      {
        q: 'Quelles promotions existent ?',
        a: 'Chaque année, à la date anniversaire de votre abonnement, vous avez 25 % de remise sur le mois suivant en paiement mensuel, sauf si une autre remise est déjà en cours à ce moment-là. Vous pouvez aussi parrainer un confrère et gagner des mois offerts, au prix hors taxes de votre offre : le règlement du parrainage détaille les conditions. ' + CODE_UN_MOIS_DE_PLUS + ' Un seul code est utilisable à la fois.',
      },
      // À RELIRE (D8) : réponse sans les quotas d'avant le tarif par volume.
      {
        q: 'Les devis et les factures sont-ils limités ?',
        a: 'Les devis et factures faits à la main sont illimités dans les trois offres. Le devis par IA a un volume mensuel, que vous choisissez avec le curseur à partir du volume de départ de l\'offre. Seul le devis généré compte dans ce volume. Avec Croissance, Pilotage et Entreprise, l\'IA vous aide à corriger un devis 3 fois au plus ; vous pouvez toujours le modifier à la main, sans limite. Quand le volume est atteint, le CRM vous le dit et vous propose de l\'augmenter. Le volume repart le mois suivant.',
      },
    ],
  },
  {
    title: 'Essai et engagement',
    items: [
      {
        q: 'Comment fonctionne l\'essai ?',
        a: `${selonOuverture('Vous créez votre compte avec votre SIRET, sans carte bancaire. Votre premier mois est offert', 'À l’ouverture, vous créerez votre compte avec votre SIRET, sans carte bancaire. Votre premier mois sera offert')} : ${DUREE_ESSAI_JOURS} jours pour utiliser ${NOM_PRODUIT}. ${selonOuverture('Vous pouvez', 'Vous pourrez')} changer d’offre ou de modules gratuitement pendant ce mois. ${CODE_UN_MOIS_DE_PLUS}`,
      },
      {
        q: 'Que se passe-t-il à la fin de l\'essai si je ne choisis pas d\'offre ?',
        a: `Si vous avez confirmé une offre, votre abonnement démarre à la fin de l’essai avec le premier paiement. Sans abonnement, votre compte passe en lecture seule à la fin de l’essai : vous pouvez toujours consulter et exporter vos données. Il est ensuite effacé ${JOURS_EFFACEMENT_APRES_ESSAI} jours après la fin de l’essai, et un e-mail de rappel vous prévient avant. La fin de l’essai ne déclenche aucun prélèvement.`,
      },
      {
        q: 'Y a-t-il un engagement ?',
        a: 'En paiement mensuel, vous résiliez quand vous voulez : la résiliation prend effet à la fin du mois payé. En paiement annuel, elle prend effet à la fin de l\'année payée.',
      },
      {
        q: 'Puis-je changer d\'offre ?',
        a: 'Oui. Pour passer à une offre supérieure, les nouvelles fonctions sont disponibles tout de suite et vous payez la différence au prorata du temps restant. Pour passer à une offre inférieure, le changement prend effet à la prochaine échéance, sans remboursement.',
      },
      {
        q: 'Quels moyens de paiement acceptez-vous ?',
        a: 'La carte bancaire et le prélèvement SEPA, sur une page sécurisée de notre prestataire de paiement. Un prélèvement SEPA est confirmé en 6 jours ouvrés au plus ; votre accès s\'ouvre dès que le mandat est signé.',
      },
      {
        q: 'Puis-je me rétracter ?',
        a: 'Oui. Vous disposez de 14 jours à partir de votre premier paiement pour vous rétracter, et nous vous remboursons ce paiement. Le premier mois offert n\'est pas un paiement : pendant ce mois, vous pouvez simplement résilier, sans frais. Écrivez-nous depuis votre espace compte.',
      },
    ],
  },
  {
    title: 'Données et sécurité',
    items: [
      {
        q: 'À qui appartiennent mes données\u00a0?',
        a: `À vous. Le contenu que vous mettez dans ${NOM_PRODUIT} (clients, devis, factures, notes) reste votre propriété. Nous ne l'utilisons que pour fournir le service : jamais pour entraîner une IA, faire de la prospection ou le vendre. Vous pouvez l'exporter en entier à tout moment, même en lecture seule.`,
      },
      {
        q: 'Où sont hébergées mes données\u00a0?',
        a: `La base de données est hébergée à Paris, dans l'Union européenne. Vos fichiers et les copies de sauvegarde sont hébergés en Suisse. Pour fonctionner, ${NOM_PRODUIT} utilise aussi des prestataires pour le paiement, l'envoi d'e-mails et l'IA, dont certains sont hors de Suisse : la page Sécurité en donne la liste.`,
      },
      {
        q: 'Mes données sont-elles séparées de celles des autres clients ?',
        a: 'Oui. Chaque compte est isolé des autres par des règles d\'accès dans la base de données, contrôlées par des tests automatiques avant chaque mise en ligne.',
      },
      { q: 'La connexion est-elle protégée ?', a: 'Oui. La double authentification est incluse dans toutes les offres.' },
      {
        q: 'Que fait l\'IA de mes données ?',
        a: 'L\'IA prépare vos devis et, avec Bulle (en abonnement à part), répond à vos questions à partir des données que vous avez le droit de voir. Avant l\'envoi, les noms, adresses, e-mails et téléphones de vos fiches sont remplacés par des repères : si ce masquage échoue, rien ne part. Un nom ou une adresse absents de vos fiches partent tels quels, évitez d\'en écrire. Vous relisez toujours avant d\'envoyer, et vous pouvez désactiver l\'IA dans vos réglages sans changer le prix de votre offre.',
      },
      {
        q: 'Puis-je suivre des dossiers médicaux ou des patients ?',
        a: `Non. ${NOM_PRODUIT} n'est pas prévu pour stocker des données de santé, qui demandent un hébergement certifié.`,
      },
    ],
  },
  {
    title: 'Facture électronique et comptabilité',
    items: [
      {
        q: 'Mes factures sont-elles conformes\u00a0?',
        a: 'Vos factures portent les mentions obligatoires : numérotation continue, SIREN de votre client, plusieurs taux de TVA sur une même facture, catégorie d\'opération, option pour la TVA sur les débits et adresse de livraison si elle diffère. Si vous êtes en franchise en base de TVA, vos factures sont établies sans TVA, avec la mention prévue.',
      },
      {
        q: 'Et la facture électronique ?',
        // Décision du 17/12/2026 et consigne SUPER PDP du 16/12/2026 : le fonctionnement réel de la plateforme partenaire
        // (activation par l'abonné lui-même chez SUPER PDP, réception proposée et non imposée, données dans l'Union européenne).
        a: (E_INVOICING_CONNECTED
          ? `Depuis le 1er septembre 2026, toutes les entreprises doivent pouvoir recevoir des factures électroniques ; à partir du 1er septembre 2027, les PME et les micro-entreprises devront aussi les émettre. ${NOM_PRODUIT} prépare et envoie les vôtres par SUPER PDP, une plateforme agréée, qui héberge les données dans l'Union européenne. Vous l'activez une fois, en une dizaine de minutes : le représentant légal de l'entreprise crée son compte chez SUPER PDP et vérifie son identité, puis revient dans ${NOM_PRODUIT}. Si vous avez déjà une plateforme pour recevoir les factures de vos fournisseurs, elle ne change pas ; sinon, vous pouvez les recevoir chez SUPER PDP. Ensuite, l'état de chaque facture s'affiche en clair : envoyée, reçue, refusée avec le motif, encaissée.`
          : `Bientôt disponible. Depuis le 1er septembre 2026, toutes les entreprises doivent pouvoir recevoir des factures électroniques ; à partir du 1er septembre 2027, les PME et les micro-entreprises devront aussi les émettre. ${NOM_PRODUIT} prépare déjà vos factures avec les mentions obligatoires et un format structuré. L'envoi passera par SUPER PDP, une plateforme agréée, qui héberge les données dans l'Union européenne : le représentant légal de l'entreprise l'activera en une dizaine de minutes, et la réception de vos factures fournisseurs chez SUPER PDP vous sera proposée si vous n'avez pas déjà de plateforme. Le module n'est pas vendu tant que ce raccordement n'est pas en service.`)
          + ` L’offre Essentiel ${E_INVOICING_CONNECTED ? 'comprend' : 'comprendra'} ${GRILLE_V3.facturesElectroniques.essentielParMois} factures électroniques par mois, envoyées et reçues ; au-delà, rien n’est bloqué : ${formatEuros(GRILLE_V3.facturesElectroniques.supplementHtCents)} HT par facture envoyée en plus, ${formatEuros(GRILLE_V3.facturesElectroniques.plafondMensuelHtCents)} HT par mois au maximum.`,
      },
      {
        q: `${NOM_PRODUIT} remplace-t-il mon comptable ?`,
        a: `Non. Dans l'offre Pilotage, la pré-comptabilité produit un export CSV pour votre comptable. ${NOM_PRODUIT} ne garantit pas la conformité comptable.`,
      },
    ],
  },
  {
    title: 'Offre Entreprise',
    items: [
      { q: 'Qu\'est-ce qu\'une licence ?', a: 'Une licence correspond à une personne qui a un profil de connexion. Vos clients et contacts enregistrés ne comptent pas.' },
      {
        q: 'Pourquoi deux licences au minimum\u00a0?',
        a: 'Un indépendant n\'a qu\'un profil de connexion. Dès que plusieurs personnes utilisent le CRM, l\'offre Entreprise apporte les rôles et les droits.',
      },
      {
        q: 'Quelle différence avec un CRM/ERP sur mesure ?',
        a: `${NOM_PRODUIT} est un abonnement : il est loué et ses fonctions sont les mêmes pour tous les clients. Un CRM/ERP sur mesure est conçu pour votre besoin : vous démarrez un projet avec l’agence.`,
      },
    ],
  },
  {
    title: 'Résiliation',
    items: [
      {
        q: 'Comment résilier ?',
        a: 'En un clic depuis votre espace compte. La résiliation prend effet à la fin de la période déjà payée : vous gardez l\'accès normal jusqu\'à cette date, sans remboursement de la période commencée, sauf si vous vous rétractez dans les 14 jours suivant votre premier paiement (le premier mois offert n\'est pas un paiement).',
      },
      {
        q: 'Que deviennent mes données ?',
        a: `Après la fin de la période payée, votre compte passe en lecture seule pendant 30 jours : vous pouvez consulter et exporter toutes vos données. Ensuite, le CRM est fermé, mais vous pouvez encore exporter vos données ou choisir une offre depuis votre espace compte. Vos données sont supprimées définitivement 90 jours après la fin de la période payée, et nous vous prévenons par e-mail à 30, 60 et 83 jours.`,
      },
      {
        q: 'Que se passe-t-il si un paiement est refusé ?',
        a: `Vous gardez l'accès normal pendant 7 jours, avec des relances par e-mail. Ensuite le compte passe en lecture seule pendant 30 jours, avec export complet. Sans régularisation, le CRM est ensuite fermé : vous pouvez encore exporter vos données ou choisir une offre depuis votre espace compte. Les données sont supprimées définitivement 90 jours après le premier échec de paiement.`,
      },
    ],
  },
  {
    title: 'Aide',
    items: [
      {
        q: 'Comment obtenir de l\'aide ?',
        a: 'Depuis votre espace compte, vous écrivez à notre équipe et vous suivez votre demande. Nous visons une réponse sous 2 jours ouvrés. Une fonction vous manque ? Notez-la : nous gardons chaque suggestion, sans promesse de délai. Un besoin plus large peut passer par un devis personnalisé.',
      },
    ],
  },
];

export const FINAL = {
  title: selonOuverture(`Prêt à essayer ${NOM_PRODUIT} ?`, `${NOM_PRODUIT}, ouverture prochaine`),
  button: 'Essayer gratuitement',
  belowButton: selonOuverture('Sans carte bancaire à l’inscription. Vous pouvez confirmer votre offre pendant l’essai.', 'Écrivez-nous depuis la page de contact pour être prévenu de l’ouverture.'),
};

/** Livret 2.1 : carte sur la page Tarifs. */
export const TARIF_CARD = {
  title: `${NOM_PRODUIT}`,
  // À RELIRE (fiche 11, D1) : le livret dit « Le CRM en abonnement, dès 15 € HT par mois. »
  hookBefore: 'Le CRM en abonnement, dès ',
  hookAfter: selonOuverture(' par mois.', ' par mois, à l’ouverture.'),
  hookFallback: selonOuverture('Le CRM en abonnement.', 'Le CRM en abonnement, ouverture prochaine.'), // À RELIRE : repli si le prix n'a pas pu être lu
  text: selonOuverture('Devis, factures conformes et relances de paiement. Premier mois offert, sans carte bancaire.', 'Devis, factures conformes et relances de paiement. Ouverture prochaine\u00a0: le premier mois sera offert, sans carte bancaire.'),
  button: `Découvrir ${NOM_PRODUIT}`,
};

/** Livret 2.2 : menu et encart sur la page du CRM/ERP sur mesure. */
export const CROSS_LINK = {
  text: selonOuverture(`Besoin plus simple et immédiat ? Découvrez ${NOM_PRODUIT}`, `Besoin plus simple ? Découvrez ${NOM_PRODUIT}, ouverture prochaine`),
  link: `Découvrir ${NOM_PRODUIT}`,
  menu: `${NOM_PRODUIT}`,
};
