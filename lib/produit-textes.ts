/**
 * Textes NOUVEAUX de l'espace produit et du seuil (16/12/2026), écrits par Claude faute de texte
 * validé dans le livret v2 : TOUS « À VALIDER PAR CÉLIAN » avant publication. Les textes validés
 * du livret restent dans lib/elevora-crm/copy.ts et sont recopiés tels quels.
 * Aucun prix, aucun pourcentage de remise, aucun plafond ici : ils viennent du serveur.
 * Les nombres de modules sont COMPTÉS dans l'instantané du catalogue (lib/modules-produit.ts).
 */
import { NOM_PRODUIT, DE_NOM_PRODUIT } from './produit';
import { OUVERTURE, selonOuverture } from './elevora-crm/ouverture';

/** Remplit `{clé}` dans un texte. */
export function remplir(texte: string, valeurs: Record<string, string | number>): string {
  return texte.replace(/\{(\w+)\}/g, (m, k: string) => (k in valeurs ? String(valeurs[k]) : m));
}

export const ENTETE_PRODUIT = {
  liens: { presentation: 'Présentation', modules: 'Modules', metiers: 'Métiers', tarifs: 'Tarifs', securite: 'Sécurité', questions: 'Questions' },
  essai: selonOuverture('Essayer gratuitement', OUVERTURE.bouton), // consigne du 15/12, § 3.3 : appel à l'action du produit
};

export const ACCUEIL = {
  capturesTitre: `${NOM_PRODUIT}, écran par écran`,
  capturesTexte: 'Les quatre écrans que vous ouvrirez le plus souvent.',
  modulesTitre: 'Commencez simple, ajoutez des modules',
  modulesBouton: 'Voir tous les modules',
  metiersLien: 'Voir les modules par métier',
  prixAvant: 'Dès ', // suivi du prix d'entrée lu sur le serveur (texte du livret 2.1 : « dès … par mois »)
  prixApres: selonOuverture(' par mois.', ' par mois à l’ouverture.'),
};

export const TARIFS = {
  seoTitre: `Tarifs ${NOM_PRODUIT} pour les indépendants`,
  seoDescription: selonOuverture(
    `Les trois offres ${DE_NOM_PRODUIT} pour les indépendants, prix hors taxes, et le premier mois offert, sans carte bancaire.`,
    `Les trois offres ${DE_NOM_PRODUIT} pour les indépendants, prix hors taxes à l’ouverture, avec un premier mois offert sans carte bancaire.`,
  ),
  intitule: 'Tarifs',
  titreDebut: 'Tarifs pour les ',
  titreFin: 'indépendants',
  intro: 'Vous travaillez à votre compte : réglez le volume de devis par IA et comparez les trois offres.',
  questionsAvant: 'Une question sur les prix, l’essai ou la résiliation ? ',
  questionsLien: 'Voir les questions fréquentes',
};

/** La page sœur des tarifs : l'offre Entreprise et ses métiers (retour du 24/12/2026). */
export const TARIFS_EQUIPES = {
  seoTitre: `Tarifs ${NOM_PRODUIT} pour les équipes et les métiers`,
  seoDescription: selonOuverture(
    `L’offre Entreprise ${DE_NOM_PRODUIT} : un abonnement par licence, prix hors taxes, les métiers couverts et le premier mois offert.`,
    `L’offre Entreprise ${DE_NOM_PRODUIT} à l’ouverture : abonnement par licence, prix hors taxes, métiers couverts et premier mois offert.`,
  ),
  intitule: 'Équipes',
  titreDebut: 'Tarifs pour les ',
  titreFin: 'équipes',
  intro: 'Vous êtes plusieurs : chaque personne a son profil et ses droits, et les dossiers sont partagés. Réglez le nombre de licences.',
};

/** Les deux pages de tarifs portent des noms de même rang, avec un passage de l'une à l'autre. */
export const TARIFS_PROFILS = {
  libelle: 'Choisir les tarifs selon votre profil',
  independants: 'Indépendants',
  equipes: 'Équipes',
  versEquipes: { question: 'Vous êtes plusieurs à vous servir du CRM ?', texte: 'L’offre Entreprise donne à chacun son profil et ses droits.', lien: 'Voir les tarifs pour les équipes' },
  versIndependants: { question: 'Vous travaillez seul ?', texte: 'Trois offres avec un profil de connexion, selon votre volume de devis.', lien: 'Voir les tarifs pour les indépendants' },
};

export const MODULES_PAGE = {
  seoTitre: `Modules ${NOM_PRODUIT} : ventes, comptabilité, IA et métiers`,
  seoDescription: selonOuverture(
    '{total} modules en {familles} familles, présentés un par un : ce que fait chaque module, ceux qui sont disponibles aujourd’hui et ceux qui arrivent.',
    '{total} modules en {familles} familles, présentés un par un : ce que fait chaque module, ceux prévus à l’ouverture et ceux qui viendront.',
  ),
  intitule: 'Modules',
  titreDebut: 'Les modules, ',
  titreFin: 'famille par famille',
  intro: selonOuverture(
    '{total} modules en {familles} familles. {enVente} sont disponibles aujourd’hui ; les autres sont en préparation et marqués « Bientôt disponible ».',
    '{total} modules en {familles} familles. {enVente} seront proposés à l’ouverture ; les autres sont en préparation et marqués « Bientôt disponible ».',
  ),
  prixAvant: 'Les prix sont sur la ',
  prixLien: 'page Tarifs',
  prixApres: '.',
  sommaire: 'Familles de modules',
  compte: '{n} modules',
  compteUn: '1 module',
  disponible: selonOuverture('Disponible', 'À l’ouverture'),
  bientot: 'Bientôt disponible',
  detail: 'Détail et vidéo',
  requiert: 'À prendre avec : ',
};

export const SEUIL = {
  seoTitre: 'Elevora : l’agence ou le produit',
  titre: 'Dans quel univers entrez-vous ?',
  agence: {
    intitule: 'Sur mesure',
    titre: 'L’agence',
    phrase: 'Vous voulez un site, un outil sur mesure ou une application.',
    bouton: 'Entrer dans l’agence',
  },
  produit: {
    intitule: 'En abonnement',
    titre: NOM_PRODUIT,
    phrase: selonOuverture('Vous voulez gérer votre activité dès aujourd’hui.', 'Vous voulez un logiciel prêt à l’emploi pour votre activité.'),
    // bouton : texte du livret 2.2 (« Découvrir {NOM_PRODUIT} »), repris de copy.ts
  },
  dernier: 'Votre dernier choix',
};

/** Pied de page unique du site (components/Footer.tsx) : colonne du logiciel et lignes de documents. */
export const PIED_PAGE = {
  presentation: 'Présentation',
  modules: 'Modules',
  metiers: 'Métiers',
  tarifs: 'Tarifs du logiciel',
  securite: 'Sécurité et données',
  questions: 'Questions fréquentes',
  essai: selonOuverture('Essayer gratuitement', OUVERTURE.bouton),
  documentsAgence: 'L’agence et ce site',
  documentsService: `Le logiciel ${NOM_PRODUIT}`,
};

/** La dernière scène des pages du logiciel : on sort de la brume, au-dessus de la mer de nuages. */
export const SCENE_FINALE = {
  titreDebut: 'Prenez de la ',
  titreFin: 'hauteur',
  phrase: `Vos clients, vos devis et vos factures au même endroit. ${selonOuverture(`Le premier mois ${DE_NOM_PRODUIT} est offert`, `Ouverture prochaine : le premier mois ${DE_NOM_PRODUIT} sera offert`)}, sans carte bancaire.`,
};

/* ---------------------------------------------------------------------------------------------
   PAGES PAR MÉTIER (16/12/2026). « À VALIDER PAR CÉLIAN ».
   Les textes décrivent le métier, pas des fonctions livrées : ce que fait chaque module vient
   du catalogue du SaaS (lib/modules-produit.ts), avec son état (disponible ou bientôt).
   --------------------------------------------------------------------------------------------- */
export const METIERS_PAGE = {
  seoTitre: `${NOM_PRODUIT} par métier : bâtiment, immobilier, traiteur`,
  seoDescription: selonOuverture(
    `Les modules ${DE_NOM_PRODUIT} métier par métier : bâtiment, entretien, immobilier, camping, traiteur, dossiers et commerce, avec leur disponibilité.`,
    `Les modules ${DE_NOM_PRODUIT} métier par métier : bâtiment, entretien, immobilier, camping, traiteur, dossiers et commerce. Ouverture prochaine.`,
  ),
  intitule: 'Métiers',
  titreDebut: 'Votre métier, ',
  titreFin: 'module par module',
  intro: selonOuverture('Choisissez votre métier pour voir les modules qui le concernent, et lesquels sont disponibles aujourd’hui.', 'Choisissez votre métier pour voir les modules qui le concernent, et lesquels seront proposés à l’ouverture.'),
  listeTitre: 'Choisissez votre métier',
  voir: 'Voir les modules',
  autres: 'Les autres métiers',
  retour: 'Tous les métiers',
  aucunDisponible: 'Les modules propres à ce métier sont en préparation : ils ne sont pas encore en vente.',
  essaiPortee: selonOuverture('L’essai porte sur les offres et les modules disponibles aujourd’hui.', 'À l’ouverture, l’essai portera sur les offres et les modules proposés à ce moment-là.'),
  propresTitre: 'Les modules du métier',
  prerequisTitre: 'À prendre avec',
  prerequisTexte: 'Des modules du métier s’appuient sur ces modules généraux.',
  compteDisponibles: selonOuverture('{n} modules disponibles', '{n} modules à l’ouverture'),
  compteDisponible: selonOuverture('1 module disponible', '1 module à l’ouverture'),
  compteBientot: 'Bientôt disponible',
  tousModules: 'Voir tous les modules',
  tarifs: 'Voir les tarifs',
  tarifsEquipes: 'Tarifs pour les équipes',
  videoLien: 'Détail et vidéo',
  pageMetier: 'Page du métier',
};

/** Clés : adresses de lib/metiers-produit.ts. `titreSeo` : titre de l'onglet et des résultats de recherche (suivi du nom du produit), jamais affiché dans la page. */
export const METIERS_TEXTES: Record<string, { nom: string; titreSeo: string; titreDebut: string; titreFin: string; accroche: string; texte: string }> = {
  'batiment': {
    nom: 'Bâtiment',
    titreSeo: 'Bâtiment : suivi de chantier et situations',
    titreDebut: 'Pour le ',
    titreFin: 'bâtiment',
    accroche: 'Des chantiers qui avancent lot par lot et se facturent par étapes.',
    texte: 'Dans le bâtiment, une affaire ne s’arrête pas au devis signé. Le chantier avance lot par lot, se facture à l’avancement et se décale au gré des aléas. Les modules ci-dessous portent sur ce suivi, de la mesure à la retenue de garantie.',
  },
  'entretien': {
    nom: 'Entretien',
    titreSeo: 'Entretien : prestations de saison et passages',
    titreDebut: 'Pour ',
    titreFin: 'l’entretien',
    accroche: 'Des prestations qui reviennent au fil des saisons, chez les mêmes clients.',
    texte: 'Tonte, taille ou ramassage reviennent au fil des saisons, chez les mêmes clients. Il faut savoir quoi faire, chez qui et quand, puis garder la trace de chaque passage.',
  },
  'immobilier': {
    nom: 'Immobilier',
    titreSeo: 'Immobilier : mandats, visites et acquéreurs',
    titreDebut: 'Pour ',
    titreFin: 'l’immobilier',
    accroche: 'Du mandat à l’acte, sans perdre une échéance de vue.',
    texte: 'Entre le mandat et l’acte, une vente passe par des visites, des offres et des échéances. L’enjeu est de ne perdre aucune information, ni aucun acquéreur, en chemin.',
  },
  'camping-hebergement': {
    nom: 'Camping et hébergement',
    titreSeo: 'Camping : réservations et taxe de séjour',
    titreDebut: 'Pour le camping ',
    titreFin: 'et l’hébergement',
    accroche: 'Un parc qui se remplit sur un calendrier, saison après saison.',
    texte: 'Un parc d’hébergements se remplit sur un calendrier, avec des tarifs qui changent selon la saison, des acomptes, des soldes et une taxe de séjour à déclarer.',
  },
  'traiteur-reception': {
    nom: 'Traiteur et réception',
    titreSeo: 'Traiteur : devis par menu et acomptes',
    titreDebut: 'Pour le traiteur ',
    titreFin: 'et la réception',
    accroche: 'Chaque événement a sa date, ses invités et ses contraintes.',
    texte: 'Chaque événement a sa date, son lieu, son nombre d’invités et ses contraintes alimentaires. Le devis, les acomptes et la production s’organisent autour.',
  },
  'dossiers-juridique': {
    nom: 'Dossiers et juridique',
    titreSeo: 'Dossiers et juridique : échéances et temps',
    titreDebut: 'Pour les dossiers ',
    titreFin: 'et le juridique',
    accroche: 'Des pièces, des échéances, du temps à facturer.',
    texte: 'Un dossier rassemble des pièces, des échéances et un référent. Le temps passé doit se retrouver sur la facture, et l’accès au dossier rester limité aux bonnes personnes.',
  },
  'commerce': {
    nom: 'Commerce',
    titreSeo: 'Commerce : commandes, retraits et stock',
    titreDebut: 'Pour le ',
    titreFin: 'commerce',
    accroche: 'Des commandes à prendre, à préparer et à remettre à l’heure.',
    texte: 'Dans un commerce de proximité, les commandes se prennent, se préparent et se remettent à l’heure, parfois sur mesure avec un acompte, pendant que le stock reste à surveiller.',
  },
};

/* ---------------------------------------------------------------------------------------------
   PAGE SÉCURITÉ (16/12/2026). « À VALIDER PAR CÉLIAN ».
   Uniquement des faits écrits dans les documents du SaaS (version de travail du 06/12/2026,
   CRM SAAS/elevora-crm-front/resources/legal) : « DPA » = accord de sous-traitance, « ST » = liste
   des sous-traitants, « PC » = politique de confidentialité, « IA » = notice sur l'IA. Les points
   marqués « à confirmer » dans ces documents ne sont PAS repris. Aucune certification, aucun taux.
   Si un document change, corriger ici.
   --------------------------------------------------------------------------------------------- */
export const SECURITE = {
  seoTitre: `${NOM_PRODUIT} : sécurité, données et conformité`,
  seoDescription: `Où sont hébergées les données ${DE_NOM_PRODUIT}, quels sous-traitants les traitent, ce que reçoit l’IA et ce que deviennent vos données à la fin du contrat.`,
  intitule: 'Sécurité',
  titreDebut: 'Sécurité, données ',
  titreFin: 'et conformité',
  intro: 'Où sont vos données, qui les traite et ce qui les protège. Cette page reprend les documents du service, sans rien y ajouter.',

  lieux: {
    titre: 'Où sont vos données',
    // Source : DPA, annexe 1 (« Lieux ») ; ST, A1 et A2.
    note: 'La base de données est à Zurich, en Suisse, hors de l’Union européenne ; la Suisse bénéficie d’une décision d’adéquation de la Commission européenne.',
    elements: [
      { quoi: 'La base de données', ou: 'Zurich, Suisse', qui: 'Supabase' },
      { quoi: 'L’application et vos fichiers', ou: 'Suisse', qui: 'Infomaniak' },
      { quoi: 'Les sauvegardes', ou: 'Suisse', qui: 'Infomaniak' },
    ],
  },

  roles: {
    titre: 'Vos données restent les vôtres',
    points: [
      // Source : DPA, 2.3 ; PC, 1 et 5.
      'Les données de vos clients sont traitées pour faire fonctionner le service, sur vos instructions. Elles ne servent ni à notre propre compte, ni à de la prospection, ni à entraîner un modèle d’IA.',
      // Source : PC, 3.
      'Pour ces données, vous êtes responsable de traitement et Elevora est votre sous-traitant. Pour les données de votre compte (identité, facturation, connexions), Elevora est responsable de traitement.',
      // Source : PC, 1 et 6.
      'Elevora ne vend aucune donnée.',
      // Source : DPA, annexe 2, point 4 ; CGV, 13.1.
      'Le propriétaire du compte peut exporter l’ensemble des données, après une nouvelle saisie de son mot de passe.',
    ],
  },

  protections: {
    titre: 'Ce qui les protège',
    elements: [
      // Source : DPA, annexe 2, point 1.
      { nom: 'Comptes séparés', texte: 'Chaque compte est isolé par des règles d’accès ligne par ligne dans la base de données, et le compte est vérifié à chaque requête. Des tests d’attaque entre deux comptes sont rejoués à chaque étape du développement.' },
      // Source : DPA, annexe 2, points 2 et 3.
      { nom: 'Connexion', texte: `Les échanges sont protégés par TLS. La double authentification est ${selonOuverture('disponible', 'proposée')}, le compte se verrouille après des échecs répétés et une vérification anti-robot protège l’inscription et la connexion.` },
      // Source : DPA, annexe 2, point 2 ; PC, 4.
      { nom: 'Mots de passe', texte: 'Ils ne sont jamais enregistrés en clair : seule leur empreinte est conservée.' },
      // Source : DPA, annexe 2, point 4.
      { nom: 'Rôles et droits', texte: 'Les droits se règlent par module et par action, et les refus sont appliqués par le serveur.' },
      // Source : DPA, annexe 2, point 5 ; PC, 4.
      { nom: 'Accès d’Elevora', texte: 'Notre équipe n’accède à vos données que pour la maintenance, le support que vous demandez et la sécurité, avec des droits restreints et un journal d’audit conservé 12 mois.' },
      // Source : DPA, annexe 1 (« Sauvegardes ») et annexe 2, point 8.
      { nom: 'Sauvegardes', texte: 'Une copie chiffrée chaque jour, conservée 30 jours, et une copie mensuelle rangée à part, sur un compte séparé, conservée 3 mois.' },
    ],
    // Source : PC, 9.
    limite: 'Aucune sécurité n’est absolue. En cas de violation touchant les données de vos clients, nous vous prévenons sans retard indu.',
  },

  ia: {
    titre: 'L’intelligence artificielle',
    // Source : IA, 1 ; FAQ du service (« vous pouvez désactiver l’IA dans vos réglages »).
    intro: 'Les fonctions d’IA sont facultatives et se règlent dans votre compte. Le modèle utilisé est Claude, fourni par Anthropic Ireland Limited.',
    points: [
      // Source : IA, 2 ; DPA, annexe 2, point 7.
      'Avant l’envoi, les noms, adresses, e-mails et téléphones qui figurent dans vos fiches, ainsi que ce qui a la forme d’un e-mail ou d’un téléphone, sont remplacés par des repères. Si ce masquage échoue, rien n’est envoyé.',
      // Source : IA, 2 (« Ce qui n’est pas masqué »).
      'Limite à connaître : un nom que vous écrivez vous-même et qui ne correspond à aucune fiche part tel quel. N’écrivez pas de données sensibles dans une zone de texte libre.',
      // Source : IA, 1 et 3 ; ST, A3.
      'Vos données de clients ne servent pas à entraîner un modèle. Les demandes envoyées à l’IA et ses réponses sont supprimées après 30 jours ; l’historique de vos conversations avec l’assistant reste 90 jours dans votre compte.',
      // Source : IA, 1 et 4.
      'L’IA propose, vous décidez : aucun envoi, signature, paiement ni suppression sans votre confirmation, et aucune décision automatique sur une personne.',
    ],
  },

  sousTraitants: {
    titre: 'Les prestataires qui traitent des données',
    colonnes: { role: 'Rôle', lieu: 'Lieu' },
    // Source : ST, partie A (sous-traitants ultérieurs).
    clientsTitre: 'Pour les données de vos clients',
    clients: [
      { nom: 'Infomaniak', role: 'Hébergement de l’application, fichiers et sauvegardes', lieu: 'Suisse' },
      { nom: 'Supabase', role: 'Base de données', lieu: 'Données à Zurich (Suisse) ; société établie à Singapour' },
      { nom: 'Anthropic', role: 'Modèle d’IA, seulement si vous activez une fonction d’IA', lieu: 'Société établie en Irlande ; données stockées aux États-Unis, traitement possible aux États-Unis, en Europe, en Asie et en Australie' },
      { nom: 'Resend', role: 'Envoi des e-mails que vous décidez d’envoyer', lieu: 'Envoi depuis l’Irlande ; opérations principales aux États-Unis' },
      { nom: 'Sentry', role: 'Détection des erreurs, données personnelles retirées avant l’envoi', lieu: 'Traitement en Allemagne ; société établie aux États-Unis' },
    ],
    // Source : ST, partie B.
    compteTitre: 'Pour votre compte et votre abonnement',
    compte: [
      { nom: 'Stripe', role: 'Paiement de l’abonnement ; Elevora ne voit jamais le numéro de carte', lieu: 'Irlande et États-Unis' },
      { nom: 'Infomaniak, Supabase, Resend et Sentry', role: 'Les mêmes services, pour les données de votre compte', lieu: 'Comme ci-dessus' },
      { nom: 'Infomaniak et Supabase', role: 'Notre suivi interne de vos demandes et de vos factures d’abonnement', lieu: 'Suisse pour l’application, Irlande pour la base' },
      { nom: 'Better Stack', role: 'Surveillance de la disponibilité du service, sans donnée de vos clients ni de votre compte', lieu: 'États-Unis et Union européenne' },
    ],
    // Source : ST, partie A (« Ne sont pas des sous-traitants »).
    antiRobot: 'La vérification anti-robot est hébergée par Elevora elle-même : rien n’est envoyé à un tiers.',
    // Source : ST, « Fonctions facultatives » ; DPA, 6.4.
    facultatifs: 'Une fonction facultative n’ajoute un prestataire que si vous l’activez, comme Daily (États-Unis) pour la visioconférence avec transcription. La plateforme de facturation électronique n’est pas encore raccordée et la liaison bancaire est reportée.',
    // Source : DPA, 7.1 ; PC, 7.
    transferts: 'Hors de l’Union européenne, les transferts s’appuient sur la décision d’adéquation pour la Suisse, sur le cadre de protection des données UE-États-Unis ou sur les clauses contractuelles types de la Commission européenne.',
    liste: 'Voir la liste officielle, tenue à jour',
  },

  fin: {
    titre: 'À la fin du contrat',
    points: [
      // Source : DPA, 10.1 ; CGV, 9.3 ; config/subscriptions.php (résiliation) ; config/routes.php (account.export.*, compte fermé compris).
      'Après la fin de la période payée, le compte reste en lecture seule pendant 30 jours, avec export complet.',
      'Les données sont supprimées au 90e jour suivant la fin de la période payée ; jusque-là, l’export reste possible depuis votre espace compte.',
      // Source : DPA, 10.2.
      'Les sauvegardes expirent ensuite : 30 jours pour les copies quotidiennes, 3 mois pour les copies mensuelles.',
    ],
    faqAvant: 'Impayé, essai, résiliation : voir les ',
    faqLien: 'questions fréquentes',
    faqApres: '.',
  },

  droits: {
    titre: 'Conformité et droits',
    points: [
      // Source : DPA, en-tête (article 28 du RGPD ; « fait partie du contrat (CGV, article 3) »).
      'Un accord de sous-traitance des données (article 28 du RGPD) fait partie du contrat.',
      // Source : DPA, 8.1.
      'Recherche, export, rectification et effacement d’une personne : vous avez les moyens de répondre aux demandes de vos clients.',
      // Source : PC, 8 ; politique de cookies, 1.
      'Aucun cookie de mesure d’audience, de publicité ou de suivi dans le service.',
      // Source : PC, 2 et 10.
      'Aucun délégué à la protection des données n’est désigné : pour toute question, écrivez à contact@elevora-agency.com. Vous pouvez aussi saisir la CNIL.',
    ],
    documentsTitre: 'Les documents du service',
  },
};
// Fin de SECURITE

/* ---------------------------------------------------------------------------------------------
   UNIVERS SAAS DE L'ACCUEIL (20/12/2026), components/accueil/UniversSaas.tsx. « À VALIDER PAR CÉLIAN ».
   Le prix n'est pas écrit ici : il vient de la grille (lib/elevora-crm/grille-v3.ts, offre la moins chère).
   --------------------------------------------------------------------------------------------- */
export const UNIVERS_SAAS = {
  surtitre: `${NOM_PRODUIT}, fait à Nantes`,
  // « \u00A0 » : espace insécable avant les deux-points (jamais de « : » en début de ligne).
  titreDebut: 'Devis, factures, planning\u00A0: tout au même ',
  titreFin: 'endroit',
  /** {prix} : montant mensuel HT de l'offre la moins chère ; {jours} : durée du premier mois offert. */
  accroche: selonOuverture(
    'Le CRM des artisans et des petites entreprises, dès {prix} HT par mois. Premier mois offert ({jours} jours), sans carte bancaire.',
    'Ouverture prochaine. Le CRM des artisans et des petites entreprises, dès {prix} HT par mois, premier mois offert ({jours} jours), sans carte bancaire.',
  ),
  modules: ['Clients', 'Devis', 'Factures', 'Relances', 'Pipeline', 'Planning'],
  lien: 'Voir les modules',
  prixDes: 'Dès',
  prixUnite: 'HT par mois',
  /** Ce que dit Bulle (elle fait visiter le CRM : aucune promesse sur l'assistant IA, pas encore en vente). */
  parole: 'Je vous fais visiter ?',
  fenetres: { avant: 'Vue d’ensemble', fond: 'Calendrier' },
};

/* ---------------------------------------------------------------------------------------------
   LA SCÈNE DU LOGICIEL sur l'accueil à deux univers (validée par Célian le 23/12/2026),
   components/accueil/MondeLogiciel.tsx. Titres et phrases du modèle validé ; le prix vient de la grille.
   --------------------------------------------------------------------------------------------- */
export const SCENE_LOGICIEL = {
  /** Trois lignes ; {prix} et {jours} comme dans UNIVERS_SAAS.accroche (même phrase, coupée comme sur le modèle). */
  accroche: selonOuverture(
    [
      'Le CRM des artisans et des petites entreprises,',
      'dès {prix} HT par mois. Premier mois',
      'offert, sans carte bancaire.',
    ],
    [
      'Le CRM des artisans et des petites entreprises.',
      'Ouverture prochaine, dès {prix} HT par mois.',
      'Premier mois offert à l’ouverture, sans carte bancaire.',
    ],
  ),
  modules: 'Voir les modules',
  etapes: [
    { debut: 'La vue ', fin: 'd’ensemble', texte: 'Ce qui a été facturé, encaissé, et ce qui reste à faire.' },
    { debut: 'Le suivi de vos ', fin: 'prospects', texte: 'De la demande à la signature.' },
    { debut: 'Votre ', fin: 'planning', texte: 'Rendez-vous et tâches de la semaine, jour par jour.' },
    { debut: 'Vos ', fin: 'factures', texte: 'Avec les mentions obligatoires, prêtes à envoyer.' },
    {
      debut: 'Commencez simple, ajoutez des ',
      fin: 'modules',
      texte: 'Ajoutez seulement ce dont votre activité a besoin, module par module.',
    },
  ],
  essai: selonOuverture('Essayer gratuitement', OUVERTURE.bouton),
  sousEssai: selonOuverture('Sans carte bancaire à l’inscription.', OUVERTURE.mention),
};
