'use client';

/**
 * Un décor peint par la carte graphique, posé derrière une section (moteur.js). Il remplit son parent, qui doit être
 * positionné. Le dégradé de decors.css attend dessous : il reste sans JavaScript, sans WebGL ou en économie de données.
 * Réduire les animations : une image fixe. La souris déplace à peine la vue ; au doigt, rien.
 */
import { useEffect, useRef } from 'react';
import { econome, rythmer } from './rythme';
import { tempsDe } from './temps';
import './decors.css';

export default function Decor({ scene, className = '' }: { scene: string; className?: string }) {
  const zone = useRef<HTMLDivElement>(null);
  const toile = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = toile.current, el = zone.current;
    if (!cv || !el || econome() || typeof WebGL2RenderingContext === 'undefined') return;
    let vivant = true, decor: ReturnType<typeof import('./moteur').creerDecor> = null, rythme: ReturnType<typeof rythmer> | null = null;
    let bx = 0, by = 0, sx = 0, sy = 0, q = 1, attente = 0;
    const temps = tempsDe(scene);
    const taille = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2) * (0.6 + 0.4 * q), k = Math.min(1, 3440 / Math.max(1, el.clientWidth * dpr));
      cv.width = Math.max(1, Math.round(el.clientWidth * dpr * k));
      cv.height = Math.max(1, Math.round(el.clientHeight * dpr * k));
    };
    const image = (dt: number) => {
      const s = 1 - Math.exp(-dt * 2.4);
      sx += (bx - sx) * s;
      sy += (by - sy) * s;
      decor?.peindre([{ scene, x: 0, y: 0, w: cv.width, h: cv.height }], rythme?.fixe ? 30 : temps(), sx, sy);
    };
    const bouge = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      bx = (e.clientX / window.innerWidth) * 2 - 1;
      by = 1 - (e.clientY / window.innerHeight) * 2;
    };
    const retaille = () => {
      window.clearTimeout(attente);
      attente = window.setTimeout(() => { taille(); image(0); }, 120);
    };
    const pret = () => window.dispatchEvent(new CustomEvent('decor-pret', { detail: scene }));
    const perdu = (e: Event) => { e.preventDefault(); rythme?.arreter(); el.classList.remove('decor--peint'); };

    const scenes: Promise<Record<string, string>> = scene === 'relief' ? import('./scenes-securite').then((m) => m.SCENES_SECURITE) : import('./scenes-metiers').then((m) => m.SCENES_METIERS);
    void Promise.all([import('./moteur'), scenes]).then(async ([{ creerDecor }, jeu]) => {
      if (!vivant) return;
      decor = creerDecor(cv, jeu);
      if (!decor || !(await decor.charger(scene)) || !vivant) { pret(); return; }
      rythme = rythmer(el, { image, finesse: (v) => { q = v; taille(); } }, { cadence: 15 });
      image(0);
      el.classList.add('decor--peint');
      pret();
    });
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) window.addEventListener('pointermove', bouge, { passive: true });
    window.addEventListener('resize', retaille);
    cv.addEventListener('webglcontextlost', perdu);
    return () => {
      vivant = false;
      window.clearTimeout(attente);
      rythme?.arreter();
      window.removeEventListener('pointermove', bouge);
      window.removeEventListener('resize', retaille);
      cv.removeEventListener('webglcontextlost', perdu);
      decor?.detruire();
      el.classList.remove('decor--peint');
    };
  }, [scene]);

  return <div ref={zone} className={`decor decor--${scene} ${className}`} aria-hidden="true"><canvas ref={toile} /></div>;
}
