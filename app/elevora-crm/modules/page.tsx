import type { Metadata } from 'next';
import Link from 'next/link';
import StructuredData from '@/components/StructuredData';
import EcrmFinal from '@/components/elevora-crm/EcrmFinal';
import Mots from '@/components/mouvement/Mots';
import Revele from '@/components/mouvement/Revele';
import VideoModule from '@/components/produit/VideoModule';
import Icone from '@/components/produit/ciel/icones';
import Nuages from '@/components/produit/ciel/Nuages';
import { poppinsEcran } from '@/components/produit/ciel/police';
import Catalogue from '@/components/produit/modules/Catalogue';
import EcranJour, { Kpis } from '@/components/produit/modules/EcransJour';
import Journee from '@/components/produit/modules/Journee';
import PiecesVue from '@/components/produit/modules/PiecesVue';
import VueEclatee from '@/components/produit/modules/VueEclatee';
import { breadcrumbSchema } from '@/lib/seo';
import { fill } from '@/lib/elevora-crm/copy';
import { METIERS } from '@/lib/metiers-produit';
import { DATE_CATALOGUE, FAMILLES, MODULES } from '@/lib/modules-site';
import { NOM_PRODUIT, PAGES_PRODUIT } from '@/lib/produit';
import { DEMO } from '@/lib/produit-demo';
import { FAMILLES_TEXTES, MENU_JOUR, MOMENTS, PAGE_MODULES as T } from '@/lib/produit-journee';
import { metaProduit } from '@/lib/produit-seo';
import { METIERS_PAGE, METIERS_TEXTES, MODULES_PAGE, remplir } from '@/lib/produit-textes';
import { VIDEOS_MODULES } from '@/lib/videos-modules';
import '@/components/produit/ciel/ciel.css';
import '@/components/produit/modules/modules.css';

const PATH = PAGES_PRODUIT.modules;
const enVente = MODULES.filter((m) => m.enVente).length;
const nombres = { total: MODULES.length, familles: FAMILLES.length, enVente };
const module_ = (code: string) => MODULES.find((m) => m.code === code);
const nomDe = (code: string) => module_(code)?.nom ?? code;
const metierDe = (famille: string) => METIERS.find((m) => m.famille === famille)?.slug;

/** La journée ne montre que des modules en vente ; « Et sans que vous y pensiez » reprend les autres modules en vente. */
const moments = MOMENTS.filter((m) => module_(m.modules[0])?.enVente).map((m) => ({ ...m, modules: m.modules.filter((c) => module_(c)?.enVente) }));
const montres = new Set(moments.flatMap((m) => m.modules));
const horsJournee = MODULES.filter((m) => m.enVente && !montres.has(m.code));
/** « Disponibles aussi » ne liste que les familles générales : les modules d’un métier se lisent sur la page de ce métier. */
const aussi = horsJournee.filter((m) => !metierDe(m.famille));
const aussiMetiers = horsJournee.length > aussi.length;
const minutes = moments.map((m) => m.minutes);

export const metadata: Metadata = metaProduit(PATH, MODULES_PAGE.seoTitre, remplir(MODULES_PAGE.seoDescription, nombres));

/**
 * Modules du produit (refonte du 23/12/2026, direction : « un logiciel fait de pièces »). La fenêtre démontée, puis une
 * journée de travail avec les modules en vente, puis le catalogue entier. Noms, textes et disponibilité : instantané de
 * config/modules.json du SaaS (lib/modules-site.ts). Un module qui n'est pas en vente est marqué « Bientôt disponible »
 * et n'est jamais présenté comme achetable. Aucun prix : le lien mène à la page Tarifs.
 */
export default function ModulesProduitPage() {
  const familles = FAMILLES.map((f) => ({ ...f, metier: metierDe(f.code), modules: MODULES.filter((m) => m.famille === f.code).sort((a, b) => Number(b.enVente) - Number(a.enVente)) })).filter((f) => f.modules.length > 0);
  return (
    <>
      <StructuredData
        data={[
          breadcrumbSchema([
            { name: 'Accueil', path: '/' },
            { name: NOM_PRODUIT, path: PAGES_PRODUIT.accueil },
            { name: MODULES_PAGE.intitule, path: PATH },
          ]),
        ]}
      />
      {/* Sans script : la fenêtre ne s'épingle pas et chaque moment de la journée garde son écran à côté de lui. */}
      <noscript><style>{'.mv{height:auto!important}.mv__fixe{position:static!important}.mj-cadre{display:none!important}.mj{display:block!important}@media(min-width:1001px){.mj__moment{display:grid!important;grid-template-columns:minmax(0,.74fr) minmax(0,1.36fr);gap:56px;align-items:center;margin-bottom:72px}.mj__ecran{grid-column:2!important;grid-row:1!important;height:540px!important}}.mj__ecran{position:static!important;opacity:1!important;visibility:visible!important;margin:0!important;background:linear-gradient(160deg,#f3f6fc,#dbe5f6);border-radius:22px;padding:14px!important}.mj__texte{min-height:0!important;grid-row:1!important}.ct-outils{display:none!important}'}</style></noscript>

      <div className={`cl cl-ciel mo ${poppinsEcran.variable}`}>
        {/* 1. Le logiciel démonté */}
        <section aria-labelledby="pdt-modules-page-titre">
          <VueEclatee
            texte={
              <Revele className="mv__texte">
                <h1 className="cl-titre" id="pdt-modules-page-titre" data-revele="lignes">
                  <Mots texte={T.titreDebut} />
                  <em><Mots texte={T.titreFin} /></em>
                </h1>
                <p className="cl-chapo" data-revele="monte">{T.intro}</p>
                <div className="mv__actions" data-revele="monte">
                  <a href="#catalogue" className="cl-btn">{T.chercher}</a>
                  <a href="#journee" className="cl-btn cl-btn--verre">{T.suivre}</a>
                </div>
              </Revele>
            }
          >
            <PiecesVue kpis={<Kpis />} nomDe={nomDe} />
          </VueEclatee>
        </section>

        {/* 2. La journée, avec les modules disponibles */}
        <section className="mj-sec" id="journee" aria-labelledby="mj-titre">
          <Nuages liste={[
            { forme: 'c', style: { left: '-12vw', top: '3%', width: 'min(620px, 80vw)' } },
            { forme: 'a', style: { right: '-12vw', top: '34%', width: 'min(700px, 90vw)' } },
            { forme: 'b', style: { left: '-10vw', top: '66%', width: 'min(620px, 80vw)' } },
          ]} />
          <div className="container">
            <Revele className="mj-tete">
              <p className="mj-etat" data-revele="monte">{T.jourMarque}</p>
              <h2 className="cl-titre" id="mj-titre" data-revele="lignes"><Mots texte={T.jourDebut} /><em><Mots texte={T.jourFin} /></em></h2>
              <p className="cl-chapo" data-revele="monte">{T.jourTexte}</p>
            </Revele>
            <Journee minutes={minutes}>
              <div className="mj-cadre cl-fen" aria-hidden="true">
                <div className="cl-barre">
                  <p className="cl-barre__soc">{DEMO.societe}</p>
                  <p className="cl-barre__qui"><i className="cl-av">CV</i><span><b>{DEMO.personne}</b><small>{DEMO.role}</small></span></p>
                  {MENU_JOUR.map((g) => (
                    <div key={g.groupe}>
                      <p className="cl-barre__grp"><i style={{ background: g.couleur }} />{g.groupe}</p>
                      {g.liens.map(([icone, nom]) => (
                        <p key={nom} className={`mj-lien${nom === moments[0]?.menu ? ' est-ici' : ''}`} data-menu={nom}><Icone nom={icone} />{nom}</p>
                      ))}
                    </div>
                  ))}
                  <p className="mj-heure">
                    <svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="18.5" /><path className="p" d="M20 20V11" /><path className="g" d="M20 20V6.5" /></svg>
                    <b>{moments[0]?.heure}</b>
                  </p>
                </div>
              </div>
              {moments.map((m, i) => (
                <article key={m.ecran} id={`moment-${m.ecran}`} className={`mj__moment${i === 0 ? ' est-la' : ''}`} data-menu={m.menu} data-heure={m.heure}>
                  <div className="mj__texte" style={{ gridRow: i + 1 }}>
                    <p className="mj__heure">{m.heure}</p>
                    <h3>{m.titre}</h3>
                    <p>{m.texte}</p>
                    <ul>
                      {m.modules.map((c) => (
                        <li key={c}><a href={`#module-${c}`} className="cl-lien"><span className="cl-sr">{T.module} </span>{nomDe(c)}</a></li>
                      ))}
                    </ul>
                  </div>
                  <div className="mj__ecran"><EcranJour nom={m.ecran} /></div>
                </article>
              ))}
            </Journee>
            <p className="cl-petit mj-fictif">{T.fictif}</p>
            {aussi.length > 0 && (
              <Revele className="mj-aussi">
                <div>
                  <h3 data-revele="lignes"><Mots texte={T.aussi} /></h3>
                  <p data-revele="monte">{T.aussiTexte}</p>
                  {aussiMetiers && (
                    <p data-revele="monte">{T.aussiMetiers} <Link href={PAGES_PRODUIT.metiers} className="cl-lien">{T.aussiMetiersLien}</Link></p>
                  )}
                </div>
                <ul>
                  {aussi.map((m) => (
                    <li key={m.code} data-revele="monte"><a href={`#module-${m.code}`}><b>{m.nom}</b><span>{m.phrase}</span><Icone nom="fleche" /></a></li>
                  ))}
                </ul>
              </Revele>
            )}
          </div>
        </section>

        {/* 3. Tout le catalogue */}
        <section className="cl-sec ct-sec" id="catalogue" aria-labelledby="ct-titre" data-catalogue={DATE_CATALOGUE}>
          <Nuages liste={[{ forme: 'b', style: { right: '-10vw', top: '-3vw', width: 'min(620px, 76vw)' } }]} />
          <div className="container">
            <Revele className="ct-tete">
              <h2 className="cl-titre" id="ct-titre" data-revele="lignes"><Mots texte={T.catalogueDebut} /><em><Mots texte={T.catalogueFin} /></em></h2>
              <div data-revele="monte">
                <p className="cl-chapo">{T.catalogueTexte}</p>
                <p className="cl-petit">
                  {remplir(MODULES_PAGE.intro, nombres)} {MODULES_PAGE.prixAvant}
                  <Link href={PAGES_PRODUIT.tarifs}>{MODULES_PAGE.prixLien}</Link>
                  {MODULES_PAGE.prixApres}
                </p>
              </div>
            </Revele>
            <Catalogue familles={familles.map((f) => ({ code: f.code, nom: f.nom, n: f.modules.length, dispo: f.modules.filter((m) => m.enVente).length, metier: Boolean(f.metier) }))}>
              {familles.map((f) => (
                <section key={f.code} id={`famille-${f.code}`} className="ct-famille" data-famille={f.code} data-nom={f.nom} aria-labelledby={`famille-${f.code}-titre`}>
                  <div className="ct-famille__tete">
                    <h3 id={`famille-${f.code}-titre`}>{f.nom}</h3>
                    <p>{f.metier ? METIERS_TEXTES[f.metier].accroche : FAMILLES_TEXTES[f.code]}</p>
                    {f.metier && (
                      <Link href={`${PAGES_PRODUIT.metiers}/${f.metier}`} className="cl-lien">
                        {METIERS_PAGE.pageMetier}
                        <span className="cl-sr"> : {f.nom}</span>
                      </Link>
                    )}
                  </div>
                  <ul>
                    {f.modules.map((m) => {
                      const moment = moments.find((x) => x.modules.includes(m.code));
                      return (
                        <li key={m.code} className="ct-module" data-dispo={m.enVente ? '1' : '0'}>
                          <details>
                            <summary>
                              <span className="ct-module__nom">
                                <h4 id={`module-${m.code}`}>{m.nom}</h4>
                                {m.phrase && <span>{m.phrase}</span>}
                              </span>
                              <span className={`cl-puce ${m.enVente ? 'cl-puce--vert' : 'cl-puce--gris'}`}>
                                {m.enVente ? MODULES_PAGE.disponible : MODULES_PAGE.bientot}
                              </span>
                              <Icone nom="plus" className="ct-module__signe" />
                            </summary>
                            <div className="ct-module__detail">
                              {m.puces.length > 0 && (
                                <ul aria-label={T.detail}>
                                  {m.puces.map((p) => <li key={p}>{p}</li>)}
                                </ul>
                              )}
                              {m.requiert.length > 0 && (
                                <p>
                                  {MODULES_PAGE.requiert}
                                  {m.requiert.map((c, i) => (
                                    <span key={c}>{i > 0 && ', '}<a href={`#module-${c}`}>{nomDe(c)}</a></span>
                                  ))}
                                </p>
                              )}
                              {moment && <a className="cl-lien" href={`#moment-${moment.ecran}`}>{fill(T.voirJournee, { heure: moment.heure })}</a>}
                              {/* Le cadre vidéo n'apparaît que le jour où l'adresse est écrite (lib/videos-modules.ts). */}
                              {VIDEOS_MODULES[m.code] && <VideoModule src={VIDEOS_MODULES[m.code]} titre={m.nom} />}
                            </div>
                          </details>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              ))}
            </Catalogue>
          </div>
        </section>
      </div>

      <EcrmFinal />
    </>
  );
}
