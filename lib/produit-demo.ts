/**
 * Données et libellés des démonstrations manipulables des pages du produit (S15). Tout est fictif et le même
 * que dans la scène d'ouverture (Atelier Brindeval, Les Épis Dorés). Montants en centimes, écrits par
 * formatEuros à l'affichage : aucun prix du logiciel ici, seulement les montants inventés des écrans.
 * Fonctions montrées : uniquement celles du comparatif et de la FAQ (lib/elevora-crm/copy.ts).
 */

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
  histoire: { quand: string; quoi: string }[];
  taches: string[];
}

export const CLIENTS: Client[] = [
  {
    id: 'epis', nom: 'Les Épis Dorés', statut: 'Client', ton: 'vert', adresse: '3 place du Marché imaginaire, 44000 Nantes', siren: '999 001 204',
    histoire: [
      { quand: '21 janv.', quoi: 'Facture FA-2027-008 envoyée' },
      { quand: '8 janv.', quoi: 'Devis DEV-2027-031 accepté' },
      { quand: '4 janv.', quoi: 'Demande reçue : façade de vitrine' },
    ],
    taches: ['Confirmer la date de pose', 'Envoyer les photos à Théo'],
  },
  {
    id: 'orvaline', nom: 'Librairie Orvaline', statut: 'Client', ton: 'vert', adresse: '12 rue des Carnets Inventés, 44600 Saint-Nazaire', siren: '999 002 318',
    histoire: [
      { quand: '18 janv.', quoi: 'Appel : agencement de la boutique' },
      { quand: '11 janv.', quoi: 'Facture FA-2027-006 payée' },
    ],
    taches: ['Préparer le métré'],
  },
  {
    id: 'lunorel', nom: 'Café Lunorel', statut: 'Prospect', ton: 'bleu', adresse: '8 allée des Tasses, 44000 Nantes', siren: '999 003 422',
    histoire: [
      { quand: '12 janv.', quoi: 'Devis comptoir et étagères envoyé' },
      { quand: '5 janv.', quoi: 'Formulaire de contact reçu' },
    ],
    taches: ['Relancer le devis', 'Proposer un rendez-vous'],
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
export const ESSAI = {
  titre: 'Votre essai, jour par jour',
  curseur: 'Jour depuis l’inscription',
  jour: 'Jour {n}',
  confirme: 'J’ai confirmé une offre pendant l’essai',
  droits: { creer: 'Créer des devis et des factures', consulter: 'Consulter vos données', exporter: 'Exporter vos données' },
  phases: {
    essai: { etat: 'Essai gratuit', detail: 'Sans carte bancaire. Vous pouvez changer d’offre ou de modules gratuitement.' },
    abonne: { etat: 'Abonnement en cours', detail: 'Il démarre à la fin de l’essai, avec le premier paiement. La fin de l’essai seule ne déclenche aucun prélèvement.' },
    lecture: { etat: 'Lecture seule', detail: 'Aucun prélèvement. Un e-mail de rappel vous prévient avant l’effacement.' },
    efface: { etat: 'Compte effacé', detail: 'Sans abonnement, les données sont effacées après la période de lecture seule.' },
  },
};

export const RECHERCHE_FAQ = {
  label: 'Chercher dans les questions',
  exemple: 'Chercher une question',
  familles: 'Familles de questions',
  toutes: 'Toutes',
  resultats: 'réponses affichées',
  vide: 'Aucune question ne correspond. La page de contact reste ouverte.',
  effacer: 'Tout afficher',
};

export const CAPTURES = { agrandir: 'Agrandir', reduire: 'Vue entière' };

/** Le menu qui grandit (modules). */
export const MENU_MODULES = {
  titre: 'Mes modules',
  compte: '{n} modules dans votre menu',
  compteUn: '1 module dans votre menu',
  vide: 'Votre menu est vide : ajoutez un module.',
  familles: 'Familles de modules',
  ajouter: 'Ajouter {nom} à mon menu',
};

/** La facture de l'abonnement (tarifs). */
export const FACTURE = {
  titre: 'Votre abonnement',
  choisir: 'Choisissez une offre',
  inclus: 'Compris dans {offre}',
  ht: 'Total HT',
  tva: 'TVA',
  ttc: 'Total TTC {unite}',
  voir: 'Voir le détail',
  licencesMoins: 'Une licence de moins',
  licencesPlus: 'Une licence de plus',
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
  unModule: '1 module choisi',
  modules: '{n} modules choisis',
};
