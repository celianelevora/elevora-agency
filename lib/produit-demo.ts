/**
 * Données et libellés des démonstrations manipulables des pages du produit (S15). Tout est fictif et le même
 * que dans la scène d'ouverture (Atelier Brindeval, Les Épis Dorés). Montants en centimes, écrits par
 * formatEuros à l'affichage : aucun prix du logiciel ici, seulement les montants inventés des écrans.
 * Fonctions montrées : uniquement celles du comparatif et de la FAQ (lib/elevora-crm/copy.ts).
 */
import { selonOuverture } from './elevora-crm/ouverture';

export const DEMO = {
  /** Les trois fins de la phrase de présentation : chacune ouvre son écran. */
  choix: [
    { vue: 'clients', texte: 'vos clients' },
    { vue: 'devis', texte: 'vos devis' },
    { vue: 'factures', texte: 'vos factures' },
  ] as const,
  indice: 'Touchez un mot de la phrase : l’écran change. Tout se manipule.',
  recommencer: 'Recommencer',
  fictif: 'Écran de démonstration, entreprise et clients inventés.',
  chargement: 'Chargement de la démonstration…',
  societe: 'Atelier Brindeval',
  personne: 'Claire Vaubrun',
  role: 'Admin',
};

export type Vue = (typeof DEMO.choix)[number]['vue'];

export interface Client {
  id: string;
  nom: string;
  statut: string;
  ton: 'vert' | 'bleu' | 'gris';
  adresse: string;
  siren: string;
  contact: string;
  histoire: { quand: string; quoi: string }[];
  taches: string[];
  documents: DocumentClient[];
}

export interface DocumentClient {
  numero: string;
  genre: 'devis' | 'facture';
  objet: string;
  ttcCents: number;
  etat: string;
  ton: 'vert' | 'bleu' | 'gris' | 'rouge';
  /** Ce qui reste à encaisser sur cette facture. */
  du?: boolean;
}

export const CLIENTS: Client[] = [
  {
    id: 'epis', nom: 'Les Épis Dorés', statut: 'Client', ton: 'vert', adresse: '3 place du Marché imaginaire, 44000 Nantes', siren: '999 001 204', contact: 'Nadia Courtil',
    histoire: [
      { quand: '21 janv.', quoi: 'Facture FA-2027-008 envoyée' },
      { quand: '8 janv.', quoi: 'Devis DEV-2027-031 accepté' },
      { quand: '4 janv.', quoi: 'Demande reçue : façade de vitrine' },
    ],
    taches: ['Confirmer la date de pose', 'Envoyer les photos à Théo'],
    documents: [
      { numero: 'FA-2027-008', genre: 'facture', objet: 'Façade de vitrine', ttcCents: 162000, etat: 'En attente', ton: 'bleu', du: true },
      { numero: 'DEV-2027-031', genre: 'devis', objet: 'Façade de vitrine', ttcCents: 162000, etat: 'Accepté', ton: 'vert' },
    ],
  },
  {
    id: 'orvaline', nom: 'Librairie Orvaline', statut: 'Client', ton: 'vert', adresse: '12 rue des Carnets Inventés, 44600 Saint-Nazaire', siren: '999 002 318', contact: 'Marc Ollivier',
    histoire: [
      { quand: '18 janv.', quoi: 'Appel : agencement de la boutique' },
      { quand: '11 janv.', quoi: 'Facture FA-2027-006 payée' },
    ],
    taches: ['Préparer le métré'],
    documents: [
      { numero: 'FA-2027-006', genre: 'facture', objet: 'Agencement de la boutique', ttcCents: 288000, etat: 'Payée', ton: 'vert' },
      { numero: 'DEV-2027-026', genre: 'devis', objet: 'Agencement de la boutique', ttcCents: 288000, etat: 'Accepté', ton: 'vert' },
    ],
  },
  {
    id: 'lunorel', nom: 'Café Lunorel', statut: 'Client', ton: 'vert', adresse: '8 allée des Tasses, 44000 Nantes', siren: '999 003 422', contact: 'Inès Berthou',
    histoire: [
      { quand: '12 janv.', quoi: 'Devis comptoir et étagères envoyé' },
      { quand: '5 janv.', quoi: 'Formulaire de contact reçu' },
    ],
    taches: ['Relancer le devis', 'Proposer un rendez-vous'],
    documents: [
      { numero: 'FA-2027-007', genre: 'facture', objet: 'Tablettes en chêne', ttcCents: 62400, etat: 'En retard', ton: 'rouge', du: true },
      { numero: 'DEV-2027-029', genre: 'devis', objet: 'Comptoir et étagères', ttcCents: 318000, etat: 'Envoyé', ton: 'bleu' },
    ],
  },
  {
    id: 'marsonval', nom: 'Hôtel Marsonval', statut: 'Prospect', ton: 'bleu', adresse: '21 quai des Lanternes, 44000 Nantes', siren: '999 005 648', contact: 'Paul Ménard',
    histoire: [
      { quand: '19 janv.', quoi: 'Devis mobilier des chambres envoyé' },
      { quand: '7 janv.', quoi: 'Visite sur place' },
    ],
    taches: ['Relancer le devis'],
    documents: [{ numero: 'DEV-2027-033', genre: 'devis', objet: 'Mobilier des chambres', ttcCents: 2940000, etat: 'Envoyé', ton: 'bleu' }],
  },
  {
    id: 'castelune', nom: 'Pharmacie Castelune', statut: 'Prospect', ton: 'bleu', adresse: '4 rue du Sablier, 44100 Nantes', siren: '999 006 754', contact: 'Élise Caradec',
    histoire: [{ quand: '15 janv.', quoi: 'Formulaire de contact reçu' }],
    taches: ['Fixer la visite'],
    documents: [],
  },
];

/** Remplissage par SIREN (fiche inventée, jamais une vraie entreprise). */
export const SIREN_DEMO = { siren: '999 004 536', nom: 'Fleuriste Pervanche', adresse: '2 venelle des Pivoines, 44000 Nantes' };

export interface Ligne {
  id: number;
  texte: string;
  detail: string;
  qte: number;
  puCents: number;
}

export const LIGNES_IA: Ligne[] = [
  { id: 1, texte: 'Façade de vitrine', detail: 'Fabrication sur mesure, chêne et verre', qte: 1, puCents: 90000 },
  { id: 2, texte: 'Pose sur place', detail: 'Deux personnes, une demi-journée', qte: 1, puCents: 45000 },
  { id: 3, texte: 'Finition huilée', detail: 'Deux couches, teinte naturelle', qte: 1, puCents: 12000 },
];

export const LIGNES_MAIN: Omit<Ligne, 'id'>[] = [
  { texte: 'Dépose de l’ancienne façade', detail: 'Évacuation comprise', qte: 1, puCents: 18000 },
  { texte: 'Déplacement', detail: 'Aller et retour', qte: 1, puCents: 4500 },
  { texte: 'Poignée en laiton', detail: 'Fournie et posée', qte: 2, puCents: 3500 },
];

export interface FactureDemo {
  numero: string;
  client: string;
  ttcCents: number;
  etat: 'payee' | 'retard' | 'attente';
  echeance: string;
}

export const FACTURES: FactureDemo[] = [
  { numero: 'FA-2027-008', client: 'Les Épis Dorés', ttcCents: 162000, etat: 'attente', echeance: '13/02/2027' },
  { numero: 'FA-2027-007', client: 'Café Lunorel', ttcCents: 62400, etat: 'retard', echeance: '09/01/2027' },
  { numero: 'FA-2027-006', client: 'Librairie Orvaline', ttcCents: 288000, etat: 'payee', echeance: '10/02/2027' },
];

export const MENTIONS_DEMO = [
  { cle: 'numero', texte: 'Numérotation continue' },
  { cle: 'siren', texte: 'SIREN de votre client' },
  { cle: 'tva', texte: 'Taux de TVA' },
  { cle: 'echeance', texte: 'Échéance et pénalités' },
] as const;
export type CleMention = (typeof MENTIONS_DEMO)[number]['cle'];

export const ECRANS = {
  clients: {
    famille: 'Commercial',
    titre: 'Prospects / Clients',
    nouveau: 'Nouveau client',
    siren: 'SIREN',
    remplir: 'Remplir par SIREN',
    sirenErreur: 'Un SIREN compte 9 chiffres.',
    sirenAide: 'Démonstration : tapez 9 chiffres, la fiche se remplit avec une entreprise inventée.',
    histoire: 'Historique',
    note: 'Noter un échange',
    noteExemple: 'Appel : souhaite une pose en mars',
    noter: 'Noter',
    noteErreur: 'Écrivez l’échange avant de l’ajouter.',
    maintenant: 'à l’instant',
    taches: 'Tâches',
    fait: '{n} sur {total}',
    liste: 'Choisir un client',
    chercher: 'Rechercher un client',
    introuvable: 'Aucune fiche à ce nom.',
    effacer: 'Effacer la recherche',
    acceptes: 'Devis acceptés',
    facture: 'Facturé TTC',
    reste: 'Reste à encaisser',
    documents: 'Devis et factures',
    sansDocument: 'Aucun document pour le moment.',
    creerDevis: 'Préparer un devis',
  },
  devis: {
    famille: 'Commercial',
    titre: 'Devis DEV-2027-031',
    demande: 'Votre demande',
    demandeValeur: 'Façade de vitrine en chêne, pose comprise',
    parIA: 'Préparer le devis par IA',
    preparation: 'Préparation du devis…',
    demandeErreur: 'Décrivez la demande avant de lancer l’IA.',
    aLaMain: 'Ajouter une ligne à la main',
    vide: 'Aucune ligne pour le moment. Demandez à l’IA, ou ajoutez une ligne à la main.',
    designation: 'Désignation',
    qte: 'Qté',
    total: 'Total HT',
    moins: 'Retirer une unité : {ligne}',
    plus: 'Ajouter une unité : {ligne}',
    totalHt: 'Total HT',
    tva: 'TVA 20 %',
    ttc: 'Total TTC',
    signer: 'Faire signer en ligne',
    signerOffre: 'à partir de Croissance',
    signe: 'Signé',
    brouillon: 'Brouillon',
    aSigner: 'Signature du client',
    relire: 'Vous relisez toujours le devis avant de l’envoyer.',
  },
  factures: {
    famille: 'Comptabilité',
    titre: 'Factures',
    facture: 'Facture',
    facturé: 'Facturé TTC',
    encaisse: 'Encaissé',
    impaye: 'Impayé TTC',
    etats: { payee: 'Payée', retard: 'En retard', attente: 'À échéance' },
    echeance: 'Échéance {date}',
    client: 'Client',
    mentions: 'Mentions obligatoires',
    mentionsAide: 'Pointez une mention : elle s’éclaire sur la facture.',
    relancer: 'Envoyer une relance',
    relances: ['1re relance envoyée', '2e relance envoyée, plus ferme', '3e relance envoyée, la dernière'],
    relancesFin: 'Trois relances envoyées.',
    encaisser: 'Enregistrer le paiement',
    payeeLe: 'Paiement enregistré',
    liste: 'Choisir une facture',
  },
} as const;

/** Votre essai, jour par jour (FAQ « Comment fonctionne l'essai » et suivantes). */
/**
 * L'essai, étape par étape (retour du 23/12/2026) : ce que le visiteur a gagné à chaque moment, puis ce qui se passe
 * à la fin. Chaque étape décrit un module en vente (pipeline, devis et factures, tableau de bord). Règles de l'essai :
 * lib/produit.ts et la FAQ. Le rythme est donné en exemple, la page le dit.
 */
export const ESSAI = {
  titreDebut: 'Votre essai, ',
  titreFin: 'jour par jour',
  texte: selonOuverture('Un exemple de premier mois. Vous avancez à votre rythme, et tout ce que vous créez reste à vous.', 'À l’ouverture, voici un exemple de premier mois. Vous avancerez à votre rythme, et tout ce que vous créerez restera à vous.'),
  jour: 'Jour {n}',
  etapesLabel: 'Étapes de l’essai',
  acquis: 'Ce que vous avez déjà',
  etapes: [
    { jour: 1, titre: 'Votre compte est ouvert', texte: 'Vous l’ouvrez avec votre SIRET, sans carte bancaire. Vous êtes dans le logiciel, pas dans une démonstration.', acquis: 'Un compte à votre nom', icone: 'cadenas' },
    { jour: 3, titre: 'Vos affaires sont à leur place', texte: 'Vous notez vos clients et vos demandes en cours. Chacune a son étape, son montant et sa prochaine action.', acquis: 'Vos clients et vos affaires au même endroit', icone: 'gens' },
    { jour: 7, titre: 'Votre premier devis est parti', texte: 'Vos prestations et vos prix sont enregistrés : les devis suivants se font en quelques clics, à vos couleurs.', acquis: 'Des devis à vos couleurs, déjà envoyés', icone: 'signe' },
    { jour: 14, titre: 'Vos factures se suivent', texte: 'Le devis accepté devient une facture avec ses mentions obligatoires. Les relances de paiement partent seules.', acquis: 'Des factures conformes et des relances automatiques', icone: 'facture' },
    { jour: 25, titre: 'Vous voyez clair, vous choisissez', texte: 'Facturé, encaissé, en retard : vos chiffres sont là. Vous ajustez l’offre et les modules, gratuitement jusqu’à la fin.', acquis: 'Vos vrais chiffres pour décider', icone: 'courbe' },
  ],
  finTitre: 'Et au jour {n} ?',
  finTexte: 'La fin de l’essai ne déclenche aucun prélèvement à elle seule. C’est vous qui décidez.',
  suites: [
    {
      titre: 'Vous continuez',
      sous: 'Vous avez confirmé une offre',
      points: ['Tout reste en place : clients, devis, factures', 'L’abonnement démarre à la fin de l’essai, avec le premier paiement', 'En mensuel, vous résiliez quand vous voulez'],
    },
    {
      titre: 'Vous vous arrêtez là',
      sous: 'Vous n’avez rien confirmé',
      points: ['Aucun prélèvement, rien à résilier', 'Vous consultez et exportez vos données pendant {effacement} jours', 'Un e-mail vous prévient avant leur effacement'],
    },
  ],
} as const;

export const RECHERCHE_FAQ = {
  label: 'Chercher dans les questions',
  exemple: 'Chercher une question',
  familles: 'Familles de questions',
  toutes: 'Toutes',
  resultats: 'réponses affichées',
  vide: 'Aucune question ne correspond. La page de contact reste ouverte.',
  effacer: 'Tout afficher',
};

export const CAPTURES = {
  onglets: [
    { nom: 'Vue d’ensemble', cle: 'vue', icone: 'grille' },
    { nom: 'Prospects', cle: 'pip', icone: 'gens' },
    { nom: 'Planning', cle: 'pla', icone: 'agenda' },
    { nom: 'Factures', cle: 'fac', icone: 'facture' },
  ],
  note: 'Écrans du logiciel redessinés pour être essayés ici, avec des données fictives.',
  agrandir: 'Agrandir',
  fermer: 'Fermer',
  zoomPlus: 'Zoomer',
  zoomMoins: 'Dézoomer',
  entiere: 'Vue entière',
  precedent: 'Écran précédent',
  suivant: 'Écran suivant',
  aide: 'Glissez pour vous déplacer, molette ou double clic pour zoomer',
  aideDoigt: 'Glissez pour vous déplacer, pincez pour zoomer',
} as const;

/**
 * Les modules expliqués par le besoin (retour du 23/12/2026 : « ça fait juste peur »). Rien ne s'achète ici : ni case,
 * ni « plus », ni prix. Les noms, les phrases et la disponibilité viennent du catalogue (lib/modules-site.ts).
 */
export const BESOINS = {
  titreDebut: 'Que voulez-vous ',
  titreFin: 'simplifier ?',
  texte: 'Le logiciel se compose de modules : chacun règle un problème précis. Choisissez le vôtre pour voir ce qu’il change.',
  groupe: 'Votre besoin',
  aujourdhui: selonOuverture('Disponible aujourd’hui', 'À l’ouverture'),
  bientot: 'En préparation',
  voir: 'En détail : {famille}',
  metiers: 'Bâtiment, immobilier, traiteur : il existe aussi des modules propres à chaque métier.',
  metiersLien: 'Voir les métiers',
  liste: [
    { famille: 'V', besoin: 'Suivre mes clients', icone: 'gens', promesse: 'Plus aucune demande oubliée', texte: 'Chaque contact a sa fiche, chaque affaire son étape. Vous savez qui rappeler, et pourquoi.' },
    { famille: 'F', besoin: 'Faire mes devis et factures', icone: 'facture', promesse: 'Du devis au paiement, sans ressaisie', texte: 'Le devis accepté devient une facture, avec ses mentions obligatoires. Les relances partent seules.' },
    { famille: 'P', besoin: 'Voir mes chiffres', icone: 'courbe', promesse: 'Vous savez où vous en êtes', texte: 'Facturé, encaissé, en retard, attendu : la réponse est à l’écran, sans tableur.' },
    { famille: 'IA', besoin: 'Gagner du temps avec l’IA', icone: 'etincelle', promesse: 'L’IA prépare, vous validez', texte: 'Décrivez un besoin ou parlez au micro : le texte est prêt à relire. Rien ne part sans vous.' },
    { famille: 'I', besoin: 'Reprendre mes données', icone: 'entree', promesse: 'Vous ne repartez pas de zéro', texte: 'Importez vos fiches clients depuis Excel ou un autre outil, avec un fichier CSV.' },
    { famille: 'O', besoin: 'Organiser mes journées', icone: 'agenda', promesse: 'Chacun sait où il doit être', texte: 'Interventions, tournées, documents : ces modules arrivent. ' + selonOuverture('La sécurité renforcée est déjà là.', 'La sécurité renforcée sera là dès l’ouverture.') },
    { famille: 'RH', besoin: 'Gérer mon équipe', icone: 'equipe', promesse: 'L’équipe, sans classeur', texte: 'Cette famille est en préparation. Voici ce qu’elle contiendra.' },
  ],
} as const;

/** La facture de l'abonnement (tarifs). */
export const FACTURE = {
  voir: 'Voir le détail',
  licencesMoins: 'Une licence de moins',
  licencesPlus: 'Une licence de plus',
};

/** Les trois cartes d'offres côte à côte (retour du 23/12/2026). */
export const CARTES = {
  trio: 'Les trois offres et leur prix',
  recommande: 'Recommandé pour {n} documents',
  documents: 'documents par IA et par mois',
  adapte: 'Adapté au volume choisi',
  comprend: 'L’offre comprend',
  plus: '{base}, et en plus',
  ia: 'Devis par IA',
  suite: '{n} autres points',
  tableau: 'Comparer ligne par ligne',
};

export const TARIFS_PAGE = {
  differences: 'Voir seulement les différences',
  choisirColonne: 'Choisir {offre}',
  attente: 'Votre conseil s’affiche ici dès la première réponse.',
  chercherModule: 'Chercher un module',
  aucunModule: 'Aucun module ne correspond à cette recherche.',
  vider: 'Vider la composition',
  bon: 'Votre composition',
  reessayer: 'Réessayer le calcul',
  prixIndisponible: 'Prix à recalculer',
  unModule: '1 module choisi',
  modules: '{n} modules choisis',
};
