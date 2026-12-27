/**
 * Les mots de la page « Site e-commerce », dans l'ordre de lecture. Ce sont ceux de la page d'avant le 26/12/2026 ; seuls changent
 * le prix (hors taxes en grand, toutes taxes comprises à côté) et le titre de la liste (« Ce que le prix comprend », à la place de
 * « Tout est compris », promesse trop large), par décision du 26/12/2026, et six mots de métier passés en français simple. Rien d'inventé : ni client, ni chiffre, ni avis.
 */
const LANCER = { href: '/contact', texte: 'Lancer ma boutique' } as const;

export const OUVERTURE = {
  titre: ['Vendez en ligne.', 'Vraiment.'],
  chapeau: 'Une boutique sur mesure pensée pour vendre, fidéliser et grandir. Une boutique à votre nom, pensée pour votre marque.',
  action: LANCER,
  lien: { href: '/methode', texte: 'Voir la méthode' },
  mentions: ['Stripe', 'Stocks & commandes', 'À partir de 1\u00a0700\u00a0€\u00a0HT'],
  complement: { avant: 'Un complément de notre métier principal\u00a0:', href: '/services/crm-outil-de-gestion', texte: 'le CRM/ERP sur mesure' },
} as const;

export const POUR_QUI = {
  titre: ['Pour celles et ceux qui veulent', 'vendre', 'à leur façon.'],
  texte: 'Trois profils, une même envie\u00a0: posséder leur boutique de bout en bout.',
  profils: [
    { mot: 'Histoire', titre: 'Créateurs & marques', texte: 'Vous fabriquez, vous créez, vous vendez. Votre boutique doit raconter votre histoire autant que vendre vos produits.' },
    { mot: 'Indépendance', titre: 'Commerces physiques', texte: 'Vous voulez vendre en ligne depuis votre propre boutique, à votre nom.' },
    { mot: 'Solidité', titre: 'Marques en croissance', texte: 'Votre catalogue s’étend, vos volumes augmentent. On construit une base technique qui suit votre rythme sans casser.' },
  ],
} as const;

export const CONTROLE = {
  titre: ['Une boutique à votre nom, sous votre', 'contrôle.'],
  /** Sous chaque chiffre, sa petite jauge : dix parts sur dix pour un pourcentage, sept jours pour « 24/7 ». */
  chiffres: [
    { valeur: '0\u00a0%', legende: 'de commission Elevora sur vos ventes', cases: 10, pleines: 0 },
    { valeur: '100\u00a0%', legende: 'de vos données vous appartiennent', cases: 10, pleines: 10 },
    { valeur: '24/7', legende: 'votre boutique vend pour vous', cases: 7, pleines: 7 },
  ],
} as const;

export const CONVERSION = {
  titre: ['Une boutique pensée pour la', 'conversion.'],
  points: [
    { titre: 'Un achat sans détour', texte: 'Chaque étape du parcours d’achat est pensée pour réduire les abandons de panier et maximiser vos ventes.' },
    { titre: 'Fiches produit qui vendent', texte: 'Photos, descriptions, avis, produits associés. La fiche produit est votre meilleur vendeur, on la soigne.' },
    { titre: 'Le téléphone avant tout', texte: 'Votre boutique est pensée d’abord pour le téléphone, puis adaptée à chaque écran.' },
  ],
} as const;

export const FONCTIONS = {
  titre: ['Tout ce qu’il faut pour vendre', 'sereinement.'],
  fonctions: [
    { titre: 'Catalogue illimité', texte: 'Produits, variantes, collections, filtres intelligents.' },
    { titre: 'Paiement sécurisé', texte: 'Stripe, virement, prélèvement. Encaissez en toute sérénité.' },
    { titre: 'Gestion des stocks', texte: 'Stocks, commandes, clients, le tout centralisé.' },
    { titre: 'Transporteurs intégrés', texte: 'Colissimo, Mondial Relay, Chronopost. Livraison fluide.' },
    { titre: 'Codes promo & ventes', texte: 'Campagnes, réductions, ventes flash en quelques clics.' },
    { titre: 'Suivi des ventes', texte: 'Tableau de bord clair\u00a0: CA, paniers, conversions.' },
  ],
} as const;

export const PRIX = {
  titre: ['Votre boutique, sans', 'surprise.'],
  ht: 1700,
  delai: 'Livré en 6 à 10 semaines.',
  note: 'Le tarif final dépend de votre catalogue et de vos intégrations. Paiement échelonné\u00a0: 30\u00a0% à la commande, le solde à la livraison.',
  action: { href: '/contact', texte: 'Obtenir mon devis' },
  compris: {
    titre: 'Ce que le prix comprend',
    points: ['Boutique 100\u00a0% sur mesure', 'Paiement Stripe sécurisé', 'Gestion stocks & commandes', 'Fiches produits illimitées', 'Comptes clients & historique', 'Codes promo & relance panier', 'Responsive mobile & tablette', 'Référencement (SEO) natif', 'Formation + suivi 30 jours'],
  },
} as const;

export const QUESTIONS = {
  titre: ['Ce que les marchands nous', 'demandent.'],
  questions: [
    { question: 'Qu’apporte une boutique sur mesure\u00a0?', answer: 'Une boutique à votre nom, sans commission de marketplace sur vos ventes, et une expérience pensée pour votre marque.' },
    { question: 'Comment se passent les paiements\u00a0?', answer: 'On intègre Stripe\u00a0: cartes, Apple Pay, Google Pay, paiement en plusieurs fois. Sécurisé, conforme, et les fonds arrivent directement sur votre compte.' },
    { question: 'Pourrai-je gérer mes produits seul\u00a0?', answer: 'Oui. Vous ajoutez vos produits, gérez vos stocks, suivez vos commandes et éditez vos prix depuis un back-office clair. On vous forme à la prise en main.' },
    { question: 'Combien de temps pour lancer la boutique\u00a0?', answer: 'Comptez 6 à 10 semaines selon la taille du catalogue et les intégrations. On avance par étapes, avec des points réguliers pour valider ensemble.' },
  ],
} as const;

export const APPEL = {
  titre: ['Votre catalogue mérite une', 'vraie', 'boutique.'],
  texte: 'Premier échange gratuit. On évalue votre projet, votre catalogue, vos besoins, et on vous chiffre tout ça sous 5 jours.',
  action: LANCER,
  lien: { href: '/portfolio', texte: 'Voir notre portfolio' },
  courriel: 'contact@elevora-agency.com',
  lieu: 'Nantes, France',
} as const;
