/**
 * Les mots de la page « Landing page », dans l'ordre de lecture. Ce sont ceux de la page d'avant le 26/12/2026 ; seuls changent, par
 * décision du 26/12/2026 : le prix (hors taxes en grand, toutes taxes comprises à côté), le titre de la liste (« Ce que le prix
 * comprend »), « la seule variable », le tiret long de l'appel final et, le
 * 27/12/2026, la question sur le tarif (« tout compris » promettait trop : même tournure que sur la page Site vitrine). Ajoutés à la refonte du 27/12/2026 : les
 * quatre boutons des moments. Rien d'inventé : ni client, ni chiffre, ni avis.
 */
const CREER = { href: '/contact', texte: 'Créer ma landing page' } as const;

export const OUVERTURE = {
  /** Première ligne, puis le mot en italique. */
  titre: ['Une page. Un objectif.', 'Convertir.'],
  chapeau: 'Idéale pour une campagne, un lancement, un événement. Chaque élément est pensé pour transformer le visiteur en lead, puis en client.',
  action: CREER,
  lien: { href: '/portfolio', texte: 'Voir notre portfolio' },
  mentions: ['Copywriting', 'A/B test', 'À partir de 500\u00a0€\u00a0HT'],
  complement: { avant: 'Un complément de notre métier principal\u00a0:', href: '/services/crm-outil-de-gestion', texte: 'le CRM/ERP sur mesure' },
} as const;

export const PRINCIPE = {
  titre: ['Un site disperse l’attention. Une landing page la', 'concentre.'],
  texte: 'Pas de menu qui distrait, pas de lien qui fait fuir. Juste un message, une promesse, une action. C’est cette concentration qui fait grimper vos conversions.',
} as const;

export const ETAGES = {
  titre: ['Quatre étages, une', 'seule', 'direction.'],
  etages: [
    { titre: 'Une accroche qui claque', texte: 'Les premières secondes comptent. On écrit un titre qui capte et donne envie de lire la suite.' },
    { titre: 'Une promesse claire', texte: 'Le visiteur doit comprendre en un instant ce qu’il gagne. Pas de jargon, pas de flou\u00a0: un bénéfice net.' },
    { titre: 'La preuve qui rassure', texte: 'Témoignages, chiffres, logos clients. On lève les doutes avant même qu’ils n’apparaissent.' },
    { titre: 'Un seul appel à l’action', texte: 'Une landing page = un objectif. Tout converge vers un bouton, répété au bon moment, impossible à manquer.' },
  ],
} as const;

export const MOMENTS = {
  titre: ['Une page taillée pour chaque moment', 'clé.'],
  /** « mot » : le bouton de chaque page, celui que montre son téléphone. */
  moments: [
    { mot: 'Me prévenir', titre: 'Lancement produit', texte: 'Créez l’attente, capturez vos premiers clients.' },
    { mot: 'J’en profite', titre: 'Campagne pub', texte: 'Une page dédiée par campagne, pour un ROI mesurable.' },
    { mot: 'Je m’inscris', titre: 'Événement', texte: 'Inscriptions, billetterie, comptes à rebours.' },
    { mot: 'Je m’abonne', titre: 'Capture d’emails', texte: 'Construisez votre liste avant même de vendre.' },
  ],
} as const;

export const DELAI = {
  titre: ['Votre landing page en ligne en 2 à 4', 'semaines.'],
  texte: 'Comptez 2 à 4\u00a0semaines, copywriting, design, tracking et mise en ligne compris.',
} as const;

export const PRIX = {
  titre: ['Un prix', 'net,', 'pour convertir vite.'],
  ht: 500,
  delai: 'Livré en 2 à 4 semaines.',
  note: 'Idéale pour une campagne, un lancement ou une publicité. Paiement en deux fois possible, devis ferme renvoyé sous 5 jours.',
  action: { href: '/contact', texte: 'Créer ma landing' },
  compris: {
    titre: 'Ce que le prix comprend',
    points: ['Page unique haute conversion', 'Copywriting orienté action', 'Tracking & analytics posés', 'Connexion CRM / Brevo', 'Test A/B au lancement', 'Formulaire intelligent', 'Responsive mobile parfait', 'En ligne en 2 à 4 semaines', 'Suivi 30 jours'],
  },
} as const;

export const QUESTIONS = {
  titre: ['Les questions qu’on nous', 'pose', 'le plus.'],
  questions: [
    { question: 'Pourquoi une landing page plutôt qu’une page de mon site\u00a0?', answer: 'Parce qu’une landing page n’a qu’un seul objectif et zéro distraction\u00a0: pas de menu, pas de liens qui font fuir. Tout est calibré pour transformer le visiteur en contact ou en client.' },
    { question: 'Que comprend exactement le tarif à partir de 500\u00a0€\u00a0HT\u00a0?', answer: 'Design, copywriting, tracking, connexion à votre CRM et test A/B au lancement. La seule variable, c’est si vous voulez plusieurs versions de page ou une intégration spécifique.' },
    { question: 'En combien de temps ma page est-elle en ligne\u00a0?', answer: 'De deux à quatre semaines selon l’ampleur du projet et votre réactivité sur les contenus. On s’aligne toujours sur l’échéance de votre campagne.' },
    { question: 'Comment je sais si elle convertit\u00a0?', answer: 'On pose le tracking et les analytics dès le départ, et on peut lancer un test A/B. Vous voyez vos chiffres en clair\u00a0: visites, conversions, coût par contact.' },
  ],
} as const;

export const APPEL = {
  titre: ['Une campagne en vue\u00a0?', 'Donnons-lui une page.'],
  texte: 'Premier échange gratuit. Dites-nous votre objectif, on vous propose la landing page qui convertit, et le devis sous 5 jours.',
  action: CREER,
  lien: { href: '/methode', texte: 'Voir la méthode' },
  courriel: 'contact@elevora-agency.com',
  lieu: 'Nantes, France',
} as const;
