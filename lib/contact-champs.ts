/**
 * lib/contact-champs.ts : champs obligatoires des deux formulaires et phrase affichée quand il en manque.
 * Une seule liste pour la page (avant l'envoi) et pour app/api/contact (qui reste le juge).
 * Fichier SANS import : il est aussi chargé par `node` dans tests/securite/.
 */

export type TypeDemande = 'contact_simple' | 'start_project';

/** Nom du champ, puis son libellé tel qu'il est écrit au-dessus de la case. */
export const CHAMPS_REQUIS: Record<TypeDemande, ReadonlyArray<readonly [string, string]>> = {
  contact_simple: [
    ['first_name', 'Prénom'], ['last_name', 'Nom'], ['email', 'Adresse email'], ['subject', 'Objet de la demande'], ['message', 'Votre message'],
  ],
  start_project: [
    ['first_name', 'Prénom'], ['last_name', 'Nom'], ['email', 'Adresse email'], ['project_type', 'Type de projet'],
    ['description', 'Description du projet'], ['objective', 'Objectif principal'],
  ],
};

/** Champs obligatoires restés vides, dans l'ordre de la page. */
export function champsManquants(type: TypeDemande, lire: (nom: string) => unknown): Array<readonly [string, string]> {
  return CHAMPS_REQUIS[type].filter(([nom]) => {
    const valeur = lire(nom);
    return typeof valeur !== 'string' || valeur.trim() === '';
  });
}

export function phraseManquants(manquants: ReadonlyArray<readonly [string, string]>): string {
  const noms = manquants.map(([, libelle]) => `«\u00A0${libelle}\u00A0»`).join(', ');
  return manquants.length > 1 ? `Il manque ${manquants.length} réponses\u00A0: ${noms}.` : `Il manque une réponse\u00A0: ${noms}.`;
}
