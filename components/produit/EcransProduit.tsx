'use client';

/**
 * « Écran par écran » de l'accueil du produit (passe visuelle du 16/12/2026).
 * Structure et comportement repris de 21st.dev, « Features With Panel » (scrollxui) :
 * https://21st.dev/@scrollxui/components/features-with-panel : liste numérotée à gauche, un seul grand
 * écran à droite, qui reste visible pendant qu'on lit la liste. Réécrit aux couleurs, polices et
 * jetons du site, sans la bibliothèque « motion » (le changement d'écran est un fondu CSS, m-fondu).
 *
 * Accessibilité : onglets (role tablist / tab / tabpanel), flèches haut et bas au clavier.
 * Sans JavaScript : les quatre légendes restent lisibles, le premier écran est affiché.
 * Les vraies captures du produit se posent avec `images` : même ordre que les légendes. Une image nommée
 * `…-1440.webp` a sa version `…-720.webp` (téléphone et tablette, choisie par le navigateur).
 */
import { useId, useRef, useState, type KeyboardEvent } from 'react';

interface Props {
  legendes: readonly string[];
  vide: string;
  images?: readonly (string | null)[];
  /** Petite ligne sous l'écran (par exemple : « données fictives »). */
  note?: string;
}

/** `…-1440.webp` : jeu d'images 720 et 1440 px. */
function jeu(src: string): string | undefined {
  return /-1440\.webp$/.test(src) ? `${src.replace(/-1440\.webp$/, '-720.webp')} 720w, ${src} 1440w` : undefined;
}

export default function EcransProduit({ legendes, vide, images, note }: Props) {
  const [actif, setActif] = useState(0);
  const id = useId();
  const boutons = useRef<(HTMLButtonElement | null)[]>([]);
  const num = (i: number) => String(i + 1).padStart(2, '0');

  const clavier = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const pas = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
    const cible = e.key === 'Home' ? 0 : e.key === 'End' ? legendes.length - 1 : pas ? (i + pas + legendes.length) % legendes.length : -1;
    if (cible < 0) return;
    e.preventDefault();
    setActif(cible);
    boutons.current[cible]?.focus();
  };

  const image = images?.[actif] ?? null;
  return (
    <div className="pdt-ecrans">
      <ul className="pdt-ecrans__liste" role="tablist" aria-orientation="vertical">
        {legendes.map((legende, i) => (
          <li key={legende} role="presentation" data-revele="monte">
            <button
              ref={(el) => { boutons.current[i] = el; }}
              type="button"
              role="tab"
              id={`${id}-onglet-${i}`}
              aria-selected={actif === i}
              aria-controls={`${id}-ecran`}
              tabIndex={actif === i ? 0 : -1}
              className="pdt-ecrans__choix"
              onClick={() => setActif(i)}
              onKeyDown={(e) => clavier(e, i)}
            >
              <span className="pdt-ecrans__num" aria-hidden="true">{num(i)}</span>
              <span className="pdt-ecrans__legende">{legende}</span>
            </button>
          </li>
        ))}
      </ul>
      <div className="pdt-ecrans__scene" data-revele="image">
        <figure className="pdt-ecrans__cadre" style={{ margin: 0 }}>
          <div className="pdt-ecrans__barre" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <div className="pdt-ecrans__ecran" id={`${id}-ecran`} role="tabpanel" aria-labelledby={`${id}-onglet-${actif}`} key={actif}>
            {image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={image}
                srcSet={jeu(image)}
                sizes="(max-width: 900px) 100vw, 56vw"
                width={1440}
                height={900}
                alt={note ? `${legendes[actif]}. ${note}` : legendes[actif]}
                loading="lazy"
                decoding="async"
                style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top left' }}
              />
            ) : (
              <>
                <span className="pdt-ecrans__fantome" aria-hidden="true">{num(actif)}</span>
                <p className="pdt-ecrans__vide">{vide}</p>
                <p className="pdt-ecrans__texte">{legendes[actif]}</p>
              </>
            )}
          </div>
        </figure>
        {note && images?.some(Boolean) && <p className="pdt-ecrans__note">{note}</p>}
      </div>
    </div>
  );
}
