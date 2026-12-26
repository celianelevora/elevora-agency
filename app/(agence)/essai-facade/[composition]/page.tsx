/** ESSAI, À NE PAS RÉUNIR : la page CRM/ERP avec une autre composition de la façade (/essai-facade/a et /essai-facade/b). */
import { notFound } from 'next/navigation';
import Ouverture from '@/components/agence/service/Ouverture';
import Facade from '@/components/agence/crm/Facade';
import EcranOutil from '@/components/agence/service/EcranOutil';
import '@/components/agence/service/service.css';
import '@/components/agence/lieux/lieux.css';
import '@/components/agence/crm/crm.css';
import { CONSTAT, OUVERTURE } from '../../services/crm-outil-de-gestion/textes';
import CrmClient from '../../services/crm-outil-de-gestion/CrmClient';

export const metadata = { title: 'Essai de façade', robots: { index: false, follow: false } };
export const generateStaticParams = () => [{ composition: 'a' }, { composition: 'b' }];

export default async function Page({ params }: { params: Promise<{ composition: string }> }) {
  const { composition } = await params;
  if (composition !== 'a' && composition !== 'b') notFound();
  return (
    <>
      <div className="sv">
        <Ouverture titre={OUVERTURE.titre} chapeau={OUVERTURE.chapeau} action={OUVERTURE.action} lien={OUVERTURE.lien} legende={OUVERTURE.legende}>
          <EcranOutil description={OUVERTURE.ecran} />
        </Ouverture>
      </div>
      <div className="li li--suite"><Facade id="pour-qui" {...CONSTAT} composition={composition} /></div>
      <CrmClient />
    </>
  );
}
