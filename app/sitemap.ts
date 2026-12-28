import type { MetadataRoute } from 'next';
import { METIERS } from '@/lib/metiers-produit';

const SITE_URL = 'https://elevora-agency.com';

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    { url: '/', priority: 1.0, changeFrequency: 'weekly' as const },
    { url: '/services/site-vitrine', priority: 0.9, changeFrequency: 'monthly' as const },
    { url: '/services/site-ecommerce', priority: 0.9, changeFrequency: 'monthly' as const },
    { url: '/services/landing-page', priority: 0.8, changeFrequency: 'monthly' as const },
    { url: '/services/application-web-mobile', priority: 0.9, changeFrequency: 'monthly' as const },
    { url: '/services/crm-outil-de-gestion', priority: 0.9, changeFrequency: 'monthly' as const },
    { url: '/portfolio', priority: 0.8, changeFrequency: 'monthly' as const },
    { url: '/methode', priority: 0.7, changeFrequency: 'monthly' as const },
    { url: '/tarifs', priority: 0.9, changeFrequency: 'monthly' as const },
    { url: '/elevora-crm', priority: 0.9, changeFrequency: 'monthly' as const },
    // Espace produit (16/12/2026). Le seuil (/seuil) est une page d'aperçu non indexée : volontairement absent.
    { url: '/elevora-crm/modules', priority: 0.8, changeFrequency: 'monthly' as const },
    { url: '/elevora-crm/tarifs', priority: 0.9, changeFrequency: 'monthly' as const },
    { url: '/elevora-crm/tarifs/equipes', priority: 0.8, changeFrequency: 'monthly' as const },
    { url: '/elevora-crm/metiers', priority: 0.8, changeFrequency: 'monthly' as const },
    ...METIERS.map((m) => ({ url: `/elevora-crm/metiers/${m.slug}`, priority: 0.7, changeFrequency: 'monthly' as const })),
    { url: '/elevora-crm/securite', priority: 0.6, changeFrequency: 'monthly' as const },
    // Textes légaux du logiciel (28/12/2026), à part de ceux du site de l'agence.
    { url: '/elevora-crm/confidentialite', priority: 0.2, changeFrequency: 'yearly' as const },
    { url: '/elevora-crm/conditions', priority: 0.2, changeFrequency: 'yearly' as const },
    { url: '/agence', priority: 0.7, changeFrequency: 'monthly' as const },
    { url: '/contact', priority: 0.8, changeFrequency: 'yearly' as const },
    { url: '/demarrer-un-projet', priority: 0.8, changeFrequency: 'yearly' as const },
    { url: '/mentions-legales', priority: 0.2, changeFrequency: 'yearly' as const },
    { url: '/confidentialite', priority: 0.2, changeFrequency: 'yearly' as const },
    { url: '/cgv', priority: 0.2, changeFrequency: 'yearly' as const },
    { url: '/cookies', priority: 0.2, changeFrequency: 'yearly' as const },
  ];

  return routes.map((r) => ({
    url: `${SITE_URL}${r.url}`,
    // Pas de lastModified : la date du jour à chaque build mentirait ; Google ne la croit que si elle est exacte.
    changeFrequency: r.changeFrequency,
    priority: r.priority,
  }));
}
