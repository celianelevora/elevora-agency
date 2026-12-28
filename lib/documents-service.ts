/**
 * Documents publiés par l'application (routes `/legal/<chemin>` du SaaS), dans l'ordre d'affichage.
 * [chemin, titre complet (page Sécurité), libellé court (pied de page)].
 */
export const PAGES_LEGALES_SITE: Partial<Record<string, string>> = {
  cgu: '/elevora-crm/conditions',
  privacy: '/elevora-crm/confidentialite',
};

/** Documents de l'application, dans l'ordre d'affichage. */
export const DOCUMENTS_SERVICE = [
  ['cgv', 'Conditions générales de vente', 'Conditions de vente'],
  ['cgu', 'Conditions générales d’utilisation', 'Conditions d’utilisation'],
  ['privacy', 'Politique de confidentialité', 'Confidentialité'],
  ['cookies', 'Politique de cookies et traceurs', 'Cookies'],
  ['legal-notice', 'Mentions légales', 'Mentions légales'],
  ['dpa', 'Accord de sous-traitance des données', 'Accord de sous-traitance'],
  ['subprocessors', 'Liste des sous-traitants ultérieurs', 'Sous-traitants'],
  ['ai-notice', 'Usage de l’intelligence artificielle', 'Usage de l’IA'],
  ['referral-rules', 'Règlement du parrainage', 'Parrainage'],
] as const;
