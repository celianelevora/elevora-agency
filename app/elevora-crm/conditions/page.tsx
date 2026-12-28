import type { Metadata } from 'next';
import TexteLegal from '@/components/elevora-crm/TexteLegal';
import source from '@/content/logiciel/conditions.json';
import { DE_NOM_PRODUIT, NOM_PRODUIT } from '@/lib/produit';
import { metaProduit } from '@/lib/produit-seo';

const PATH = '/elevora-crm/conditions';

export const metadata: Metadata = metaProduit(
  PATH,
  `Conditions d’utilisation ${DE_NOM_PRODUIT}`,
  `Conditions générales d’utilisation du logiciel ${NOM_PRODUIT} : compte, usages permis et interdits, intelligence artificielle, données et responsabilités.`,
);

export default function ConditionsLogiciel() {
  return <TexteLegal chemin={PATH} nom="Conditions d’utilisation" source={source} />;
}
