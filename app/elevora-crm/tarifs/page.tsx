import type { Metadata } from 'next';
import Link from 'next/link';
import StructuredData from '@/components/StructuredData';
import EcrmExplorer from '@/components/elevora-crm/EcrmExplorer';
import EcrmFinal from '@/components/elevora-crm/EcrmFinal';
import { ECRM_CSS } from '@/components/elevora-crm/styles';
import { breadcrumbSchema } from '@/lib/seo';
import { CATALOGUE_REPLI, serverCatalog } from '@/lib/elevora-crm/api';
import { NOM_PRODUIT, PAGES_PRODUIT } from '@/lib/produit';
import { metaProduit, softwareSchema } from '@/lib/produit-seo';
import { TARIFS } from '@/lib/produit-textes';
import Revele from '@/components/mouvement/Revele';
import Mots from '@/components/mouvement/Mots';

// Catalogue relu auprès du SaaS au plus une fois par heure pour le premier rendu ; le navigateur le relit
// ensuite à jour. Serveur indisponible : la grille v3 écrite dans le site, avec une mention (EcrmExplorer).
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
          // Serveur muet : la page affiche la grille v3 du site, les données structurées la reprennent.
          softwareSchema(catalog ?? CATALOGUE_REPLI, URL_ABS, TARIFS.seoDescription, catalog !== null),
        ]}
      />
      <style dangerouslySetInnerHTML={{ __html: ECRM_CSS }} />

      <section className="pdt-entete pdt-entete--tarifs" aria-labelledby="pdt-tarifs-titre">
        <Revele className="container">
          <span className="pdt-intitule" data-revele="monte">{NOM_PRODUIT}</span>
          <h1 className="pdt-h1" data-revele="lignes" id="pdt-tarifs-titre">
            <Mots texte={TARIFS.titreDebut} />
            <em><Mots texte={TARIFS.titreFin} /></em>
          </h1>
          <p className="pdt-lead" data-revele="monte">{TARIFS.intro}</p>
        </Revele>
      </section>

      <div className="ecrm-page">
        <EcrmExplorer initialCatalog={catalog} />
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
