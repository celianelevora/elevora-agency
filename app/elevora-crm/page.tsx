import type { Metadata } from 'next';
import Link from 'next/link';
import StructuredData from '@/components/StructuredData';
import EcrmTrust from '@/components/elevora-crm/EcrmTrust';
import EcrmFaq from '@/components/elevora-crm/EcrmFaq';
import EcrmFinal from '@/components/elevora-crm/EcrmFinal';
import EcrmReveal from '@/components/elevora-crm/EcrmReveal';
import { ECRM_CSS } from '@/components/elevora-crm/styles';
import { breadcrumbSchema, faqSchema } from '@/lib/seo';
import { CRM_API_BASE, serverCatalog } from '@/lib/elevora-crm/api';
import { ENTERPRISE, FAQ, HERO, SEO, TRUST, fill } from '@/lib/elevora-crm/copy';
import { formatEuros } from '@/lib/elevora-crm/format';
import { signupFallback } from '@/lib/elevora-crm/links';
import { entryPrice } from '@/lib/elevora-crm/state';
import type { Catalog } from '@/lib/elevora-crm/types';
import { FAMILLES, MODULES } from '@/lib/modules-produit';
import { NOM_PRODUIT, PAGES_PRODUIT } from '@/lib/produit';
import { metaProduit, softwareSchema } from '@/lib/produit-seo';
import { ACCUEIL, remplir } from '@/lib/produit-textes';

// Les prix du titre, de l'en-tête et des données structurées sont relus auprès du SaaS au plus une fois par heure.
export const revalidate = 3600;

const PATH = '/elevora-crm';
const URL_ABS = `https://elevora-agency.com${PATH}`;

function titleFor(catalog: Catalog | null): string {
  const entry = catalog ? entryPrice(catalog) : null;
  return entry ? fill(SEO.titleWithPrice, { entryTtc: formatEuros(entry.ttc) }) : SEO.titleFallback;
}

export async function generateMetadata(): Promise<Metadata> {
  return { ...metaProduit(PATH, titleFor(await serverCatalog()), SEO.description), alternates: { canonical: PATH } };
}

const enVente = MODULES.filter((m) => m.enVente).length;
const chiffres = { enVente, bientot: MODULES.length - enVente, familles: FAMILLES.length };

/**
 * Accueil du produit (consigne § 6.1) : promesse, écrans du produit, modules, métiers servis,
 * confiance, questions, appel à l'essai. Les blocs repris de l'ancienne page gardent leurs
 * apparitions GSAP (EcrmReveal) ; ce qui est nouveau n'a aucune animation.
 */
export default async function ElevoraCrmPage() {
  const catalog = await serverCatalog();
  const entry = catalog ? entryPrice(catalog) : null;
  const titreFin = HERO.title.slice(HERO.titleStart.length);
  return (
    <>
      <StructuredData
        data={[
          breadcrumbSchema([
            { name: 'Accueil', path: '/' },
            { name: NOM_PRODUIT, path: PATH },
          ]),
          faqSchema(FAQ.flatMap((g) => g.items.map((i) => ({ question: i.q, answer: i.a })))),
          softwareSchema(catalog, URL_ABS, SEO.description),
        ]}
      />
      <style dangerouslySetInnerHTML={{ __html: ECRM_CSS }} />

      {/* 1. Promesse (livret 1.2) */}
      <section className="pdt-entete pdt-entete--accueil" aria-labelledby="pdt-accueil-titre">
        <div className="container">
          <span className="pdt-intitule">{HERO.eyebrow}</span>
          <h1 className="pdt-h1" id="pdt-accueil-titre">
            {HERO.titleStart}
            <em>{titreFin}</em>
          </h1>
          <p className="pdt-lead">{HERO.subtitle}</p>
          <div className="pdt-entete__actions">
            <a href={signupFallback(CRM_API_BASE)} className="pdt-btn pdt-btn--framboise">
              {HERO.button}
            </a>
            <Link href={PAGES_PRODUIT.tarifs} className="pdt-btn pdt-btn--contour">
              {HERO.secondary}
            </Link>
          </div>
          <p className="pdt-entete__sous">{HERO.belowButton}</p>
          {entry && (
            <p className="pdt-entete__prix">
              {ACCUEIL.prixAvant}
              <strong>{formatEuros(entry.ttc)} TTC</strong>
              {ACCUEIL.prixApres}
            </p>
          )}
        </div>
      </section>

      {/* 2. Le produit, écran par écran (légendes du livret 1.3 ; captures réelles à fournir) */}
      <section className="pdt-sec" aria-labelledby="pdt-captures-titre">
        <div className="container">
          <div className="pdt-tete">
            <span className="pdt-intitule">{ACCUEIL.capturesIntitule}</span>
            <h2 className="pdt-h2" id="pdt-captures-titre">{ACCUEIL.capturesTitre}</h2>
            <p className="pdt-texte">{ACCUEIL.capturesTexte}</p>
          </div>
          <div className="pdt-fenetres">
            {TRUST.captures.map((legende) => (
              <figure key={legende} className="pdt-fenetre">
                <div className="pdt-fenetre__cadre">
                  <div className="pdt-fenetre__barre" aria-hidden="true">
                    <span />
                    <span />
                    <span />
                  </div>
                  <div className="pdt-fenetre__ecran">{TRUST.capturePlaceholder}</div>
                </div>
                <figcaption>{legende}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Modules (nombres comptés dans l'instantané du catalogue) */}
      <section className="pdt-sec" aria-labelledby="pdt-modules-titre" style={{ paddingTop: 0 }}>
        <div className="container pdt-modules-teaser">
          <div>
            <span className="pdt-intitule">{ACCUEIL.modulesIntitule}</span>
            <h2 className="pdt-h2" id="pdt-modules-titre">{ACCUEIL.modulesTitre}</h2>
            <p className="pdt-texte">{remplir(ACCUEIL.modulesTexte, chiffres)}</p>
          </div>
          <div>
            <ul className="pdt-chiffres">
              <li>
                <span className="pdt-chiffres__n">{chiffres.enVente}</span>
                <span className="pdt-chiffres__l">{ACCUEIL.modulesChiffres.enVente}</span>
              </li>
              <li>
                <span className="pdt-chiffres__n">{chiffres.bientot}</span>
                <span className="pdt-chiffres__l">{ACCUEIL.modulesChiffres.bientot}</span>
              </li>
              <li>
                <span className="pdt-chiffres__n">{chiffres.familles}</span>
                <span className="pdt-chiffres__l">{ACCUEIL.modulesChiffres.familles}</span>
              </li>
            </ul>
            <Link href={PAGES_PRODUIT.modules} className="pdt-btn pdt-btn--contour">
              {ACCUEIL.modulesBouton}
            </Link>
          </div>
        </div>
      </section>

      {/* 4. Métiers servis (livret 1.4, offre Entreprise) */}
      <section className="pdt-sec pdt-metiers" aria-labelledby="pdt-metiers-titre">
        <div className="container">
          <div className="pdt-tete">
            <span className="pdt-intitule">{ACCUEIL.metiersIntitule}</span>
            <h2 className="pdt-h2" id="pdt-metiers-titre">{ENTERPRISE.tradesTitle}</h2>
          </div>
          <ul className="pdt-metiers__liste">
            {ENTERPRISE.trades.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <div className="pdt-metiers__pied">
            <p>{ENTERPRISE.tradesOther}</p>
            <Link href={`${PAGES_PRODUIT.modules}#famille-BA`} className="pdt-btn pdt-btn--clair">
              {ACCUEIL.metiersLien}
            </Link>
          </div>
        </div>
      </section>

      {/* 5. Confiance et 6. Questions : blocs repris de l'ancienne page, avec leurs apparitions d'origine */}
      <div className="ecrm-page">
        <EcrmReveal>
          <EcrmTrust captures={false} />
          <EcrmFaq />
        </EcrmReveal>
      </div>

      {/* 7. Appel à l'essai (livret 1.8) */}
      <EcrmFinal />
    </>
  );
}
