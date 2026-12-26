import type { Metadata } from 'next';
import StructuredData from '@/components/StructuredData';
import { serviceSchema, breadcrumbSchema, faqSchema, metaPage } from '@/lib/seo';
import Ouverture from '@/components/agence/service/Ouverture';
import Facade from '@/components/agence/crm/Facade';
import EcranOutil from '@/components/agence/service/EcranOutil';
import '@/components/agence/service/service.css';
import '@/components/agence/lieux/lieux.css';
import '@/components/agence/crm/crm.css';
import { CONSTAT, OUVERTURE, PRIX, QUESTIONS } from './textes';
import CrmClient from './CrmClient';

const description =
  'CRM/ERP sur mesure pour PME : clients, facturation, RH, outil métier. À partir de 5 000 € HT, après un audit du besoin. Elevora, à Nantes.';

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
          {
            ...serviceSchema({
              name: 'CRM/ERP sur mesure',
              description,
              path: '/services/crm-outil-de-gestion',
              serviceType: "Développement d'outil métier",
            }),
            // « à partir de », hors taxes : le même montant que celui de la page
            offers: { '@type': 'Offer', priceSpecification: { '@type': 'PriceSpecification', minPrice: PRIX.ht, priceCurrency: 'EUR', valueAddedTaxIncluded: false } },
          },
          breadcrumbSchema([
            { name: 'Accueil', path: '/' },
            { name: 'CRM/ERP sur mesure', path: '/services/crm-outil-de-gestion' },
          ]),
          faqSchema([...QUESTIONS.questions]),
        ]}
      />
      <div className="sv">
        <Ouverture titre={OUVERTURE.titre} chapeau={OUVERTURE.chapeau} action={OUVERTURE.action} lien={OUVERTURE.lien} legende={OUVERTURE.legende}>
          <EcranOutil description={OUVERTURE.ecran} />
        </Ouverture>
      </div>
      <div className="li li--suite">
        <Facade id="pour-qui" {...CONSTAT} />
      </div>
      <CrmClient />
    </>
  );
}
