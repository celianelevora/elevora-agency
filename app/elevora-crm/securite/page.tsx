import type { Metadata } from 'next';
import Link from 'next/link';
import StructuredData from '@/components/StructuredData';
import EcrmFinal from '@/components/elevora-crm/EcrmFinal';
import { ECRM_CSS } from '@/components/elevora-crm/styles';
import { DOCUMENTS_SERVICE } from '@/components/produit/ProduitFooter';
import { breadcrumbSchema } from '@/lib/seo';
import { CRM_API_BASE } from '@/lib/elevora-crm/api';
import { HERO } from '@/lib/elevora-crm/copy';
import { signupFallback } from '@/lib/elevora-crm/links';
import { NOM_PRODUIT, PAGES_PRODUIT } from '@/lib/produit';
import { metaProduit } from '@/lib/produit-seo';
import { SECURITE } from '@/lib/produit-textes';
import Revele from '@/components/mouvement/Revele';
import Mots from '@/components/mouvement/Mots';

const PATH = PAGES_PRODUIT.securite;

export const metadata: Metadata = metaProduit(PATH, SECURITE.seoTitre, SECURITE.seoDescription);

function Prestataires({ titre, liste }: { titre: string; liste: { nom: string; role: string; lieu: string }[] }) {
  return (
    <Revele>
      <h3 className="pdt-h3" data-revele="monte">{titre}</h3>
      <ul className="pdt-modules">
        {liste.map((p) => (
          <li key={p.nom} data-revele="monte">
            <article className="pdt-module">
              <h4>{p.nom}</h4>
              <dl className="pdt-fiche">
                <div>
                  <dt>{SECURITE.sousTraitants.colonnes.role}</dt>
                  <dd>{p.role}</dd>
                </div>
                <div>
                  <dt>{SECURITE.sousTraitants.colonnes.lieu}</dt>
                  <dd>{p.lieu}</dd>
                </div>
              </dl>
            </article>
          </li>
        ))}
      </ul>
    </Revele>
  );
}

/**
 * Sécurité, données et conformité (consigne § 6.7). Chaque fait vient des documents du SaaS : les
 * sources sont notées à côté des textes (lib/produit-textes.ts, SECURITE). Rien à ajouter ici.
 */
export default function SecuritePage() {
  const { lieux, roles, protections, ia, sousTraitants, fin, droits } = SECURITE;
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
      <style dangerouslySetInnerHTML={{ __html: ECRM_CSS }} />

      <section className="pdt-entete pdt-entete--securite" aria-labelledby="pdt-securite-titre">
        <Revele className="container">
          <span className="pdt-intitule" data-revele="monte">{NOM_PRODUIT}</span>
          <h1 className="pdt-h1" data-revele="lignes" id="pdt-securite-titre">
            <Mots texte={SECURITE.titreDebut} />
            <em><Mots texte={SECURITE.titreFin} /></em>
          </h1>
          <p className="pdt-lead" data-revele="monte">{SECURITE.intro}</p>
          <div className="pdt-entete__actions" data-revele="monte">
            <a href={signupFallback(CRM_API_BASE)} className="pdt-btn pdt-btn--framboise">
              {HERO.button}
            </a>
          </div>
          <p className="pdt-entete__sous" data-revele="monte">{HERO.belowButton}</p>
        </Revele>
      </section>

      <section className="pdt-sec pdt-sec--nuit" aria-labelledby="pdt-lieux-titre">
        <Revele className="container">
          <div className="pdt-tete">
            <h2 className="pdt-h2" id="pdt-lieux-titre" data-revele="lignes"><Mots texte={lieux.titre} /></h2>
            <p className="pdt-texte" data-revele="monte">{lieux.note}</p>
          </div>
          <ul className="pdt-lieux">
            {lieux.elements.map((l) => (
              <li key={l.quoi} data-revele="monte">
                <span className="pdt-lieux__quoi">{l.quoi}</span>
                <span className="pdt-lieux__ou">{l.ou}</span>
                <span className="pdt-lieux__qui">{l.qui}</span>
              </li>
            ))}
          </ul>
        </Revele>
      </section>

      <section className="pdt-sec pdt-sec--filet" aria-labelledby="pdt-roles-titre">
        <Revele className="container pdt-deux">
          <h2 className="pdt-h2" id="pdt-roles-titre" data-revele="lignes"><Mots texte={roles.titre} /></h2>
          <ul className="pdt-points">
            {roles.points.map((p) => (
              <li key={p} data-revele="monte">{p}</li>
            ))}
          </ul>
        </Revele>
      </section>

      <section className="pdt-sec pdt-texture" aria-labelledby="pdt-protections-titre">
        <Revele className="container">
          <div className="pdt-tete">
            <h2 className="pdt-h2" id="pdt-protections-titre" data-revele="lignes"><Mots texte={protections.titre} /></h2>
          </div>
          <ul className="pdt-modules">
            {protections.elements.map((p) => (
              <li key={p.nom} data-revele="monte">
                <article className="pdt-module">
                  <h3>{p.nom}</h3>
                  <p className="pdt-module__phrase">{p.texte}</p>
                </article>
              </li>
            ))}
          </ul>
          <p className="pdt-texte">{protections.limite}</p>
        </Revele>
      </section>

      <section className="pdt-sec pdt-sec--filet" aria-labelledby="pdt-ia-titre">
        <Revele className="container pdt-deux">
          <div>
            <h2 className="pdt-h2" id="pdt-ia-titre" data-revele="lignes"><Mots texte={ia.titre} /></h2>
            <p className="pdt-texte" data-revele="monte">{ia.intro}</p>
          </div>
          <ul className="pdt-points">
            {ia.points.map((p) => (
              <li key={p} data-revele="monte">{p}</li>
            ))}
          </ul>
        </Revele>
      </section>

      <section className="pdt-sec pdt-sec--filet" aria-labelledby="pdt-prestataires-titre">
        <Revele className="container">
          <div className="pdt-tete">
            <h2 className="pdt-h2" id="pdt-prestataires-titre" data-revele="lignes"><Mots texte={sousTraitants.titre} /></h2>
          </div>
          <Prestataires titre={sousTraitants.clientsTitre} liste={sousTraitants.clients} />
          <Prestataires titre={sousTraitants.compteTitre} liste={sousTraitants.compte} />
          <p className="pdt-texte">{sousTraitants.facultatifs}</p>
          <p className="pdt-texte">{sousTraitants.transferts}</p>
          <p className="pdt-suite">
            <a href={`${CRM_API_BASE}/legal/subprocessors`} className="pdt-lien">
              {sousTraitants.liste}
            </a>
          </p>
        </Revele>
      </section>

      <section className="pdt-sec pdt-sec--filet" aria-labelledby="pdt-fin-contrat-titre">
        <Revele className="container pdt-deux">
          <h2 className="pdt-h2" id="pdt-fin-contrat-titre" data-revele="lignes"><Mots texte={fin.titre} /></h2>
          <div>
            <ul className="pdt-points">
              {fin.points.map((p) => (
                <li key={p} data-revele="monte">{p}</li>
              ))}
            </ul>
            <p className="pdt-suite">
              {fin.faqAvant}
              <Link href={PAGES_PRODUIT.questions} className="pdt-lien">
                {fin.faqLien}
              </Link>
              {fin.faqApres}
            </p>
          </div>
        </Revele>
      </section>

      <section className="pdt-sec pdt-sec--filet" aria-labelledby="pdt-droits-titre">
        <Revele className="container pdt-deux">
          <h2 className="pdt-h2" id="pdt-droits-titre" data-revele="lignes"><Mots texte={droits.titre} /></h2>
          <div>
            <ul className="pdt-points">
              {droits.points.map((p) => (
                <li key={p} data-revele="monte">{p}</li>
              ))}
            </ul>
            <h3 className="pdt-h3">{droits.documentsTitre}</h3>
            <ul className="pdt-documents">
              {DOCUMENTS_SERVICE.map(([chemin, libelle]) => (
                <li key={chemin}>
                  <a href={`${CRM_API_BASE}/legal/${chemin}`} className="pdt-lien">{libelle}</a>
                </li>
              ))}
            </ul>
          </div>
        </Revele>
      </section>

      <EcrmFinal />
    </>
  );
}
