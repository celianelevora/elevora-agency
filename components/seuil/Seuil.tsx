import Image from 'next/image';
import Link from 'next/link';
import { CROSS_LINK } from '@/lib/elevora-crm/copy';
import { SEUIL_IMAGES_DEFINITIVES, STATUE_SEUIL, fondUrl } from '@/lib/fonds';
import { ACCUEIL_AGENCE, ACCUEIL_PRODUIT } from '@/lib/produit';
import { SEUIL } from '@/lib/produit-textes';
import UniversSaas from '@/components/accueil/UniversSaas';
import SeuilMouvement from './SeuilMouvement';
import '@/app/seuil/seuil.css';

/**
 * LE SEUIL, piste « la statue partagée » (choix de Claude, accord de Célian du 16/12/2026) :
 * UNE statue coupée en deux. À gauche la MATIÈRE (marbre, lumière de musée : l'agence) ; à droite le
 * PRODUIT, sur une table de lumière : components/accueil/UniversSaas.tsx (vraies captures du CRM, Bulle,
 * le prix ; depuis le 20/12/2026, l'ancienne moitié est dans docs/archives/seuil-interface-2026-12-20/). Survol et focus font respirer une moitié ; choisir une porte la fait gagner
 * tout l'écran, puis le passage (components/mouvement/PassageUnivers.tsx) mène à l'autre monde.
 *
 * Deux usages :
 * - `contexte="accueil"` : premier écran de « / », DANS le flux, au-dessus de l'accueil de l'agence
 *   (qui reste complet dessous). Aucun titre de niveau 1 ni 2 ici : le h1 de l'accueil ne change pas.
 *   La porte « agence » descend vers l'ouverture de l'agence (#intro), sur la même page.
 * - `contexte="page"` : l'aperçu /seuil (non indexé), avec son propre h1.
 *
 * Sans JavaScript : deux liens ordinaires, tout est visible (le script pose les états de départ).
 * Mémoire du choix : le dernier univers (stockage local « elevora-univers », sans traceur) est lu
 * AVANT l'affichage par le script de app/layout.tsx, qui pose `data-univers` sur <html> ; le seuil
 * propose alors ce monde en premier (badge, place, ordre sur téléphone). Rien n'est jamais fermé.
 */
export default function Seuil({ contexte }: { contexte: 'accueil' | 'page' }) {
  const accueil = contexte === 'accueil';
  const Titre = accueil ? 'p' : 'h1';
  const Nom = accueil ? 'p' : 'h2';
  const srcMatiere = SEUIL_IMAGES_DEFINITIVES ? fondUrl('seuil-agence') : STATUE_SEUIL.src;
  const srcInterface = SEUIL_IMAGES_DEFINITIVES ? fondUrl('seuil-produit') : STATUE_SEUIL.src;

  return (
    <section
      id="seuil"
      className={`seuil seuil--${contexte}${SEUIL_IMAGES_DEFINITIVES ? ' seuil--definitif' : ''}`}
      aria-label={accueil ? SEUIL.titre : undefined}
    >
      {/* La scène : purement décorative (les choix sont les liens plus bas). */}
      <div className="seuil__scene" aria-hidden="true">
        <div className="seuil__moitie seuil__matiere">
          <div className="seuil__cadre">
            <Image src={srcMatiere} alt="" fill loading="eager" fetchPriority="high" sizes="100vw" className="seuil__statue" />
          </div>
          <span className="seuil__halo" />
        </div>

        <div className="seuil__moitie seuil__interface">
          {/* L'univers du produit (20/12/2026) : composant à part, qui tient aussi en plein écran. */}
          <UniversSaas statue={srcInterface} />
          <span className="seuil__voile" />
        </div>

        <span className="seuil__coupe"><span className="seuil__coupe-trait" /></span>
      </div>

      <div className="seuil__premier-plan">
        <div className="seuil__tete">
          {!accueil && <Image src="/logo-elevora.png" alt="Elevora" width={300} height={42} loading="eager" className="seuil__logo" />}
          <Titre className="seuil__titre">{SEUIL.titre}</Titre>
        </div>
        <div className="seuil__portes">
          <div className="seuil__porte seuil__porte--agence" data-porte="agence">
            <span className="seuil__entete">
              <span className="seuil__intitule">{SEUIL.agence.intitule}</span>
              <span className="seuil__dernier">{SEUIL.dernier}</span>
            </span>
            <Nom className="seuil__nom"><span className="seuil__ligne"><span>{SEUIL.agence.titre}</span></span></Nom>
            <p className="seuil__phrase">{SEUIL.agence.phrase}</p>
            <Link
              href={accueil ? '#intro' : ACCUEIL_AGENCE}
              className="seuil__bouton seuil__bouton--clair"
              data-passage="agence"
            >
              <span>{SEUIL.agence.bouton}</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                {accueil ? (<><line x1="12" y1="5" x2="12" y2="19" /><polyline points="5 12 12 19 19 12" /></>) : (<><line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" /></>)}
              </svg>
            </Link>
          </div>
          <div className="seuil__porte seuil__porte--produit" data-porte="produit">
            <span className="seuil__entete">
              <span className="seuil__intitule">{SEUIL.produit.intitule}</span>
              <span className="seuil__dernier">{SEUIL.dernier}</span>
            </span>
            <Nom className="seuil__nom"><span className="seuil__ligne"><span>{SEUIL.produit.titre}</span></span></Nom>
            <p className="seuil__phrase">{SEUIL.produit.phrase}</p>
            <Link href={ACCUEIL_PRODUIT} className="seuil__bouton seuil__bouton--framboise" data-passage="produit" prefetch={false}>
              <span>{CROSS_LINK.link}</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </Link>
          </div>
        </div>
      </div>

      <SeuilMouvement accueil={accueil} />
    </section>
  );
}
