import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import StructuredData from '@/components/StructuredData';
import EcrmFinal from '@/components/elevora-crm/EcrmFinal';
import { ECRM_CSS } from '@/components/elevora-crm/styles';
import BlocSurMesure from '@/components/produit/BlocSurMesure';
import CarteModule from '@/components/produit/CarteModule';
import { breadcrumbSchema } from '@/lib/seo';
import { CRM_API_BASE, serverCatalog } from '@/lib/elevora-crm/api';
import { HERO } from '@/lib/elevora-crm/copy';
import { signupFallback } from '@/lib/elevora-crm/links';
import { METIERS, estDisponible, modulesDuMetier } from '@/lib/metiers-produit';
import { MODULES } from '@/lib/modules-produit';
import { NOM_PRODUIT, PAGES_PRODUIT } from '@/lib/produit';
import { metaProduit } from '@/lib/produit-seo';
import { METIERS_PAGE, METIERS_TEXTES } from '@/lib/produit-textes';
import Revele from '@/components/mouvement/Revele';
import Mots from '@/components/mouvement/Mots';

export const revalidate = 3600;
export const dynamicParams = false;

export function generateStaticParams() {
  return METIERS.map((m) => ({ metier: m.slug }));
}

type Props = { params: Promise<{ metier: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { metier } = await params;
  const textes = METIERS_TEXTES[metier];
  if (!textes) return {};
  return metaProduit(
    `${PAGES_PRODUIT.metiers}/${metier}`,
    `${NOM_PRODUIT} ${textes.titreDebut.toLowerCase()}${textes.titreFin} : les modules du métier`,
    `${textes.accroche} Les modules de ${NOM_PRODUIT} pour ce métier, avec leur disponibilité.`,
  );
}

/**
 * Page d'un métier (consigne § 6.5) : un texte sobre, les modules de la famille et ceux qu'ils
 * demandent. Disponibilité lue sur le serveur ; AUCUN total de prix (décision du 16/12/2026 :
 * les modules métier ne sont pas en vente, on ne chiffre pas ce qui ne s'achète pas).
 */
export default async function MetierPage({ params }: Props) {
  const { metier } = await params;
  const entree = METIERS.find((m) => m.slug === metier);
  if (!entree) notFound();
  const textes = METIERS_TEXTES[entree.slug];
  const catalog = await serverCatalog();
  const { propres, prerequis } = modulesDuMetier(entree.famille, MODULES);
  const aucun = !propres.some((m) => estDisponible(m, catalog));
  const path = `${PAGES_PRODUIT.metiers}/${entree.slug}`;
  return (
    <>
      <StructuredData
        data={[
          breadcrumbSchema([
            { name: 'Accueil', path: '/' },
            { name: NOM_PRODUIT, path: PAGES_PRODUIT.accueil },
            { name: METIERS_PAGE.intitule, path: PAGES_PRODUIT.metiers },
            { name: textes.nom, path },
          ]),
        ]}
      />
      <style dangerouslySetInnerHTML={{ __html: ECRM_CSS }} />

      <section className={`pdt-entete pdt-entete--metier-${entree.slug}`} aria-labelledby="pdt-metier-titre">
        <Revele className="container">
          <Link href={PAGES_PRODUIT.metiers} className="pdt-retour" data-revele="monte">
            <span aria-hidden="true">←</span> {METIERS_PAGE.retour}
          </Link>
          <span className="pdt-intitule" data-revele="monte">{NOM_PRODUIT}</span>
          <h1 className="pdt-h1" data-revele="lignes" id="pdt-metier-titre">
            <Mots texte={textes.titreDebut} />
            <em><Mots texte={textes.titreFin} /></em>
          </h1>
          <p className="pdt-lead" data-revele="monte">{textes.texte}</p>
          {aucun && <p className="pdt-entete__note" data-revele="monte">{METIERS_PAGE.aucunDisponible}</p>}
          <div className="pdt-entete__actions" data-revele="monte">
            <a href={signupFallback(CRM_API_BASE)} className="pdt-btn pdt-btn--framboise">
              {HERO.button}
            </a>
            <Link href={PAGES_PRODUIT.tarifs} className="pdt-btn pdt-btn--contour">
              {METIERS_PAGE.tarifs}
            </Link>
          </div>
          <p className="pdt-entete__sous" data-revele="monte">
            {HERO.belowButton}
            {aucun && ` ${METIERS_PAGE.essaiPortee}`}
          </p>
        </Revele>
      </section>

      <section className="pdt-sec pdt-texture" aria-labelledby="pdt-metier-modules-titre">
        <Revele className="container">
          <h2 className="pdt-h2 pdt-h2--liste" id="pdt-metier-modules-titre" data-revele="lignes"><Mots texte={METIERS_PAGE.propresTitre} /></h2>
          <ul className="pdt-modules">
            {propres.map((m) => (
              <li key={m.code} data-revele="monte">
                <CarteModule module={m} disponible={estDisponible(m, catalog)} puces />
              </li>
            ))}
          </ul>
          {prerequis.length > 0 && (
            <div className="pdt-prerequis">
              <h2 className="pdt-h2" data-revele="lignes"><Mots texte={METIERS_PAGE.prerequisTitre} /></h2>
              <p className="pdt-texte" data-revele="monte">{METIERS_PAGE.prerequisTexte}</p>
              <ul className="pdt-modules">
                {prerequis.map((m) => (
                  <li key={m.code} data-revele="monte">
                    <CarteModule module={m} disponible={estDisponible(m, catalog)} />
                  </li>
                ))}
              </ul>
            </div>
          )}
          <p className="pdt-suite">
            <Link href={PAGES_PRODUIT.modules} className="pdt-lien">
              {METIERS_PAGE.tousModules}
            </Link>
          </p>
        </Revele>
      </section>

      <nav className="pdt-sec pdt-sec--filet" aria-labelledby="pdt-autres-metiers-titre">
        <div className="container pdt-sommaire pdt-sommaire--plat">
          <p className="pdt-sommaire__titre" id="pdt-autres-metiers-titre">{METIERS_PAGE.autres}</p>
          <ul>
            {METIERS.filter((m) => m.slug !== entree.slug).map((m) => (
              <li key={m.slug}>
                <Link href={`${PAGES_PRODUIT.metiers}/${m.slug}`}>{METIERS_TEXTES[m.slug].nom}</Link>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      <BlocSurMesure />
      <EcrmFinal />
    </>
  );
}
