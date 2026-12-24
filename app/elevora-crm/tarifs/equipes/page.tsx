import type { Metadata } from 'next';
import Link from 'next/link';
import StructuredData from '@/components/StructuredData';
import EcrmBascule from '@/components/elevora-crm/EcrmBascule';
import EcrmExplorer from '@/components/elevora-crm/EcrmExplorer';
import EcrmFinal from '@/components/elevora-crm/EcrmFinal';
import { breadcrumbSchema } from '@/lib/seo';
import { CATALOGUE_REPLI, serverCatalog } from '@/lib/elevora-crm/api';
import { NOM_PRODUIT, PAGES_PRODUIT } from '@/lib/produit';
import { metaProduit, softwareSchema } from '@/lib/produit-seo';
import { TARIFS, TARIFS_EQUIPES } from '@/lib/produit-textes';
import Nuages from '@/components/produit/ciel/Nuages';
import { poppinsEcran } from '@/components/produit/ciel/police';
import '@/components/produit/ciel/ciel.css';
import '@/components/elevora-crm/tarifs.css';

export const revalidate = 3600;

const PATH = PAGES_PRODUIT.tarifsEquipes;
const URL_ABS = `https://elevora-agency.com${PATH}`;

export const metadata: Metadata = metaProduit(PATH, TARIFS_EQUIPES.seoTitre, TARIFS_EQUIPES.seoDescription);

/** Page sœur des tarifs : l'offre Entreprise, au nombre de licences, et les métiers (retour du 24/12/2026). */
export default async function TarifsEquipesPage() {
  const catalog = await serverCatalog();
  return (
    <>
      <StructuredData
        data={[
          breadcrumbSchema([
            { name: 'Accueil', path: '/' },
            { name: NOM_PRODUIT, path: PAGES_PRODUIT.accueil },
            { name: TARIFS.intitule, path: PAGES_PRODUIT.tarifs },
            { name: TARIFS_EQUIPES.intitule, path: PATH },
          ]),
          softwareSchema(catalog ?? CATALOGUE_REPLI, URL_ABS, TARIFS_EQUIPES.seoDescription, catalog !== null, 'equipes'),
        ]}
      />
      <div className={`cl cl-ciel cl-ciel--court tf ${poppinsEcran.variable}`}>
        <header className="tf-tete">
          <Nuages liste={[
            { forme: 'a', style: { left: '-12vw', top: '30px', width: 'min(640px, 80vw)' } },
            { forme: 'b', style: { right: '-6vw', top: '70px', width: 'min(520px, 60vw)' } },
          ]} />
          <div className="container">
            <h1 className="cl-titre" id="pdt-tarifs-titre">
              {TARIFS_EQUIPES.titreDebut}
              <em>{TARIFS_EQUIPES.titreFin}</em>
            </h1>
            <p className="cl-chapo">{TARIFS_EQUIPES.intro}</p>
            <EcrmBascule actif="equipes" />
          </div>
        </header>

        <EcrmExplorer initialCatalog={catalog} vue="equipes" />
        <div className="container tf-faqlien">
          <p>
            {TARIFS.questionsAvant}
            <Link href={PAGES_PRODUIT.questions} className="cl-lien">
              {TARIFS.questionsLien}
            </Link>
          </p>
        </div>
      </div>

      <EcrmFinal />
    </>
  );
}
