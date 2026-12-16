import type { Metadata } from 'next';
import Link from 'next/link';
import StructuredData from '@/components/StructuredData';
import EcrmFinal from '@/components/elevora-crm/EcrmFinal';
import { ECRM_CSS } from '@/components/elevora-crm/styles';
import VideoModule from '@/components/produit/VideoModule';
import { breadcrumbSchema } from '@/lib/seo';
import { DATE_CATALOGUE, FAMILLES, MODULES } from '@/lib/modules-produit';
import { VIDEOS_MODULES } from '@/lib/videos-modules';
import { NOM_PRODUIT, PAGES_PRODUIT } from '@/lib/produit';
import { metaProduit } from '@/lib/produit-seo';
import { METIERS_PAGE, MODULES_PAGE, remplir } from '@/lib/produit-textes';
import { METIERS } from '@/lib/metiers-produit';
import Revele from '@/components/mouvement/Revele';
import Mots from '@/components/mouvement/Mots';

const PATH = PAGES_PRODUIT.modules;
const enVente = MODULES.filter((m) => m.enVente).length;
const nombres = { total: MODULES.length, familles: FAMILLES.length, enVente };
const nomDe = (code: string) => MODULES.find((m) => m.code === code)?.nom ?? code;
const metierDe = (famille: string) => METIERS.find((m) => m.famille === famille)?.slug;

export const metadata: Metadata = metaProduit(PATH, MODULES_PAGE.seoTitre, remplir(MODULES_PAGE.seoDescription, nombres));

/**
 * Modules du produit (consigne § 6.2), d'après l'instantané de config/modules.json du SaaS.
 * Un module qui n'est pas en vente est marqué « Bientôt disponible » et n'est jamais présenté
 * comme achetable. Chaque module a son cadre vidéo (adresse vide aujourd'hui : « Vidéo à venir »).
 * Détail replié dans un <details> natif : lisible sans JavaScript (ouverture adoucie en CSS).
 */
export default function ModulesProduitPage() {
  const familles = FAMILLES.map((f) => ({ ...f, modules: MODULES.filter((m) => m.famille === f.code) })).filter((f) => f.modules.length > 0);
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
      <style dangerouslySetInnerHTML={{ __html: ECRM_CSS }} />

      <section className="pdt-entete pdt-entete--modules" aria-labelledby="pdt-modules-page-titre">
        <Revele className="container">
          <span className="pdt-intitule" data-revele="monte">{NOM_PRODUIT}</span>
          <h1 className="pdt-h1" data-revele="lignes" id="pdt-modules-page-titre">
            <Mots texte={MODULES_PAGE.titreDebut} />
            <em><Mots texte={MODULES_PAGE.titreFin} /></em>
          </h1>
          <p className="pdt-lead" data-revele="monte">{remplir(MODULES_PAGE.intro, nombres)}</p>
          <p className="pdt-entete__note" data-revele="monte">
            {MODULES_PAGE.prixAvant}
            <Link href={PAGES_PRODUIT.tarifs}>{MODULES_PAGE.prixLien}</Link>
            {MODULES_PAGE.prixApres}
          </p>
          <nav className="pdt-sommaire" aria-labelledby="pdt-sommaire-titre" data-revele="monte">
            <p className="pdt-sommaire__titre" id="pdt-sommaire-titre">{MODULES_PAGE.sommaire}</p>
            <ul>
              {familles.map((f) => (
                <li key={f.code}>
                  <a href={`#famille-${f.code}`}>
                    {f.nom}
                    <span className="pdt-sommaire__n">{f.modules.length}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </Revele>
      </section>

      <div className="pdt-familles pdt-texture" data-catalogue={DATE_CATALOGUE}>
        {familles.map((f, i) => (
          <section key={f.code} id={`famille-${f.code}`} className="pdt-famille" aria-labelledby={`famille-${f.code}-titre`}>
            {/* Numéro fantôme de la famille (décor), comme les cartes 01 02 03 du site d'origine. */}
            <span className="pdt-famille__n" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
            <Revele className="container">
              <div className="pdt-famille__tete">
                <h2 className="pdt-h2" id={`famille-${f.code}-titre`} data-revele="lignes"><Mots texte={f.nom} /></h2>
                <span className="pdt-famille__compte" data-revele="monte">
                  {f.modules.length === 1 ? MODULES_PAGE.compteUn : remplir(MODULES_PAGE.compte, { n: f.modules.length })}
                </span>
                {metierDe(f.code) && (
                  <Link href={`${PAGES_PRODUIT.metiers}/${metierDe(f.code)}`} className="pdt-famille__lien pdt-lien">
                    {METIERS_PAGE.pageMetier}
                    <span className="pdt-sr"> : {f.nom}</span>
                  </Link>
                )}
              </div>
              <ul className="pdt-modules">
                {f.modules.map((m) => (
                  <li key={m.code} data-revele="monte">
                    <article className="pdt-module" aria-labelledby={`module-${m.code}`}>
                      <span className={`pdt-statut ${m.enVente ? 'pdt-statut--dispo' : 'pdt-statut--bientot'}`}>
                        {m.enVente ? MODULES_PAGE.disponible : MODULES_PAGE.bientot}
                      </span>
                      <h3 id={`module-${m.code}`}>{m.nom}</h3>
                      {m.phrase && <p className="pdt-module__phrase">{m.phrase}</p>}
                      <details>
                        <summary>
                          {MODULES_PAGE.detail}
                          <span className="pdt-sr"> : {m.nom}</span>
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <polyline points="6 9 12 15 18 9" />
                          </svg>
                        </summary>
                        {m.puces.length > 0 && (
                          <ul>
                            {m.puces.map((p) => (
                              <li key={p}>{p}</li>
                            ))}
                          </ul>
                        )}
                        {m.requiert.length > 0 && (
                          <p className="pdt-module__requis">
                            {MODULES_PAGE.requiert}
                            {m.requiert.map(nomDe).join(', ')}
                          </p>
                        )}
                        <VideoModule src={VIDEOS_MODULES[m.code]} titre={m.nom} />
                      </details>
                    </article>
                  </li>
                ))}
              </ul>
            </Revele>
          </section>
        ))}
      </div>

      <EcrmFinal />
    </>
  );
}
