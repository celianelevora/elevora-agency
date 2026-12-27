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

/** « de Elevora CRM » est une faute : élision devant une voyelle, calculée pour que le nom puisse changer. */
export const QUE_NOM_PRODUIT = /^[aeiouhàâäéèêëîïôöùûü]/i.test(NOM_PRODUIT) ? `qu’${NOM_PRODUIT}` : `que ${NOM_PRODUIT}`;
export const DE_NOM_PRODUIT = /^[aeiouhàâäéèêëîïôöùûü]/i.test(NOM_PRODUIT) ? `d’${NOM_PRODUIT}` : `de ${NOM_PRODUIT}`;

/** Signature partagée entre les deux univers (consigne § 3.2). */
export const SIGNATURE_PRODUIT = 'par Elevora Agency';

/**
 * Durée de l’essai (le « premier mois offert »), en jours, SANS carte bancaire. Source qui fait foi : le serveur du SaaS,
 * `config/subscriptions.php`, clé `trial_days` (lue le 21/12/2026 dans `elevora-crm-visuel-finition` : 30 ;
 * migration 202612091402 « open_cardless_trials » : plus de carte à l'inscription). Le contrôle
 * `tests/elevora-crm/elevora-crm.check.mjs` (groupe 15) relit ce fichier et échoue au moindre écart.
 */
export const DUREE_ESSAI_JOURS = 30;

/**
 * Règles de prix de Célian du 27/12/2026 : l’essai EST le « premier mois offert » (30 jours, sans carte bancaire), le seul sans code ;
 * un code de parrainage ou de conseiller ajoute un mois, deux au maximum, en paiement mensuel. Phrases reprises partout où on le dit.
 */
export const PREMIER_MOIS_OFFERT = `Premier mois offert (${DUREE_ESSAI_JOURS} jours), sans carte bancaire`;
export const CODE_UN_MOIS_DE_PLUS = 'Pour un premier abonnement, un code de parrainage ou de conseiller ajoute un mois au premier mois offert : deux mois offerts au maximum, en paiement mensuel.';

/**
 * Décision de Célian du 21/12/2026 : sans abonnement, le compte passe en lecture seule à la fin de l'essai et est effacé ce nombre de
 * jours après la fin de l'essai, avec un e-mail de rappel avant. Source : `trial_end_delete_after_days` de config/subscriptions.php
 * du CRM (SaaS) ; le contrôle `tests/elevora-crm/elevora-crm.check.mjs` échoue au moindre écart, avec la FAQ.
 */
export const JOURS_EFFACEMENT_APRES_ESSAI = 90;

/** Adresses de l'espace produit (aucune adresse existante ne change). */
export const PAGES_PRODUIT = {
  accueil: '/elevora-crm',
  modules: '/elevora-crm/modules',
  tarifs: '/elevora-crm/tarifs',
  tarifsEquipes: '/elevora-crm/tarifs/equipes',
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
export const SEUIL_SUR_ACCUEIL = false; // 23/12/2026 : l'accueil à deux univers (components/accueil/) propose lui-même le choix
export const ACCUEIL_PRODUIT = PAGES_PRODUIT.accueil;
