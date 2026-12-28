import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import StructuredData from '@/components/StructuredData';
import EcrmFinal from '@/components/elevora-crm/EcrmFinal';
import BlocSurMesure from '@/components/produit/BlocSurMesure';
import CarteModule from '@/components/produit/CarteModule';
import Nuages from '@/components/produit/ciel/Nuages';
import { poppinsEcran } from '@/components/produit/ciel/police';
import Annotations from '@/components/produit/metiers/Annotations';
import EcranMetier from '@/components/produit/metiers/EcranMetier';
import AutresMetiers from '@/components/produit/metiers/AutresMetiers';
import { SOMBRES } from '@/components/produit/metiers/tons';
import Decor from '@/components/produit/decors/Decor';
import Papier from '@/components/produit/metiers/Papiers';
import { breadcrumbSchema } from '@/lib/seo';
import { CRM_API_BASE, serverCatalog } from '@/lib/elevora-crm/api';
import { HERO } from '@/lib/elevora-crm/copy';
import { signupFallback } from '@/lib/elevora-crm/links';
import { lienEssai, selonOuverture, texteEssai } from '@/lib/elevora-crm/ouverture';
import { METIERS, estDisponible, modulesDuMetier } from '@/lib/metiers-produit';
import { MODULES } from '@/lib/modules-site';
import { DE_NOM_PRODUIT, NOM_PRODUIT, PAGES_PRODUIT } from '@/lib/produit';
import { DONNEES_METIERS, PAGE_METIERS as T } from '@/lib/produit-metiers';
import { metaProduit } from '@/lib/produit-seo';
import { METIERS_PAGE, METIERS_TEXTES, MODULES_PAGE, remplir } from '@/lib/produit-textes';
import Revele from '@/components/mouvement/Revele';
import Mots from '@/components/mouvement/Mots';
import '@/components/produit/ciel/ciel.css';
import '@/components/produit/metiers/metiers.css';
import '@/components/produit/volets.css';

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
    `${textes.titreSeo} | ${NOM_PRODUIT}`,
    `${textes.accroche} Les modules ${DE_NOM_PRODUIT} pour ce métier${selonOuverture(', avec leur disponibilité', ' : ouverture prochaine')}.`,
  );
}

/**
 * Page d'un métier (refonte du 23/12/2026) : le papier de tous les jours, annoté ; ce qui sert dès aujourd'hui ; puis tous
 * les modules de la famille et ceux qu'ils demandent. Disponibilité lue sur le serveur ; AUCUN total de prix (décision du
 * 16/12/2026 : on ne chiffre pas ce qui ne s'achète pas).
 */
export default async function MetierPage({ params }: Props) {
  const { metier } = await params;
  const entree = METIERS.find((m) => m.slug === metier);
  if (!entree) notFound();
  const textes = METIERS_TEXTES[entree.slug];
  const catalog = await serverCatalog();
  const { propres, prerequis } = modulesDuMetier(entree.famille, MODULES);
  const aucun = !propres.some((m) => estDisponible(m, catalog));
  const donnees = DONNEES_METIERS[entree.slug];
  const deja = donnees.deja.map((d) => ({ texte: d.texte, m: MODULES.find((m) => m.code === d.code) })).filter((d): d is { texte: string; m: (typeof MODULES)[number] } => d.m !== undefined && estDisponible(d.m, catalog));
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
      <div className={`cl cl-ciel me me-fond--${entree.slug} ${poppinsEcran.variable}`}>
        {/* 1. Le papier du métier et ses repères, posés dans la matière du métier */}
        <section className={`pm-sec${SOMBRES.has(entree.slug) ? ' pm-sec--nuit' : ''}`} aria-labelledby="pdt-metier-titre">
          <div className="pm-decor"><div><Decor scene={entree.slug} /></div></div>
          <div className="container">
            <Annotations>
              <div className="pm__gauche">
                <Revele className="pm__tete">
                  <h1 className="cl-titre" data-revele="lignes" id="pdt-metier-titre">
                    <Mots texte={textes.titreDebut} />
                    <em><Mots texte={textes.titreFin} /></em>
                  </h1>
                  <p className="cl-chapo" data-revele="monte">{textes.texte}</p>
                  <div className="me-actions" data-revele="monte">
                    <a href={lienEssai(signupFallback(CRM_API_BASE))} className="cl-btn">{texteEssai(HERO.button)}</a>
                    <Link href={PAGES_PRODUIT.tarifs} className="cl-btn cl-btn--verre">{METIERS_PAGE.tarifs}</Link>
                    <Link href={PAGES_PRODUIT.tarifsEquipes} className="cl-lien">{METIERS_PAGE.tarifsEquipes}</Link>
                  </div>
                  <p className="cl-petit" data-revele="monte">{HERO.belowButton}{aucun && ` ${METIERS_PAGE.essaiPortee}`}</p>
                  <Link href={PAGES_PRODUIT.metiers} data-metier="table" className="cl-lien pm__retour" data-revele="monte">{METIERS_PAGE.retour}</Link>
                </Revele>
                <ol className="pm__reperes">
                  {donnees.reperes.map((r, i) => (
                    <li key={r.titre} data-repere={i + 1}>
                      <span className="pm__n" aria-hidden="true">{i + 1}</span>
                      <div>
                        <h2><span className="cl-sr">{remplir(T.repereSurPapier, { n: i + 1 })} : </span>{r.titre}</h2>
                        <p>{r.texte}</p>
                        <ul>
                          {r.codes.map((c) => MODULES.find((m) => m.code === c)).filter((m) => m !== undefined).map((m) => (
                            <li key={m.code}><a href={`#module-${m.code}`} className="cl-lien">{m.nom}</a><span className={`cl-puce ${estDisponible(m, catalog) ? 'cl-puce--vert' : 'cl-puce--gris'}`}>{estDisponible(m, catalog) ? MODULES_PAGE.disponible : MODULES_PAGE.bientot}</span></li>
                          ))}
                        </ul>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
              <figure className="pm__papier">
                <Papier metier={entree.slug} />
                <figcaption className="cl-petit">{donnees.papier}. {T.papierExemple}</figcaption>
              </figure>
            </Annotations>
          </div>
        </section>

        {/* 2. Ce qui sert dès aujourd'hui */}
        <section className="cl-sec" aria-labelledby="pm-deja-titre">
          <Nuages liste={[{ forme: 'b', style: { right: '-14vw', top: '2%', width: 'min(620px, 82vw)' } }]} />
          <Revele className="container">
            <div className="me-tete">
              <h2 className="cl-titre cl-titre--moyen" id="pm-deja-titre" data-revele="lignes"><Mots texte={T.aujourdhuiDebut} /><em><Mots texte={T.aujourdhuiFin} /></em></h2>
              <p className="cl-chapo" data-revele="monte">{T.aujourdhuiTexte}</p>
            </div>
            <div className="pm-deja" data-revele="monte">
              <EcranMetier ecran={donnees.ecran} />
              <ul>
                {deja.map(({ m, texte }) => (
                  <li key={m.code}><Link href={`${PAGES_PRODUIT.modules}#module-${m.code}`}><b>{m.nom}</b><span>{texte}</span></Link></li>
                ))}
              </ul>
            </div>
            <p className="cl-petit me-exemple">{T.exemple}</p>
          </Revele>
        </section>

        {/* 3. Tous les modules du métier, puis ceux qu'ils demandent */}
        <section className="cl-sec pm-modules" aria-labelledby="pdt-metier-modules-titre">
          <Revele className="container pm-modules__grille">
            <div className="pm-modules__tete">
              <h2 className="cl-titre cl-titre--moyen" id="pdt-metier-modules-titre" data-revele="lignes"><Mots texte={METIERS_PAGE.propresTitre} /></h2>
              <p className="cl-chapo" data-revele="monte">{aucun ? METIERS_PAGE.aucunDisponible : T.modulesTexteDispo} {aucun && T.modulesTexte}</p>
              <Link href={PAGES_PRODUIT.modules} className="cl-lien" data-revele="monte">{METIERS_PAGE.tousModules}</Link>
            </div>
            <div className="pm-modules__liste">
              {propres.map((m) => <CarteModule key={m.code} module={m} disponible={estDisponible(m, catalog)} />)}
              {prerequis.length > 0 && (
                <div className="pm-avec">
                  <h2>{METIERS_PAGE.prerequisTitre}</h2>
                  <p>{METIERS_PAGE.prerequisTexte}</p>
                  {prerequis.map((m) => <CarteModule key={m.code} module={m} disponible={estDisponible(m, catalog)} />)}
                </div>
              )}
            </div>
          </Revele>
        </section>

        <AutresMetiers
          titre={METIERS_PAGE.autres}
          tous={{ texte: METIERS_PAGE.retour, href: PAGES_PRODUIT.metiers }}
          metiers={METIERS.filter((m) => m.slug !== entree.slug).map((m) => ({ slug: m.slug, nom: METIERS_TEXTES[m.slug].nom, accroche: METIERS_TEXTES[m.slug].accroche, href: `${PAGES_PRODUIT.metiers}/${m.slug}` }))}
        />

        <BlocSurMesure />
      </div>
      <EcrmFinal />
    </>
  );
}
