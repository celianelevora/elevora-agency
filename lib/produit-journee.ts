/**
 * Page Modules (refonte du 23/12/2026) : la journée de travail et les textes du catalogue.
 * Chaque moment montre un module EN VENTE : la page retire d'elle-même un moment dont le module ne le serait plus.
 * Ce que dit un moment vient des puces du module (lib/modules-produit.ts), rien de plus. Entreprise, clients et
 * montants inventés, les mêmes que dans la scène d'ouverture ; montants en centimes, écrits par formatEuros.
 */
import { selonOuverture } from './elevora-crm/ouverture';

export const PAGE_MODULES = {
  titreDebut: 'Les modules, ',
  titreFin: 'au fil de votre journée',
  intro: 'Le logiciel est fait de pièces. Chacune règle un problème précis de votre journée, et vous ne gardez que celles qui vous servent.',
  chercher: 'Trouver mon module',
  suivre: 'Suivre une journée',
  vueLabel: 'Le logiciel démonté : cinq modules au-dessus de leur place dans l’écran',
  fictif: 'Écrans de démonstration, entreprise et clients inventés.',
  jourDebut: 'De 8 h à 18 h, ',
  jourFin: 'ce qu’ils changent',
  jourTexte: selonOuverture('La journée d’un atelier de menuiserie, avec des modules que vous pouvez utiliser dès maintenant.', 'La journée d’un atelier de menuiserie, avec des modules proposés à l’ouverture.'),
  aussi: 'Et sans que vous y pensiez',
  aussiTexte: selonOuverture('Disponibles aussi, ces modules travaillent en arrière-plan ou quand vous le demandez.', 'Aussi à l’ouverture : ces modules travaillent en arrière-plan ou quand vous le demandez.'),
  aussiMetiers: 'Les modules de votre métier sont sur sa page.',
  aussiMetiersLien: 'Voir les métiers',
  catalogueDebut: 'Trouvez ',
  catalogueFin: 'le vôtre',
  catalogueTexte: 'Tapez un mot de votre métier, ou choisissez une famille.',
  champ: 'Chercher un module',
  exemple: 'facture, planning, chantier…',
  dispo: selonOuverture('Seulement ce qui est disponible', 'Seulement ce qui sera à l’ouverture'),
  general: 'Pour toutes les entreprises',
  metier: 'Pour un métier précis',
  familleLabel: 'Famille',
  resultats: '{n} modules',
  resultat: '1 module',
  aucun: 'Aucun module ne correspond. Essayez un autre mot, ou affichez tout.',
  tout: 'Tout afficher',
  voirJournee: 'Le voir dans la journée, à {heure}',
  detail: 'Ce qu’il fait',
  module: 'Module',
} as const;

export interface Moment {
  /** Nom de l'écran (components/produit/modules/EcransJour.tsx). */
  ecran: 'chiffres' | 'demande' | 'agenda' | 'devis' | 'signature' | 'facture' | 'depense' | 'pipeline';
  heure: string;
  /** Minutes depuis minuit : aiguilles de l'horloge. */
  minutes: number;
  titre: string;
  texte: string;
  /** Codes des modules à l'écran, le premier commande la présence du moment. */
  modules: string[];
  /** Entrée du menu du logiciel allumée pendant ce moment. */
  menu: string;
}

export const MOMENTS: Moment[] = [
  { ecran: 'chiffres', heure: '8 h 00', minutes: 480, menu: 'Vue d’ensemble', modules: ['P1'], titre: 'Un café, et vous savez où vous en êtes', texte: 'Ce qui est facturé, ce qui est encaissé, ce qui manque encore. La réponse est à l’écran, sans ouvrir un tableur.' },
  { ecran: 'demande', heure: '8 h 20', minutes: 500, menu: 'Prospects / Clients', modules: ['V2'], titre: 'Une demande est arrivée cette nuit', texte: 'Quelqu’un a rempli le formulaire de votre site. Sa fiche existe déjà, et la personne qui s’en occupe est prévenue.' },
  { ecran: 'agenda', heure: '9 h 30', minutes: 570, menu: 'Calendrier', modules: ['V3'], titre: 'Un rendez-vous pris sans vous appeler', texte: 'Votre client a choisi un créneau libre en ligne. L’agenda s’est rempli seul, et un rappel partira avant la visite.' },
  { ecran: 'devis', heure: '11 h 00', minutes: 660, menu: 'Devis', modules: ['IA1', 'IA3'], titre: 'Vous dictez, le devis se prépare', texte: 'Vous décrivez le travail à voix haute. L’IA propose les lignes, le logiciel calcule les totaux et la TVA. Vous relisez avant tout envoi.' },
  { ecran: 'signature', heure: '14 h 10', minutes: 850, menu: 'Devis', modules: ['V4'], titre: 'Le client ouvre le devis, puis signe', texte: 'Vous voyez quand il le consulte. Il signe en ligne, le document se fige et la preuve se télécharge.' },
  { ecran: 'facture', heure: '15 h 00', minutes: 900, menu: 'Factures', modules: ['F1'], titre: 'La facture part, les relances suivent', texte: 'Numéro, mentions obligatoires, TVA : tout est en place. Si un paiement tarde, la relance s’envoie automatiquement.' },
  { ecran: 'depense', heure: '16 h 40', minutes: 1000, menu: 'Dépenses', modules: ['F4'], titre: 'Le ticket ne traîne plus dans le camion', texte: 'La dépense est notée avec son justificatif, sa catégorie et sa TVA récupérable. Elle vous attend le jour du comptable.' },
  { ecran: 'pipeline', heure: '18 h 00', minutes: 1080, menu: 'Pipeline', modules: ['V1', 'P2'], titre: 'Vous fermez en sachant ce qui vient', texte: 'Chaque affaire a son étape et sa probabilité. Le logiciel en tire ce qui devrait rentrer, et quand.' },
];

/** Menu du logiciel, dans l'ordre de la barre latérale. */
export const MENU_JOUR = [
  { groupe: 'Pilotage', couleur: '#8fb0ea', liens: [['grille', 'Vue d’ensemble'], ['agenda', 'Calendrier']] },
  { groupe: 'Commercial', couleur: '#5cc9a7', liens: [['gens', 'Prospects / Clients'], ['courbe', 'Pipeline']] },
  { groupe: 'Comptabilité', couleur: '#d3b0e8', liens: [['signe', 'Devis'], ['facture', 'Factures'], ['entree', 'Dépenses']] },
] as const;

/** Une phrase par famille générale. Les familles de métier reprennent la phrase de leur page (METIERS_TEXTES). */
export const FAMILLES_TEXTES: Record<string, string> = {
  V: 'De la première demande à la signature, sans perdre personne en route.',
  F: 'Du devis au paiement, sans ressaisie, avec les mentions obligatoires.',
  P: 'Vos chiffres à jour, sans tableur.',
  O: 'Les personnes, les passages et les documents, à leur place.',
  RH: 'Les dossiers, les heures et les absences de votre équipe.',
  IA: 'L’IA prépare, vous relisez, vous décidez.',
  I: 'Le logiciel avec vos fichiers et vos autres outils.',
};

export const JOUR = {
  mois: [
    { nom: 'août', facture: 46, encaisse: 40 },
    { nom: 'sept.', facture: 58, encaisse: 52 },
    { nom: 'oct.', facture: 51, encaisse: 49 },
    { nom: 'nov.', facture: 72, encaisse: 60 },
    { nom: 'déc.', facture: 64, encaisse: 58 },
    { nom: 'janv.', facture: 88, encaisse: 50 },
  ],
  devise: 3420000,
  transforme: '3 devis sur 5 acceptés',
  jours: ['Lun. 18', 'Mar. 19', 'Mer. 20', 'Jeu. 21', 'Ven. 22'],
  heures: ['9 h', '10 h', '11 h', '12 h', '13 h', '14 h', '15 h', '16 h'],
  rdv: [
    { jour: 0, debut: 0, duree: 2, nom: 'Pose', client: 'Les Épis Dorés', ton: 'bleu' },
    { jour: 1, debut: 5, duree: 2, nom: 'Métré', client: 'Librairie Orvaline', ton: 'vert' },
    { jour: 3, debut: 1, duree: 3, nom: 'Atelier', client: 'Façade en chêne', ton: 'bleu' },
    { jour: 4, debut: 4, duree: 2, nom: 'Point devis', client: 'Hôtel Marsonval', ton: 'vert' },
  ],
  nouveau: { jour: 2, debut: 1, duree: 2, nom: 'Visite', client: 'Pharmacie Castelune' },
  dictee: 'Façade de vitrine en chêne, pose comprise, finition huilée.',
  suivi: [
    { quand: '11 h 20', quoi: 'Devis envoyé' },
    { quand: '13 h 52', quoi: 'Devis ouvert par le client' },
    { quand: '14 h 10', quoi: 'Signé, document figé' },
  ],
  depense: { marchand: 'Quincaillerie du Ponant', lignes: [['Vis inox, boîte de 200', 1890], ['Charnières laiton, 4', 2360], ['Huile dure, 1 L', 3150]] as [string, number][], categorie: 'Fournitures', tvaCents: 1233, totalCents: 7400 },
  affaires: [
    { etape: 'Contact pris', cartes: [['Pharmacie Castelune', 'Agencement', 540000, 20]] },
    { etape: 'Proposition', cartes: [['Hôtel Marsonval', 'Mobilier des chambres', 2940000, 50]] },
    { etape: 'Devis envoyé', cartes: [['Café Lunorel', 'Comptoir et étagères', 318000, 70]] },
    { etape: 'Gagnée', cartes: [['Les Épis Dorés', 'Façade de vitrine', 162000, 100]] },
  ] as { etape: string; cartes: [string, string, number, number][] }[],
} as const;

/** Somme pondérée des affaires en cours (montant × probabilité, sans la colonne « Gagnée »), comme le prévisionnel du logiciel. */
export const attenduCents = () => JOUR.affaires.slice(0, -1).reduce((t, c) => t + c.cartes.reduce((s, a) => s + (a[2] * a[3]) / 100, 0), 0);
