/**
 * Catalogue des modules TEL QU'AFFICHÉ par le site : l'instantané de lib/modules-produit.ts (écrit par
 * scripts/extraire-modules.mjs, à ne pas modifier à la main), puis les décisions de Célian du 17/12/2026.
 *
 * - Ne sont promis nulle part : le réseau commercial (V9), le site web et la fiche Google (I2), les
 *   notifications sur téléphone (O7) et le paiement en ligne (F7). Ils sont retirés de toutes les listes,
 *   de même que les puces d'autres modules qui annoncent le paiement en ligne. Jarvis n'apparaît dans
 *   aucun module du catalogue.
 * - La facture électronique (F3) s'affiche « Bientôt disponible » tant que la plateforme partenaire
 *   (SUPER PDP) n'est pas en service, même si le serveur la met en vente : passer `F3_EN_SERVICE` à vrai
 *   le jour de son ouverture.
 *
 * Décisions de Célian du 17 et du 20/12/2026 :
 * - Jarvis (IA6, « Bulle, votre copilote ») n'est plus promis : retiré des listes, du configurateur et des textes.
 * - Bulle (IA5) n'a plus qu'une offre, « Lire et agir » (200 questions par mois) : l'offre « Lire » disparaît.
 *   Le prix n'est pas écrit ici : il vient du serveur, comme tous les prix du site.
 * - La facture électronique est présentée comme le permet SUPER PDP (consigne du 16/12/2026) : chaque
 *   abonné active lui-même le service chez SUPER PDP, et la réception chez eux est proposée, jamais imposée.
 * Ces textes remplacent ceux de l'instantané (`TEXTES_SITE`) ; l'instantané lui-même n'est pas modifié.
 *
 * 23/12/2026 (promesses vérifiées face au logiciel) : V4 ne fait signer aucun contrat ; la synchronisation avec
 * Google Agenda est marquée « (bientôt) » tant que `IN_SERVICE.googleAgenda` est faux (« agenda et Meet » : `googleMeet`).
 *
 * 24/12/2026 (textes des modules métiers, vérifiés dans le CRM 77b61fa5, puis des modules généraux, vérifiés au lot 65) : seules les
 * phrases et les puces fausses sont remplacées ; le même texte reste à corriger dans config/modules.json du CRM.
 */
import { IN_SERVICE } from './elevora-crm/copy';
import { DATE_CATALOGUE, FAMILLES, MODULES as CATALOGUE } from './modules-produit';
import type { FamilleModules, ModuleProduit } from './modules-produit';

export { DATE_CATALOGUE, FAMILLES };
export type { FamilleModules, ModuleProduit };

export const MODULES_NON_PROMIS: readonly string[] = ['V9', 'I2', 'O7', 'F7', 'IA6'];
export const F3_EN_SERVICE = false;
export const MODULES_BIENTOT: readonly string[] = F3_EN_SERVICE ? [] : ['F3'];
const PUCES_NON_PROMISES = [/paiement en ligne/i];
const selonService = (puce: string): string =>
  (!IN_SERVICE.googleAgenda && puce.includes('Google Agenda')) || (!IN_SERVICE.googleMeet && puce.includes('agenda et Meet')) ? `${puce} (bientôt)` : puce;

/** Nom, phrase et puces affichés par le site à la place de ceux de l'instantané (décisions ci-dessus). Sans `puces` : celles de l'instantané. */
export const TEXTES_SITE: Readonly<Record<string, Pick<ModuleProduit, 'nom' | 'phrase'> & Partial<Pick<ModuleProduit, 'puces'>>>> = {
  V4: {
    nom: 'Contrats et signature électronique',
    phrase: 'Vos devis signés en ligne, avec une preuve opposable.',
  },
  IA5: {
    nom: 'Bulle, l’assistant IA',
    phrase: 'Une seule offre, Lire et agir : vous posez une question au CRM/ERP comme à un collègue, Bulle répond et prépare la suite.',
    puces: [
      'À l’écrit ou à la voix, à partir de vos données',
      'Voit seulement ce que la personne a le droit de voir',
      'Répond à vos questions : « Qui n’a pas payé ? »',
      'Crée tâches, rendez-vous et brouillons après votre accord, sans jamais envoyer ni supprimer',
      '200 questions par mois, en abonnement à part (détail sur la page Tarifs)',
    ],
  },
  F3: {
    nom: 'Facture électronique',
    phrase: F3_EN_SERVICE
      ? 'Vos factures partent par SUPER PDP, plateforme agréée, en un clic.'
      : 'Bientôt disponible : vos factures envoyées par SUPER PDP, plateforme agréée.',
    puces: [
      'Factures au format structuré, avec les mentions obligatoires vérifiées',
      'Activation guidée, en une dizaine de minutes, par le représentant légal de l’entreprise',
      'Réception de vos factures fournisseurs chez SUPER PDP, si vous n’avez pas déjà de plateforme',
      'État de chaque facture en clair : envoyée, reçue, refusée avec le motif, encaissée',
    ],
  },
  BA4: {
    nom: 'Bibliothèque d\'ouvrages et métrés',
    phrase: 'Vos ouvrages types enregistrés une fois, chiffrés en quelques secondes : mur, dalle, enduit…',
  },
  BA10: {
    nom: 'Dépannage et astreinte',
    phrase: 'Les urgences en tête de liste, vos tarifs d’astreinte sous la main.',
  },
  EN4: {
    nom: 'Révision annuelle des prix',
    phrase: 'La révision de prix de chaque contrat calculée, avec le message au client.',
    puces: [
      'Nouveau prix calculé d’après votre indice et votre taux',
      'Message préparé',
    ],
  },
  IM4: {
    nom: 'Visites',
    phrase: 'Des visites organisées et suivies.',
    puces: [
      'Planning des visites',
      'Bon de visite et compte rendu',
      'Créneaux proposés puis confirmés au planning',
    ],
  },
  IM5: {
    nom: 'Suivi de la vente jusqu\'à l\'acte',
    phrase: 'De l\'offre à l\'acte, aucune échéance oubliée.',
    puces: [
      'Offre, compromis, conditions, acte',
      'Rappels avant chaque échéance',
      'Rappel des pièces qui manquent encore',
    ],
  },
  IM9: {
    nom: 'Relances acquéreurs',
    phrase: 'Personne ne reste trop longtemps sans nouvelles.',
    puces: [
      'Relance après une visite sans suite, avec le module « Visites »',
      'Acquéreurs inactifs relancés',
    ],
  },
  CA8: {
    nom: 'Annulations et avoirs',
    phrase: 'La retenue d’annulation calculée selon votre barème.',
  },
  O4: {
    nom: 'Contrats d\'entretien',
    phrase: 'Vos contrats récurrents bien suivis, et facturés tout seuls à la fréquence choisie.',
  },
  JU2: {
    nom: 'Temps passé et honoraires',
    phrase: 'Chaque heure comptée et chiffrée, à reporter sur votre facture.',
    puces: [
      'Taux horaire noté sur chaque temps passé',
      'Forfait, temps passé ou résultat',
      'Provision sur honoraires',
    ],
  },
  CA5: {
    nom: 'Ménage et maintenance',
    phrase: 'Les départs du jour deviennent une liste de ménage.',
    puces: [
      'Liste de ménage, arrivées en tête',
      'Problème signalé : tâche de maintenance créée',
    ],
  },
  V7: {
    nom: 'Espace client',
    phrase: 'Un portail où vos clients retrouvent leurs devis, factures et documents.',
    puces: [
      'Accès sécurisé par lien personnel',
      'Factures à télécharger ; devis à signer avec « Contrats et signature électronique »',
      'Messages et documents partagés',
    ],
  },
  F5: {
    nom: 'Banque et trésorerie',
    phrase: 'Importez vos relevés bancaires et rapprochez chaque paiement de sa facture.',
    puces: [
      'Relevés au format CSV, OFX ou CAMT.053, jusqu’à 2 000 lignes par fichier',
      'Rapprochement avec vos factures : proposé, puis validé par vous',
      'Trésorerie des semaines à venir',
      'Aucun paiement ni virement lancé depuis le CRM/ERP',
    ],
  },
  // 24/12/2026 : l'import est ouvert dès l'ouverture, avec antivirus (décision de Célian). Fiches clients en CSV
  // seulement (le .xlsx n'est pas lu) : 2 000 lignes, 750 Ko et 30 colonnes au plus, doublons signalés avant import.
  I1: {
    nom: 'Reprise de vos données',
    phrase: 'Importez vos fiches clients depuis Excel ou un autre outil, avec un fichier CSV.',
    puces: [
      'Colonnes reconnues : nom, e-mail, téléphone, adresse, SIREN',
      'Aperçu avant import : les doublons sont signalés, vous choisissez',
      'Jusqu’à 2 000 lignes par fichier (750 Ko au plus)',
      'Autre format ou reprise complète : étude avec le support',
    ],
  },
  O1: {
    nom: 'Planning des ressources',
    phrase: 'Interventions, réservations, visites ou missions sur un même calendrier.',
    puces: [
      'Vue par personne, véhicule ou matériel',
      'Conflits signalés',
      'Jours fériés pris en compte, et les absences avec « Collaborateurs »',
    ],
  },
  O6: {
    nom: 'Automatisations',
    phrase: '« Quand ceci arrive, fais cela » : vous réglez vos règles vous-même.',
  },
  IA2: {
    nom: 'Rédaction, correction et synthèse',
    phrase: 'Reformuler un texte, corriger une note, résumer le besoin d’un client.',
    puces: [
      'Correction et reformulation',
      'Synthèse du besoin d’un client',
      'Réponse à un e-mail préparée, avec « E-mails rattachés aux fiches »',
    ],
  },
  IA4: {
    nom: 'Transcriptions et comptes rendus',
    phrase: 'Une réunion en visio intégrée devient un compte rendu et des tâches.',
    puces: [
      'Transcription d’une réunion en visio intégrée',
      'Compte rendu rangé sur la fiche',
      'Tâches proposées et attribuées',
    ],
  },
  IA8: {
    nom: 'Devis depuis un e-mail ou une photo',
    phrase: 'Avec la « Boîte d’entrée IA », une demande par e-mail devient un brouillon de devis.',
    puces: [
      'Lecture de la demande',
      'Mesures sur photo ou plan avec les modules de métrés du bâtiment',
      'Montants inconnus laissés à compléter',
    ],
  },
  IA10: {
    nom: 'Planificateur automatique',
    phrase: 'Les meilleurs créneaux proposés selon votre planning.',
    puces: [
      'Créneaux libres proposés au client',
      'Jours fériés pris en compte, et les absences avec « Collaborateurs »',
      'Rien n’est déplacé sans accord',
    ],
  },
};

export const MODULES: ModuleProduit[] = CATALOGUE.filter((m) => !MODULES_NON_PROMIS.includes(m.code)).map((m) => ({
  ...m,
  ...(TEXTES_SITE[m.code] ?? {}),
  enVente: m.enVente && !MODULES_BIENTOT.includes(m.code),
  puces: (TEXTES_SITE[m.code]?.puces ?? m.puces).filter((p) => !PUCES_NON_PROMISES.some((r) => r.test(p))).map(selonService),
  requiert: m.requiert.filter((c) => !MODULES_NON_PROMIS.includes(c)),
}));

/** Vrai si un module du serveur ne doit pas être proposé à l'achat sur le site (non promis ou « Bientôt disponible »). */
export const horsVenteSurLeSite = (code: string): boolean => MODULES_NON_PROMIS.includes(code) || MODULES_BIENTOT.includes(code);
