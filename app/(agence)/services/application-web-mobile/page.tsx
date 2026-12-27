import type { Metadata } from 'next';
import StructuredData from '@/components/StructuredData';
import { serviceSchema, breadcrumbSchema, faqSchema, metaPage } from '@/lib/seo';
import '@/components/agence/lieux/lieux.css';
import '@/components/agence/crm/crm.css';
import '@/components/agence/vitrine/vitrine.css';
import '@/components/agence/application/application.css';
import { QUESTIONS } from './textes';
import AppClient from './AppClient';

const description =
  'Applications web et mobile sur mesure à Nantes : tableaux de bord, espaces clients, outils métier. Code source cédé après paiement.';

export const metadata: Metadata = metaPage({
  path: '/services/application-web-mobile',
  title: 'Application web et mobile sur mesure à Nantes | Elevora',
  description,
});

export default function Page() {
  return (
    <>
      <StructuredData
        data={[
          serviceSchema({
            name: "Développement d'application web & mobile",
            description,
            path: '/services/application-web-mobile',
            serviceType: "Développement d'application",
          }),
          breadcrumbSchema([
            { name: 'Accueil', path: '/' },
            { name: "Développement d'application web & mobile", path: '/services/application-web-mobile' },
          ]),
          faqSchema([...QUESTIONS.questions]),
        ]}
      />
      <AppClient />
    </>
  );
}
