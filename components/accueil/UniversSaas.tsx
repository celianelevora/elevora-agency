import Image from 'next/image';
import Link from 'next/link';
import { formatEuros } from '@/lib/elevora-crm/format';
import { GRILLE_V3 } from '@/lib/elevora-crm/grille-v3';
import { DUREE_ESSAI_JOURS, PAGES_PRODUIT } from '@/lib/produit';
import { UNIVERS_SAAS } from '@/lib/produit-textes';
import './univers-saas.css';

/**
 * L'UNIVERS SAAS de l'accueil, « la table lumineuse » (20/12/2026). Face à la matière sombre de
 * l'agence, une table de lumière gris perle où le VRAI produit est posé : deux captures réelles du CRM
 * (public/produit/ecrans/), Bulle perchée sur la fenêtre, le prix d'entrée. Remplace la moitié
 * « interface » du seuil (statue délavée et tracés, archivée dans docs/archives/seuil-interface-2026-12-20/).
 *
 * COMMENT IL SE PLACE. Le composant remplit son parent (`position: absolute; inset: 0`) : le parent doit
 * être positionné et avoir une taille. Tout est mesuré sur le composant lui-même (unités `cq*`), jamais
 * sur la fenêtre du navigateur.
 *
 * MOITIÉ OU PLEIN ÉCRAN, sans rien réécrire ni rien déplacer :
 * - le VISUEL (fenêtres, Bulle, prix) vit toujours à DROITE, après 57 % de la largeur ;
 * - le TEXTE (titre, accroche, modules, lien) vit à GAUCHE, dans les 45 premiers pour cent.
 * En `etendue="moitie"` le parent ne montre que la moitié droite (le seuil la découpe avec `clip-path`)
 * et le texte est caché (`visibility: hidden` : ni lu, ni atteint au clavier). En `etendue="plein"`, le
 * texte apparaît en fondu et le fantôme de la statue s'efface. Passer de l'un à l'autre = ouvrir la
 * découpe du parent + changer l'attribut `data-etendue` (prop, ou `element.dataset.etendue = 'plein'`
 * depuis un script) : seuls `clip-path` et l'opacité bougent, aucune mise en page ne change.
 *
 * MOUVEMENT : aucun ici. Les entrées et la respiration sont dans `univers-saas-mouvement.ts`
 * (`entreeUniversSaas`, `ambianceUniversSaas`), que l'hôte joue quand il veut. Sans script, tout est visible.
 */
interface Props {
  /** `moitie` : seule la moitié droite est montrée par le parent. `plein` : tout l'écran. */
  etendue?: 'moitie' | 'plein';
  /** Image de la statue du seuil : son fantôme prolonge la matière juste après la coupe (moitié seulement). */
  statue?: string;
  /** Balise du titre : `h2` si le composant porte le titre de sa section, `p` sinon (accueil : le h1 ne change pas). */
  titre?: 'h2' | 'p';
}

const ECRANS = '/produit/ecrans';
/** Offre la moins chère de la grille : le « dès » du site. */
const PRIX_ENTREE = formatEuros(Math.min(...GRILLE_V3.offres.map((o) => o.mensuelHtCents)));

export default function UniversSaas({ etendue = 'moitie', statue, titre = 'p' }: Props) {
  const Titre = titre;
  const accroche = UNIVERS_SAAS.accroche.replace('{prix}', PRIX_ENTREE).replace('{jours}', String(DUREE_ESSAI_JOURS));

  return (
    <div className="usaas" data-etendue={etendue}>
      <div className="usaas__fond" aria-hidden="true">
        {statue && (
          <div className="usaas__statue">
            <Image src={statue} alt="" fill loading="eager" sizes="100vw" />
          </div>
        )}
        <span className="usaas__lumiere" />
      </div>

      {/* Le texte : montré en plein écran seulement. */}
      <div className="usaas__texte">
        <p className="usaas__surtitre" data-usaas="texte">{UNIVERS_SAAS.surtitre}</p>
        <Titre className="usaas__titre" data-usaas="texte">
          {UNIVERS_SAAS.titreDebut}<em>{UNIVERS_SAAS.titreFin}</em>.
        </Titre>
        <p className="usaas__accroche" data-usaas="texte">{accroche}</p>
        <ul className="usaas__modules" data-usaas="texte">
          {UNIVERS_SAAS.modules.map((m) => <li key={m}>{m}</li>)}
        </ul>
        <Link href={PAGES_PRODUIT.modules} className="usaas__lien" data-usaas="texte" data-passage="produit" prefetch={false}>
          <span>{UNIVERS_SAAS.lien}</span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <line x1="5" y1="12" x2="19" y2="12" />
            <polyline points="12 5 19 12 12 19" />
          </svg>
        </Link>
      </div>

      {/* Le visuel : décoratif (le prix est redit dans l'accroche, les fenêtres sont des captures). */}
      <div className="usaas__visuel" aria-hidden="true">
        <div className="usaas__groupe">
          <div className="usaas__fenetre usaas__fenetre--fond" data-usaas="fenetre">
            <Barre nom={UNIVERS_SAAS.fenetres.fond} />
            <div className="usaas__ecran">
              <Image src={`${ECRANS}/planning-1440.webp`} alt="" fill loading="eager" sizes="(max-width: 767px) 40vw, 36vw" />
            </div>
          </div>
          <div className="usaas__fenetre usaas__fenetre--avant" data-usaas="fenetre">
            <Barre nom={UNIVERS_SAAS.fenetres.avant} />
            <div className="usaas__ecran">
              <Image src={`${ECRANS}/vue-ensemble-1440.webp`} alt="" fill loading="eager" sizes="(max-width: 767px) 110vw, 42vw" />
            </div>
          </div>
          <div className="usaas__bulle" data-usaas="bulle"><Bulle /></div>
          <p className="usaas__parole" data-usaas="parole">{UNIVERS_SAAS.parole}</p>
          <div className="usaas__prix" data-usaas="prix">
            <span className="usaas__prix-des">{UNIVERS_SAAS.prixDes}</span>
            <span className="usaas__prix-montant">{PRIX_ENTREE}</span>
            <span className="usaas__prix-unite">{UNIVERS_SAAS.prixUnite}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Barre de titre d'une fenêtre : trois points et le nom de l'écran. */
function Barre({ nom }: { nom: string }) {
  return (
    <div className="usaas__barre">
      <span className="usaas__points"><i /><i /><i /></span>
      <span className="usaas__barre-nom">{nom}</span>
    </div>
  );
}

/**
 * Bulle, la mascotte du CRM. Même dessin que dans le produit (pièces et proportions de
 * « Assistant - personnages/essai-animations-bulle.html »), aux teintes de la charte : corps Bleu clair,
 * regard Nuit, boule d'antenne Rose. Les groupes `data-bulle` sont les pièces animables.
 */
function Bulle() {
  const corps = { cx: 60, cy: 68, r: 38 };
  const oeil = (x: number) => (
    <g data-bulle="oeil">
      <ellipse cx={x} cy="69" rx="6.2" ry="8.2" fill="#0D0D1A" />
      <circle cx={x + 2.2} cy="65.6" r="2.5" fill="#FFFFFF" />
      <circle cx={x - 1.9} cy="72.7" r="1.1" fill="#FFFFFF" opacity="0.8" />
    </g>
  );
  return (
    <svg viewBox="0 0 120 120" role="presentation" focusable="false">
      <defs>
        <radialGradient id="usaas-lum" cx="0.3" cy="0.24" r="0.7">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.55" />
          <stop offset="0.4" stopColor="#FFFFFF" stopOpacity="0.16" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="usaas-omb" cx="0.36" cy="0.3" r="0.78">
          <stop offset="0.5" stopColor="#0D0D1A" stopOpacity="0" />
          <stop offset="1" stopColor="#0D0D1A" stopOpacity="0.42" />
        </radialGradient>
        <radialGradient id="usaas-sol">
          <stop offset="0" stopColor="#0D0D1A" stopOpacity="0.3" />
          <stop offset="1" stopColor="#0D0D1A" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse data-bulle="sol" cx="60" cy="113" rx="27" ry="4.5" fill="url(#usaas-sol)" />
      <g data-bulle="tout">
        <path d="M60 31V17" stroke="#0D2B50" strokeWidth="4" strokeLinecap="round" />
        <circle data-bulle="halo" cx="60" cy="13" r="9.5" fill="#E8527E" opacity="0.28" />
        <circle cx="60" cy="13" r="6.5" fill="#E8527E" />
        <circle cx="60" cy="13" r="6.5" fill="url(#usaas-lum)" />
        <circle {...corps} fill="#2B6CC4" />
        <circle {...corps} fill="url(#usaas-omb)" />
        <circle {...corps} fill="url(#usaas-lum)" />
        <ellipse cx="60" cy="31.6" rx="7.5" ry="2.8" fill="#0D2B50" opacity="0.7" />
        <ellipse cx="43" cy="47" rx="11" ry="5.5" fill="#FFFFFF" opacity="0.42" transform="rotate(-32 43 47)" />
        <circle cx="31.5" cy="60" r="2.4" fill="#FFFFFF" opacity="0.45" />
        <ellipse cx="35" cy="80" rx="6.5" ry="3.8" fill="#E3EDF8" opacity="0.5" />
        <ellipse cx="85" cy="80" rx="6.5" ry="3.8" fill="#E3EDF8" opacity="0.5" />
        {oeil(47)}
        {oeil(73)}
        <path d="M54 83q6 4.5 12 0" stroke="#0D0D1A" strokeWidth="3" strokeLinecap="round" fill="none" />
      </g>
    </svg>
  );
}
