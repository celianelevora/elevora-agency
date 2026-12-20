import type { Metadata } from 'next';
import StructuredData from '@/components/StructuredData';
import { serviceSchema, breadcrumbSchema } from '@/lib/seo';
import CrmClient from './CrmClient';

const description =
  "CRM/ERP sur mesure pour PME : clients, facturation, RH, extranet, outil métier. Audit du besoin, code source remis. Démarrez votre projet avec Elevora, à Nantes.";

export const metadata: Metadata = {
  title: { absolute: 'CRM/ERP sur mesure : outil de gestion | Elevora' },
  description,
  alternates: { canonical: '/services/crm-outil-de-gestion' },
  openGraph: {
    title: 'CRM/ERP sur mesure : outil de gestion | Elevora',
    description,
    url: 'https://elevora-agency.com/services/crm-outil-de-gestion',
    type: 'website',
  },
};

export default function Page() {
  return (
    <>
      <StructuredData
        data={[
          serviceSchema({
            name: 'CRM/ERP sur mesure',
            description,
            path: '/services/crm-outil-de-gestion',
            serviceType: "Développement d'outil métier",
          }),
          breadcrumbSchema([
            { name: 'Accueil', path: '/' },
            { name: 'CRM/ERP sur mesure', path: '/services/crm-outil-de-gestion' },
          ]),
        ]}
      />
      <CrmClient />
    </>
  );
}
