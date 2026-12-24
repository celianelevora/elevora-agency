'use client';

/**
 * « Écran par écran » : les quatre écrans du quotidien, vivants et manipulables (retours de Célian du 24/12/2026 : écrans
 * flous, « Liste » et « Jour » sans effet, onglets « cheap »). Une seule réglette d'onglets, la phrase de l'écran choisi, et
 * l'écran lui-même, dessiné par la page : net à toutes les tailles. « Agrandir » l'ouvre en grand (VisionneuseEcran).
 *
 * Accessibilité : onglets (role tablist / tab / tabpanel), flèches au clavier, Échap pour quitter la vue agrandie.
 * Sans JavaScript, ou si le moteur ne se charge pas : la capture du produit (`…-1440.webp` et sa version `…-720.webp`).
 */
import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import dynamic from 'next/dynamic';
import Icone, { type NomIcone } from '@/components/produit/ciel/icones';
import EcranVivant, { type CleEcran } from './EcranVivant';
import type { TextesVisionneuse } from './VisionneuseEcran';

const VisionneuseEcran = dynamic(() => import('./VisionneuseEcran'), { ssr: false });

interface Props {
  legendes: readonly string[];
  vide: string;
  images?: readonly (string | null)[];
  /** Petite ligne sous la capture de secours (« données fictives »). */
  note?: string;
  textes: TextesVisionneuse & { agrandir: string; note: string; onglets: readonly { nom: string; cle: CleEcran; icone: NomIcone }[] };
}

/** `…-1440.webp` : jeu d'images 720 et 1440 px. */
function jeu(src: string): string | undefined {
  return /-1440\.webp$/.test(src) ? `${src.replace(/-1440\.webp$/, '-720.webp')} 720w, ${src} 1440w` : undefined;
}

export default function EcransProduit({ legendes, vide, images, note, textes }: Props) {
  const [actif, setActif] = useState(0);
  const [ouverte, setOuverte] = useState(false);
  const [secours, setSecours] = useState(false);
  const cadre = useRef<HTMLDivElement>(null);
  const loupe = useRef<HTMLButtonElement>(null);
  const reglette = useRef<HTMLDivElement>(null);
  const boutons = useRef<(HTMLButtonElement | null)[]>([]);
  const origine = useCallback(() => cadre.current?.getBoundingClientRect() ?? null, []);
  const id = useId();
  const { onglets } = textes;

  // le curseur blanc glisse sous l'onglet choisi
  useEffect(() => {
    const r = reglette.current!;
    const poser = () => {
      const b = boutons.current[actif];
      if (!b) return;
      r.style.setProperty('--x', `${b.offsetLeft}px`);
      r.style.setProperty('--y', `${b.offsetTop}px`);
      r.style.setProperty('--l', `${b.offsetWidth}px`);
      r.style.setProperty('--h', `${b.offsetHeight}px`);
    };
    poser();
    const t = new ResizeObserver(poser);
    t.observe(r);
    return () => t.disconnect();
  }, [actif]);

  const clavier = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const pas = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
    const cible = e.key === 'Home' ? 0 : e.key === 'End' ? onglets.length - 1 : pas ? (i + pas + onglets.length) % onglets.length : -1;
    if (cible < 0) return;
    e.preventDefault();
    setActif(cible);
    boutons.current[cible]?.focus();
  };

  const src = images?.[actif] ?? null;
  const capture = src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      key={actif}
      src={src}
      srcSet={jeu(src)}
      sizes="(max-width: 900px) 100vw, 56vw"
      width={1440}
      height={900}
      alt={note ? `${legendes[actif]}. ${note}` : legendes[actif]}
      loading="lazy"
      decoding="async"
      className="cl-fondu"
    />
  ) : (
    <p className="pdt-ecrans__vide">{vide} : {legendes[actif]}</p>
  );

  return (
    <div className="pdt-ecrans">
      <div ref={reglette} className="pdt-ecrans__liste" role="tablist" aria-orientation="horizontal">
        <span className="pdt-ecrans__curseur" aria-hidden="true" />
        {onglets.map((o, i) => (
          <button
            key={o.cle}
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
            <Icone nom={o.icone} />
            <span>{o.nom}</span>
          </button>
        ))}
      </div>
      <p className="pdt-ecrans__legende" key={actif}>{legendes[actif].replace(/ :/g, '\u00a0:')}</p>
      <div ref={cadre} className={`pdt-ecrans__ecran${secours ? ' est-capture' : ''}`} id={`${id}-ecran`} role="tabpanel" aria-labelledby={`${id}-onglet-${actif}`}>
        {secours ? capture : (
          <>
            <noscript>{capture}</noscript>
            <EcranVivant cle={onglets[actif].cle} surEchec={() => setSecours(true)} />
          </>
        )}
      </div>
      <div className="pdt-ecrans__pied">
        <p className={`pdt-ecrans__note${secours ? '' : ' pdt-ecrans__note--vivant'}`}>{secours ? note : textes.note}</p>
        {note && !secours && <noscript><p className="pdt-ecrans__note">{note}</p></noscript>}
        <button ref={loupe} type="button" className="pdt-ecrans__loupe" aria-haspopup="dialog" onClick={() => setOuverte(true)}>
          <Icone nom="agrandir" />
          {textes.agrandir}
        </button>
      </div>
      {ouverte && (
        <VisionneuseEcran
          images={onglets.map((o, i) => ({ cle: o.cle, src: images?.[i] ?? '', legende: legendes[i] }))}
          secours={secours}
          actif={actif}
          origine={origine}
          onActif={setActif}
          onFermee={() => {
            setOuverte(false);
            loupe.current?.focus({ preventScroll: true });
          }}
          textes={textes}
        />
      )}
    </div>
  );
}
