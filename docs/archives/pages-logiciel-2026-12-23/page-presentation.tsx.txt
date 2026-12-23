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
import { FAMILLES, MODULES } from '@/lib/modules-site';
import { NOM_PRODUIT, PAGES_PRODUIT } from '@/lib/produit';
import { metaProduit, softwareSchema } from '@/lib/produit-seo';
import { ACCUEIL, remplir } from '@/lib/produit-textes';
import Revele from '@/components/mouvement/Revele';
import Mots from '@/components/mouvement/Mots';
import EcransProduit from '@/components/produit/EcransProduit';
import BandeauModules from '@/components/produit/BandeauModules';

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
 * apparitions GSAP (EcrmReveal) ; le reste suit le système de mouvement (<Revele>, docs/motion.md).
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

      {/* 1. Promesse (livret 1.2). Depuis le 23/12/2026, la scène d'ouverture (app/(accueils)/layout.tsx) porte le
          h1 de la page : ce titre passe en h2 (même apparence). Doublon avec la scène, gardé tel quel. */}
      <section className="pdt-entete pdt-entete--accueil" aria-labelledby="pdt-accueil-titre" data-roman-section="" data-roman="02" data-roman-title="La promesse">
        <Revele className="container">
          <span className="pdt-intitule" data-revele="monte">{HERO.eyebrow}</span>
          <h2 className="pdt-h1" id="pdt-accueil-titre" data-revele="lignes">
            <Mots texte={HERO.titleStart} />
            <em><Mots texte={titreFin} /></em>
          </h2>
          <p className="pdt-lead" data-revele="monte">{HERO.subtitle}</p>
          <div className="pdt-entete__actions" data-revele="monte">
            <a href={signupFallback(CRM_API_BASE)} className="pdt-btn pdt-btn--framboise">
              {HERO.button}
            </a>
            <Link href={PAGES_PRODUIT.tarifs} className="pdt-btn pdt-btn--contour">
              {HERO.secondary}
            </Link>
          </div>
          <p className="pdt-entete__sous" data-revele="monte">{HERO.belowButton}</p>
          {entry && (
            <p className="pdt-entete__prix" data-revele="monte">
              {ACCUEIL.prixAvant}
              <strong>{formatEuros(entry.ttc)} TTC</strong>
              {ACCUEIL.prixApres}
            </p>
          )}
        </Revele>
      </section>

      {/* 2. Le produit, écran par écran (légendes du livret 1.3 ; captures réelles du 20/12/2026, données fictives) */}
      <section className="pdt-sec" aria-labelledby="pdt-captures-titre" data-roman-section="" data-roman="03" data-roman-title="Écran par écran">
        <Revele className="container">
          <div className="pdt-tete">
            <span className="pdt-intitule" data-revele="monte">{ACCUEIL.capturesIntitule}</span>
            <h2 className="pdt-h2" id="pdt-captures-titre" data-revele="lignes"><Mots texte={ACCUEIL.capturesTitre} /></h2>
            <p className="pdt-texte" data-revele="monte">{ACCUEIL.capturesTexte}</p>
          </div>
          {/* Passe visuelle du 16/12/2026 : une liste numérotée et un grand écran (avant : quatre petites fenêtres). */}
          <EcransProduit
            legendes={TRUST.ecrans.map((e) => e.legende)}
            images={TRUST.ecrans.map((e) => e.image)}
            vide={TRUST.capturePlaceholder}
            note={TRUST.ecransNote}
          />
        </Revele>
      </section>

      {/* 3. Modules (nombres comptés dans l'instantané du catalogue) */}
      <section className="pdt-sec" aria-labelledby="pdt-modules-titre" style={{ paddingTop: 0 }} data-roman-section="" data-roman="04" data-roman-title="Les modules">
        <Revele className="container pdt-modules-teaser">
          <div>
            <span className="pdt-intitule" data-revele="monte">{ACCUEIL.modulesIntitule}</span>
            <h2 className="pdt-h2" id="pdt-modules-titre" data-revele="lignes"><Mots texte={ACCUEIL.modulesTitre} /></h2>
            <p className="pdt-texte" data-revele="monte">{remplir(ACCUEIL.modulesTexte, chiffres)}</p>
          </div>
          <div>
            <ul className="pdt-chiffres">
              <li data-revele="monte">
                <span className="pdt-chiffres__n" data-revele="compte">{chiffres.enVente}</span>
                <span className="pdt-chiffres__l">{ACCUEIL.modulesChiffres.enVente}</span>
              </li>
              <li data-revele="monte">
                <span className="pdt-chiffres__n" data-revele="compte">{chiffres.bientot}</span>
                <span className="pdt-chiffres__l">{ACCUEIL.modulesChiffres.bientot}</span>
              </li>
              <li data-revele="monte">
                <span className="pdt-chiffres__n" data-revele="compte">{chiffres.familles}</span>
                <span className="pdt-chiffres__l">{ACCUEIL.modulesChiffres.familles}</span>
              </li>
            </ul>
            <Link href={PAGES_PRODUIT.modules} className="pdt-btn pdt-btn--contour" data-revele="monte">
              {ACCUEIL.modulesBouton}
            </Link>
          </div>
        </Revele>
      </section>

      {/* Bandeau des modules en vente (comme le bandeau défilant de l'accueil agence). */}
      <BandeauModules />

      {/* 4. Métiers servis (livret 1.4, offre Entreprise) */}
      <section className="pdt-sec pdt-metiers" aria-labelledby="pdt-metiers-titre" data-roman-section="" data-roman="05" data-roman-title="Les métiers">
        <Revele className="container">
          <div className="pdt-tete">
            <span className="pdt-intitule" data-revele="monte">{ACCUEIL.metiersIntitule}</span>
            <h2 className="pdt-h2" id="pdt-metiers-titre" data-revele="lignes"><Mots texte={ENTERPRISE.tradesTitle} /></h2>
          </div>
          <ul className="pdt-metiers__liste">
            {ENTERPRISE.trades.map((t) => (
              <li key={t} data-revele="monte">{t}</li>
            ))}
          </ul>
          <div className="pdt-metiers__pied">
            <p data-revele="monte">{ENTERPRISE.tradesOther}</p>
            <Link href={PAGES_PRODUIT.metiers} className="pdt-btn pdt-btn--clair" data-revele="monte">
              {ACCUEIL.metiersLien}
            </Link>
          </div>
        </Revele>
      </section>

      {/* 5. Confiance et 6. Questions : blocs repris de l'ancienne page, avec leurs apparitions d'origine */}
      <div className="ecrm-page" data-roman-section="" data-roman="06" data-roman-title="Confiance et questions">
        <EcrmReveal>
          <EcrmTrust captures={false} />
          <EcrmFaq />
        </EcrmReveal>
      </div>

      {/* 7. Appel à l'essai (livret 1.8) */}
      <div data-roman-section="" data-roman="07" data-roman-title="L’essai" data-roman-tone="dark">
        <EcrmFinal />
      </div>
    </>
  );
}
