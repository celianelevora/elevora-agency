import type { Metadata } from 'next';
import Link from 'next/link';
import StructuredData from '@/components/StructuredData';
import EcrmFinal from '@/components/elevora-crm/EcrmFinal';
import { ECRM_CSS } from '@/components/elevora-crm/styles';
import BlocSurMesure from '@/components/produit/BlocSurMesure';
import { SITE, breadcrumbSchema } from '@/lib/seo';
import { CRM_API_BASE, serverCatalog } from '@/lib/elevora-crm/api';
import { HERO } from '@/lib/elevora-crm/copy';
import { signupFallback } from '@/lib/elevora-crm/links';
import { METIERS, estDisponible, modulesDuMetier } from '@/lib/metiers-produit';
import { MODULES } from '@/lib/modules-produit';
import { NOM_PRODUIT, PAGES_PRODUIT } from '@/lib/produit';
import { metaProduit } from '@/lib/produit-seo';
import { METIERS_PAGE, METIERS_TEXTES, remplir } from '@/lib/produit-textes';
import Revele from '@/components/mouvement/Revele';
import Mots from '@/components/mouvement/Mots';

// La disponibilité des modules est relue auprès du SaaS au plus une fois par heure.
export const revalidate = 3600;

const PATH = PAGES_PRODUIT.metiers;

export const metadata: Metadata = metaProduit(PATH, METIERS_PAGE.seoTitre, METIERS_PAGE.seoDescription);

/** Pages par métier (consigne § 6.5) : la liste des familles métier du catalogue. */
export default async function MetiersPage() {
  const catalog = await serverCatalog();
  return (
    <>
      <StructuredData
        data={[
          breadcrumbSchema([
            { name: 'Accueil', path: '/' },
            { name: NOM_PRODUIT, path: PAGES_PRODUIT.accueil },
            { name: METIERS_PAGE.intitule, path: PATH },
          ]),
          {
            '@context': 'https://schema.org',
            '@type': 'ItemList',
            itemListElement: METIERS.map((m, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              name: METIERS_TEXTES[m.slug].nom,
              url: `${SITE.url}${PATH}/${m.slug}`,
            })),
          },
        ]}
      />
      <style dangerouslySetInnerHTML={{ __html: ECRM_CSS }} />

      <section className="pdt-entete pdt-entete--metiers" aria-labelledby="pdt-metiers-page-titre">
        <Revele className="container">
          <span className="pdt-intitule" data-revele="monte">{NOM_PRODUIT}</span>
          <h1 className="pdt-h1" data-revele="lignes" id="pdt-metiers-page-titre">
            <Mots texte={METIERS_PAGE.titreDebut} />
            <em><Mots texte={METIERS_PAGE.titreFin} /></em>
          </h1>
          <p className="pdt-lead" data-revele="monte">{METIERS_PAGE.intro}</p>
          <div className="pdt-entete__actions" data-revele="monte">
            <a href={signupFallback(CRM_API_BASE)} className="pdt-btn pdt-btn--framboise">
              {HERO.button}
            </a>
          </div>
          <p className="pdt-entete__sous" data-revele="monte">{HERO.belowButton}</p>
        </Revele>
      </section>

      <section className="pdt-sec pdt-texture" aria-labelledby="pdt-metiers-choix-titre">
        <Revele className="container">
          <h2 className="pdt-h2 pdt-h2--liste" id="pdt-metiers-choix-titre" data-revele="lignes"><Mots texte={METIERS_PAGE.listeTitre} /></h2>
          <ul className="pdt-modules">
            {METIERS.map((m) => {
              const textes = METIERS_TEXTES[m.slug];
              const n = modulesDuMetier(m.famille, MODULES).propres.filter((x) => estDisponible(x, catalog)).length;
              return (
                <li key={m.slug} data-revele="monte">
                  <article className="pdt-module pdt-module--cliquable" aria-labelledby={`metier-${m.slug}`}>
                    <span className={`pdt-statut ${n > 0 ? 'pdt-statut--dispo' : 'pdt-statut--bientot'}`}>
                      {n === 0 ? METIERS_PAGE.compteBientot : n === 1 ? METIERS_PAGE.compteDisponible : remplir(METIERS_PAGE.compteDisponibles, { n })}
                    </span>
                    <h3 id={`metier-${m.slug}`}>{textes.nom}</h3>
                    <p className="pdt-module__phrase">{textes.accroche}</p>
                    <Link href={`${PATH}/${m.slug}`} className="pdt-module__lien">
                      {METIERS_PAGE.voir}
                      <span className="pdt-sr"> : {textes.nom}</span>
                    </Link>
                  </article>
                </li>
              );
            })}
          </ul>
        </Revele>
      </section>

      <BlocSurMesure />
      <EcrmFinal />
    </>
  );
}
