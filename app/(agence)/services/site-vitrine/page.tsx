import type { Metadata } from 'next';
import StructuredData from '@/components/StructuredData';
import { serviceSchema, breadcrumbSchema, faqSchema, metaPage } from '@/lib/seo';
import '@/components/agence/lieux/lieux.css';
import '@/components/agence/crm/crm.css';
import '@/components/agence/vitrine/vitrine.css';
import { PRIX, QUESTIONS } from './textes';
import VitrineClient from './VitrineClient';

const description =
  "Site vitrine sur mesure pour indépendants et PME. Design unique, SEO natif, back-office simple. À partir de 625 € HT. Agence Elevora, Nantes.";

export const metadata: Metadata = metaPage({
  path: '/services/site-vitrine',
  title: 'Création de site vitrine à Nantes, sur mesure | Elevora',
  description,
});

export default function Page() {
  return (
    <>
      <StructuredData
        data={[
          {
            ...serviceSchema({
              name: 'Création de site vitrine',
              description,
              path: '/services/site-vitrine',
              serviceType: 'Création de site internet',
            }),
            // « à partir de », hors taxes : le même montant que celui de la page
            offers: { '@type': 'Offer', priceSpecification: { '@type': 'PriceSpecification', minPrice: PRIX.ht, priceCurrency: 'EUR', valueAddedTaxIncluded: false } },
          },
          breadcrumbSchema([
            { name: 'Accueil', path: '/' },
            { name: 'Création de site vitrine', path: '/services/site-vitrine' },
          ]),
          faqSchema([...QUESTIONS.questions]),
        ]}
      />
      <VitrineClient />
    </>
  );
}
