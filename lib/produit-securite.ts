/**
 * Page Sécurité : les phrases simples et les démonstrations. Chaque réponse résume un fait de SECURITE
 * (lib/produit-textes.ts), affiché mot pour mot dans la section où elle mène. Ne rien ajouter ici qui n'y soit pas.
 */
export const PAGE_SECURITE = {
  questionsTitre: 'Six questions, six réponses',
  // fort : les mots décisifs de la réponse, mis en gras. Ils doivent s'y trouver tels quels.
  questions: [
    { ancre: 'lieux', q: 'Où sont mes données ?', r: 'La base est à Paris. L’application, vos fichiers et les sauvegardes sont en Suisse.', fort: 'La base est à Paris.' },
    { ancre: 'acces', q: 'Qui peut les voir ?', r: 'Votre équipe, selon les droits que vous réglez. Nous, seulement pour la maintenance, le support que vous demandez et la sécurité.', fort: 'Votre équipe' },
    { ancre: 'protections', q: 'Et si quelqu’un essaie mon mot de passe ?', r: 'Le compte se verrouille après des échecs répétés. La double authentification est disponible.', fort: 'Le compte se verrouille' },
    { ancre: 'ia', q: 'Que reçoit l’IA ?', r: 'Des repères à la place des noms de vos fiches. Si le masquage échoue, rien ne part.', fort: 'Des repères à la place des noms' },
    { ancre: 'sauvegardes', q: 'Et si des données se perdent ?', r: 'Une copie chiffrée est faite chaque jour et gardée 30 jours.', fort: 'Une copie chiffrée est faite chaque jour' },
    { ancre: 'depart', q: 'Et si je pars ?', r: '30 jours en lecture seule pour tout exporter, puis suppression au 90e jour.', fort: '30 jours en lecture seule' },
  ],
  // La fiche dessinée au milieu des questions : la même cliente inventée que sous la cloche.
  planche: {
    sigle: 'ÉD', societe: 'Les Épis Dorés', nom: 'Nadia Courtil',
    cachets: ['PARIS', 'SUISSE'], equipe: ['SB', 'LM', 'VR'], exporter: 'Tout exporter',
    champs: [
      { nom: 'Téléphone', valeur: '06 00 00 00 00' },
      { nom: 'Devis en cours', valeur: 'Façade de vitrine' },
      { nom: 'Dernier échange', valeur: 'Mardi, 16 h 20' },
    ],
  },
  trajet: {
    vous: 'Votre écran', vousTexte: 'Les échanges sont protégés par TLS.',
  },
  acces: {
    demoTitre: 'Essayez : que voit Sami ?',
    demoTexte: 'Coupez un droit, son écran change.',
    voir: 'Voir', modifier: 'Modifier', employe: 'Sami Brossard', role: 'Employé',
    lignes: [
      { cle: 'agenda', icone: 'agenda', nom: 'Calendrier', voir: true, modifier: true },
      { cle: 'clients', icone: 'gens', nom: 'Clients', voir: true, modifier: false },
      { cle: 'devis', icone: 'signe', nom: 'Devis', voir: true, modifier: false },
      { cle: 'factures', icone: 'facture', nom: 'Factures', voir: false, modifier: false },
      { cle: 'chiffres', icone: 'grille', nom: 'Vue d’ensemble', voir: false, modifier: false },
    ],
    peutModifier: 'Voir et modifier', peutVoir: 'Voir seulement', refus: 'Refusé par le serveur',
    exemple: 'Exemple de réglage, personne inventée.',
  },
  ia: {
    ecrit: 'Ce que vous écrivez', part: 'Ce qui part vers l’IA',
    texte: 'Prépare une relance pour Nadia Courtil, des Épis Dorés (nadia@epis-dores.exemple, 06 00 00 00 00). Son associé Karim veut un délai.',
    fiches: 'Dans vos fiches : Nadia Courtil, Les Épis Dorés.',
    alerte: 'Karim n’est dans aucune fiche : ce nom part tel quel.',
    exemple: 'Démonstration simplifiée dans votre navigateur : rien n’est envoyé.',
    // Les quatre engagements (SECURITE.ia.points) : la phrase de chacun composée en grand. Elle doit y figurer telle quelle.
    grands: [
      'Si ce masquage échoue, rien n’est envoyé.',
      'un nom que vous écrivez vous-même et qui ne correspond à aucune fiche part tel quel.',
      'Vos données de clients ne servent pas à entraîner un modèle.',
      'L’IA propose, vous décidez :',
    ],
    masques: [['Nadia Courtil', 'PERSONNE 1'], ['Les Épis Dorés', 'SOCIÉTÉ 1'], ['nadia@epis-dores.exemple', 'E-MAIL'], ['06 00 00 00 00', 'TÉLÉPHONE']],
    durees: [
      { jours: 30, quoi: 'Demandes envoyées à l’IA et réponses' },
      { jours: 90, quoi: 'Historique de vos conversations' },
    ],
    accord: { titre: 'Relance préparée par l’IA', avant: 'En attente de votre accord', bouton: 'Confirmer', apres: 'Confirmée par vous', reprendre: 'Recommencer' },
  },
  sauvegardes: { jours: '30 copies quotidiennes', joursTexte: 'Une par jour, chiffrée.', mois: '3 copies mensuelles', moisTexte: 'Gardées à part.', recente: 'La plus récente' },
  depart: [
    { jour: 'Jour 0', titre: 'La période payée se termine' },
    { jour: 'Jour 30', titre: 'Fin de la lecture seule' },
    { jour: 'Jour 90', titre: 'Données supprimées' },
  ],
  departPhases: ['Lecture seule, export complet', 'Données pas encore supprimées'],
  departApres: 'Les sauvegardes expirent ensuite.',
  detail: 'Lire le détail exact',
} as const;
