/**
 * /portfolio — le voyage en 3D (26/12/2026), servi tel quel, hors des mises en page du site : il occupe tout l'écran,
 * tient son historique (#belletrempe, retour du navigateur) et son titre d'onglet, et ne libère rien avant que la page
 * soit quittée. Les liens vers lui sont donc de simples <a> (voir PassageCommun, lienDe).
 *
 * page.html et public/portfolio-voyage/ sont FABRIQUÉS par « node outils/decouper.mjs » dans le dossier du parcours
 * (Portfolio - univers à valider (22-12-2026)/parcours) : ne pas les retoucher à la main. Le titre et la description
 * se lisent dans page.html ; l'adresse canonique, le partage et les données structurées sont ajoutés ici, depuis lib/seo.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { IMAGE_PARTAGE, SITE, breadcrumbSchema, localBusinessSchema, organizationSchema, websiteSchema } from '@/lib/seo';

export const dynamic = 'force-static'; // lue une fois, à la construction

const CHEMIN = '/portfolio';

function lireDans(page: string, motif: RegExp): string {
  const trouve = page.match(motif)?.[1];
  if (!trouve) throw new Error(`portfolio : ${motif} absent de page.html`);
  return trouve.replace(/"/g, '&quot;');
}

function tete(titre: string, description: string): string {
  const adresse = `${SITE.url}${CHEMIN}`;
  const image = `${SITE.url}${IMAGE_PARTAGE.url}`;
  const nom = (cle: string, valeur: string | number) => `<meta name="${cle}" content="${valeur}">`;
  const propriete = (cle: string, valeur: string | number) => `<meta property="og:${cle}" content="${valeur}">`;
  const schemas = [
    organizationSchema,
    websiteSchema,
    localBusinessSchema,
    breadcrumbSchema([{ name: 'Accueil', path: '/' }, { name: 'Portfolio', path: CHEMIN }]),
  ];
  return [
    `<link rel="canonical" href="${adresse}">`,
    '<link rel="icon" href="/icon.svg" type="image/svg+xml" sizes="any">',
    '<link rel="apple-touch-icon" href="/apple-icon.png">',
    nom('robots', 'index, follow, max-image-preview:large, max-snippet:-1'),
    propriete('title', titre),
    propriete('description', description),
    propriete('url', adresse),
    propriete('type', 'website'),
    propriete('site_name', SITE.name),
    propriete('locale', 'fr_FR'),
    propriete('image', image),
    propriete('image:width', IMAGE_PARTAGE.width),
    propriete('image:height', IMAGE_PARTAGE.height),
    propriete('image:alt', IMAGE_PARTAGE.alt),
    nom('twitter:card', 'summary_large_image'),
    nom('twitter:title', titre),
    nom('twitter:description', description),
    nom('twitter:image', image),
    // tout « < » écrit \u003c : un texte ne peut jamais fermer la balise (comme components/StructuredData)
    ...schemas.map((s) => `<script type="application/ld+json">${JSON.stringify(s).replace(/</g, '\\u003c')}</script>`),
  ].join('\n');
}

export function GET() {
  const page = readFileSync(join(process.cwd(), 'app/(agence)/portfolio/page.html'), 'utf8');
  const titre = lireDans(page, /<title>([^<]+)<\/title>/);
  const description = lireDans(page, /<meta name="description" content="([^"]+)">/);
  return new Response(page.replace('</head>', () => `${tete(titre, description)}\n</head>`), {
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  });
}
