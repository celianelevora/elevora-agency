/**
 * Page Sécurité : les phrases simples et les démonstrations. Chaque réponse résume un fait de SECURITE
 * (lib/produit-textes.ts), affiché mot pour mot dans la section où elle mène. Ne rien ajouter ici qui n'y soit pas.
 */
export const PAGE_SECURITE = {
  questionsTitre: 'Six questions, six réponses',
  questions: [
    { ancre: 'lieux', q: 'Où sont mes données ?', r: 'La base est à Paris. L’application, vos fichiers et les sauvegardes sont en Suisse.' },
    { ancre: 'acces', q: 'Qui peut les voir ?', r: 'Votre équipe, selon les droits que vous réglez. Nous, seulement pour la maintenance, le support que vous demandez et la sécurité.' },
    { ancre: 'protections', q: 'Et si quelqu’un essaie mon mot de passe ?', r: 'Le compte se verrouille après des échecs répétés. La double authentification est disponible.' },
    { ancre: 'ia', q: 'Que reçoit l’IA ?', r: 'Des repères à la place des noms de vos fiches. Si le masquage échoue, rien ne part.' },
    { ancre: 'sauvegardes', q: 'Et si des données se perdent ?', r: 'Une copie chiffrée est faite chaque jour et gardée 30 jours.' },
    { ancre: 'depart', q: 'Et si je pars ?', r: '30 jours en lecture seule pour tout exporter, puis suppression au 90e jour.' },
  ],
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
  },
  sauvegardes: { jours: '30 copies quotidiennes', joursTexte: 'Une par jour, chiffrée.', mois: '3 copies mensuelles', moisTexte: 'Gardées hors ligne.', recente: 'La plus récente' },
  depart: [
    { jour: 'Jour 0', titre: 'La période payée se termine' },
    { jour: 'Jour 30', titre: 'Fin de la lecture seule' },
    { jour: 'Jour 90', titre: 'Données supprimées' },
  ],
  departPhases: ['Lecture seule, export complet', 'Données pas encore supprimées'],
  departApres: 'Les sauvegardes expirent ensuite.',
  detail: 'Lire le détail exact',
} as const;
