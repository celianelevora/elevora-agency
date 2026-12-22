import type { Metadata } from 'next';
import StructuredData from '@/components/StructuredData';
import { serviceSchema, breadcrumbSchema, metaPage } from '@/lib/seo';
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
          serviceSchema({
            name: 'Création de landing page',
            description,
            path: '/services/landing-page',
            serviceType: 'Création de landing page',
          }),
          breadcrumbSchema([
            { name: 'Accueil', path: '/' },
            { name: 'Création de landing page', path: '/services/landing-page' },
          ]),
        ]}
      />
      <LandingClient />
    </>
  );
}
