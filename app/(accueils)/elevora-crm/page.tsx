import type { Metadata } from 'next';
import Link from 'next/link';
import StructuredData from '@/components/StructuredData';
import EcrmTrust from '@/components/elevora-crm/EcrmTrust';
import EcrmFaq from '@/components/elevora-crm/EcrmFaq';
import EcrmFinal from '@/components/elevora-crm/EcrmFinal';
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
import { ACCUEIL, MODULES_PAGE, remplir } from '@/lib/produit-textes';
import Revele from '@/components/mouvement/Revele';
import Mots from '@/components/mouvement/Mots';
import EcransProduit from '@/components/produit/EcransProduit';
import Parcours from '@/components/produit/presentation/Parcours';
import MenuModules from '@/components/produit/presentation/MenuModules';
import Metiers from '@/components/produit/presentation/Metiers';
import Nuages from '@/components/produit/ciel/Nuages';
import { poppinsEcran } from '@/components/produit/ciel/police';
import { CAPTURES, MENU_MODULES } from '@/lib/produit-demo';
import '@/components/produit/ciel/ciel.css';
import '@/components/produit/presentation/presentation.css';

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
 * Accueil du produit : sous la scène d'ouverture, le même ciel continue (S15, docs/refonte-pages-logiciel.md) :
 * la phrase qui pilote l'écran, les vraies captures, le menu des modules, les métiers, l'essai, les questions.
 */
export default async function ElevoraCrmPage() {
  const catalog = await serverCatalog();
  const entry = catalog ? entryPrice(catalog) : null;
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
          softwareSchema(catalog, URL_ABS, SEO.description),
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
                    <a href={signupFallback(CRM_API_BASE)} className="cl-btn">{HERO.button}</a>
                    <Link href={PAGES_PRODUIT.tarifs} className="cl-btn cl-btn--verre">{HERO.secondary}</Link>
                  </div>
                  <p className="cl-petit pr-suite__sous">
                    {HERO.belowButton}
                    {entry && (
                      <>
                        {' '}
                        {ACCUEIL.prixAvant}
                        <strong>{formatEuros(entry.ttc)} TTC</strong>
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
              <p className="pr-marque" data-revele="monte">{ACCUEIL.capturesIntitule}</p>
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

        {/* 3. Les modules : le menu du CRM qui grandit (nombres comptés dans l'instantané du catalogue). */}
        <section className="cl-sec pr-modules" aria-labelledby="pdt-modules-titre" data-roman-section="" data-roman="04" data-roman-title="Les modules">
          <Nuages liste={[{ forme: 'c', style: { left: '-8vw', top: '4%', width: 'min(560px, 70vw)' } }]} />
          <div className="container">
            <Revele className="pr-tete pr-tete--large">
              <div>
                <p className="pr-marque" data-revele="monte">{ACCUEIL.modulesIntitule}</p>
                <h2 className="cl-titre" id="pdt-modules-titre" data-revele="lignes"><Mots texte={MENU_MODULES.catalogue} /></h2>
              </div>
              <div data-revele="monte">
                <p className="cl-chapo">{remplir(ACCUEIL.modulesTexte, chiffres)}</p>
                <ul className="pr-chiffres">
                  <li><b>{chiffres.enVente}</b> {ACCUEIL.modulesChiffres.enVente}</li>
                  <li><b>{chiffres.bientot}</b> {ACCUEIL.modulesChiffres.bientot}</li>
                  <li><b>{chiffres.familles}</b> {ACCUEIL.modulesChiffres.familles}</li>
                </ul>
                <Link href={PAGES_PRODUIT.modules} className="cl-btn cl-btn--verre">{ACCUEIL.modulesBouton}</Link>
              </div>
            </Revele>
            <MenuModules familles={FAMILLES} modules={MODULES.map(({ code, nom, phrase, famille, enVente: v }) => ({ code, nom, phrase, famille, enVente: v }))} textes={MENU_MODULES}>
              <dl className="mm-statique">
                {FAMILLES.map((f) => (
                  <div key={f.code}>
                    <dt>{f.nom}</dt>
                    <dd>{MODULES.filter((m) => m.famille === f.code).map((m) => (m.enVente ? m.nom : `${m.nom} (${MODULES_PAGE.bientot.toLowerCase()})`)).join(', ')}</dd>
                  </div>
                ))}
              </dl>
            </MenuModules>
          </div>
        </section>

        {/* 4. Métiers servis (livret 1.4, offre Entreprise) */}
        <section className="cl-sec pr-metiers" aria-labelledby="pdt-metiers-titre" data-roman-section="" data-roman="05" data-roman-title="Les métiers">
          <Nuages liste={[{ forme: 'b', style: { right: '-8vw', top: '-6vw', width: 'min(600px, 70vw)' } }]} />
          <div className="container">
            <Revele className="pr-tete">
              <p className="pr-marque" data-revele="monte">{ACCUEIL.metiersIntitule}</p>
              <h2 className="cl-titre" id="pdt-metiers-titre" data-revele="lignes"><Mots texte={ENTERPRISE.tradesTitle} /></h2>
            </Revele>
            <Metiers />
            <div className="pr-metiers__pied">
              <p className="cl-petit">{ENTERPRISE.tradesOther}</p>
              <Link href={PAGES_PRODUIT.metiers} className="cl-btn cl-btn--verre">{ACCUEIL.metiersLien}</Link>
            </div>
          </div>
        </section>

        {/* 5. Confiance et essai, 6. Questions */}
        <div data-roman-section="" data-roman="06" data-roman-title="Confiance et questions">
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
