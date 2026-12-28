/**
 * Elevora CRM — OUVERTURE DU LOGICIEL : LE SEUL RÉGLAGE du site (décision de Célian du 28/12/2026 : publier le site avant
 * l'ouverture du logiciel, Google demandant une page publique avant de valider l'accès à Google Agenda et Meet).
 *
 * `CRM_OUVERT = false` : « Ouverture prochaine ». Aucun lien ne mène à l'inscription ni à la connexion de l'application, aucune
 * demande n'est envoyée à son serveur (les prix viennent de la grille écrite dans le site), aucune offre n'est annoncée en stock.
 * `CRM_OUVERT = true` : le site d'avant, inscription et prix du serveur. Restent dans les deux cas : le bloc « compte Google » de
 * la page /elevora-crm et les pages /elevora-crm/confidentialite et /elevora-crm/conditions.
 *
 * Le contrôle `tests/elevora-crm/ouverture.check.mjs` lit la valeur ci-dessous. Fichier SANS import.
 */
export const CRM_OUVERT: boolean = false;

export const OUVERTURE = {
  mention: 'Ouverture prochaine',
  bouton: 'Être prévenu de l’ouverture',
  /** La page de contact existante : aucune nouvelle collecte d'adresses. */
  contact: '/contact',
  noteFaq: 'Le logiciel n’est pas encore ouvert : ces réponses décrivent ce qui s’appliquera à son ouverture.',
} as const;

/** La première valeur quand le logiciel est ouvert, la seconde tant qu'il ne l'est pas. */
export function selonOuverture<T>(ouvert: T, ferme: T): T {
  return CRM_OUVERT ? ouvert : ferme;
}

/** Adresse d'un bouton d'essai ou d'inscription : la page de contact tant que le logiciel est fermé. */
export function lienEssai(inscription: string): string {
  return selonOuverture(inscription, OUVERTURE.contact);
}

/** Libellé du même bouton. */
export function texteEssai(essai: string): string {
  return selonOuverture(essai, OUVERTURE.bouton);
}
