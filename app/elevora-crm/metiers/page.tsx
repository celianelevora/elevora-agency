import type { Metadata } from 'next';
import Link from 'next/link';
import StructuredData from '@/components/StructuredData';
import EcrmFinal from '@/components/elevora-crm/EcrmFinal';
import BlocSurMesure from '@/components/produit/BlocSurMesure';
import Icone from '@/components/produit/ciel/icones';
import Nuages from '@/components/produit/ciel/Nuages';
import { poppinsEcran } from '@/components/produit/ciel/police';
import MemeLogiciel from '@/components/produit/metiers/MemeLogiciel';
import Decor from '@/components/produit/decors/Decor';
import Papier from '@/components/produit/metiers/Papiers';
import { SITE, breadcrumbSchema } from '@/lib/seo';
import { CRM_API_BASE, serverCatalog } from '@/lib/elevora-crm/api';
import { HERO } from '@/lib/elevora-crm/copy';
import { signupFallback } from '@/lib/elevora-crm/links';
import { lienEssai, texteEssai } from '@/lib/elevora-crm/ouverture';
import { METIERS, estDisponible, modulesDuMetier } from '@/lib/metiers-produit';
import { MODULES } from '@/lib/modules-site';
import { NOM_PRODUIT, PAGES_PRODUIT } from '@/lib/produit';
import { DONNEES_METIERS, PAGE_METIERS as T } from '@/lib/produit-metiers';
import { metaProduit } from '@/lib/produit-seo';
import { METIERS_PAGE, METIERS_TEXTES, remplir } from '@/lib/produit-textes';
import Revele from '@/components/mouvement/Revele';
import Mots from '@/components/mouvement/Mots';
import '@/components/produit/ciel/ciel.css';
import '@/components/produit/metiers/metiers.css';

// La disponibilité des modules est relue auprès du SaaS au plus une fois par heure.
export const revalidate = 3600;

const PATH = PAGES_PRODUIT.metiers;

export const metadata: Metadata = metaProduit(PATH, METIERS_PAGE.seoTitre, METIERS_PAGE.seoDescription);

/**
 * Métiers (refonte du 23/12/2026, direction : « le papier de votre journée »). Les sept papiers mènent aux sept pages ;
 * l'état de chacun est lu sur le serveur. Puis ce qui sert déjà à tous les métiers. Aucun prix.
 */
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
      <noscript><style>{'.ml__choix{display:none!important}'}</style></noscript>

      <div className={`cl cl-ciel me ${poppinsEcran.variable}`}>
        {/* 1. La grande table vue de haut : sept chemises, une par métier, toutes visibles sans défiler */}
        <section className="me-table" aria-labelledby="pdt-metiers-page-titre">
          <Decor scene="table" />
          <div className="me-table__grille">
            <Revele className="me-texte">
              <h1 className="cl-titre" id="pdt-metiers-page-titre" data-revele="lignes">
                <Mots texte={METIERS_PAGE.titreDebut} />
                <em><Mots texte={METIERS_PAGE.titreFin} /></em>
              </h1>
              <p className="cl-chapo" data-revele="monte">{METIERS_PAGE.intro}</p>
              <div className="me-actions" data-revele="monte">
                <a href={lienEssai(signupFallback(CRM_API_BASE))} className="cl-btn">{texteEssai(HERO.button)}</a>
              </div>
              <p className="cl-petit" data-revele="monte">{HERO.belowButton}</p>
            </Revele>
            <h2 className="cl-sr">{METIERS_PAGE.listeTitre}</h2>
            <ul className="me-papiers" aria-label={T.papiersLabel}>
              {METIERS.map((m, i) => {
                const textes = METIERS_TEXTES[m.slug];
                const n = modulesDuMetier(m.famille, MODULES).propres.filter((x) => estDisponible(x, catalog)).length;
                return (
                  <li key={m.slug} className={`me-p me-p--${m.slug}`} style={{ '--k': i } as React.CSSProperties}>
                    <Link href={`${PATH}/${m.slug}`} data-metier={m.slug}>
                      <span className="me-p__pose"><Papier metier={m.slug} vignette /></span>
                      <span className="me-p__poche">
                        <span className="me-p__nom">{textes.nom}<Icone nom="fleche" /></span>
                        <span className="me-p__texte">{textes.accroche}</span>
                        <span className={`cl-puce ${n > 0 ? 'cl-puce--vert' : 'cl-puce--gris'}`}>
                          {n === 0 ? METIERS_PAGE.compteBientot : n === 1 ? METIERS_PAGE.compteDisponible : remplir(METIERS_PAGE.compteDisponibles, { n })}
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        {/* 2. Ce qui sert déjà à tous : le même écran, le vocabulaire de chacun */}
        <section className="cl-sec me-meme" aria-labelledby="me-meme-titre">
          <Nuages liste={[{ forme: 'a', style: { right: '-14vw', top: '-3vw', width: 'min(640px, 86vw)' } }, { forme: 'c', style: { left: '-14vw', top: '58%', width: 'min(620px, 80vw)' } }]} />
          <Revele className="container">
            <div className="me-tete">
              <h2 className="cl-titre cl-titre--moyen" id="me-meme-titre" data-revele="lignes">
                <Mots texte={T.memeDebut} />
                <em><Mots texte={T.memeFin} /></em>
              </h2>
              <p className="cl-chapo" data-revele="monte">{T.memeTexte}</p>
            </div>
            <div data-revele="monte">
              <MemeLogiciel metiers={METIERS.map((m) => ({ slug: m.slug, nom: METIERS_TEXTES[m.slug].nom, ecran: DONNEES_METIERS[m.slug].ecran }))} />
            </div>
            <p className="cl-petit me-exemple">{T.exemple}</p>
          </Revele>
        </section>

        <BlocSurMesure />
      </div>
      <EcrmFinal />
    </>
  );
}
