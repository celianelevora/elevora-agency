import type { Metadata } from 'next';
import StructuredData from '@/components/StructuredData';
import { serviceSchema, breadcrumbSchema, metaPage } from '@/lib/seo';
import CrmClient from './CrmClient';

const description =
  'CRM/ERP sur mesure pour PME : clients, facturation, RH, extranet, outil métier. Audit du besoin, code source remis. Elevora, à Nantes.';

export const metadata: Metadata = metaPage({
  path: '/services/crm-outil-de-gestion',
  title: 'CRM/ERP sur mesure à Nantes : outil de gestion | Elevora',
  description,
});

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
