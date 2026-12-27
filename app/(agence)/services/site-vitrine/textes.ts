/**
 * Les mots de la page « Site vitrine », dans l'ordre de lecture. Ce sont ceux de la page d'avant le 26/12/2026 ; seuls changent
 * le prix (hors taxes en grand, toutes taxes comprises à côté) la question sur le tarif (« à partir de 625 € HT ») et le titre de
 * la liste (« Ce que le prix comprend », à la place de « Tout est compris », promesse trop large), par décision du 26/12/2026. Rien d'inventé : ni client, ni chiffre, ni avis.
 */
const DEMARRER = { href: '/contact', texte: 'Démarrer mon projet' } as const;
const PORTFOLIO = { href: '/portfolio', texte: 'Voir notre portfolio' } as const;

export const OUVERTURE = {
  /** Première ligne, mot en italique, fin de la seconde ligne. */
  titre: ['Une vitrine qui', 'révèle', 'votre marque.'],
  chapeau: 'Le digne représentant de votre activité sur le web. Conçu pour rassurer, convaincre et retenir, dès le premier regard.',
  action: DEMARRER,
  lien: PORTFOLIO,
  mentions: ['Design sur mesure', 'SEO natif', 'À partir de 625\u00a0€\u00a0HT'],
  complement: { avant: 'Un complément de notre métier principal\u00a0:', href: '/services/crm-outil-de-gestion', texte: 'le CRM/ERP sur mesure' },
} as const;

export const POUR_QUI = {
  titre: ['Fait pour celles et ceux qui veulent être pris au', 'sérieux.'],
  texte: 'Un point commun\u00a0: l’envie d’une image enfin à la hauteur de la qualité de votre travail.',
  profils: [
    { mot: 'Confiance', titre: 'Indépendants & artisans', texte: 'Vous êtes excellent dans votre métier, mais presque invisible en ligne. On vous donne une vitrine qui inspire confiance dès la première seconde.' },
    { mot: 'Crédibilité', titre: 'Professions libérales', texte: 'Avocat, thérapeute, consultant\u00a0: votre site doit refléter votre sérieux. Une présence à la hauteur de votre expertise.' },
    { mot: 'Image', titre: 'PME & commerces', texte: 'Votre activité grandit, votre image doit suivre. Un site qui parle aussi bien à vos clients qu’à vos futurs partenaires.' },
  ],
} as const;

export const EXIGENCES = {
  titre: ['Un site,', 'quatre', 'exigences non négociables.'],
  texte: 'Peu importe le format, ces quatre piliers sont systématiques. C’est notre standard, jamais une option.',
  piliers: [
    { mot: 'Sur mesure', titre: 'Design 100\u00a0% sur mesure', texte: 'Pas de template recyclé. Chaque pixel est pensé pour votre marque, votre univers, vos clients.' },
    { mot: 'Visible', titre: 'Référencement natif', texte: 'Structure SEO propre dès le premier jour. Google comprend votre site, vos clients vous trouvent.' },
    { mot: 'Autonome', titre: 'Back-office simple', texte: 'Vous modifiez vos textes, vos photos, vos actualités en toute autonomie. Sans toucher une ligne de code.' },
    { mot: 'Rapide', titre: 'Performance mesurée', texte: 'Vitesse mesurée avant la livraison. Un site rapide retient ses visiteurs.' },
  ],
} as const;

export const ETAPES = {
  titre: ['De la', 'première', 'idée à la mise en ligne.'],
  etapes: [
    { mot: 'I. Découverte', titre: 'On apprend à vous connaître', texte: 'Un échange pour comprendre votre activité, vos clients, et ce qui vous différencie.' },
    { mot: 'II. Direction artistique', titre: 'On dessine votre univers', texte: 'Maquettes, couleurs, typographies\u00a0: vous validez la direction avant la moindre ligne de code.' },
    { mot: 'III. Développement', titre: 'On donne vie au design', texte: 'Code propre, animations soignées, responsive parfait. Le site prend forme sous vos yeux.' },
    { mot: 'IV. Mise en ligne', titre: 'On vous accompagne', texte: 'Formation, mise en ligne, suivi. Vous n’êtes jamais seul face à votre outil.' },
  ],
} as const;

export const TECHNOS = {
  titre: ['Les', 'bonnes', 'technos. Pas les plus à la mode.'],
  texte: 'Next.js, hébergement suisse Infomaniak, base de données fiable. Un socle solide, durable, prêt à grandir avec vous.',
  /** Les deux garanties, chacune dans son petit tableau. Les lignes du devis reprennent des mots déjà sur la page. */
  frais: { valeur: '0\u00a0€', legende: 'de frais cachés', lignes: [['Devis', 'Ferme'], ['Engagement', 'Aucun'], ['Frais cachés', '0\u00a0€']] },
  suivi: { valeur: '30\u00a0jours', legende: 'de suivi inclus', jours: 30 },
} as const;

export const PRIX = {
  titre: ['Un investissement', 'clair,', 'sans surprise.'],
  ht: 625,
  delai: 'Livré en 4 à 8 semaines.',
  action: { href: '/contact', texte: 'Demander un devis' },
  paiement: { titre: 'Le paiement', texte: 'Paiement en deux fois\u00a0: 30\u00a0% à la commande, le solde à la livraison. Devis ferme, sans engagement.' },
  compris: {
    titre: 'Ce que le prix comprend',
    points: ['Design 100\u00a0% sur mesure', 'Jusqu’à 6 pages soignées', 'Référencement (SEO) natif', 'Back-office pour tout modifier', 'Responsive mobile & tablette', 'Nom de domaine + e-mail pro', 'Formation à la prise en main', 'Suivi 30 jours après livraison'],
  },
} as const;

export const QUESTIONS = {
  titre: ['Ce que vous vous', 'demandez', 'sûrement.'],
  questions: [
    { question: 'Que comprend exactement le tarif à partir de 625\u00a0€\u00a0HT\u00a0?', answer: 'Tout ce qu’il faut pour être en ligne\u00a0: design sur mesure, jusqu’à 6 pages, SEO natif, back-office, nom de domaine, e-mail pro. Aucun coût caché.' },
    { question: 'Pourrai-je modifier mon site moi-même\u00a0?', answer: 'Oui. On livre un back-office simple et on vous forme à sa prise en main. Vous changez vos textes, vos photos et vos actualités sans jamais toucher au code.' },
    { question: 'Combien de temps avant la mise en ligne\u00a0?', answer: 'Comptez 4 à 8 semaines entre le lancement et la mise en ligne, selon la rapidité des allers-retours et la fourniture de vos contenus.' },
  ],
} as const;

export const APPEL = {
  titre: ['Votre vitrine vous attend.', 'Construisons-la.'],
  texte: 'Premier échange gratuit. On comprend votre besoin, on vous propose un devis ferme sous 5 jours.',
  action: DEMARRER,
  lien: PORTFOLIO,
  courriel: 'contact@elevora-agency.com',
  lieu: 'Nantes, France',
} as const;
