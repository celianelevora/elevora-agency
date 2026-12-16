/**
 * Espace PRODUIT du site (l'abonnement en ligne d'Elevora) : réglages communs.
 *
 * NOM_PRODUIT : le nom du produit n'est pas encore choisi par Célian (consigne du 15/12/2026,
 * phase 0). Tant qu'il ne l'est pas, TOUT texte de l'espace produit passe par cette constante :
 * changer la valeur ici suffit à renommer le produit sur tout le site (textes, titres, données
 * structurées, menu, commutateur). L'adresse /elevora-crm, elle, ne change pas.
 *
 * Fichier SANS import : il est aussi chargé par `node` dans les contrôles et les scripts.
 */

export const NOM_PRODUIT = 'Elevora CRM';

/** Signature partagée entre les deux univers (consigne § 3.2). */
export const SIGNATURE_PRODUIT = 'par Elevora Agency';

/**
 * Durée de l'essai gratuit, en jours. Source : `CRM SAAS/elevora-crm-front/config/subscriptions.php`,
 * clé `trial_days` (lue le 16/12/2026 : 30). Si le SaaS change cette valeur, la changer ici.
 */
export const DUREE_ESSAI_JOURS = 30;

/** Adresses de l'espace produit (aucune adresse existante ne change). */
export const PAGES_PRODUIT = {
  accueil: '/elevora-crm',
  modules: '/elevora-crm/modules',
  tarifs: '/elevora-crm/tarifs',
  metiers: '/elevora-crm/metiers',
  securite: '/elevora-crm/securite',
  questions: '/elevora-crm#questions',
} as const;

/**
 * Accueil de chaque univers, pour le commutateur et le seuil. L'agence reste à la racine tant que
 * le seuil n'est pas branché sur l'accueil (décision de Célian à prendre : si le seuil devient
 * la page d'accueil, l'accueil de l'agence devra avoir sa propre adresse).
 */
export const ACCUEIL_AGENCE = '/';

/**
 * LE SEUIL SUR L'ACCUEIL (16/12/2026) : le choix entre les deux mondes est le premier écran de « / »,
 * DANS le flux, au-dessus de l'accueil de l'agence (qui reste complet dessous : mêmes adresses,
 * mêmes titres, même h1). Mettre `false` débranche le seuil : l'accueil redevient exactement celui
 * d'avant (l'aperçu /seuil reste disponible). C'est le seul réglage à changer.
 */
export const SEUIL_SUR_ACCUEIL = true;
export const ACCUEIL_PRODUIT = PAGES_PRODUIT.accueil;
