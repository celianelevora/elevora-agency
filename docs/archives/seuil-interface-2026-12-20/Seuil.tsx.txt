import Image from 'next/image';
import Link from 'next/link';
import { CROSS_LINK } from '@/lib/elevora-crm/copy';
import { SEUIL_IMAGES_DEFINITIVES, STATUE_SEUIL, fondUrl } from '@/lib/fonds';
import { ACCUEIL_AGENCE, ACCUEIL_PRODUIT } from '@/lib/produit';
import { SEUIL } from '@/lib/produit-textes';
import SeuilMouvement from './SeuilMouvement';
import '@/app/seuil/seuil.css';

/**
 * LE SEUIL, piste « la statue partagée » (choix de Claude, accord de Célian du 16/12/2026) :
 * UNE statue coupée en deux. À gauche la MATIÈRE (marbre, lumière de musée : l'agence) ; à droite la
 * même statue traversée d'INTERFACE (voile clair, grille, tracés, deux fragments de l'outil, en
 * HTML/SVG) : le produit. Survol et focus font respirer une moitié ; choisir une porte la fait gagner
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
          <div className="seuil__cadre">
            <Image src={srcInterface} alt="" fill loading="eager" sizes="100vw" className="seuil__statue seuil__statue--interface" />
          </div>
          <span className="seuil__voile" />
          <span className="seuil__grille" />
          <span className="seuil__balayage" />
          {/* Tracés posés sur la statue : même cadrage que l'image (slice = object-fit: cover). */}
          <svg className="seuil__traces" viewBox={`0 0 ${STATUE_SEUIL.largeur} ${STATUE_SEUIL.hauteur}`} preserveAspectRatio="xMidYMid slice">
            <circle className="seuil__trace seuil__trace--anneau" cx="962" cy="250" r="318" />
            <line className="seuil__trace seuil__trace--repere" x1="958" y1="222" x2="1760" y2="222" />
            <g className="seuil__trace-graduations">
              {Array.from({ length: 12 }, (_, i) => (
                <line key={i} className="seuil__trace seuil__trace--graduation" x1={1000 + i * 64} y1="222" x2={1000 + i * 64} y2={i % 4 === 0 ? 240 : 232} />
              ))}
            </g>
            <line className="seuil__trace seuil__trace--mesure" x1="1636" y1="222" x2="1636" y2="402" />
            <line className="seuil__trace seuil__trace--repere" x1="958" y1="402" x2="1652" y2="402" />
            <path className="seuil__trace seuil__trace--contour" d="M1150 598 C 1250 610 1350 650 1420 720 S 1500 880 1506 1080" />
            <g className="seuil__visee">
              <circle className="seuil__trace" cx="1034" cy="222" r="17" />
              <line className="seuil__trace" x1="1034" y1="196" x2="1034" y2="248" />
              <line className="seuil__trace" x1="1008" y1="222" x2="1060" y2="222" />
            </g>
            <text className="seuil__cote" x="1652" y="318">1 : 1,618</text>
          </svg>
          {/* Deux fragments de l'outil (illustration, données fictives). */}
          <div className="seuil__cartes">
            <div className="seuil__carte seuil__carte--chiffre">
              <span className="seuil__carte-libelle">Devis signés</span>
              <span className="seuil__carte-valeur"><span data-compte="12">12</span><small>ce mois-ci</small></span>
              <svg className="seuil__courbe" viewBox="0 0 120 32" preserveAspectRatio="none">
                <path d="M0 28 C 14 27 20 22 32 22 S 52 25 62 17 S 84 13 94 9 S 112 6 120 3" />
              </svg>
            </div>
            <div className="seuil__carte seuil__carte--puce">
              <i />
              <span>Relance envoyée</span>
              <span className="seuil__carte-ref">F-0118</span>
            </div>
          </div>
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
            <Link href={ACCUEIL_PRODUIT} className="seuil__bouton seuil__bouton--framboise" data-passage="produit">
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
