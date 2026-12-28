/**
 * /llms.txt — plan du site en texte pour les assistants d'IA (proposition « llms.txt », sans engagement connu des moteurs :
 * Google dit ne pas s'en servir pour le classement). Coût presque nul : tout vient des constantes du site, rien n'est recopié.
 * Aucun prix ici : ils vivent sur les pages Tarifs.
 */
import { selonOuverture } from '@/lib/elevora-crm/ouverture';
import { METIERS } from '@/lib/metiers-produit';
import { DUREE_ESSAI_JOURS, NOM_PRODUIT, PAGES_PRODUIT } from '@/lib/produit';
import { METIERS_TEXTES } from '@/lib/produit-textes';
import { SITE } from '@/lib/seo';

export const dynamic = 'force-static';

const lien = (titre: string, chemin: string, texte: string) => `- [${titre}](${SITE.url}${chemin}) : ${texte}`;

export function GET() {
  const texte = [
    `# ${SITE.name}`,
    '',
    `> ${SITE.description}`,
    '',
    `Elevora a deux activités distinctes : des prestations sur mesure réalisées par l'agence (CRM/ERP, sites web, applications), et ${NOM_PRODUIT}, un logiciel en abonnement ${selonOuverture('avec le premier mois offert', 'dont l’ouverture est prochaine, avec un premier mois offert à l’ouverture')} (${DUREE_ESSAI_JOURS} jours), sans carte bancaire.`,
    '',
    '## Agence (prestations sur mesure)',
    lien('Accueil', '/', 'présentation de l’agence et réponses aux questions fréquentes'),
    lien('CRM/ERP sur mesure', '/services/crm-outil-de-gestion', 'outil de gestion construit pour une entreprise'),
    lien('Site vitrine', '/services/site-vitrine', 'création de site vitrine'),
    lien('Site e-commerce', '/services/site-ecommerce', 'création de boutique en ligne'),
    lien('Landing page', '/services/landing-page', 'page de conversion pour une campagne'),
    lien('Application web et mobile', '/services/application-web-mobile', 'application métier ou espace client'),
    lien('Tarifs', '/tarifs', 'prix des prestations'),
    lien('Méthode', '/methode', 'les quatre étapes d’un projet'),
    lien('Portfolio', '/portfolio', 'créations de démonstration imaginées par l’agence, à explorer'),
    lien('Agence', '/agence', 'l’équipe et ses engagements'),
    lien('Contact', '/contact', 'formulaire et coordonnées'),
    '',
    `## ${NOM_PRODUIT} (logiciel en abonnement)`,
    lien(NOM_PRODUIT, PAGES_PRODUIT.accueil, 'présentation et questions fréquentes'),
    lien('Tarifs pour les indépendants', PAGES_PRODUIT.tarifs, selonOuverture('trois offres, prix hors taxes et premier mois offert', 'trois offres à l’ouverture, prix hors taxes')),
    lien('Tarifs pour les équipes', PAGES_PRODUIT.tarifsEquipes, 'offre Entreprise au nombre de licences et métiers'),
    lien('Modules', PAGES_PRODUIT.modules, selonOuverture('chaque module, disponible ou à venir', 'chaque module, prévu à l’ouverture ou à venir')),
    lien('Métiers', PAGES_PRODUIT.metiers, 'les modules par métier'),
    ...METIERS.map((m) => lien(METIERS_TEXTES[m.slug].nom, `${PAGES_PRODUIT.metiers}/${m.slug}`, `${METIERS_TEXTES[m.slug].accroche}`)),
    lien('Sécurité et données', PAGES_PRODUIT.securite, 'hébergement, sous-traitants, IA et fin de contrat'),
    lien('Confidentialité du logiciel', '/elevora-crm/confidentialite', 'données du compte et des clients, compte Google'),
    lien('Conditions d’utilisation du logiciel', '/elevora-crm/conditions', 'règles d’usage du logiciel'),
    '',
    '## Informations légales',
    lien('Mentions légales', '/mentions-legales', 'éditeur, hébergeur et contacts'),
    lien('Confidentialité', '/confidentialite', 'traitement des données du site'),
    '',
  ].join('\n');
  return new Response(texte, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
