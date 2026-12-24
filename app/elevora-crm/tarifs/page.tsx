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
import { TARIFS } from '@/lib/produit-textes';
import Nuages from '@/components/produit/ciel/Nuages';
import { poppinsEcran } from '@/components/produit/ciel/police';
import '@/components/produit/ciel/ciel.css';
import '@/components/elevora-crm/tarifs.css';

// Catalogue relu auprès du SaaS au plus une fois par heure pour le premier rendu ; le navigateur le relit
// ensuite à jour. Serveur indisponible : la grille v3 écrite dans le site, avec une mention (EcrmExplorer).
export const revalidate = 3600;

const PATH = PAGES_PRODUIT.tarifs;
const URL_ABS = `https://elevora-agency.com${PATH}`;

export const metadata: Metadata = metaProduit(PATH, TARIFS.seoTitre, TARIFS.seoDescription);

/**
 * Tarifs du produit (consigne § 6.3, visuel S15) : réglages et facture de l'abonnement dès l'arrivée,
 * puis tableau comparatif, questionnaire et composition à la carte.
 * Aucun prix écrit ici : tout vient de /public/site/catalog et /public/site/quote.
 */
export default async function TarifsProduitPage() {
  const catalog = await serverCatalog();
  return (
    <>
      <StructuredData
        data={[
          breadcrumbSchema([
            { name: 'Accueil', path: '/' },
            { name: NOM_PRODUIT, path: PAGES_PRODUIT.accueil },
            { name: TARIFS.intitule, path: PATH },
          ]),
          // Serveur muet : la page affiche la grille v3 du site, les données structurées la reprennent.
          softwareSchema(catalog ?? CATALOGUE_REPLI, URL_ABS, TARIFS.seoDescription, catalog !== null, 'independants'),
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
              {TARIFS.titreDebut}
              <em>{TARIFS.titreFin}</em>
            </h1>
            <p className="cl-chapo">{TARIFS.intro}</p>
            <EcrmBascule actif="independants" />
          </div>
        </header>

        <EcrmExplorer initialCatalog={catalog} />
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
