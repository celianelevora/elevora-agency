import type { Metadata } from 'next';
import Link from 'next/link';
import StructuredData from '@/components/StructuredData';
import EcrmFinal from '@/components/elevora-crm/EcrmFinal';
import Nuages from '@/components/produit/ciel/Nuages';
import { poppinsEcran } from '@/components/produit/ciel/police';
import Cloche from '@/components/produit/securite/Cloche';
import Droits from '@/components/produit/securite/Droits';
import Masquage from '@/components/produit/securite/Masquage';
import Preuves from '@/components/produit/securite/Preuves';
import Decor from '@/components/produit/decors/Decor';
import { DOCUMENTS_SERVICE } from '@/lib/documents-service';
import { breadcrumbSchema } from '@/lib/seo';
import { CRM_API_BASE } from '@/lib/elevora-crm/api';
import { HERO } from '@/lib/elevora-crm/copy';
import { signupFallback } from '@/lib/elevora-crm/links';
import { NOM_PRODUIT, PAGES_PRODUIT } from '@/lib/produit';
import { PAGE_SECURITE as T } from '@/lib/produit-securite';
import { metaProduit } from '@/lib/produit-seo';
import { SECURITE } from '@/lib/produit-textes';
import Revele from '@/components/mouvement/Revele';
import Mots from '@/components/mouvement/Mots';
import '@/components/produit/ciel/ciel.css';
import '@/components/produit/securite/securite.css';
import '@/components/produit/volets.css';

const PATH = PAGES_PRODUIT.securite;

export const metadata: Metadata = metaProduit(PATH, SECURITE.seoTitre, SECURITE.seoDescription);

function Prestataires({ titre, liste }: { titre: string; liste: { nom: string; role: string; lieu: string }[] }) {
  const { colonnes } = SECURITE.sousTraitants;
  return (
    <table className="se-table" data-revele="monte">
      <caption>{titre}</caption>
      <thead><tr><td /><th scope="col">{colonnes.role}</th><th scope="col">{colonnes.lieu}</th></tr></thead>
      <tbody>
        {liste.map((p) => (
          <tr key={p.nom}><th scope="row">{p.nom}</th><td>{p.role}</td><td>{p.lieu}</td></tr>
        ))}
      </tbody>
    </table>
  );
}

function Detail({ points }: { points: string[] }) {
  return (
    <details className="se-detail volet" data-revele="monte">
      <summary>{T.detail}</summary>
      <ul>{points.map((p) => <li key={p}>{p}</li>)}</ul>
    </details>
  );
}

/**
 * Sécurité, données et conformité (refonte du 23/12/2026, direction : « sous verre », reprise le 24/12 au soir). Six questions simples, puis une
 * section par sujet : une démonstration, et le détail exact, inchangé. Chaque fait vient des documents du SaaS : les
 * sources sont notées à côté des textes (lib/produit-textes.ts, SECURITE). Rien à ajouter ici.
 */
export default function SecuritePage() {
  const { lieux, roles, protections, ia, sousTraitants, fin, droits } = SECURITE;
  const [base, application, copies] = lieux.elements;
  const sauvegardes = protections.elements[protections.elements.length - 1];
  return (
    <>
      <StructuredData
        data={[
          breadcrumbSchema([
            { name: 'Accueil', path: '/' },
            { name: NOM_PRODUIT, path: PAGES_PRODUIT.accueil },
            { name: SECURITE.intitule, path: PATH },
          ]),
        ]}
      />
      <noscript><style>{'.se-demo{display:none!important}.dr__c,.ma textarea{pointer-events:none}'}</style></noscript>

      <div className={`cl cl-ciel se ${poppinsEcran.variable}`}>
        {/* 1. La fiche sous sa cloche de verre */}
        <section className="se-hero" aria-labelledby="pdt-securite-titre">
          <Nuages liste={[{ forme: 'a', style: { right: '-16vw', bottom: '-3vw', width: 'min(900px, 90vw)' } }]} />
          <div className="container se-hero__grille">
            <Revele>
              <h1 className="cl-titre" id="pdt-securite-titre" data-revele="lignes">
                <Mots texte={SECURITE.titreDebut} />
                <em><Mots texte={SECURITE.titreFin} /></em>
              </h1>
              <p className="cl-chapo" data-revele="monte">{SECURITE.intro}</p>
              <div className="se-actions" data-revele="monte">
                <a href={signupFallback(CRM_API_BASE)} className="cl-btn">{HERO.button}</a>
              </div>
              <p className="cl-petit" data-revele="monte">{HERO.belowButton}</p>
            </Revele>
            <Cloche />
          </div>
        </section>

        {/* 2. Six questions que tout le monde se pose : six casiers */}
        <nav className="se-questions" aria-labelledby="se-questions-titre">
          <Revele className="container">
            <h2 className="cl-titre cl-titre--moyen" id="se-questions-titre" data-revele="lignes"><Mots texte={T.questionsTitre} /></h2>
            <ol>
              {T.questions.map((x) => (
                <li key={x.ancre} data-revele="monte"><a href={`#${x.ancre}`}><b>{x.q}</b><span>{x.r}</span></a></li>
              ))}
            </ol>
          </Revele>
        </nav>

        {/* 3. Le trajet des données */}
        <section className="cl-sec se-lieux" id="lieux" aria-labelledby="pdt-lieux-titre">
          <Decor scene="relief" />
          <Revele className="container">
            <div className="se-tete">
              <h2 className="cl-titre cl-titre--moyen" id="pdt-lieux-titre" data-revele="lignes"><Mots texte={lieux.titre} /></h2>
              <p className="cl-chapo" data-revele="monte">{lieux.note}</p>
            </div>
            <ol className="tr" data-revele="monte">
              <li className="tr__lieu tr__lieu--vous"><h3>{T.trajet.vous}</h3><p>{T.trajet.vousTexte}</p></li>
              <li className="tr__lieu tr__lieu--suisse">
                <h3>{application.ou}</h3>
                <dl>
                  {[application, copies].map((l) => <div key={l.quoi}><dt>{l.quoi}</dt><dd>{l.qui}</dd></div>)}
                </dl>
              </li>
              <li className="tr__lieu tr__lieu--paris">
                <h3>{base.ou}</h3>
                <dl><div><dt>{base.quoi}</dt><dd>{base.qui}</dd></div></dl>
              </li>
            </ol>
          </Revele>
        </section>

        {/* 4. Qui voit quoi */}
        <section className="cl-sec" id="acces" aria-labelledby="pdt-roles-titre">
          <Nuages liste={[{ forme: 'c', style: { left: '-16vw', top: '-4vw', width: 'min(620px, 80vw)' } }]} />
          <Revele className="container se-deux">
            <div>
              <h2 className="cl-titre cl-titre--moyen" id="pdt-roles-titre" data-revele="lignes"><Mots texte={roles.titre} /></h2>
              <p className="cl-chapo" data-revele="monte">{protections.elements[3].texte}</p>
              <div className="se-demo se-essai" data-revele="monte"><b>{T.acces.demoTitre}</b> {T.acces.demoTexte}</div>
              <Detail points={roles.points} />
            </div>
            <div data-revele="monte">
              <Droits />
              <p className="cl-petit se-note">{T.acces.exemple}</p>
            </div>
          </Revele>
        </section>

        {/* 5. Les protections, et le mur des sauvegardes */}
        <section className="se-nuit" id="protections" aria-labelledby="pdt-protections-titre">
          <Revele className="container">
            <h2 className="cl-titre cl-titre--moyen" id="pdt-protections-titre" data-revele="lignes"><Mots texte={protections.titre} /></h2>
            <dl className="se-prot">
              {protections.elements.slice(0, -1).map((p) => (
                <div key={p.nom} data-revele="monte"><dt>{p.nom}</dt><dd>{p.texte}</dd></div>
              ))}
            </dl>
            <div className="sv" id="sauvegardes">
              <div>
                <h3>{sauvegardes.nom}</h3>
                <p>{sauvegardes.texte}</p>
              </div>
              <div className="sv__mur" aria-hidden="true" data-revele="monte">
                <div className="sv__jours">{Array.from({ length: 30 }, (_, i) => <i key={i} />)}</div>
                <p><b>{T.sauvegardes.jours}</b>{T.sauvegardes.joursTexte}</p>
                <div className="sv__mois"><i /><i /><i /></div>
                <p><b>{T.sauvegardes.mois}</b>{T.sauvegardes.moisTexte}</p>
              </div>
            </div>
            <p className="se-limite">{protections.limite}</p>
          </Revele>
        </section>

        {/* 6. Ce que reçoit l'IA */}
        <section className="cl-sec" id="ia" aria-labelledby="pdt-ia-titre">
          <Revele className="container">
            <div className="se-tete">
              <h2 className="cl-titre cl-titre--moyen" id="pdt-ia-titre" data-revele="lignes"><Mots texte={ia.titre} /></h2>
              <p className="cl-chapo" data-revele="monte">{ia.intro}</p>
            </div>
            <div data-revele="monte"><Masquage /></div>
            <Preuves />
          </Revele>
        </section>

        {/* 7. La fin du contrat, sur 90 jours */}
        <section className="cl-sec" id="depart" aria-labelledby="pdt-fin-contrat-titre">
          <Nuages liste={[{ forme: 'b', style: { right: '-14vw', top: '-3vw', width: 'min(640px, 84vw)' } }]} />
          <Revele className="container">
            <h2 className="cl-titre cl-titre--moyen" id="pdt-fin-contrat-titre" data-revele="lignes"><Mots texte={fin.titre} /></h2>
            <div className="fc" data-revele="monte">
              <div className="fc__barre" aria-hidden="true"><span>{T.departPhases[0]}</span><span>{T.departPhases[1]}</span></div>
              <ol>
                {T.depart.map((d) => <li key={d.jour}><b>{d.jour}</b>{d.titre}</li>)}
              </ol>
            </div>
            <ul className="se-points">
              {fin.points.map((p) => <li key={p} data-revele="monte">{p}</li>)}
            </ul>
            <p className="se-suite">
              {fin.faqAvant}
              <Link href={PAGES_PRODUIT.questions} className="cl-lien">{fin.faqLien}</Link>
              {fin.faqApres}
            </p>
          </Revele>
        </section>

        {/* 8. Les prestataires */}
        <section className="cl-sec" aria-labelledby="pdt-prestataires-titre">
          <Revele className="container">
            <h2 className="cl-titre cl-titre--moyen" id="pdt-prestataires-titre" data-revele="lignes"><Mots texte={sousTraitants.titre} /></h2>
            <div className="se-feuille">
              <Prestataires titre={sousTraitants.clientsTitre} liste={sousTraitants.clients} />
              <Prestataires titre={sousTraitants.compteTitre} liste={sousTraitants.compte} />
              <div className="se-feuille__bas">
                <p>{sousTraitants.antiRobot}</p>
                <p>{sousTraitants.facultatifs}</p>
                <p>{sousTraitants.transferts}</p>
              </div>
              <a href={`${CRM_API_BASE}/legal/subprocessors`} className="cl-lien">{sousTraitants.liste}</a>
            </div>
          </Revele>
        </section>

        {/* 9. Conformité et documents */}
        <section className="cl-sec se-droits" aria-labelledby="pdt-droits-titre">
          <Revele className="container se-deux">
            <div>
              <h2 className="cl-titre cl-titre--moyen" id="pdt-droits-titre" data-revele="lignes"><Mots texte={droits.titre} /></h2>
              <ul className="se-points se-points--un">
                {droits.points.map((p) => <li key={p} data-revele="monte">{p}</li>)}
              </ul>
            </div>
            <div className="se-docs" data-revele="monte">
              <h3>{droits.documentsTitre}</h3>
              <ul>
                {DOCUMENTS_SERVICE.map(([chemin, libelle]) => (
                  <li key={chemin}><a href={`${CRM_API_BASE}/legal/${chemin}`}>{libelle}</a></li>
                ))}
              </ul>
            </div>
          </Revele>
        </section>
      </div>
      <EcrmFinal />
    </>
  );
}
