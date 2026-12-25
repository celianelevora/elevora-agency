/**
 * Les mots de la page « CRM/ERP sur mesure », dans l'ordre de lecture : ce que c'est et pour qui ; ce que ça contient et
 * comment ça se passe ; combien ça coûte et comment commencer. Rien d'inventé : ni client, ni chiffre, ni avis.
 */

export const OUVERTURE = {
  titre: ['L’outil de gestion', 'qui vous va.'],
  chapeau: 'Un CRM/ERP sur mesure : clients, facturation, RH, extranet, outil métier. Pour centraliser, automatiser et enfin tout maîtriser.',
  action: { href: '/contact', texte: 'Discuter de mon outil' },
  lien: { href: '/methode', texte: 'Voir la méthode' },
  ecran: 'Exemple d’outil de gestion pour un atelier de menuiserie : chiffres de l’année, journée de l’équipe, affaires en cours et espace client, avec le planning sur le téléphone.',
  legende: 'Écran d’exemple, entreprise et clients inventés.',
} as const;

export const CONSTAT = {
  titre: 'Quand votre façon de travailler ne rentre pas dans un outil standard.',
  texte: 'Un logiciel en abonnement arrive tout prêt. Ici, on développe l’outil dont votre entreprise a vraiment besoin, après un audit.',
  points: [
    { titre: 'Un audit d’abord', texte: 'On étudie votre façon de travailler avant de construire quoi que ce soit.' },
    { titre: 'Les pages utiles', texte: 'Seulement les pages dont vous avez besoin, à votre direction artistique.' },
    { titre: 'Un échange direct', texte: 'Vous échangez directement avec ceux qui conçoivent votre outil.' },
  ],
} as const;
