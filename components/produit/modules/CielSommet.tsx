'use client';

/**
 * Pilote des nuages du premier écran de Modules (sommet.js). Le ciel est en CSS, trois nuages dessinés attendent dessous :
 * ils restent sans JavaScript, sans WebGL ou en économie de données. La souris écarte les nuages ; au doigt et avec
 * « réduire les animations », elle n'agit pas (et dans ce dernier cas la scène est une image fixe).
 */
import { useEffect, useRef } from 'react';
import Nuages from '@/components/produit/ciel/Nuages';
import { econome, rythmer } from '@/components/produit/decors/rythme';

type Sommet = NonNullable<ReturnType<typeof import('./sommet').creerSommet>>;
const borne = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

export default function CielSommet() {
  const toile = useRef<HTMLCanvasElement>(null);
  const devant = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = toile.current, av = devant.current;
    const cadre = cv?.closest<HTMLElement>('.mv__fixe'), piste = cv?.closest<HTMLElement>('.mv');
    if (!cv || !av || !cadre || !piste || econome() || typeof WebGL2RenderingContext === 'undefined') return;
    const doigt = !window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    let sommet: Sommet | null = null, vivant = true, rythme: ReturnType<typeof rythmer> | null = null, attente = 0;
    // la souris : visée (b), suivie (s), force (f), geste (v)
    let bx = 0.5, by = 0.5, sx = 0.5, sy = 0.5, dedans = 0, f = 0, vx = 0, vy = 0, x = 0, y = 0;
    let texte = [0.24, 0.5, 0.2, 0.22], fenetre = [0.68, 0.5, 0.2, 0.2];

    /** Le texte et la fenêtre, en ellipses : les nuages passent autour. */
    const mesurer = () => {
      const c = cadre.getBoundingClientRect();
      const ellipse = (sel: string, kx: number, ky: number) => {
        const b = cadre.querySelector(sel)?.getBoundingClientRect();
        if (!b || !c.width) return [0.5, -2, 0.1, 0.1];
        return [(b.left + b.width / 2 - c.left) / c.width, 1 - (b.top + b.height / 2 - c.top) / c.height, (b.width / c.width) * kx, (b.height / c.height) * ky];
      };
      texte = ellipse('.mv__texte', 0.62, 0.66);
      fenetre = ellipse('.mv__scene', 0.5, 0.42);
    };
    const image = (dt: number, t: number) => {
      const sv = 1 - Math.exp(-dt * 5.5), px = sx, py = sy;
      sx += (bx - sx) * sv;
      sy += (by - sy) * sv;
      f += ((dedans ? 1 : 0) - f) * (1 - Math.exp(-dt * (dedans ? 2.6 : 1.4)));
      const asp = cadre.clientWidth / Math.max(1, cadre.clientHeight), d = Math.max(dt, 0.008);
      vx += (borne(((sx - px) * asp) / d, -0.9, 0.9) - vx) * 0.2;
      vy += (borne((sy - py) / d, -0.9, 0.9) - vy) * 0.2;
      const lent = 1 - Math.exp(-dt * 1.6);
      x += ((doigt ? 0 : bx * 2 - 1) - x) * lent;
      y += ((doigt ? 0 : by * 2 - 1) - y) * lent;
      const r = piste.getBoundingClientRect(), course = Math.max(1, r.height - window.innerHeight);
      sommet?.image({ t, dt, x, y, sx, sy, f, vx: vx * f, vy: vy * f, o: borne(-r.top / course), texte, fenetre });
    };
    const bouge = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const c = cadre.getBoundingClientRect();
      bx = (e.clientX - c.left) / c.width;
      by = 1 - (e.clientY - c.top) / c.height;
      const ici = bx >= 0 && bx <= 1 && by >= 0 && by <= 1;
      if (ici && !dedans && f < 0.05) { sx = bx; sy = by; }
      dedans = ici ? 1 : 0;
    };
    const sort = () => { dedans = 0; };
    const retaille = () => {
      window.clearTimeout(attente);
      attente = window.setTimeout(() => { mesurer(); sommet?.taille(); rythme?.reprendre(); }, 120);
    };
    const perdu = (e: Event) => { e.preventDefault(); rythme?.arreter(); sommet = null; cadre.classList.remove('mv__fixe--vif'); };

    void import('./sommet').then(async ({ creerSommet }) => {
      if (!vivant) return;
      sommet = creerSommet(cv, av);
      if (!sommet || !(await sommet.preparer(() => vivant)) || !vivant || !sommet) return;
      const s = sommet;
      mesurer();
      rythme = rythmer(cadre, { image, finesse: (q) => s.finesse(q) }, { fige: 26, depart: 40 });
      cadre.classList.add('mv__fixe--vif');
    });
    if (!doigt) { window.addEventListener('pointermove', bouge, { passive: true }); document.documentElement.addEventListener('pointerleave', sort); }
    window.addEventListener('resize', retaille);
    cv.addEventListener('webglcontextlost', perdu);
    return () => {
      vivant = false;
      window.clearTimeout(attente);
      rythme?.arreter();
      window.removeEventListener('pointermove', bouge);
      document.documentElement.removeEventListener('pointerleave', sort);
      window.removeEventListener('resize', retaille);
      cv.removeEventListener('webglcontextlost', perdu);
      sommet?.detruire();
      cadre.classList.remove('mv__fixe--vif');
    };
  }, []);

  return (
    <>
      <div className="mv__ciel" aria-hidden="true">
        <div className="mv__dessines">
          <Nuages liste={[
            { forme: 'a', style: { left: '-6vw', bottom: '-6%', width: 'min(900px, 90vw)' } },
            { forme: 'b', style: { right: '-6vw', bottom: '2%', width: 'min(980px, 96vw)' } },
            { forme: 'c', style: { left: '34%', top: '6%', width: 'min(620px, 70vw)' } },
          ]} />
        </div>
        <canvas ref={toile} />
      </div>
      <canvas ref={devant} className="mv__devant" aria-hidden="true" />
    </>
  );
}
