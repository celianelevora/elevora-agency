/**
 * Données structurées et métadonnées communes de l'espace produit.
 * Les prix des offres sont ceux que la page affiche : catalogue du serveur, ou grille v3 écrite dans le site quand la page
 * l'affiche (page Tarifs). Sans catalogue transmis, aucune offre n'est publiée ; la disponibilité n'est annoncée que si le serveur répond.
 */
import type { Metadata } from 'next';
import { SITE } from './seo';
import { NOM_PRODUIT, SIGNATURE_PRODUIT } from './produit';
import { enterpriseOffer, individualOffers } from './elevora-crm/state';
import { CRM_OUVERT } from './elevora-crm/ouverture';
import type { Catalog } from './elevora-crm/types';

/** Texte venu de l'API, inséré dans un bloc <script> JSON-LD : on retire tout caractère de balise. */
const safeText = (s: string) => s.replace(/[<>&\u2028\u2029]/g, '').slice(0, 80);

/** SoftwareApplication (consigne § 8) : prix mensuels publiés hors taxes (ceux que la page affiche en grand), jamais le prix du document supplémentaire. */
export function softwareSchema(
  catalog: Catalog | null,
  urlAbs: string,
  description: string,
  serveurRepond = catalog !== null,
  /** Seules les offres que la page affiche sont balisées : deux pages Tarifs, et « entree » pour la Présentation, qui n'écrit que le premier prix. */
  portee: 'toutes' | 'independants' | 'equipes' | 'entree' = 'toutes',
): Record<string, unknown> {
  const price = (cents: number) => (cents / 100).toFixed(2);
  // Entreprise : forfait pour un nombre minimal de licences, affiché dans un onglet. Sans réponse du serveur, la page ne l'écrit pas : non balisée.
  // Sur la page des équipes, le forfait est affiché d'emblée : balisé même d'après la grille du site.
  const ent = catalog && portee !== 'independants' && portee !== 'entree' && (serveurRepond || portee === 'equipes') ? enterpriseOffer(catalog) : null;
  const offers = catalog
    ? [
        ...(portee === 'equipes' ? [] : individualOffers(catalog)).slice(0, portee === 'entree' ? 1 : undefined).map((o) => ({ name: `${NOM_PRODUIT} ${safeText(o.label)}`, cents: o.monthly_price_ht_cents, detail: '' })),
        ...(ent ? [{ name: `${NOM_PRODUIT} Entreprise`, cents: ent.monthly_price_ht_cents, detail: `Forfait mensuel pour ${ent.min_seats} licences` }] : []),
      ].map((o) => ({
        '@type': 'Offer',
        name: o.name,
        ...(o.detail ? { description: o.detail } : {}),
        price: price(o.cents),
        priceCurrency: 'EUR',
        url: urlAbs,
        ...(serveurRepond && CRM_OUVERT ? { availability: 'https://schema.org/InStock' } : {}),
        priceSpecification: {
          '@type': 'UnitPriceSpecification',
          price: price(o.cents),
          priceCurrency: 'EUR',
          unitCode: 'MON',
          valueAddedTaxIncluded: false,
        },
      }))
    : undefined;
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: NOM_PRODUIT,
    description,
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
    url: urlAbs,
    inLanguage: 'fr-FR',
    publisher: { '@type': 'Organization', name: SITE.name, url: SITE.url, '@id': `${SITE.url}/#organization` },
    ...(offers && offers.length ? { offers } : {}),
  };
}

/** Métadonnées d'une page du produit : titre absolu, canonique, Open Graph (image du site gardée). */
export function metaProduit(path: string, title: string, description: string, extra: Partial<Metadata> = {}): Metadata {
  const url = `${SITE.url}${path}`;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url,
      type: 'website',
      siteName: `${NOM_PRODUIT}, ${SIGNATURE_PRODUIT}`,
      locale: 'fr_FR',
      images: [{ url: '/og-image.png', width: 1200, height: 630, alt: `${NOM_PRODUIT}, ${SIGNATURE_PRODUIT}` }],
    },
    twitter: { card: 'summary_large_image', title, description, images: ['/og-image.png'] },
    other: { designer: 'Elevora Agency — https://elevora-agency.com' },
    ...extra,
  };
}
