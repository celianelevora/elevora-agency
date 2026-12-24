'use client';

/**
 * Un écran en grand (retour du 23/12/2026) : on s'y déplace en la faisant glisser, on zoome à la molette, au
 * pincement, au double clic ou avec les boutons. Elle ne se ferme que par son bouton, par Échap ou par un clic à
 * côté de l'image : jamais parce que la souris est sortie du cadre.
 *
 * `<dialog>` modal : le navigateur garde le clavier à l'intérieur et rend la main au bouton d'ouverture.
 * Position et zoom suivent leur cible avec de l'inertie, sans passer par React : seul `transform` bouge.
 * L'écran est vivant (EcranVivant) : ses boutons et ses cartes répondent, le reste sert à se déplacer. Dès qu'il ne bouge
 * plus, il est calé sur les points de l'écran et redessiné à son zoom (classe `est-pose`) : le texte reste net.
 */
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import Icone from '@/components/produit/ciel/icones';
import EcranVivant, { type CleEcran } from './EcranVivant';

export interface TextesVisionneuse {
  fermer: string;
  zoomPlus: string;
  zoomMoins: string;
  entiere: string;
  precedent: string;
  suivant: string;
  aide: string;
  aideDoigt: string;
}

interface Props {
  images: { cle: CleEcran; src: string; legende: string }[];
  /** Le moteur des écrans n'a pas pu se charger : on montre les captures. */
  secours: boolean;
  actif: number;
  /** Le cadre d'où part l'image, pour l'ouverture et la fermeture. */
  origine: () => DOMRect | null;
  onActif: (i: number) => void;
  onFermee: () => void;
  textes: TextesVisionneuse;
}

const L = 1440;
const H = 900;
/** Zoom le plus fort, par rapport à la taille réelle de la capture. */
const ZOOM_MAX = 1.9;
/** Ce qui répond au clic ou se déplace dans l'écran lui-même. */
const VIVANT = 'button, .aff, .ev, .jr > p';
const COURBE = 'cubic-bezier(0.16, 1, 0.3, 1)';

export default function VisionneuseEcran({ images, secours, actif, origine, onActif, onFermee, textes }: Props) {
  const boite = useRef<HTMLDialogElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const plan = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(100);
  const [depart, setDepart] = useState(100);
  // v : ce qui est affiché ; c : ce vers quoi on va. x et y : écart au centre de la scène, en pixels ; z : 1 = image entière
  const e = useRef({ v: { x: 0, y: 0, z: 1 }, c: { x: 0, y: 0, z: 1 }, base: 1, max: 2, vx: 0, vy: 0, image: 0, calme: false, sort: false });
  const doigts = useRef(new Map<number, { x: number; y: number }>());
  const prise = useRef({ dehors: false, bouge: 0, t: 0, ecart: 0 });

  const borner = useCallback((elastique = false) => {
    const s = scene.current;
    if (!s) return;
    const { c, base } = e.current;
    const mx = Math.max(0, (L * base * c.z - s.clientWidth) / 2 + (c.z > 1.01 ? 40 : 0));
    const my = Math.max(0, (H * base * c.z - s.clientHeight) / 2 + (c.z > 1.01 ? 40 : 0));
    const mou = (v: number, m: number) => (Math.abs(v) <= m ? v : elastique ? Math.sign(v) * (m + (Math.abs(v) - m) * 0.28) : Math.sign(v) * m);
    c.x = mou(c.x, mx);
    c.y = mou(c.y, my);
  }, []);

  const poserPlan = useCallback((net: boolean) => {
    const p = plan.current;
    const s = scene.current;
    if (!p || !s) return;
    const { v, base } = e.current;
    const z = base * v.z;
    const g = window.devicePixelRatio || 1;
    // immobile : le coin haut gauche tombe sur un point entier de l'écran
    const cale = (d: number, cote: number, taille: number) => {
      const bord = cote / 2 + d - (taille * z) / 2;
      return net ? d + Math.round(bord * g) / g - bord : d;
    };
    p.style.transform = `translate(${cale(v.x, s.clientWidth, L).toFixed(3)}px, ${cale(v.y, s.clientHeight, H).toFixed(3)}px) scale(${z.toFixed(5)})`;
    p.classList.toggle('est-pose', net);
  }, []);

  const suivre = useCallback(() => {
    const r = e.current;
    if (r.image) return;
    let avant = performance.now();
    const pas = (t: number) => {
      const dt = Math.min(0.05, (t - avant) / 1000);
      avant = t;
      if (doigts.current.size === 0 && Math.abs(r.vx) + Math.abs(r.vy) > 8) {
        r.c.x += r.vx * dt;
        r.c.y += r.vy * dt;
        const f = Math.exp(-dt * 5.5);
        r.vx *= f;
        r.vy *= f;
        borner();
      }
      const k = r.calme ? 1 : 1 - Math.exp(-dt * (doigts.current.size ? 38 : 13));
      let reste = 0;
      for (const a of ['x', 'y', 'z'] as const) {
        r.v[a] += (r.c[a] - r.v[a]) * k;
        reste = Math.max(reste, Math.abs(r.c[a] - r.v[a]) * (a === 'z' ? 600 : 1));
      }
      if (reste < 0.12) Object.assign(r.v, r.c);
      const fini = reste < 0.12 && doigts.current.size === 0 && Math.abs(r.vx) + Math.abs(r.vy) <= 8;
      poserPlan(fini);
      r.image = reste < 0.12 && doigts.current.size === 0 && Math.abs(r.vx) + Math.abs(r.vy) <= 8 ? 0 : requestAnimationFrame(pas);
    };
    r.image = requestAnimationFrame(pas);
  }, [borner, poserPlan]);

  /** Zoome autour d'un point de l'écran (le centre par défaut). */
  const zoomer = useCallback(
    (z: number, px?: number, py?: number) => {
      const s = scene.current?.getBoundingClientRect();
      if (!s) return;
      const r = e.current;
      const n = Math.min(r.max, Math.max(1, z));
      const ox = (px ?? s.left + s.width / 2) - s.left - s.width / 2;
      const oy = (py ?? s.top + s.height / 2) - s.top - s.height / 2;
      const k = n / r.c.z;
      r.c = { x: ox - (ox - r.c.x) * k, y: oy - (oy - r.c.y) * k, z: n };
      r.vx = r.vy = 0;
      borner();
      setZoom(Math.round(n * 100));
      suivre();
    },
    [borner, suivre],
  );

  const mesurer = useCallback(() => {
    const s = scene.current;
    if (!s) return;
    const r = e.current;
    r.base = Math.min(s.clientWidth / L, s.clientHeight / H, 1.25);
    r.max = Math.max(1.6, ZOOM_MAX / r.base);
    s.style.setProperty('--l', `${L * r.base}px`);
    s.style.setProperty('--h', `${H * r.base}px`);
  }, []);

  /** L'image part du cadre de la page et y revient. */
  const depuisLeCadre = useCallback(
    (sens: 1 | -1) => {
      const p = plan.current;
      const o = origine();
      const s = scene.current?.getBoundingClientRect();
      if (!p || !o || !s || e.current.calme) return null;
      const ici = p.style.transform;
      const la = `translate(${o.left + o.width / 2 - s.left - s.width / 2}px, ${o.top + o.height / 2 - s.top - s.height / 2}px) scale(${o.width / L})`;
      return p.animate(sens === 1 ? [{ transform: la }, { transform: ici }] : [{ transform: ici }, { transform: la, opacity: 1, offset: 0.92 }, { transform: la, opacity: 0 }], { duration: sens === 1 ? 520 : 340, easing: COURBE });
    },
    [origine],
  );

  const fermer = useCallback(() => {
    const d = boite.current;
    if (!d || e.current.sort) return;
    e.current.sort = true;
    d.classList.add('est-sortante');
    const fini = () => d.close();
    const a = depuisLeCadre(-1);
    if (a) a.finished.then(fini, fini);
    else window.setTimeout(fini, 150);
  }, [depuisLeCadre]);

  useEffect(() => {
    const d = boite.current!;
    const r = e.current;
    r.calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
    d.showModal();
    mesurer();
    // sur un petit écran, l'image entière serait illisible : on arrive déjà rapproché, en haut à gauche
    const s = scene.current!;
    if (L * r.base < 700) {
      r.c.z = Math.min(r.max, (s.clientHeight * 0.86) / (H * r.base));
      r.c.x = r.c.y = 9999;
      borner();
      setZoom(Math.round(r.c.z * 100));
      setDepart(Math.round(r.c.z * 100));
    }
    Object.assign(r.v, r.c);
    poserPlan(true);
    depuisLeCadre(1);
    const taille = () => {
      mesurer();
      borner();
      suivre();
    };
    const molette = (ev: WheelEvent) => {
      ev.preventDefault();
      ev.stopPropagation();
      zoomer(r.c.z * Math.exp(-Math.max(-120, Math.min(120, ev.deltaY)) * (ev.ctrlKey ? 0.01 : 0.0022)), ev.clientX, ev.clientY);
    };
    window.addEventListener('resize', taille);
    d.addEventListener('wheel', molette, { passive: false });
    return () => {
      window.removeEventListener('resize', taille);
      d.removeEventListener('wheel', molette);
      cancelAnimationFrame(r.image);
      r.image = 0;
      if (d.open) d.close();
    };
    // une seule fois, à l'ouverture
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const surImage = (x: number, y: number) => {
    const p = plan.current?.getBoundingClientRect();
    return !!p && x >= p.left && x <= p.right && y >= p.top && y <= p.bottom;
  };
  const changer = (pas: number) => {
    onActif((actif + pas + images.length) % images.length);
    Object.assign(e.current.c, { x: 0, y: 0, z: 1 });
    if (L * e.current.base >= 700) zoomer(1);
  };

  const poser = (ev: PointerEvent<HTMLDivElement>) => {
    if (ev.pointerType === 'mouse' && ev.button) return;
    if (!doigts.current.size && (ev.target as Element).closest(VIVANT)) return;
    ev.currentTarget.setPointerCapture(ev.pointerId);
    doigts.current.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    const [a, b] = [...doigts.current.values()];
    e.current.vx = e.current.vy = 0;
    if (!b) prise.current = { dehors: !surImage(ev.clientX, ev.clientY), bouge: 0, t: ev.timeStamp, ecart: 0 };
    else prise.current.ecart = Math.hypot(a.x - b.x, a.y - b.y);
    if (!b && !prise.current.dehors) scene.current!.classList.add('est-prise');
    suivre();
  };
  const bouger = (ev: PointerEvent<HTMLDivElement>) => {
    const d = doigts.current.get(ev.pointerId);
    if (!d) return;
    const dx = ev.clientX - d.x;
    const dy = ev.clientY - d.y;
    d.x = ev.clientX;
    d.y = ev.clientY;
    const p = prise.current;
    p.bouge += Math.abs(dx) + Math.abs(dy);
    const r = e.current;
    const [a, b] = [...doigts.current.values()];
    if (b) {
      const ecart = Math.hypot(a.x - b.x, a.y - b.y);
      r.c.x += dx / 2;
      r.c.y += dy / 2;
      zoomer((r.c.z * ecart) / (p.ecart || ecart), (a.x + b.x) / 2, (a.y + b.y) / 2);
      p.ecart = ecart;
      return;
    }
    const dt = Math.max(8, ev.timeStamp - p.t) / 1000;
    p.t = ev.timeStamp;
    r.vx = r.vx * 0.6 + (dx / dt) * 0.4;
    r.vy = r.vy * 0.6 + (dy / dt) * 0.4;
    r.c.x += dx;
    r.c.y += dy;
    borner(true);
  };
  const lacher = (ev: PointerEvent<HTMLDivElement>) => {
    if (!doigts.current.delete(ev.pointerId)) return;
    const r = e.current;
    if (doigts.current.size) return;
    scene.current?.classList.remove('est-prise');
    if (ev.timeStamp - prise.current.t > 90 || r.calme || r.c.z < 1.02) r.vx = r.vy = 0;
    borner();
    suivre();
    // un vrai clic à côté de l'image ferme ; un glissement qui finit dehors, jamais
    if (ev.type === 'pointerup' && prise.current.dehors && prise.current.bouge < 6) fermer();
  };

  const clavier = (ev: KeyboardEvent) => {
    ev.stopPropagation();
    const r = e.current;
    const fleche = { ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[ev.key];
    if (fleche) {
      ev.preventDefault();
      if (r.c.z < 1.02) {
        if (fleche[0]) changer(-fleche[0]);
        return;
      }
      r.c.x += fleche[0] * 140;
      r.c.y += fleche[1] * 140;
      borner();
      suivre();
    } else if (ev.key === '+' || ev.key === '=') zoomer(r.c.z * 1.35);
    else if (ev.key === '-') zoomer(r.c.z / 1.35);
    else if (ev.key === '0') zoomer(1);
  };

  return (
    <dialog
      ref={boite}
      className="vz"
      aria-label={images[actif].legende}
      onKeyDown={clavier}
      onClick={(ev) => ev.target === ev.currentTarget && fermer()}
      onCancel={(ev) => {
        ev.preventDefault();
        fermer();
      }}
      onClose={onFermee}
    >
      <div ref={scene} className="vz__scene" onPointerDown={poser} onPointerMove={bouger} onPointerUp={lacher} onPointerCancel={lacher} onDoubleClick={(ev) => !(ev.target as Element).closest(VIVANT) && surImage(ev.clientX, ev.clientY) && zoomer(e.current.c.z > 1.3 ? 1 : Math.min(e.current.max, 2), ev.clientX, ev.clientY)}>
        <div ref={plan} className="vz__plan">
          {secours ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={actif} src={images[actif].src} width={L} height={H} alt={images[actif].legende} draggable={false} className="cl-fondu" />
          ) : (
            <EcranVivant cle={images[actif].cle} />
          )}
        </div>
      </div>
      <button type="button" className="vz__fermer" onClick={fermer}>
        <Icone nom="croix" />
        <span>{textes.fermer}</span>
      </button>
      <div className="vz__barre">
        <button type="button" onClick={() => changer(-1)} aria-label={textes.precedent}><Icone nom="fleche" className="vz__gauche" /></button>
        <p className="vz__legende" aria-live="polite">{images[actif].legende}</p>
        <button type="button" onClick={() => changer(1)} aria-label={textes.suivant}><Icone nom="fleche" /></button>
        <span className="vz__outils">
          <button type="button" onClick={() => zoomer(e.current.c.z / 1.35)} disabled={zoom <= 100} aria-label={textes.zoomMoins}><Icone nom="moins" /></button>
          <output>{zoom} %</output>
          <button type="button" onClick={() => zoomer(e.current.c.z * 1.35)} aria-label={textes.zoomPlus}><Icone nom="plus" /></button>
          <button type="button" className="vz__entiere" onClick={() => zoomer(1)} disabled={zoom <= 100}>{textes.entiere}</button>
        </span>
      </div>
      <p className={`vz__aide${zoom === depart ? '' : ' est-lue'}`} aria-hidden="true"><span>{textes.aide}</span><span>{textes.aideDoigt}</span></p>
    </dialog>
  );
}
