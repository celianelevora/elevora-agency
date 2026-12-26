'use client';

/**
 * La fiche sous sa cloche de verre : deux images calculées à l'avance (scripts/rendu), la fiche sur son socle de pierre bleu
 * nuit et le verre seul. L'idée : on la voit, on ne peut pas l'atteindre. Dès que la souris (ou le doigt) approche du verre, le
 * téléphone et l'e-mail se masquent en points, comme dans un logiciel, et un reflet suit la main sur la courbe du verre. La
 * main partie, tout se relit. À l'arrivée, la cloche se soulève, se pose, et les deux lignes se masquent une fois.
 * Points et reflet sont dessinés en SVG dans le repère de l'image (1500 x 1500), nets à toutes les tailles. Aucune 3D en direct.
 * Sans script : la fiche et le verre, immobiles. Mouvement réduit : les points arrivent d'un fondu court, le reflet reste absent.
 * (26/12/2026 : remplace le givre, refusé par Célian. Ne rien remettre qui rappelle la glace ou la buée.)
 */
import { useEffect, useRef } from 'react';
import { COURBE, DUREE, apresPreloader, apresRideau, gsap, reduit } from '@/lib/mouvement';
import fiche from './cloche-fiche.webp';
import fichePetite from './cloche-fiche-petite.webp';
import verre from './cloche-verre.webp';
import verrePetit from './cloche-verre-petit.webp';

const TAILLES = '(max-width: 1000px) 560px, 46vw';
/** Le verre dans l'image : son axe, sa demi-largeur, et le contour de la cloche (dôme, parois, pied). */
const AXE = 750, RAYON = 467, HAUT = 205, BAS = 1262;
const CONTOUR = 'M289 1135L283 680A467 475 0 0 1 1217 680L1211 1135';
/** Les deux lignes masquées : leur départ dans l'image, leur pente (la fiche est de biais), la largeur du texte, les points. */
const LIGNES = [
  { x: 499, y: 654.6, pente: -1.59, largeur: 204, oeil: 427, points: [7, 24, 47, 65, 89, 106, 129, 146, 170, 187] },
  { x: 499, y: 750.4, pente: -2.06, largeur: 384, oeil: 427, points: Array.from({ length: 14 }, (_, i) => 7 + i * 17.4) },
];

export default function Cloche() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    const cloche = el?.querySelector<HTMLElement>('.cv__cloche');
    const reflet = el?.querySelector<SVGSVGElement>('.cv__reflet');
    const eclat = reflet?.querySelector<SVGGElement>('.cv__eclat');
    const bord = reflet?.querySelector<SVGRadialGradientElement>('#cv-bord');
    if (!el || !cloche || !reflet || !eclat || !bord) return;
    const lignes = Array.from(el.querySelectorAll<SVGGElement>('.cv__ligne'));
    const doux = reduit();
    let vivant = true, touche = false, minuteur = 0;
    let arrivee: gsap.core.Timeline | null = null;

    /* les points : la ligne s'efface de gauche à droite, chaque point se pose derrière */
    const masque = gsap.timeline({ paused: true });
    if (doux) masque.fromTo(lignes, { opacity: 0 }, { opacity: 1, duration: DUREE.reduit, ease: 'none' });
    else {
      lignes.forEach((g, i) => {
        const t = i * 0.13;
        gsap.set(g, { opacity: 1 });
        masque
          .fromTo(g.querySelector('rect'), { scaleX: 0, transformOrigin: '0% 50%' }, { scaleX: 1, duration: 0.6, ease: 'power2.inOut' }, t)
          .fromTo(g.querySelectorAll('circle'), { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.3, ease: 'power3.out', stagger: { amount: 0.4 } }, t + 0.1)
          .fromTo(g.querySelector('.cv__barre'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.35, ease: 'power2.out' }, t + 0.25);
      });
    }

    /* le reflet : il se resserre vers les bords, comme sur un vrai cylindre */
    const e = { x: AXE - 200, y: 640, o: 0 };
    const poser = () => {
      const s = gsap.utils.clamp(-0.93, 0.93, (e.x - AXE) / RAYON);
      eclat.setAttribute('transform', `translate(${(AXE + s * RAYON * 0.94).toFixed(1)} ${e.y.toFixed(1)}) scale(${Math.sqrt(1 - s * s).toFixed(3)} 1)`);
      bord.setAttribute('cx', e.x.toFixed(1));
      bord.setAttribute('cy', e.y.toFixed(1));
      reflet.style.opacity = e.o.toFixed(3);
    };
    const vers = (cible: Partial<typeof e>, duration: number, ease: string) => gsap.to(e, { ...cible, duration, ease, overwrite: 'auto', onUpdate: poser });

    const lacher = () => {
      window.clearTimeout(minuteur);
      if (!touche) return;
      touche = false;
      masque.timeScale(1.25).reverse();
      if (!doux) vers({ o: 0 }, 0.6, 'power1.inOut');
    };
    const bouger = (ev: PointerEvent) => {
      const b = el.getBoundingClientRect();
      const x = ((ev.clientX - b.left) / b.width) * 1500, y = ((ev.clientY - b.top) / b.height) * 1500;
      if (Math.abs(x - AXE) > RAYON || y < HAUT || y > BAS) return ev.pointerType === 'mouse' ? lacher() : undefined;
      if (!doux) {
        // première approche : le reflet naît sous la main, il ne traverse pas le verre depuis l'endroit d'avant
        if (!touche && e.o < 0.05) { e.x = x; e.y = y; }
        vers({ x, y }, 0.5, 'power3.out');
        if (!touche) vers({ o: 1 }, DUREE.court, 'power1.out');
      }
      if (!touche) masque.timeScale(1).play();
      touche = true;
      // au doigt, il n'y a pas de sortie : on laisse le temps de voir, puis la fiche se relit
      window.clearTimeout(minuteur);
      if (ev.pointerType !== 'mouse') minuteur = window.setTimeout(lacher, 2200);
    };
    const sortir = (ev: PointerEvent) => { if (ev.pointerType === 'mouse') lacher(); };
    el.addEventListener('pointermove', bouger);
    el.addEventListener('pointerdown', bouger);
    el.addEventListener('pointerleave', sortir);

    if (!doux && window.scrollY <= 80) {
      void Promise.all([apresPreloader(), apresRideau()]).then(() => {
        if (!vivant) return;
        arrivee = gsap.timeline({ delay: 0.35, onComplete: () => void gsap.set(cloche, { clearProps: 'transform,willChange' }) })
          .set(cloche, { willChange: 'transform' })
          .to(cloche, { yPercent: -5, rotation: -1.6, duration: 1.3, ease: 'power3.inOut' })
          .to(cloche, { yPercent: 0, rotation: 0, duration: 1.15, ease: 'power3.in' })
          .add(() => {
            if (touche) return;
            masque.timeScale(1).play();
            Object.assign(e, { x: AXE - RAYON * 0.9, y: 620, o: 0 });
            vers({ x: AXE + RAYON * 0.9 }, 1.7, COURBE.souffle);
            gsap.timeline().to(e, { o: 1, duration: 0.5, ease: 'none' }).to(e, { o: 0, duration: 0.7, ease: 'none' }, 1);
            minuteur = window.setTimeout(() => { if (!touche) masque.timeScale(1.25).reverse(); }, 2600);
          });
      });
    }
    return () => {
      vivant = false;
      window.clearTimeout(minuteur);
      arrivee?.kill();
      masque.kill();
      gsap.killTweensOf(e);
      gsap.set(cloche, { clearProps: 'transform,willChange' });
      gsap.set(lignes, { clearProps: 'opacity' });
      reflet.removeAttribute('style');
      el.removeEventListener('pointermove', bouger);
      el.removeEventListener('pointerdown', bouger);
      el.removeEventListener('pointerleave', sortir);
    };
  }, []);
  return (
    <div className="cv" ref={ref} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={fiche.src} srcSet={`${fichePetite.src} 750w, ${fiche.src} 1500w`} sizes={TAILLES} width={1500} height={1500} alt="" draggable={false} fetchPriority="high" />
      <svg className="cv__masque" viewBox="0 0 1500 1500" focusable="false">
        {LIGNES.map(({ x, y, pente, largeur, oeil, points }) => (
          <g key={y} transform={`translate(${x} ${y}) skewY(${pente})`}>
            <path className="cv__oeil" transform={`translate(${oeil} 0)`} d="M-15 0C-10 -8 -5 -11 0 -11S10 -8 15 0C10 8 5 11 0 11S-10 8 -15 0ZM5 0A5 5 0 1 1 -5 0A5 5 0 1 1 5 0" />
            <g className="cv__ligne">
              <rect x={-6} y={-18} width={largeur + 10} height={36} />
              {points.map((cx) => <circle key={cx} cx={cx} cy={0} r={5.3} />)}
              <path className="cv__barre" transform={`translate(${oeil} 0)`} d="M-12 -12L12 12" pathLength={1} />
            </g>
          </g>
        ))}
      </svg>
      <div className="cv__cloche">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={verre.src} srcSet={`${verrePetit.src} 750w, ${verre.src} 1500w`} sizes={TAILLES} width={1500} height={1500} alt="" draggable={false} />
        <svg className="cv__reflet" viewBox="0 0 1500 1500" focusable="false">
          <defs>
            <clipPath id="cv-verre"><path d={`${CONTOUR}A462 128 0 0 1 289 1135Z`} /></clipPath>
            <radialGradient id="cv-large"><stop stopColor="#fff" stopOpacity="0.46" /><stop offset="0.45" stopColor="#fff" stopOpacity="0.18" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
            <radialGradient id="cv-fin"><stop stopColor="#fff" stopOpacity="0.95" /><stop offset="0.5" stopColor="#fff" stopOpacity="0.4" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
            <radialGradient id="cv-bord" gradientUnits="userSpaceOnUse" cx={AXE} cy={640} r={430}><stop stopColor="#fff" /><stop offset="0.5" stopColor="#fff" stopOpacity="0.75" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
          </defs>
          <g clipPath="url(#cv-verre)">
            <g className="cv__eclat">
              <ellipse rx={190} ry={430} fill="url(#cv-large)" />
              <ellipse cx={-64} rx={20} ry={300} fill="url(#cv-fin)" />
            </g>
          </g>
          <path d={CONTOUR} fill="none" stroke="url(#cv-bord)" strokeWidth={5} />
        </svg>
      </div>
    </div>
  );
}
