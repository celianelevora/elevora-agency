/**
 * lib/seo.ts — Source unique de vérité SEO (NAP + données structurées Schema.org).
 * Utilisé pour injecter le JSON-LD site-wide (layout) et par page (services, FAQ, méthode…).
 * Aucune donnée sensible : uniquement des informations publiques d'entreprise.
 */
import type { Metadata } from 'next';

export const SITE = {
  url: 'https://elevora-agency.com',
  name: 'Elevora',
  legalName: 'Elevora',
  description:
    "Agence digitale à Nantes. CRM/ERP et outils de gestion sur mesure, complétés par des sites web, pour artisans, commerçants, PME et indépendants.",
  email: 'contact@elevora-agency.com',
  phone: '+33778435721',
  phoneDisplay: '+33 7 78 43 57 21',
  founder: 'Célian Soulet Lapetina',
  siren: '105274112',
  tva: 'FR48105274112',
  priceRange: '€€',
  // Siège social tel qu'il figure aux mentions légales (sans la rue : à confirmer avec Célian avant de l'ajouter).
  address: {
    postalCode: '44840',
    city: 'Les Sorinières',
    region: 'Pays de la Loire',
    country: 'FR',
  },
  areaServed: ['Nantes', 'Loire-Atlantique', 'France'],
  // Horaires donnés par Célian le 22/12/2026. Ils doivent rester identiques à ceux de la fiche Google.
  hours: {
    days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    opens: '08:00',
    closes: '20:00',
    display: 'Du lundi au samedi, 8 h à 20 h',
  },
  // Profils publics liés depuis le pied de page.
  sameAs: ['https://www.instagram.com/elevora_agency_/', 'https://www.linkedin.com/company/116063923/'],
} as const;

const adressePostale = {
  '@type': 'PostalAddress',
  postalCode: SITE.address.postalCode,
  addressLocality: SITE.address.city,
  addressRegion: SITE.address.region,
  addressCountry: SITE.address.country,
};

/** Image de partage commune (1200 x 630, dans /public). */
export const IMAGE_PARTAGE = { url: '/og-image.png', width: 1200, height: 630, alt: 'Elevora — Agence digitale à Nantes' };

/**
 * Métadonnées complètes d'une page de l'agence : titre exact, adresse canonique, Open Graph et Twitter propres à la page.
 * Next fusionne les métadonnées en surface : une page qui déclare son propre `openGraph` efface tout celui du site
 * (image comprise). Passer par ici évite de l'oublier. L'espace produit a son équivalent : `metaProduit`.
 */
export function metaPage({ path, title, description }: { path: string; title: string; description: string }): Metadata {
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: `${SITE.url}${path}`, type: 'website', siteName: SITE.name, locale: 'fr_FR', images: [IMAGE_PARTAGE] },
    twitter: { card: 'summary_large_image', title, description, images: [IMAGE_PARTAGE.url] },
    other: { designer: 'Elevora Agency — https://elevora-agency.com' },
  };
}

const ORG_ID = `${SITE.url}/#organization`;
const SITE_ID = `${SITE.url}/#website`;
const LOCAL_ID = `${SITE.url}/#localbusiness`;

export const organizationSchema: Record<string, unknown> = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': ORG_ID,
  name: SITE.name,
  legalName: SITE.legalName,
  url: SITE.url,
  logo: `${SITE.url}/logo-elevora-full.png`,
  image: `${SITE.url}/og-image.png`,
  description: SITE.description,
  email: SITE.email,
  telephone: SITE.phone,
  founder: { '@type': 'Person', name: SITE.founder },
  foundingDate: '2026-05-26',
  address: adressePostale,
  identifier: { '@type': 'PropertyValue', propertyID: 'SIREN', value: SITE.siren },
  vatID: SITE.tva,
  sameAs: [...SITE.sameAs],
  areaServed: SITE.areaServed.map((name) => ({ '@type': 'Place', name })),
  contactPoint: {
    '@type': 'ContactPoint',
    contactType: 'customer service',
    email: SITE.email,
    telephone: SITE.phone,
    areaServed: 'FR',
    availableLanguage: ['French'],
  },
};

export const websiteSchema: Record<string, unknown> = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': SITE_ID,
  url: SITE.url,
  name: SITE.name,
  description: SITE.description,
  inLanguage: 'fr-FR',
  publisher: { '@id': ORG_ID },
};

export const localBusinessSchema: Record<string, unknown> = {
  '@context': 'https://schema.org',
  '@type': 'ProfessionalService',
  '@id': LOCAL_ID,
  name: SITE.name,
  image: `${SITE.url}/og-image.png`,
  url: SITE.url,
  telephone: SITE.phone,
  email: SITE.email,
  priceRange: SITE.priceRange,
  openingHoursSpecification: {
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: [...SITE.hours.days],
    opens: SITE.hours.opens,
    closes: SITE.hours.closes,
  },
  founder: { '@type': 'Person', name: SITE.founder },
  address: adressePostale,
  sameAs: [...SITE.sameAs],
  areaServed: SITE.areaServed.map((name) => ({ '@type': 'Place', name })),
  parentOrganization: { '@id': ORG_ID },
};

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export function breadcrumbSchema(items: BreadcrumbItem[]): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: `${SITE.url}${it.path}`,
    })),
  };
}

export interface ServiceSchemaInput {
  name: string;
  description: string;
  path: string;
  serviceType?: string;
}

export function serviceSchema(input: ServiceSchemaInput): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: input.name,
    description: input.description,
    url: `${SITE.url}${input.path}`,
    serviceType: input.serviceType ?? input.name,
    provider: { '@id': ORG_ID },
    areaServed: SITE.areaServed.map((name) => ({ '@type': 'Place', name })),
    inLanguage: 'fr-FR',
  };
}

export interface FaqItem {
  question: string;
  answer: string;
}

export function faqSchema(items: FaqItem[]): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((it) => ({
      '@type': 'Question',
      name: it.question,
      acceptedAnswer: { '@type': 'Answer', text: it.answer },
    })),
  };
}

/**
 * AggregateRating rattaché au node Organization (même @id → Google fusionne
 * les nodes). À rendre sur les pages qui exposent la preuve sociale (accueil,
 * réalisations), pas en site-wide.
 */
export function aggregateRatingSchema(
  ratingValue: number,
  reviewCount: number,
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': ORG_ID,
    name: SITE.name,
    url: SITE.url,
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: String(ratingValue),
      bestRating: '5',
      worstRating: '1',
      reviewCount: String(reviewCount),
    },
  };
}

export interface HowToStepInput {
  name: string;
  text: string;
}

export function howToSchema(input: {
  name: string;
  description: string;
  steps: HowToStepInput[];
}): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: input.name,
    description: input.description,
    step: input.steps.map((s, i) => ({
      '@type': 'HowToStep',
      position: i + 1,
      name: s.name,
      text: s.text,
    })),
  };
}

export interface VideoSchemaInput {
  name: string;
  description: string;
  /** Chemin relatif du fichier vidéo dans /public (ex. '/hero-intro.mp4'). */
  contentPath: string;
  /** Chemin relatif de la miniature dans /public. */
  thumbnailPath: string;
  /** Date de mise en ligne, format ISO (YYYY-MM-DD). */
  uploadDate: string;
}

/**
 * VideoObject — Search Console signalait la vidéo comme « non indexée car pas
 * sur une page de lecture » : ce balisage décrit explicitement chaque vidéo
 * (nom, description, miniature, URL du fichier) sur la page qui l'héberge.
 */
export function videoSchema(input: VideoSchemaInput): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: input.name,
    description: input.description,
    contentUrl: `${SITE.url}${input.contentPath}`,
    thumbnailUrl: [`${SITE.url}${input.thumbnailPath}`],
    uploadDate: input.uploadDate,
    inLanguage: 'fr-FR',
    publisher: { '@id': ORG_ID },
  };
}
