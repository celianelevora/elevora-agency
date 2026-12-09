import type { Metadata } from 'next';
import StructuredData from '@/components/StructuredData';
import EcrmHero from '@/components/elevora-crm/EcrmHero';
import EcrmTrust from '@/components/elevora-crm/EcrmTrust';
import EcrmExplorer from '@/components/elevora-crm/EcrmExplorer';
import EcrmFaq from '@/components/elevora-crm/EcrmFaq';
import EcrmFinal from '@/components/elevora-crm/EcrmFinal';
import EcrmReveal from '@/components/elevora-crm/EcrmReveal';
import { ECRM_CSS } from '@/components/elevora-crm/styles';
import { breadcrumbSchema, faqSchema, SITE } from '@/lib/seo';
import { serverCatalog } from '@/lib/elevora-crm/api';
import { FAQ, SEO, fill } from '@/lib/elevora-crm/copy';
import { formatEuros } from '@/lib/elevora-crm/format';
import { entryPrice, enterpriseOffer, individualOffers } from '@/lib/elevora-crm/state';
import type { Catalog } from '@/lib/elevora-crm/types';

// Les prix du titre et des données structurées sont relus auprès du SaaS au plus une fois par heure.
export const revalidate = 3600;

const PATH = '/elevora-crm';
const URL_ABS = `https://elevora-agency.com${PATH}`;

function titleFor(catalog: Catalog | null): string {
  const entry = catalog ? entryPrice(catalog) : null;
  return entry ? fill(SEO.titleWithPrice, { entryTtc: formatEuros(entry.ttc) }) : SEO.titleFallback;
}

export async function generateMetadata(): Promise<Metadata> {
  const title = titleFor(await serverCatalog());
  return {
    title: { absolute: title },
    description: SEO.description,
    alternates: { canonical: PATH },
    openGraph: { title, description: SEO.description, url: URL_ABS, type: 'website' },
    twitter: { card: 'summary_large_image', title, description: SEO.description },
  };
}

/** Texte venu de l'API, inséré dans un bloc <script> JSON-LD : on retire tout caractère de balise. */
const safeText = (s: string) => s.replace(/[<>&\u2028\u2029]/g, '').slice(0, 80);

/** Données structurées de l'offre : prix mensuels publiés (TTC), jamais le prix du document supplémentaire. */
function softwareSchema(catalog: Catalog | null): Record<string, unknown> {
  const price = (cents: number) => (cents / 100).toFixed(2);
  const offers = catalog
    ? [
        ...individualOffers(catalog).map((o) => ({ name: `Elevora CRM ${safeText(o.label)}`, cents: o.monthly_price_ttc_cents })),
        ...(enterpriseOffer(catalog) ? [{ name: 'Elevora CRM Entreprise', cents: enterpriseOffer(catalog)!.monthly_price_ttc_cents }] : []),
      ].map((o) => ({
        '@type': 'Offer',
        name: o.name,
        price: price(o.cents),
        priceCurrency: 'EUR',
        url: URL_ABS,
        availability: 'https://schema.org/InStock',
        priceSpecification: {
          '@type': 'UnitPriceSpecification',
          price: price(o.cents),
          priceCurrency: 'EUR',
          unitCode: 'MON',
          valueAddedTaxIncluded: true,
        },
      }))
    : undefined;
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Elevora CRM',
    description: SEO.description,
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
    url: URL_ABS,
    inLanguage: 'fr-FR',
    publisher: { '@type': 'Organization', name: SITE.name, url: SITE.url },
    ...(offers && offers.length ? { offers } : {}),
  };
}

export default async function ElevoraCrmPage() {
  const catalog = await serverCatalog();
  return (
    <>
      <StructuredData
        data={[
          breadcrumbSchema([
            { name: 'Accueil', path: '/' },
            { name: 'Elevora CRM', path: PATH },
          ]),
          faqSchema(FAQ.flatMap((g) => g.items.map((i) => ({ question: i.q, answer: i.a })))),
          softwareSchema(catalog),
        ]}
      />
      <style dangerouslySetInnerHTML={{ __html: ECRM_CSS }} />
      <div className="ecrm-page">
        <EcrmReveal>
          <EcrmHero />
          <EcrmTrust />
          <EcrmExplorer initialCatalog={catalog} />
          <EcrmFaq />
        </EcrmReveal>
      </div>
      <EcrmFinal />
    </>
  );
}
