import type { Metadata } from 'next';
import Link from 'next/link';
import StructuredData from '@/components/StructuredData';
import EcrmExplorer from '@/components/elevora-crm/EcrmExplorer';
import EcrmFinal from '@/components/elevora-crm/EcrmFinal';
import EcrmReveal from '@/components/elevora-crm/EcrmReveal';
import { ECRM_CSS } from '@/components/elevora-crm/styles';
import { breadcrumbSchema } from '@/lib/seo';
import { serverCatalog } from '@/lib/elevora-crm/api';
import { NOM_PRODUIT, PAGES_PRODUIT } from '@/lib/produit';
import { metaProduit, softwareSchema } from '@/lib/produit-seo';
import { TARIFS } from '@/lib/produit-textes';

// Catalogue relu auprès du SaaS au plus une fois par heure pour le premier rendu ; le navigateur le relit
// ensuite à jour. Serveur indisponible : message clair, aucun prix affiché (EcrmExplorer).
export const revalidate = 3600;

const PATH = PAGES_PRODUIT.tarifs;
const URL_ABS = `https://elevora-agency.com${PATH}`;

export const metadata: Metadata = metaProduit(PATH, TARIFS.seoTitre, TARIFS.seoDescription);

/**
 * Tarifs du produit (consigne § 6.3) : reprend tel quel l'explorateur des offres de l'ancienne page
 * (onglets Indépendant / Entreprise, curseur, cartes, tableau, questionnaire, composition à la carte).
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
          softwareSchema(catalog, URL_ABS, TARIFS.seoDescription),
        ]}
      />
      <style dangerouslySetInnerHTML={{ __html: ECRM_CSS }} />

      <section className="pdt-entete pdt-entete--tarifs" aria-labelledby="pdt-tarifs-titre">
        <div className="container">
          <span className="pdt-intitule">{NOM_PRODUIT}</span>
          <h1 className="pdt-h1" id="pdt-tarifs-titre">
            {TARIFS.titreDebut}
            <em>{TARIFS.titreFin}</em>
          </h1>
          <p className="pdt-lead">{TARIFS.intro}</p>
        </div>
      </section>

      <div className="ecrm-page">
        <EcrmReveal>
          <EcrmExplorer initialCatalog={catalog} />
        </EcrmReveal>
        <div className="container pdt-tarifs-faq">
          <p>
            {TARIFS.questionsAvant}
            <Link href={PAGES_PRODUIT.questions} className="pdt-lien">
              {TARIFS.questionsLien}
            </Link>
          </p>
        </div>
      </div>

      <EcrmFinal />
    </>
  );
}
