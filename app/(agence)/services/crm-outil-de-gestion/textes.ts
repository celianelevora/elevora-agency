/**
 * Les mots de la page « CRM/ERP sur mesure », dans l'ordre de lecture : ce que c'est et pour qui ; ce que ça contient et
 * comment ça se passe ; combien ça coûte et comment commencer. Ce sont ceux de la page d'avant le 25/12/2026, rangés
 * autrement. Rien d'inventé : ni client, ni chiffre, ni avis.
 */

import { selonOuverture } from '@/lib/elevora-crm/ouverture';

const DISCUTER = { href: '/contact', texte: 'Discuter de mon outil' } as const;
const METHODE = { href: '/methode', texte: 'Voir la méthode' } as const;

export const OUVERTURE = {
  titre: ['L’outil qui vous va.', 'Pas l’inverse.'],
  chapeau: 'Un CRM/ERP sur mesure\u00a0: clients, facturation, RH, extranet, outil métier. On développe l’outil dont votre entreprise a vraiment besoin, pour centraliser, automatiser et enfin tout maîtriser.',
  action: DISCUTER,
  lien: METHODE,
  ecran: 'Exemple d’outil de gestion pour un atelier de menuiserie\u00a0: chiffres de l’année, journée de l’équipe, affaires en cours et espace client.',
  legende: 'Écran d’exemple, entreprise et clients inventés.',
} as const;

export const CONSTAT = {
  titre: ['Quand votre façon de travailler ne rentre pas dans', 'un outil standard.'],
  texte: 'Pas un logiciel tout prêt en abonnement\u00a0: un outil construit pour vous, après un audit de votre besoin.',
  points: [
    { titre: 'Un audit d’abord', texte: 'On étudie votre façon de travailler avant de construire quoi que ce soit.' },
    { titre: 'Les pages utiles', texte: 'Seulement les pages dont vous avez besoin, à votre direction artistique.' },
    { titre: 'Un échange direct', texte: 'Vous échangez directement avec ceux qui conçoivent votre outil.' },
  ],
} as const;

export const MODULES = {
  titre: ['Tout ce qui vous fait', 'gagner du temps.'],
  modules: [
    { titre: 'CRM & clients', texte: 'Pipeline, relances, historique. Conçu pour votre cycle de vente.' },
    { titre: 'Facturation', texte: 'Devis, factures, impayés, export comptable (FEC).' },
    { titre: 'RH', texte: 'Salariés, congés, notes de frais, plannings.' },
    { titre: 'Planning & ops', texte: 'Interventions, chantiers, ordres de service. Mobile inclus.' },
    { titre: 'Extranet client', texte: 'Un espace privé\u00a0: suivi, documents, factures, support.' },
  ],
  gros: {
    titre: 'Et votre outil métier',
    texte: 'Un besoin que rien ne couvre\u00a0? On part de zéro avec vous. Sur mesure, et évolutif.',
    legende: 'Ici, une menuiserie. Avant chaque pose, tout l’atelier voit qui fait quoi, pour quel jour, et ce qui manque encore. Écran d’exemple, entreprise et clients inventés.',
  },
  ecran: 'Exemple de module sur mesure, le carnet d’atelier d’une menuiserie. Chantier\u00a0: la façade de vitrine de la boulangerie Les Épis Dorés, pose le lundi 18 janvier. Pour chaque pièce, qui la fait, pour quel jour et où elle en est\u00a0: 14 pièces prêtes sur 19. Il manque les trois vitrages, livrés jeudi, et les charnières, à commander aujourd’hui.',
} as const;

export const ETAPES = {
  titre: ['Livré en 6 à 12 semaines,', 'module par module.'],
  etapes: [
    { titre: 'Audit préalable', texte: 'Audit et cadrage de vos process, puis un devis ferme.' },
    { titre: 'Maquettes', texte: 'Vous validez les maquettes avant la première ligne de code.' },
    { titre: 'Développement', texte: 'Vos modules sont développés sur mesure et livrés un par un, avec un tableau de bord de pilotage.' },
    { titre: 'Mise en route', texte: 'Vos données sont migrées, vos équipes formées, puis on vous suit pendant 30 jours.' },
  ],
  lien: METHODE,
} as const;

export const COMPARAISON = {
  titre: ['En abonnement,', 'ou sur mesure.'],
  colonnes: ['En abonnement', 'Sur mesure Elevora'],
  lignes: [
    { critere: 'Le périmètre', autre: 'Des fonctions et des modules prêts à l’emploi', nous: 'Seulement les pages dont vous avez besoin' },
    { critere: 'Vos données', autre: 'Exportables à tout moment', nous: 'Une base de données dédiée' },
    { critere: 'Les évolutions', autre: 'Au fil des versions du produit', nous: 'Au vôtre, quand vous voulez' },
    { critere: 'La propriété', autre: 'Un service en abonnement', nous: 'Code source cédé après paiement intégral' },
  ],
} as const;

export const RAISONS = {
  titre: 'Trois raisons de passer au sur-mesure.',
  raisons: [
    { titre: 'Pensé pour votre métier', texte: 'On part de vos process réels. L’outil épouse votre façon de travailler, pas l’inverse.' },
    { titre: 'Vous décidez ce qu’il fait', texte: 'Chaque écran, chaque champ, chaque automatisation répond à un besoin que vous avez validé.' },
    {
      titre: 'Le code et les données vous appartiennent',
      texte: 'Après paiement intégral du prix, les droits sur le code source vous sont cédés. La base de données est un projet dédié\u00a0; les copies et les fichiers sont en Suisse. Si vous nous quittez, le code source et les accès vous sont remis sur votre demande.',
    },
  ],
} as const;

/** Trois vrais écrans d'Elevora CRM (compte de démonstration), un par raison. Les cadres sont dans l'image du mur. */
export const GALERIE = {
  vues: [
    'L’agenda du jour dans Elevora CRM\u00a0: la semaine, et les trois premières tâches de la journée.',
    'Trois cartes du pipeline d’Elevora CRM\u00a0: une mission par étape, avec le client et le montant.',
    'Une facture dans Elevora CRM\u00a0: le client, la ligne, le total hors taxes et toutes taxes comprises.',
  ],
  legende: 'Détails d’Elevora CRM, notre logiciel, redessinés en grand. Entreprise et clients inventés.',
} as const;

export const PRIX = {
  titre: ['Un outil à vous,', 'un budget cadré.'],
  /** « À partir de » : plus de fourchette (Célian, 26/12/2026). Même montant que la page Tarifs et que l'accueil. */
  ht: 5000,
  precision: selonOuverture('Si Elevora CRM, notre logiciel en abonnement, répond déjà à vos besoins, on vous le dit avant tout devis.', 'Si Elevora CRM, notre logiciel en abonnement (ouverture prochaine), couvre vos besoins, on vous le dit avant tout devis.'),
  notes: {
    titre: 'Comment on le fixe',
    points: [
      'Le tarif dépend des modules et du périmètre. On le cadre ensemble, puis devis ferme.',
      '30\u00a0% à la signature, le solde à la livraison, sauf autre échéancier prévu au devis.',
    ],
  },
  /** Les CGV (article 10) ajoutent un abonnement annuel pour l'hébergement et la maintenance, que Célian a choisi le 17/12
   *  de ne pas afficher ici : ne jamais écrire « tout est compris » ni compter l'hébergement dans cette liste. */
  compris: {
    titre: 'Compris dans le projet',
    points: [
      'Audit et cadrage de vos process', 'Maquettes validées avant le code', 'Modules développés sur mesure',
      'Tableau de bord de pilotage', 'Migration de vos données',
      'Code source remis, selon nos CGV', 'Formation de vos équipes', 'Suivi 30 jours',
    ],
  },
  action: DISCUTER,
} as const;

export const QUESTIONS = {
  titre: 'Les questions qu’on nous pose le plus.',
  questions: [
    { question: 'Comment se passe le paiement\u00a0?', answer: 'On cadre le projet ensemble, puis on établit un devis ferme. Par défaut, 30\u00a0% à la signature du devis et le solde à la livraison\u00a0; le devis peut prévoir un autre échéancier.' },
    { question: 'Sur mesure ou abonnement\u00a0?', answer: 'Le sur-mesure quand votre façon de travailler ne rentre pas dans un outil standard\u00a0: seulement les pages utiles, après un audit. ' + selonOuverture('L’abonnement quand vous voulez commencer tout de suite avec des fonctions prêtes à l’emploi.', 'L’abonnement, à son ouverture, pour des fonctions prêtes à l’emploi.') },
    { question: 'Et mes données existantes\u00a0?', answer: 'On les migre depuis vos tableurs ou votre ancien outil. Rien ne se perd\u00a0: vous démarrez avec votre historique déjà en place.' },
    { question: 'Si j’ai besoin d’une évolution plus tard\u00a0?', answer: 'On l’ajoute quand vous voulez, à votre rythme. Après paiement intégral du prix, vous gardez le droit de modifier l’outil et de le faire maintenir par le prestataire de votre choix.' },
  ],
} as const;

export const FIN = {
  titre: ['Un outil qui vous ressemble,', 'ça se construit.'],
  texte: 'Premier échange gratuit. Racontez-nous comment vous travaillez aujourd’hui, on vous donne un premier chiffrage sous 5 jours, puis on audite votre besoin.',
  action: DISCUTER,
  lien: METHODE,
  courriel: 'contact@elevora-agency.com',
  lieu: 'Nantes, France',
} as const;
