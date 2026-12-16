import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { CROSS_LINK } from '@/lib/elevora-crm/copy';
import { fondsCssVariables } from '@/lib/fonds';
import { ACCUEIL_AGENCE, ACCUEIL_PRODUIT } from '@/lib/produit';
import { SEUIL } from '@/lib/produit-textes';
import './seuil.css';

/**
 * LE SEUIL, page d'APERÇU (consigne du 15/12/2026, § 4.1) : le choix entre les deux univers, en
 * version fixe, lisible sans JavaScript (deux liens ordinaires), mobile d'abord. Hors plan du site et
 * non indexée : Célian choisit la piste avant de la brancher sur l'accueil (l'accueil actuel n'est
 * pas touché). Aucune animation (décision du 16/12/2026).
 *
 * Mémoire du choix (§ 4.1) : un petit script en ligne, sans traceur, garde le dernier univers choisi
 * dans le stockage local du navigateur (clé « elevora-univers », valeur « agence » ou « produit »)
 * et le propose en premier au retour, AVANT l'affichage (aucun décalage). Sans JavaScript ou sans
 * stockage : les deux portes restent dans l'ordre normal. À mentionner sur la page Cookies si la
 * piste est retenue (préférence technique, pas de consentement requis selon nous : à confirmer).
 */
export const metadata: Metadata = {
  title: { absolute: SEUIL.seoTitre },
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
  alternates: { canonical: '/seuil' },
};

const CLE = 'elevora-univers';
// Lu AVANT l'affichage des portes ; enregistre le choix au clic. Valeurs contrôlées, aucune donnée envoyée.
const SCRIPT = `(function(){try{var v=localStorage.getItem('${CLE}');var s=document.getElementById('seuil');if(s&&(v==='agence'||v==='produit')){s.setAttribute('data-dernier',v);}document.addEventListener('click',function(e){var a=e.target&&e.target.closest?e.target.closest('[data-univers]'):null;if(a){try{localStorage.setItem('${CLE}',a.getAttribute('data-univers'));}catch(_){}}});}catch(_){}})();`;

export default function SeuilPage() {
  return (
    <main id="main-content" className="seuil-page">
      <style dangerouslySetInnerHTML={{ __html: fondsCssVariables() }} />
      <div id="seuil" className="seuil" suppressHydrationWarning>
        <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />
        <header className="seuil__tete">
          <Image src="/logo-elevora.png" alt="Elevora" width={300} height={42} priority className="seuil__logo" />
          <h1 className="seuil__titre">{SEUIL.titre}</h1>
        </header>
        <div className="seuil__portes">
          <section className="seuil__porte seuil__porte--agence" aria-labelledby="seuil-agence">
            <div className="seuil__contenu">
              <span className="seuil__dernier">{SEUIL.dernier}</span>
              <span className="seuil__intitule">{SEUIL.agence.intitule}</span>
              <h2 className="seuil__nom" id="seuil-agence">{SEUIL.agence.titre}</h2>
              <p className="seuil__phrase">{SEUIL.agence.phrase}</p>
              <Link href={ACCUEIL_AGENCE} className="seuil__bouton seuil__bouton--clair" data-univers="agence">
                {SEUIL.agence.bouton}
              </Link>
            </div>
          </section>
          <section className="seuil__porte seuil__porte--produit" aria-labelledby="seuil-produit">
            <div className="seuil__contenu">
              <span className="seuil__dernier">{SEUIL.dernier}</span>
              <span className="seuil__intitule">{SEUIL.produit.intitule}</span>
              <h2 className="seuil__nom" id="seuil-produit">{SEUIL.produit.titre}</h2>
              <p className="seuil__phrase">{SEUIL.produit.phrase}</p>
              <Link href={ACCUEIL_PRODUIT} className="seuil__bouton seuil__bouton--framboise" data-univers="produit">
                {CROSS_LINK.link}
              </Link>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
