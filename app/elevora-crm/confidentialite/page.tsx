import type { Metadata } from 'next';
import TexteLegal from '@/components/elevora-crm/TexteLegal';
import source from '@/content/logiciel/confidentialite.json';
import { DE_NOM_PRODUIT, NOM_PRODUIT } from '@/lib/produit';
import { metaProduit } from '@/lib/produit-seo';

const PATH = '/elevora-crm/confidentialite';

export const metadata: Metadata = metaProduit(
  PATH,
  `Confidentialité du logiciel ${NOM_PRODUIT}`,
  `Politique de confidentialité ${DE_NOM_PRODUIT} : données du compte et des clients, compte Google (Agenda et Meet), durées de conservation et vos droits.`,
);

export default function ConfidentialiteLogiciel() {
  return <TexteLegal chemin={PATH} nom="Confidentialité" source={source} />;
}
