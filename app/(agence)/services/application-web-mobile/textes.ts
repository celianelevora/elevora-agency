/**
 * Les mots de la page « Application web et mobile », dans l'ordre de lecture. Ce sont ceux de la page d'avant le 26/12/2026 ; seuls
 * changent, par décision du 26/12/2026 : le titre de la liste (« Ce que le prix comprend »), les tirets longs, et « pas au bout de
 * quatre mois », retiré parce qu'il contredisait « 8 à 16 semaines ». Rien d'inventé : ni client, ni chiffre, ni avis.
 * Le 27/12/2026, un mot d'image ouvre chaque profil et chaque étape (« Le garage », « Au crayon »…) : il nomme l'objet du décor.
 */
const DECRIRE = { href: '/contact', texte: 'Décrire mon projet' } as const;
const METHODE = { href: '/methode', texte: 'Voir la méthode' } as const;

export const OUVERTURE = {
  titre: ['Votre métier,', 'en application.'],
  chapeau: 'Web, mobile, outil métier\u00a0: on conçoit et on code l’application sur mesure qui fait gagner du temps à votre équipe (son code source vous est cédé après paiement intégral).',
  action: DECRIRE,
  lien: METHODE,
  // 27/12/2026 : « Démarrer un projet » était écrit comme une simple étiquette : on le prenait pour un lien, il en devient un.
  mentions: ['iOS & Android', 'Web app / PWA', { texte: 'Démarrer un projet', href: '/demarrer-un-projet' }],
  complement: { avant: 'Un complément de notre métier principal\u00a0:', href: '/services/crm-outil-de-gestion', texte: 'le CRM/ERP sur mesure' },
} as const;

export const POUR_QUI = {
  titre: ['Pour celles et ceux qui transforment une idée en', 'produit.'],
  profils: [
    { mot: 'Le garage', titre: 'Startups', texte: 'Vous avez une idée à valider vite. On construit un MVP solide et évolutif, prêt à pivoter sans tout réécrire.' },
    { mot: 'Le tableur', titre: 'PME à digitaliser', texte: 'Un process métier sur Excel qui montre ses limites\u00a0? On le transforme en application qui tient la charge.' },
    { mot: 'Le carnet', titre: 'Porteurs de projet', texte: 'Vous savez ce que vous voulez, pas comment le coder. On traduit votre vision en produit qui tourne.' },
  ],
} as const;

export const MODULES = {
  titre: ['De l’idée au produit qui', 'tourne.'],
  modules: [
    { mot: 'APP', titre: 'Applications web', texte: 'Dashboards, espaces clients, back-offices, plateformes métier. Accessibles partout, sans installation.' },
    { mot: 'PWA', titre: 'Apps mobiles', texte: 'Progressive Web Apps installables ou apps natives. Notifications push, mode hors-ligne, expérience fluide.' },
    { mot: 'API', titre: 'Intégrations & API', texte: 'Connexion à vos outils existants, synchronisations, automatisations entre vos services.' },
    { mot: 'DATA', titre: 'Bases de données', texte: 'Architecture de données pensée pour durer, sécurisée, prête pour la montée en charge.' },
  ],
} as const;

export const PARCOURS = {
  titre: ['Un parcours clair, sans effet', 'tunnel.'],
  etapes: [
    { mot: 'Au crayon', titre: 'Cadrage', texte: 'On comprend vos process et on cible là où le gain de temps est réel.' },
    { mot: 'En maquette', titre: 'Maquettage', texte: 'Des maquettes cliquables que vous testez avant qu’une ligne ne soit codée.' },
    { mot: 'En chantier', titre: 'Développement', texte: 'On livre par modules, vous testez en vrai, on ajuste. Aucun effet tunnel.' },
    { mot: 'En service', titre: 'Production', texte: 'Migration, formation, support. L’outil tourne, on assure le suivi.' },
  ],
} as const;

export const BUDGET = {
  titre: ['Un produit sur mesure, un budget', 'cadré.'],
  delai: 'Livré en 8 à 16 semaines.',
  note: 'Le tarif dépend des fonctionnalités et des plateformes visées. On cadre le périmètre ensemble, puis devis ferme (30\u00a0% à la signature, le solde à la livraison, sauf autre échéancier prévu au devis).',
  action: DECRIRE,
  compris: {
    titre: 'Ce que le prix comprend',
    points: ['Cadrage produit complet', 'Maquettes cliquables validées', 'Développement 100\u00a0% sur mesure', 'Back-office d’administration', 'Authentification sécurisée', 'Application hébergée chez Infomaniak (Suisse)', 'Code source cédé après paiement intégral', 'Formation à la prise en main', 'Suivi 30 jours'],
  },
} as const;

export const SOCLE = {
  titre: ['Un socle technique', 'solide.'],
  couches: [
    { mot: 'Front', titre: 'Next.js · React · TypeScript', texte: 'Interfaces rapides, robustes, maintenables.' },
    { mot: 'Back', titre: 'Node.js · PostgreSQL', texte: 'Logique métier fiable, données structurées.' },
    { mot: 'Mobile', titre: 'PWA · React Native', texte: 'Une base de code, tous les écrans.' },
    { mot: 'Infra', titre: 'Infomaniak · Suisse', texte: 'Pour l’application. Selon le projet, la base de données peut être hébergée ailleurs.' },
  ],
} as const;

export const QUESTIONS = {
  titre: ['Les questions qu’on nous', 'pose', 'le plus.'],
  questions: [
    { question: 'Web, mobile, ou les deux\u00a0?', answer: 'On part de votre besoin. Souvent une Progressive Web App couvre web et mobile avec une seule base de code (moins cher, plus rapide à maintenir). Si le natif s’impose vraiment, on le fait.' },
    { question: 'Le code m’appartient vraiment\u00a0?', answer: 'Après paiement intégral du prix, Elevora vous cède les droits d’exploitation sur les livrables finaux, codes sources compris. Nos outils et bibliothèques préexistants restent notre propriété, avec un droit d’usage pour les besoins de votre projet.' },
    { question: 'En combien de temps une première version\u00a0?', answer: 'Comptez 8 à 16 semaines pour un produit solide selon le périmètre. On livre par modules, donc vous voyez l’application prendre forme très tôt.' },
    { question: 'Et après le lancement\u00a0?', answer: 'Formation, documentation et un suivi de 30 jours inclus. Au-delà, on propose maintenance et évolutions au rythme que vous voulez, sans engagement.' },
  ],
} as const;

export const APPEL = {
  titre: ['Une idée d’application\u00a0?', 'Donnons-lui vie.'],
  texte: 'Premier échange gratuit. Dites-nous ce que vous voulez construire, on cadre le projet et on vous chiffre tout ça sous 5 jours.',
  action: DECRIRE,
  lien: METHODE,
  courriel: 'contact@elevora-agency.com',
  lieu: 'Nantes, France',
} as const;
