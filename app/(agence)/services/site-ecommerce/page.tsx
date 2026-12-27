import type { Metadata } from 'next';
import StructuredData from '@/components/StructuredData';
import { serviceSchema, breadcrumbSchema, faqSchema, metaPage } from '@/lib/seo';
import '@/components/agence/lieux/lieux.css';
import '@/components/agence/crm/crm.css';
import '@/components/agence/vitrine/vitrine.css';
import '@/components/agence/boutique/boutique.css';
import { PRIX, QUESTIONS } from './textes';
import EcommerceClient from './EcommerceClient';

const description =
  'Boutique en ligne sur mesure : catalogue, paiement Stripe, stocks, transporteurs. Vendez et fidélisez. À partir de 1 700 € HT. Elevora, Nantes.';

export const metadata: Metadata = metaPage({
  path: '/services/site-ecommerce',
  title: 'Création de site e-commerce à Nantes | Elevora',
  description,
});

export default function Page() {
  return (
    <>
      <StructuredData
        data={[
          {
            ...serviceSchema({
              name: 'Création de site e-commerce',
              description,
              path: '/services/site-ecommerce',
              serviceType: 'Développement e-commerce',
            }),
            // « à partir de », hors taxes : le même montant que celui de la page
            offers: { '@type': 'Offer', priceSpecification: { '@type': 'PriceSpecification', minPrice: PRIX.ht, priceCurrency: 'EUR', valueAddedTaxIncluded: false } },
          },
          breadcrumbSchema([
            { name: 'Accueil', path: '/' },
            { name: 'Création de site e-commerce', path: '/services/site-ecommerce' },
          ]),
          faqSchema([...QUESTIONS.questions]),
        ]}
      />
      <EcommerceClient />
    </>
  );
}
