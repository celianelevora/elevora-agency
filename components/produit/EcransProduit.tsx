'use client';

/**
 * « Écran par écran » (S15, 23/12/2026) : les quatre vraies captures du produit, à plat et en grand.
 * Légendes en onglets au-dessus ; un clic agrandit la capture, la souris (ou le doigt) la parcourt.
 *
 * Accessibilité : onglets (role tablist / tab / tabpanel), flèches au clavier ; l'agrandissement est un
 * bouton (Échap pour revenir). Sans JavaScript : les quatre légendes restent lisibles, le premier écran est
 * affiché. Une image nommée `…-1440.webp` a sa version `…-720.webp` (choisie par le navigateur).
 */
import { useId, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';

interface Props {
  legendes: readonly string[];
  vide: string;
  images?: readonly (string | null)[];
  /** Petite ligne sous l'écran (par exemple : « données fictives »). */
  note?: string;
  textes: { agrandir: string; reduire: string };
}

/** `…-1440.webp` : jeu d'images 720 et 1440 px. */
function jeu(src: string): string | undefined {
  return /-1440\.webp$/.test(src) ? `${src.replace(/-1440\.webp$/, '-720.webp')} 720w, ${src} 1440w` : undefined;
}

export default function EcransProduit({ legendes, vide, images, note, textes }: Props) {
  const [actif, setActif] = useState(0);
  const [zoom, setZoom] = useState(false);
  const cadre = useRef<HTMLDivElement>(null);
  const viser = (e: PointerEvent<HTMLElement>) => {
    const r = cadre.current?.getBoundingClientRect();
    if (!r) return;
    cadre.current!.style.setProperty('--x', `${Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100))}%`);
    cadre.current!.style.setProperty('--y', `${Math.min(100, Math.max(0, ((e.clientY - r.top) / r.height) * 100))}%`);
  };
  const choisir = (i: number) => {
    setZoom(false);
    setActif(i);
  };
  const id = useId();
  const boutons = useRef<(HTMLButtonElement | null)[]>([]);
  const num = (i: number) => String(i + 1).padStart(2, '0');

  const clavier = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const pas = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
    const cible = e.key === 'Home' ? 0 : e.key === 'End' ? legendes.length - 1 : pas ? (i + pas + legendes.length) % legendes.length : -1;
    if (cible < 0) return;
    e.preventDefault();
    choisir(cible);
    boutons.current[cible]?.focus();
  };

  const image = images?.[actif] ?? null;
  return (
    <div className="pdt-ecrans">
      <ul className="pdt-ecrans__liste" role="tablist" aria-orientation="horizontal">
        {legendes.map((legende, i) => (
          <li key={legende} role="presentation">
            <button
              ref={(el) => { boutons.current[i] = el; }}
              type="button"
              role="tab"
              id={`${id}-onglet-${i}`}
              aria-selected={actif === i}
              aria-controls={`${id}-ecran`}
              tabIndex={actif === i ? 0 : -1}
              className="pdt-ecrans__choix"
              onClick={() => choisir(i)}
              onKeyDown={(e) => clavier(e, i)}
            >
              <span className="pdt-ecrans__num" aria-hidden="true">{num(i)}</span>
              <span className="pdt-ecrans__legende">{legende}</span>
            </button>
          </li>
        ))}
      </ul>
      <div className="pdt-ecrans__scene">
        <figure className="pdt-ecrans__cadre" style={{ margin: 0 }}>
          <div
            ref={cadre}
            className={`pdt-ecrans__ecran${zoom ? ' est-agrandi' : ''}`}
            id={`${id}-ecran`}
            role="tabpanel"
            aria-labelledby={`${id}-onglet-${actif}`}
            onPointerMove={(e) => zoom && viser(e)}
            onPointerLeave={(e) => e.pointerType === 'mouse' && setZoom(false)}
          >
            {image ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  key={actif}
                  src={image}
                  srcSet={jeu(image)}
                  sizes="(max-width: 900px) 100vw, 56vw"
                  width={1440}
                  height={900}
                  alt={note ? `${legendes[actif]}. ${note}` : legendes[actif]}
                  loading="lazy"
                  decoding="async"
                  className="cl-fondu"
                />
                <button type="button" className="pdt-ecrans__loupe" aria-pressed={zoom} onClick={(e) => { viser(e as unknown as PointerEvent<HTMLElement>); setZoom((v) => !v); }} onKeyDown={(e) => e.key === 'Escape' && setZoom(false)}>
                  <span>{zoom ? textes.reduire : textes.agrandir}</span>
                </button>
              </>
            ) : (
              <p className="pdt-ecrans__vide">{vide} : {legendes[actif]}</p>
            )}
          </div>
        </figure>
        {note && images?.some(Boolean) && <p className="pdt-ecrans__note">{note}</p>}
      </div>
    </div>
  );
}
