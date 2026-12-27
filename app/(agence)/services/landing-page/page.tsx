import type { Metadata } from 'next';
import StructuredData from '@/components/StructuredData';
import { serviceSchema, breadcrumbSchema, faqSchema, metaPage } from '@/lib/seo';
import '@/components/agence/lieux/lieux.css';
import '@/components/agence/crm/crm.css';
import '@/components/agence/vitrine/vitrine.css';
import '@/components/agence/landing/landing.css';
import { PRIX, QUESTIONS } from './textes';
import LandingClient from './LandingClient';

const description =
  'Landing page optimisée conversion : copywriting, tracking, A/B test, connexion CRM. Pour campagnes et lancements. Dès 500 € HT. Elevora, Nantes.';

export const metadata: Metadata = metaPage({
  path: '/services/landing-page',
  title: 'Création de landing page à Nantes | Elevora',
  description,
});

export default function Page() {
  return (
    <>
      <StructuredData
        data={[
          {
            ...serviceSchema({
              name: 'Création de landing page',
              description,
              path: '/services/landing-page',
              serviceType: 'Création de landing page',
            }),
            // « à partir de », hors taxes : le même montant que celui de la page
            offers: { '@type': 'Offer', priceSpecification: { '@type': 'PriceSpecification', minPrice: PRIX.ht, priceCurrency: 'EUR', valueAddedTaxIncluded: false } },
          },
          breadcrumbSchema([
            { name: 'Accueil', path: '/' },
            { name: 'Création de landing page', path: '/services/landing-page' },
          ]),
          faqSchema([...QUESTIONS.questions]),
        ]}
      />
      <LandingClient />
    </>
  );
}
