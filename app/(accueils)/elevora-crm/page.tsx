import type { Metadata } from 'next';
import Link from 'next/link';
import StructuredData from '@/components/StructuredData';
import EcrmTrust from '@/components/elevora-crm/EcrmTrust';
import EcrmFaq from '@/components/elevora-crm/EcrmFaq';
import EcrmCompteGoogle from '@/components/elevora-crm/EcrmCompteGoogle';
import EcrmFinal from '@/components/elevora-crm/EcrmFinal';
import { breadcrumbSchema, faqSchema } from '@/lib/seo';
import { CATALOGUE_REPLI, CRM_API_BASE, serverCatalog } from '@/lib/elevora-crm/api';
import { ENTERPRISE, FAQ, HERO, SEO, TRUST, fill } from '@/lib/elevora-crm/copy';
import { formatEuros } from '@/lib/elevora-crm/format';
import { signupFallback } from '@/lib/elevora-crm/links';
import { CRM_OUVERT, lienEssai, texteEssai } from '@/lib/elevora-crm/ouverture';
import { entryPrice } from '@/lib/elevora-crm/state';
import type { Catalog } from '@/lib/elevora-crm/types';
import { NOM_PRODUIT, PAGES_PRODUIT } from '@/lib/produit';
import { metaProduit, softwareSchema } from '@/lib/produit-seo';
import { ACCUEIL } from '@/lib/produit-textes';
import Revele from '@/components/mouvement/Revele';
import Mots from '@/components/mouvement/Mots';
import EcransProduit from '@/components/produit/EcransProduit';
import Parcours from '@/components/produit/presentation/Parcours';
import Besoins from '@/components/produit/presentation/Besoins';
import Essai from '@/components/produit/presentation/Essai';
import Metiers from '@/components/produit/presentation/Metiers';
import Nuages from '@/components/produit/ciel/Nuages';
import { poppinsEcran } from '@/components/produit/ciel/police';
import { BESOINS, CAPTURES } from '@/lib/produit-demo';
import '@/components/produit/ciel/ciel.css';
import '@/components/produit/presentation/presentation.css';

// Les prix du titre, de l'en-tête et des données structurées sont relus auprès du SaaS au plus une fois par heure.
export const revalidate = 3600;

const PATH = '/elevora-crm';
const URL_ABS = `https://elevora-agency.com${PATH}`;

function titleFor(catalog: Catalog | null): string {
  const entry = catalog ? entryPrice(catalog) : null;
  return entry ? fill(SEO.titleWithPrice, { entryHt: formatEuros(entry.ht) }) : SEO.titleFallback;
}

export async function generateMetadata(): Promise<Metadata> {
  return { ...metaProduit(PATH, titleFor(await serverCatalog()), SEO.description), alternates: { canonical: PATH } };
}

/**
 * Accueil du produit : sous la scène d'ouverture, le même ciel continue (S15, docs/refonte-pages-logiciel.md) :
 * la phrase qui pilote l'écran, les vraies captures, les modules par besoin, les métiers, l'essai, les questions.
 */
export default async function ElevoraCrmPage() {
  const catalog = await serverCatalog();
  // Logiciel fermé : le prix affiché vient de la grille écrite dans le site (aucune demande au serveur).
  const affiche = catalog ?? (CRM_OUVERT ? null : CATALOGUE_REPLI);
  const entry = affiche ? entryPrice(affiche) : null;
  return (
    <>
      {/* Sans JavaScript, l'en-tête reste posé sur la page : il lui faut son fond pour rester lisible. */}
      <noscript><style>{'.acc-tete.sur-scene .pdt-hdr{background:#f8fafe;padding-bottom:10px}'}</style></noscript>
      <StructuredData
        data={[
          breadcrumbSchema([
            { name: 'Accueil', path: '/' },
            { name: NOM_PRODUIT, path: PATH },
          ]),
          faqSchema(FAQ.flatMap((g) => g.items.map((i) => ({ question: i.q, answer: i.a })))),
          softwareSchema(catalog, URL_ABS, SEO.description, catalog !== null, 'entree'),
        ]}
      />
      <div className={`cl cl-ciel ${poppinsEcran.variable}`}>
        {/* 1. La phrase qui pilote l'écran (le h1 est porté par la scène d'ouverture). */}
        <section className="cl-sec pr-parcours" aria-labelledby="pdt-accueil-titre" data-roman-section="" data-roman="02" data-roman-title="La promesse">
          <Nuages liste={[
            { forme: 'b', style: { left: '-10vw', top: '-40px', width: 'min(640px, 80vw)' } },
            { forme: 'a', style: { right: '-14vw', top: '30%', width: 'min(720px, 90vw)' } },
          ]} />
          <div className="container">
            <Parcours
              titreId="pdt-accueil-titre"
              suite={
                <div className="pr-suite">
                  <p className="pr-suite__texte">{HERO.subtitle}</p>
                  <div className="pr-suite__actions">
                    <a href={lienEssai(signupFallback(CRM_API_BASE))} className="cl-btn">{texteEssai(HERO.button)}</a>
                    <Link href={PAGES_PRODUIT.tarifs} className="cl-btn cl-btn--verre">{HERO.secondary}</Link>
                  </div>
                  <p className="cl-petit pr-suite__sous">
                    {HERO.belowButton}
                    {entry && (
                      <>
                        {' '}
                        {ACCUEIL.prixAvant}
                        <strong>{formatEuros(entry.ht)} HT</strong>
                        {ACCUEIL.prixApres}
                      </>
                    )}
                  </p>
                </div>
              }
            />
          </div>
        </section>

        {/* 2. Les vraies captures du produit (données fictives). */}
        <section className="cl-sec pr-ecrans" aria-labelledby="pdt-captures-titre" data-roman-section="" data-roman="03" data-roman-title="Écran par écran">
          <Revele className="container">
            <div className="pr-tete pr-tete--centre">
              <h2 className="cl-titre cl-titre--moyen" id="pdt-captures-titre" data-revele="lignes"><Mots texte={ACCUEIL.capturesTitre} /></h2>
              <p className="cl-chapo" data-revele="monte">{ACCUEIL.capturesTexte}</p>
            </div>
          </Revele>
          <div className="container">
            <EcransProduit
              legendes={TRUST.ecrans.map((e) => e.legende)}
              images={TRUST.ecrans.map((e) => e.image)}
              vide={TRUST.capturePlaceholder}
              note={TRUST.ecransNote}
              textes={CAPTURES}
            />
          </div>
        </section>

        {/* 3. Les modules, par le besoin qu'ils règlent (tout le catalogue est sur la page Modules). */}
        <section className="cl-sec pr-modules" aria-labelledby="pdt-modules-titre" data-roman-section="" data-roman="04" data-roman-title="Les modules">
          <Nuages liste={[{ forme: 'c', style: { left: '-8vw', top: '4%', width: 'min(560px, 70vw)' } }]} />
          <div className="container">
            <Revele className="pr-tete pr-tete--centre">
              <h2 className="cl-titre" id="pdt-modules-titre" data-revele="lignes"><Mots texte={BESOINS.titreDebut} /><em><Mots texte={BESOINS.titreFin} /></em></h2>
              <p className="cl-chapo" data-revele="monte">{BESOINS.texte}</p>
            </Revele>
            <Besoins />
          </div>
        </section>

        {/* 4. Métiers servis (livret 1.4, offre Entreprise) */}
        <section className="cl-sec pr-metiers" aria-labelledby="pdt-metiers-titre" data-roman-section="" data-roman="05" data-roman-title="Les métiers">
          <Nuages liste={[{ forme: 'b', style: { right: '-8vw', top: '-6vw', width: 'min(600px, 70vw)' } }]} />
          <div className="container">
            <Revele className="pr-tete">
              <h2 className="cl-titre" id="pdt-metiers-titre" data-revele="lignes"><Mots texte={ENTERPRISE.tradesTitle} /></h2>
            </Revele>
            <Metiers />
            <div className="pr-metiers__pied">
              <p className="cl-petit">{ENTERPRISE.tradesOther}</p>
              <Link href={PAGES_PRODUIT.metiers} className="cl-btn cl-btn--verre">{ACCUEIL.metiersLien}</Link>
            </div>
          </div>
        </section>

        {/* 5. L'essai, puis la confiance et les questions */}
        <div data-roman-section="" data-roman="06" data-roman-title="Essai et questions">
          <Essai />
          <EcrmCompteGoogle />
          <EcrmTrust captures={false} />
          <EcrmFaq />
        </div>
      </div>

      {/* 7. Appel à l'essai (livret 1.8) */}
      <div data-roman-section="" data-roman="07" data-roman-title="L’essai" data-roman-tone="dark">
        <EcrmFinal />
      </div>
    </>
  );
}
