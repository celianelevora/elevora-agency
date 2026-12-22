import type { Metadata } from 'next';
import StructuredData from '@/components/StructuredData';
import { serviceSchema, breadcrumbSchema, metaPage } from '@/lib/seo';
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
          serviceSchema({
            name: 'Création de site e-commerce',
            description,
            path: '/services/site-ecommerce',
            serviceType: 'Développement e-commerce',
          }),
          breadcrumbSchema([
            { name: 'Accueil', path: '/' },
            { name: 'Création de site e-commerce', path: '/services/site-ecommerce' },
          ]),
        ]}
      />
      <EcommerceClient />
    </>
  );
}
