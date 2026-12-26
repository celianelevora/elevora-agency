/**
 * Catalogue des modules de l'espace produit : INSTANTANÉ du 2026-12-23, écrit par scripts/extraire-modules.mjs.
 * Ne pas modifier à la main : relancer le script quand le catalogue du SaaS change.
 * Source (lecture seule) : CRM SAAS/elevora-crm-visuel-finition/config/modules.json.
 * 98 modules, 14 familles, 15 en vente (« available_to_sell »), 83 pas encore.
 * Aucun prix ici : les prix viennent du serveur (/public/site/catalog).
 */

export interface FamilleModules {
  code: string;
  nom: string;
}

export interface ModuleProduit {
  code: string;
  famille: string;
  nom: string;
  phrase: string;
  puces: string[];
  /** Vrai : le module peut être acheté. Faux : « Bientôt disponible », jamais présenté comme achetable. */
  enVente: boolean;
  /** Modules à prendre avec celui-ci (codes). */
  requiert: string[];
}

export const DATE_CATALOGUE = '2026-12-23';

export const FAMILLES: FamilleModules[] = [
  {
    "code": "V",
    "nom": "Ventes"
  },
  {
    "code": "F",
    "nom": "Comptabilité"
  },
  {
    "code": "P",
    "nom": "Pilotage"
  },
  {
    "code": "O",
    "nom": "Organisation"
  },
  {
    "code": "RH",
    "nom": "Équipe"
  },
  {
    "code": "IA",
    "nom": "Intelligence artificielle"
  },
  {
    "code": "I",
    "nom": "Intégrations"
  },
  {
    "code": "BA",
    "nom": "Bâtiment"
  },
  {
    "code": "EN",
    "nom": "Entretien"
  },
  {
    "code": "IM",
    "nom": "Immobilier"
  },
  {
    "code": "CA",
    "nom": "Camping et hébergement"
  },
  {
    "code": "RE",
    "nom": "Réceptions et traiteur"
  },
  {
    "code": "JU",
    "nom": "Dossiers et conseil"
  },
  {
    "code": "CO",
    "nom": "Commerce"
  }
];

export const MODULES: ModuleProduit[] = [
  {
    "code": "V1",
    "famille": "V",
    "nom": "Prospects et pipeline",
    "phrase": "Chaque affaire à sa place, de la première prise de contact à la signature.",
    "puces": [
      "Pipeline en colonnes, étapes propres à votre vente",
      "Origine de chaque prospect",
      "Montant et probabilité de chaque affaire",
      "Affaires gagnées ou perdues, avec le motif",
      "Vues par commercial et filtres enregistrés"
    ],
    "enVente": true,
    "requiert": []
  },
  {
    "code": "V2",
    "famille": "V",
    "nom": "Formulaire de contact et demandes entrantes",
    "phrase": "Les demandes de votre site arrivent directement dans le CRM/ERP.",
    "puces": [
      "Formulaire à placer sur votre site",
      "Protection contre les robots",
      "Fiche créée automatiquement, à qualifier",
      "Alerte immédiate à la personne qui traite"
    ],
    "enVente": true,
    "requiert": []
  },
  {
    "code": "V3",
    "famille": "V",
    "nom": "Agendas et prise de rendez-vous",
    "phrase": "Vos clients réservent seuls un créneau, l'agenda se remplit sans échange de mails.",
    "puces": [
      "Agenda jour et semaine, par personne",
      "Synchronisation avec Google Agenda",
      "Page de prise de rendez-vous en ligne",
      "Rappels avant le rendez-vous",
      "Conflits d'horaires signalés"
    ],
    "enVente": true,
    "requiert": []
  },
  {
    "code": "V4",
    "famille": "V",
    "nom": "Contrats et signature électronique",
    "phrase": "Devis et contrats signés en ligne, avec une preuve opposable.",
    "puces": [
      "Devis préparés à partir de vos modèles",
      "Contrats préparés à partir de vos modèles (à venir)",
      "Suivi de l'ouverture du devis par le client",
      "Signature électronique, document figé",
      "Preuve de signature téléchargeable",
      "Relance des documents non signés"
    ],
    "enVente": true,
    "requiert": []
  },
  {
    "code": "V5",
    "famille": "V",
    "nom": "Relances commerciales et réactivation",
    "phrase": "Les relances arrivent au bon moment ; vous validez d'un clic.",
    "puces": [
      "Relances par étapes après un devis",
      "Clients inactifs depuis un nombre de jours choisi",
      "Campagnes vers les anciens clients, consentement vérifié",
      "Désinscriptions respectées automatiquement"
    ],
    "enVente": false,
    "requiert": []
  },
  {
    "code": "V6",
    "famille": "V",
    "nom": "Avis et satisfaction",
    "phrase": "Demander un avis au bon moment et savoir ce que pensent vos clients.",
    "puces": [
      "Demande d'avis après une prestation",
      "Enquête de satisfaction courte",
      "Suivi des réponses par client"
    ],
    "enVente": false,
    "requiert": []
  },
  {
    "code": "V7",
    "famille": "V",
    "nom": "Espace client",
    "phrase": "Un portail où vos clients retrouvent leurs devis, factures et documents.",
    "puces": [
      "Accès sécurisé par lien personnel",
      "Documents à signer, factures à télécharger",
      "Messages et documents partagés"
    ],
    "enVente": false,
    "requiert": []
  },
  {
    "code": "V8",
    "famille": "V",
    "nom": "E-mails rattachés aux fiches",
    "phrase": "Les e-mails échangés avec un client rangés sur sa fiche.",
    "puces": [
      "E-mails reçus et envoyés rattachés au bon client",
      "Envoi depuis le CRM/ERP avec vos modèles",
      "Historique complet de la relation"
    ],
    "enVente": false,
    "requiert": []
  },
  {
    "code": "V9",
    "famille": "V",
    "nom": "Réseau commercial et commissions",
    "phrase": "Pour vendre avec des agents commerciaux ou des apporteurs d'affaires.",
    "puces": [
      "Fiches des agents et des apporteurs",
      "Affaires apportées par chacun",
      "Calcul et relevé des commissions",
      "Espace dédié à chaque agent"
    ],
    "enVente": false,
    "requiert": [
      "V1"
    ]
  },
  {
    "code": "F1",
    "famille": "F",
    "nom": "Devis et factures",
    "phrase": "Des devis et des factures conformes, en quelques clics.",
    "puces": [
      "Catalogue de vos prestations, prix et TVA",
      "Devis, factures, acomptes, soldes et avoirs",
      "Numérotation continue, mentions obligatoires",
      "PDF à vos couleurs, envoi par e-mail",
      "Relances de paiement automatiques"
    ],
    "enVente": true,
    "requiert": []
  },
  {
    "code": "F2",
    "famille": "F",
    "nom": "Factures récurrentes et abonnements",
    "phrase": "Les factures qui reviennent chaque mois partent toutes seules.",
    "puces": [
      "Facture modèle et fréquence",
      "Génération automatique à la date prévue",
      "Rappel avant chaque échéance"
    ],
    "enVente": true,
    "requiert": [
      "F1"
    ]
  },
  {
    "code": "F3",
    "famille": "F",
    "nom": "Facture électronique",
    "phrase": "Préparez vos factures électroniques. Plateforme non raccordée.",
    "puces": [
      "Préparation des factures au format structuré",
      "Aucun envoi réel par une plateforme agréée",
      "Vérification des mentions de facturation",
      "Réception des factures fournisseurs non raccordée"
    ],
    "enVente": false,
    "requiert": [
      "F1"
    ]
  },
  {
    "code": "F4",
    "famille": "F",
    "nom": "Dépenses et justificatifs",
    "phrase": "Toutes les dépenses au même endroit, avec leur justificatif.",
    "puces": [
      "Dépenses par catégorie, TVA récupérable",
      "Justificatif joint à chaque dépense",
      "Factures fournisseurs rattachées"
    ],
    "enVente": true,
    "requiert": []
  },
  {
    "code": "F5",
    "famille": "F",
    "nom": "Banque et trésorerie",
    "phrase": "Préparez votre trésorerie et vérifiez les opérations déjà enregistrées.",
    "puces": [
      "Import de relevés indisponible à l’ouverture",
      "Chaque paiement rapproché de sa facture, validé par vous",
      "Trésorerie des semaines à venir",
      "Aucun paiement ni virement lancé depuis le CRM/ERP"
    ],
    "enVente": false,
    "requiert": [
      "F1"
    ]
  },
  {
    "code": "F6",
    "famille": "F",
    "nom": "Pré-comptabilité, TVA et export comptable",
    "phrase": "Un dossier propre à remettre au comptable chaque mois.",
    "puces": [
      "Factures, avoirs, encaissements et dépenses d'une période",
      "TVA par taux",
      "Justificatifs référencés",
      "Export comptable au format CSV standard"
    ],
    "enVente": false,
    "requiert": [
      "F1",
      "F4"
    ]
  },
  {
    "code": "F7",
    "famille": "F",
    "nom": "Paiement en ligne",
    "phrase": "Paiement en ligne indisponible dans cette version.",
    "puces": [
      "Prévu ultérieurement · Lien de paiement sur le devis et la facture",
      "Prévu ultérieurement · Acompte payé à la signature",
      "Prévu ultérieurement · Facture marquée payée automatiquement"
    ],
    "enVente": false,
    "requiert": [
      "F1"
    ]
  },
  {
    "code": "P1",
    "famille": "P",
    "nom": "Tableau de bord",
    "phrase": "Les chiffres qui comptent pour vous, sans tableur.",
    "puces": [
      "Chiffre d'affaires facturé, encaissé, impayé",
      "Montant devisé et taux de transformation"
    ],
    "enVente": true,
    "requiert": [
      "F1"
    ]
  },
  {
    "code": "P2",
    "famille": "P",
    "nom": "Prévisionnel et trésorerie",
    "phrase": "Ce qui va probablement rentrer, et quand.",
    "puces": [
      "Affaires pondérées par leur probabilité",
      "Encaissements attendus",
      "Comparaison avec les mois passés"
    ],
    "enVente": true,
    "requiert": [
      "V1",
      "F1"
    ]
  },
  {
    "code": "P3",
    "famille": "P",
    "nom": "Rapports d'activité",
    "phrase": "Un rapport chiffré, mois par mois, adapté à votre métier.",
    "puces": [
      "Rapports mensuels et annuels",
      "Rapport « Activité métier » mois par mois, selon vos modules",
      "Export PDF et tableur"
    ],
    "enVente": true,
    "requiert": []
  },
  {
    "code": "P4",
    "famille": "P",
    "nom": "Objectifs commerciaux",
    "phrase": "Des objectifs par personne et le réalisé, au jour le jour.",
    "puces": [
      "Objectifs mensuels par commercial ou par équipe",
      "Réalisé et écart",
      "Historique sur l'année"
    ],
    "enVente": false,
    "requiert": [
      "V1"
    ]
  },
  {
    "code": "O1",
    "famille": "O",
    "nom": "Planning des ressources",
    "phrase": "Interventions, réservations, visites ou missions sur un même calendrier.",
    "puces": [
      "Vue par personne, véhicule ou matériel",
      "Conflits signalés",
      "Absences et jours fériés pris en compte"
    ],
    "enVente": false,
    "requiert": [
      "V3"
    ]
  },
  {
    "code": "O2",
    "famille": "O",
    "nom": "Tournées",
    "phrase": "Plusieurs arrêts dans la journée, dans le bon ordre.",
    "puces": [
      "Ordre des passages du jour",
      "Temps de trajet par secteur",
      "Feuille de route sur le téléphone"
    ],
    "enVente": false,
    "requiert": [
      "O1"
    ]
  },
  {
    "code": "O3",
    "famille": "O",
    "nom": "Interventions sur le terrain",
    "phrase": "Une fiche remplie sur le téléphone et signée par le client sur place.",
    "puces": [
      "Photos datées",
      "Signature du client sur l'écran",
      "PDF envoyé automatiquement",
      "Preuve de passage ou de livraison"
    ],
    "enVente": false,
    "requiert": []
  },
  {
    "code": "O4",
    "famille": "O",
    "nom": "Contrats d'entretien",
    "phrase": "Les contrats récurrents qui se suivent et se facturent tout seuls.",
    "puces": [
      "Fréquence de passage et prestations incluses",
      "Rappels programmés avant un passage ou un renouvellement",
      "Facture récurrente liée au contrat"
    ],
    "enVente": false,
    "requiert": [
      "F2"
    ]
  },
  {
    "code": "O5",
    "famille": "O",
    "nom": "Espace documentaire",
    "phrase": "Les documents de l'entreprise rangés, retrouvés et partagés.",
    "puces": [
      "Documents par fiche et par dossier",
      "Modèles réutilisables",
      "Droits d'accès par rôle"
    ],
    "enVente": false,
    "requiert": []
  },
  {
    "code": "O6",
    "famille": "O",
    "nom": "Automatisations",
    "phrase": "« Quand ceci arrive, fais cela », réglé avec vous pendant l'audit.",
    "puces": [
      "Déclencheur, conditions, action et délai",
      "Changement d'étape, e-mail, tâche, alerte",
      "Journal de ce qui a été fait"
    ],
    "enVente": false,
    "requiert": [
      "V1"
    ]
  },
  {
    "code": "O7",
    "famille": "O",
    "nom": "Notifications sur téléphone",
    "phrase": "Les alertes importantes arrivent sur le téléphone, même CRM/ERP fermé.",
    "puces": [
      "Nouvelle demande, rendez-vous, échéance",
      "Réglage par personne"
    ],
    "enVente": false,
    "requiert": []
  },
  {
    "code": "O8",
    "famille": "O",
    "nom": "Sécurité renforcée",
    "phrase": "Consulter les connexions et limiter les sessions ouvertes par membre.",
    "puces": [
      "Journal des connexions",
      "Appareils autorisés par utilisateur",
      "Alerte de connexion inhabituelle indisponible dans cette version"
    ],
    "enVente": true,
    "requiert": []
  },
  {
    "code": "RH1",
    "famille": "RH",
    "nom": "Collaborateurs",
    "phrase": "Le dossier de chaque collaborateur, et le lien avec lui.",
    "puces": [
      "Fiche : poste, contrat, dates, responsable",
      "Salaire et contrat visibles des seules personnes désignées",
      "Congés et absences : demande par lien, validation, calendrier",
      "Rendez-vous avec un collaborateur",
      "Registre du personnel exportable"
    ],
    "enVente": false,
    "requiert": []
  },
  {
    "code": "RH2",
    "famille": "RH",
    "nom": "Suivi des collaborateurs",
    "phrase": "Les moments clés de la vie d'un collaborateur, sans rien oublier.",
    "puces": [
      "Entretiens : modèles, convocation, compte rendu",
      "Alertes : fin d'essai, fin de contrat, visite médicale",
      "Contrat préparé et signé par lien",
      "Arrivée d'un nouveau collaborateur",
      "Notes de frais"
    ],
    "enVente": false,
    "requiert": [
      "RH1"
    ]
  },
  {
    "code": "RH3",
    "famille": "RH",
    "nom": "Temps et planning d'équipe",
    "phrase": "Les heures et les disponibilités, prêtes pour le comptable.",
    "puces": [
      "Saisie des heures par lien, validation, export",
      "Disponibilités et échanges de créneaux",
      "Planning de travail de l'équipe"
    ],
    "enVente": false,
    "requiert": [
      "RH1"
    ]
  },
  {
    "code": "RH4",
    "famille": "RH",
    "nom": "Recrutement",
    "phrase": "De l'offre d'emploi à l'embauche, chaque candidat bien suivi.",
    "puces": [
      "Offres et formulaire de candidature",
      "CV et étapes du recrutement",
      "Candidat retenu transformé en collaborateur",
      "Durée de conservation des candidatures"
    ],
    "enVente": false,
    "requiert": [
      "RH1"
    ]
  },
  {
    "code": "RH5",
    "famille": "RH",
    "nom": "Formations et compétences",
    "phrase": "Qui sait faire quoi, et quelles habilitations arrivent à échéance.",
    "puces": [
      "Formations suivies et à prévoir",
      "Habilitations et certificats avec date de fin",
      "Compétences par personne"
    ],
    "enVente": false,
    "requiert": [
      "RH1"
    ]
  },
  {
    "code": "IA1",
    "famille": "IA",
    "nom": "Devis par IA",
    "phrase": "Une description, éventuellement un budget : le devis est prêt à relire.",
    "puces": [
      "Lignes et répartition proposées par l'IA",
      "Totaux, TVA et mentions calculés par le CRM/ERP",
      "Relu et validé avant tout envoi"
    ],
    "enVente": true,
    "requiert": [
      "F1"
    ]
  },
  {
    "code": "IA2",
    "famille": "IA",
    "nom": "Rédaction, correction et synthèse",
    "phrase": "Reformuler un texte, corriger un devis, résumer un besoin.",
    "puces": [
      "Correction et reformulation",
      "Synthèse du besoin d'un client",
      "Réponse à un e-mail préparée"
    ],
    "enVente": false,
    "requiert": []
  },
  {
    "code": "IA3",
    "famille": "IA",
    "nom": "Saisie vocale",
    "phrase": "Parler au lieu de taper : le texte arrive dans le champ, prêt à relire.",
    "puces": [
      "Micro sur les devis, les notes et les comptes rendus",
      "Dictée par le moteur de votre navigateur",
      "Elevora ne reçoit ni ne conserve le son"
    ],
    "enVente": true,
    "requiert": []
  },
  {
    "code": "IA4",
    "famille": "IA",
    "nom": "Transcriptions et comptes rendus",
    "phrase": "Une réunion (Google Meet ou visio intégrée) devient un compte rendu et des tâches.",
    "puces": [
      "Transcription d'une réunion (Google Meet ou visio intégrée)",
      "Compte rendu rangé sur la fiche",
      "Tâches proposées et attribuées"
    ],
    "enVente": false,
    "requiert": [
      "IA3"
    ]
  },
  {
    "code": "IA5",
    "famille": "IA",
    "nom": "Bulle",
    "phrase": "Interrogez les données de votre CRM avec Bulle Lire et agir.",
    "puces": [
      "À l'écrit ou à la voix, à partir de vos données",
      "Voit seulement ce que la personne a le droit de voir",
      "Un forfait par mois, sans supplément pour activer le module",
      "Répond : « Qui n'a pas payé ? »",
      "Crée tâches, rendez-vous et brouillons après votre accord, sans jamais envoyer ni supprimer"
    ],
    "enVente": true,
    "requiert": []
  },
  {
    "code": "IA6",
    "famille": "IA",
    "nom": "Bulle, votre copilote",
    "phrase": "L'assistant qui prend les devants : il prévient, propose et parle.",
    "puces": [
      "Point du matin, à l'écrit ou à voix haute",
      "Alertes : devis à relancer, impayé, conflit de planning",
      "Plans d'action en plusieurs étapes, chacune confirmée",
      "Conversation à la voix"
    ],
    "enVente": false,
    "requiert": [
      "IA3",
      "IA5"
    ]
  },
  {
    "code": "IA7",
    "famille": "IA",
    "nom": "Boîte d'entrée IA",
    "phrase": "Les documents reçus sont lus, classés et rangés sur la bonne fiche.",
    "puces": [
      "Bons de commande, factures fournisseurs, pièces",
      "Rattachement proposé à la bonne fiche",
      "Pièces d'identité jamais lues par l'IA"
    ],
    "enVente": false,
    "requiert": []
  },
  {
    "code": "IA8",
    "famille": "IA",
    "nom": "Devis depuis un e-mail ou une photo",
    "phrase": "Une demande par e-mail ou une photo devient un brouillon de devis.",
    "puces": [
      "Lecture de la demande",
      "Quantités mesurées sur une photo ou un plan",
      "Montants inconnus laissés à compléter"
    ],
    "enVente": false,
    "requiert": [
      "IA1",
      "IA7"
    ]
  },
  {
    "code": "IA9",
    "famille": "IA",
    "nom": "Réponses rapides",
    "phrase": "Une réponse prête en quelques minutes à chaque demande reçue.",
    "puces": [
      "Réponse préparée à chaque demande",
      "Contrôle des promesses, des prix et des données",
      "Relecture de la réponse avant toute utilisation",
      "Récapitulatif quotidien",
      "Règles communes : l'IA ne prend aucune décision sur une personne, ne lit jamais les données bancaires, et les noms des clients sont masqués avant tout envoi à l'IA."
    ],
    "enVente": false,
    "requiert": [
      "IA7"
    ]
  },
  {
    "code": "IA10",
    "famille": "IA",
    "nom": "Planificateur automatique",
    "phrase": "Les meilleurs créneaux proposés selon le planning et les absences.",
    "puces": [
      "Créneaux libres proposés au client",
      "Absences et jours fériés pris en compte",
      "Rien n'est déplacé sans accord"
    ],
    "enVente": false,
    "requiert": [
      "O1"
    ]
  },
  {
    "code": "I1",
    "famille": "I",
    "nom": "Reprise de vos données",
    "phrase": "Demandez au support une étude de reprise de vos fiches clients.",
    "puces": [
      "Import Excel et CSV indisponible à l’ouverture",
      "Reconnaissance des colonnes et détection des doublons indisponibles pour les nouveaux fichiers",
      "Reprise depuis un autre logiciel soumise à une étude de faisabilité"
    ],
    "enVente": true,
    "requiert": []
  },
  {
    "code": "I2",
    "famille": "I",
    "nom": "Site web et fiche Google",
    "phrase": "Votre visibilité en ligne reliée au CRM/ERP.",
    "puces": [
      "Site relié au formulaire de contact",
      "Suivi de la fiche Google par saisie manuelle"
    ],
    "enVente": false,
    "requiert": []
  },
  {
    "code": "I3",
    "famille": "I",
    "nom": "Connexion à vos autres outils",
    "phrase": "Le CRM/ERP échange avec les outils que vous gardez.",
    "puces": [
      "Google Workspace : agenda et Meet",
      "Envoi depuis votre nom de domaine",
      "Demande d’étude pour un autre outil, sans raccordement automatique"
    ],
    "enVente": false,
    "requiert": []
  },
  {
    "code": "I4",
    "famille": "I",
    "nom": "API et webhooks",
    "phrase": "Un accès technique pour relier le CRM/ERP à d'autres logiciels.",
    "puces": [
      "Lecture et écriture des fiches, devis et factures",
      "Événements envoyés à un autre outil"
    ],
    "enVente": false,
    "requiert": []
  },
  {
    "code": "BA1",
    "famille": "BA",
    "nom": "Suivi de chantier",
    "phrase": "L'avancement de chaque chantier, lot par lot, photos à l'appui.",
    "puces": [
      "Avancement par lot",
      "Photos datées et journal de chantier",
      "Procès-verbal de réception, avec le module « Interventions sur le terrain »"
    ],
    "enVente": false,
    "requiert": []
  },
  {
    "code": "BA2",
    "famille": "BA",
    "nom": "Factures de situation",
    "phrase": "Facturer à l'avancement, sans calcul à la main.",
    "puces": [
      "Avancement cumulé par lot",
      "Acompte déduit au prorata",
      "Facture de solde"
    ],
    "enVente": false,
    "requiert": [
      "BA1",
      "F1"
    ]
  },
  {
    "code": "BA3",
    "famille": "BA",
    "nom": "Documents du bâtiment",
    "phrase": "Les mentions propres au bâtiment, prévues sur vos devis et factures.",
    "puces": [
      "Mentions d'assurance",
      "TVA réduite avec attestation",
      "Autoliquidation en sous-traitance"
    ],
    "enVente": false,
    "requiert": [
      "F1"
    ]
  },
  {
    "code": "BA4",
    "famille": "BA",
    "nom": "Bibliothèque d'ouvrages et métrés",
    "phrase": "Des ouvrages types prêts à chiffrer : mur, dalle, enduit…",
    "puces": [
      "Prix, unité, TVA et décomposition",
      "Coefficient de perte",
      "Quantités depuis une photo avec le module « Devis depuis un e-mail ou une photo »"
    ],
    "enVente": false,
    "requiert": []
  },
  {
    "code": "BA5",
    "famille": "BA",
    "nom": "Marge de chantier",
    "phrase": "Ce que le chantier rapporte vraiment.",
    "puces": [
      "Achats rattachés au chantier",
      "Heures pointées",
      "Marge prévue et marge réalisée"
    ],
    "enVente": false,
    "requiert": [
      "BA1"
    ]
  },
  {
    "code": "BA6",
    "famille": "BA",
    "nom": "Intempéries",
    "phrase": "Un jour d'arrêt noté, les interventions à reporter et le message au client prêt à envoyer.",
    "puces": [
      "Jour d'intempérie saisi",
      "Planning décalé",
      "Message au client préparé"
    ],
    "enVente": false,
    "requiert": [
      "BA1",
      "O1"
    ]
  },
  {
    "code": "BA7",
    "famille": "BA",
    "nom": "Retenue de garantie",
    "phrase": "La retenue suivie jusqu'à sa libération.",
    "puces": [
      "Retenue sur les situations",
      "Date de libération et relance"
    ],
    "enVente": false,
    "requiert": [
      "BA2"
    ]
  },
  {
    "code": "BA8",
    "famille": "BA",
    "nom": "Relevé de mesures et prix au m²",
    "phrase": "Une ligne par ouverture, chiffrée automatiquement.",
    "puces": [
      "Relevé structuré par ouverture",
      "Prix au mètre carré, options, prix plancher"
    ],
    "enVente": false,
    "requiert": []
  },
  {
    "code": "BA9",
    "famille": "BA",
    "nom": "Fabrication et commandes fournisseurs",
    "phrase": "Du devis signé à la pose, la commande suivie de bout en bout.",
    "puces": [
      "Commande créée depuis le devis",
      "Délai de fabrication",
      "Planning de pose"
    ],
    "enVente": false,
    "requiert": [
      "O1"
    ]
  },
  {
    "code": "BA10",
    "famille": "BA",
    "nom": "Dépannage et astreinte",
    "phrase": "Les urgences en tête de liste, vos tarifs à portée de main.",
    "puces": [
      "Demandes urgentes remontées",
      "Technicien d'astreinte de la semaine",
      "Tarifs de nuit, de week-end et de déplacement en référence"
    ],
    "enVente": false,
    "requiert": [
      "O1"
    ]
  },
  {
    "code": "BA11",
    "famille": "BA",
    "nom": "Parc d'équipements des clients",
    "phrase": "Chaque chaudière ou tableau électrique suivi chez le client.",
    "puces": [
      "Équipement, numéro de série, dernière visite",
      "Historique des interventions",
      "Intervention en attente de pièce"
    ],
    "enVente": false,
    "requiert": [
      "O3"
    ]
  },
  {
    "code": "EN1",
    "famille": "EN",
    "nom": "Calendrier des prestations par saison",
    "phrase": "Tonte, taille, ramassage : chaque prestation à sa saison.",
    "puces": [
      "Prestations par saison",
      "Fréquences par contrat"
    ],
    "enVente": false,
    "requiert": [
      "O4"
    ]
  },
  {
    "code": "EN2",
    "famille": "EN",
    "nom": "Comptes rendus de passage",
    "phrase": "Après chaque passage, le client sait ce qui a été fait.",
    "puces": [
      "Compte rendu envoyé au client",
      "Proposition de travaux depuis un passage"
    ],
    "enVente": false,
    "requiert": [
      "O4"
    ]
  },
  {
    "code": "EN3",
    "famille": "EN",
    "nom": "Attestation fiscale",
    "phrase": "L'attestation annuelle des services à la personne.",
    "puces": [
      "Sommes payées dans l'année par client",
      "Mentions sur les factures"
    ],
    "enVente": false,
    "requiert": []
  },
  {
    "code": "EN4",
    "famille": "EN",
    "nom": "Révision annuelle des prix",
    "phrase": "Les contrats revalorisés, avec un message prêt pour le client.",
    "puces": [
      "Nouveau prix calculé d'après votre taux",
      "Message préparé"
    ],
    "enVente": false,
    "requiert": [
      "O4"
    ]
  },
  {
    "code": "IM1",
    "famille": "IM",
    "nom": "Biens et mandats",
    "phrase": "Chaque bien, son mandat et son vendeur au même endroit.",
    "puces": [
      "Fiche du bien : surface, prix, diagnostic énergétique",
      "Mandat : numéro, type, dates",
      "Compte rendu au vendeur"
    ],
    "enVente": false,
    "requiert": []
  },
  {
    "code": "IM2",
    "famille": "IM",
    "nom": "Rapprochement acquéreurs",
    "phrase": "Les bons biens pour chaque acquéreur, et les dossiers les plus solides.",
    "puces": [
      "Biens proches de la recherche",
      "Score du dossier : apport, financement, délai",
      "Alertes de nouveaux biens"
    ],
    "enVente": false,
    "requiert": [
      "IM1"
    ]
  },
  {
    "code": "IM3",
    "famille": "IM",
    "nom": "Estimation indicative",
    "phrase": "Un ordre de grandeur à donner au vendeur, en un instant.",
    "puces": [
      "Prix au m² du secteur réglé par l'agence",
      "Effet du classement énergétique",
      "Fourchette arrondie"
    ],
    "enVente": false,
    "requiert": [
      "IM1"
    ]
  },
  {
    "code": "IM4",
    "famille": "IM",
    "nom": "Visites",
    "phrase": "Des visites organisées et suivies.",
    "puces": [
      "Planning des visites",
      "Bon de visite et compte rendu",
      "Créneaux proposés à l'acquéreur"
    ],
    "enVente": false,
    "requiert": [
      "IM1",
      "O1"
    ]
  },
  {
    "code": "IM5",
    "famille": "IM",
    "nom": "Suivi de la vente jusqu'à l'acte",
    "phrase": "De l'offre à l'acte, aucune échéance oubliée.",
    "puces": [
      "Offre, compromis, conditions, acte",
      "Rappels avant chaque échéance",
      "Rappel des pièces manquantes chaque semaine"
    ],
    "enVente": false,
    "requiert": [
      "IM1"
    ]
  },
  {
    "code": "IM6",
    "famille": "IM",
    "nom": "Registre des mandats",
    "phrase": "Un registre numéroté, sans trou.",
    "puces": [
      "Numérotation continue",
      "Export du registre"
    ],
    "enVente": false,
    "requiert": [
      "IM1"
    ]
  },
  {
    "code": "IM7",
    "famille": "IM",
    "nom": "Historique des prix et avenants",
    "phrase": "Chaque baisse de prix tracée et documentée.",
    "puces": [
      "Avenant de baisse de prix",
      "Écart entre prix du mandat et prix de vente"
    ],
    "enVente": false,
    "requiert": [
      "IM1"
    ]
  },
  {
    "code": "IM8",
    "famille": "IM",
    "nom": "Commissions des négociateurs",
    "phrase": "La part de chaque négociateur, calculée chaque mois.",
    "puces": [
      "Part sur les honoraires encaissés",
      "Relevé mensuel"
    ],
    "enVente": false,
    "requiert": [
      "IM5"
    ]
  },
  {
    "code": "IM9",
    "famille": "IM",
    "nom": "Relances acquéreurs",
    "phrase": "Personne ne reste trop longtemps sans nouvelles.",
    "puces": [
      "Relance après une visite sans suite",
      "Acquéreurs inactifs relancés"
    ],
    "enVente": false,
    "requiert": [
      "IM2"
    ]
  },
  {
    "code": "CA1",
    "famille": "CA",
    "nom": "Réservations et occupation",
    "phrase": "Tout le parc d'hébergements sur un seul calendrier.",
    "puces": [
      "Calendrier par hébergement ou emplacement",
      "Option, confirmation, arrivée, départ",
      "Taux d'occupation"
    ],
    "enVente": false,
    "requiert": [
      "O1"
    ]
  },
  {
    "code": "CA2",
    "famille": "CA",
    "nom": "Tarifs par saison",
    "phrase": "Le bon prix selon la date, calculé tout seul.",
    "puces": [
      "Saisons et priorités",
      "Nuitées, adultes et enfants",
      "Suppléments : électricité, animal, véhicule"
    ],
    "enVente": false,
    "requiert": [
      "CA1"
    ]
  },
  {
    "code": "CA3",
    "famille": "CA",
    "nom": "Acomptes et soldes de séjour",
    "phrase": "Acompte à la confirmation, solde avant l'arrivée.",
    "puces": [
      "Pourcentage et date réglables",
      "Relances automatiques",
      "E-mail d'accueil avant l'arrivée"
    ],
    "enVente": false,
    "requiert": [
      "CA1",
      "F1"
    ]
  },
  {
    "code": "CA4",
    "famille": "CA",
    "nom": "Taxe de séjour",
    "phrase": "La taxe calculée et regroupée pour la déclaration.",
    "puces": [
      "Calcul par personne taxable et par nuit",
      "Regroupement mensuel",
      "Taxe additionnelle départementale"
    ],
    "enVente": false,
    "requiert": [
      "CA1"
    ]
  },
  {
    "code": "CA5",
    "famille": "CA",
    "nom": "Ménage et maintenance",
    "phrase": "Les départs du jour deviennent une liste de ménage.",
    "puces": [
      "Liste de ménage, arrivées en tête",
      "Problème noté : intervention créée"
    ],
    "enVente": false,
    "requiert": [
      "CA1"
    ]
  },
  {
    "code": "CA6",
    "famille": "CA",
    "nom": "Messages en plusieurs langues",
    "phrase": "Confirmation et accueil en français, anglais ou allemand.",
    "puces": [
      "Modèles en trois langues",
      "Langue choisie par client"
    ],
    "enVente": false,
    "requiert": []
  },
  {
    "code": "CA7",
    "famille": "CA",
    "nom": "Cautions",
    "phrase": "La caution suivie, réservation par réservation.",
    "puces": [
      "Caution reçue, restituée ou retenue"
    ],
    "enVente": false,
    "requiert": [
      "CA1"
    ]
  },
  {
    "code": "CA8",
    "famille": "CA",
    "nom": "Annulations et avoirs",
    "phrase": "Votre barème d'annulation appliqué tout seul.",
    "puces": [
      "Barème selon la date d'annulation",
      "Avoir préparé, remboursement calculé"
    ],
    "enVente": false,
    "requiert": [
      "CA3"
    ]
  },
  {
    "code": "CA9",
    "famille": "CA",
    "nom": "Fiche de police des voyageurs",
    "phrase": "La fiche des voyageurs étrangers, conservée le temps prévu.",
    "puces": [
      "Fiche remplie à l'arrivée",
      "Durée de conservation respectée"
    ],
    "enVente": false,
    "requiert": [
      "CA1"
    ]
  },
  {
    "code": "CA10",
    "famille": "CA",
    "nom": "Offres de saison",
    "phrase": "Faire revenir les clients des années passées.",
    "puces": [
      "Sélection des anciens clients",
      "Offre envoyée avec consentement vérifié"
    ],
    "enVente": false,
    "requiert": [
      "V5"
    ]
  },
  {
    "code": "RE1",
    "famille": "RE",
    "nom": "Événements et dates",
    "phrase": "Chaque événement, sa date, son lieu et son état.",
    "puces": [
      "Calendrier des événements",
      "Date sous option ou confirmée",
      "Fiche de prestation pour l'équipe"
    ],
    "enVente": false,
    "requiert": [
      "O1"
    ]
  },
  {
    "code": "RE2",
    "famille": "RE",
    "nom": "Devis par menu et par invité",
    "phrase": "Un devis calculé à partir du nombre d'invités.",
    "puces": [
      "Menu et nombre d'invités",
      "Prix par personne et minimum",
      "Majoration haute saison ou samedi"
    ],
    "enVente": false,
    "requiert": [
      "RE1",
      "F1"
    ]
  },
  {
    "code": "RE3",
    "famille": "RE",
    "nom": "Acomptes échelonnés",
    "phrase": "Premier acompte, deuxième acompte, solde.",
    "puces": [
      "Échéances réglables",
      "Relances automatiques"
    ],
    "enVente": false,
    "requiert": [
      "RE1",
      "F1"
    ]
  },
  {
    "code": "RE4",
    "famille": "RE",
    "nom": "Besoin en personnel",
    "phrase": "Combien de serveurs et de cuisiniers pour l'événement.",
    "puces": [
      "Calcul selon le nombre d'invités",
      "Ratios réglables"
    ],
    "enVente": false,
    "requiert": [
      "RE1"
    ]
  },
  {
    "code": "RE5",
    "famille": "RE",
    "nom": "Nombre d'invités définitif",
    "phrase": "La date limite, le rappel, le devis ajusté.",
    "puces": [
      "Date limite de confirmation",
      "Devis ajusté au nombre final"
    ],
    "enVente": false,
    "requiert": [
      "RE2"
    ]
  },
  {
    "code": "RE6",
    "famille": "RE",
    "nom": "Allergènes et régimes",
    "phrase": "Les contraintes alimentaires de chaque événement.",
    "puces": [
      "Allergènes et régimes par événement",
      "Alerte à la cuisine"
    ],
    "enVente": false,
    "requiert": [
      "RE1"
    ]
  },
  {
    "code": "RE7",
    "famille": "RE",
    "nom": "Liste de production",
    "phrase": "Les quantités à produire pour la semaine.",
    "puces": [
      "Quantités par plat selon les événements"
    ],
    "enVente": false,
    "requiert": [
      "RE2"
    ]
  },
  {
    "code": "JU1",
    "famille": "JU",
    "nom": "Dossiers, pièces et échéances",
    "phrase": "Chaque dossier avec ses pièces, ses échéances et son référent.",
    "puces": [
      "Partie adverse, juridiction",
      "Pièces et échéances avec rappels",
      "Lettre de mission"
    ],
    "enVente": false,
    "requiert": []
  },
  {
    "code": "JU2",
    "famille": "JU",
    "nom": "Temps passé et honoraires",
    "phrase": "Chaque heure comptée, chaque heure facturée.",
    "puces": [
      "Intervenant et taux horaire sur chaque relevé",
      "Forfait, temps passé ou résultat",
      "Provision sur honoraires"
    ],
    "enVente": false,
    "requiert": [
      "JU1",
      "F1"
    ]
  },
  {
    "code": "JU3",
    "famille": "JU",
    "nom": "Secret professionnel",
    "phrase": "Un accès aux dossiers strictement limité.",
    "puces": [
      "Accès selon le rôle et le référent du dossier",
      "Journal des consultations"
    ],
    "enVente": false,
    "requiert": [
      "JU1"
    ]
  },
  {
    "code": "JU4",
    "famille": "JU",
    "nom": "Conflits d'intérêts",
    "phrase": "Vérifier avant d'accepter un dossier.",
    "puces": [
      "Recherche dans tous les dossiers",
      "Accueil d'une nouvelle demande"
    ],
    "enVente": false,
    "requiert": [
      "JU1"
    ]
  },
  {
    "code": "CO1",
    "famille": "CO",
    "nom": "Catalogue et commandes",
    "phrase": "Les commandes de vos clients, de la prise au retrait.",
    "puces": [
      "Produits avec prix et TVA",
      "Commande confirmée, prête, retirée",
      "Bon de commande et bon de retrait"
    ],
    "enVente": false,
    "requiert": []
  },
  {
    "code": "CO2",
    "famille": "CO",
    "nom": "Créneaux de retrait",
    "phrase": "Des retraits bien répartis dans la journée.",
    "puces": [
      "Créneaux et capacité",
      "Créneaux voisins proposés",
      "Relance d'un retrait manqué"
    ],
    "enVente": false,
    "requiert": [
      "CO1"
    ]
  },
  {
    "code": "CO3",
    "famille": "CO",
    "nom": "Commandes spéciales",
    "phrase": "Gâteau, bouquet, pièce sur mesure : commande avec acompte.",
    "puces": [
      "Délai de préparation",
      "Acompte par article",
      "Commande fournisseur liée"
    ],
    "enVente": false,
    "requiert": [
      "CO1"
    ]
  },
  {
    "code": "CO4",
    "famille": "CO",
    "nom": "Commande par formulaire et e-mail",
    "phrase": "Retrouvez et validez les commandes préparées à partir des demandes de vos clients.",
    "puces": [
      "Demande de commande par formulaire ou e-mail",
      "Commande préparée automatiquement, validée par vous"
    ],
    "enVente": false,
    "requiert": [
      "CO1",
      "CO2",
      "IA9"
    ]
  },
  {
    "code": "CO5",
    "famille": "CO",
    "nom": "Fidélité",
    "phrase": "Un avantage tous les N achats, simplement.",
    "puces": [
      "Nombre d'achats ou montant cumulé",
      "Avantage proposé automatiquement"
    ],
    "enVente": false,
    "requiert": [
      "CO1"
    ]
  },
  {
    "code": "CO6",
    "famille": "CO",
    "nom": "Stock simple",
    "phrase": "Savoir ce qui reste et quand recommander.",
    "puces": [
      "Entrées et sorties par article",
      "Seuil d'alerte",
      "Inventaire"
    ],
    "enVente": false,
    "requiert": [
      "CO1"
    ]
  }
];
