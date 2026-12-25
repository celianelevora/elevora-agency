'use client';

/**
 * La fiche sous sa cloche de verre : des images calculées à l'avance (scripts/rendu), la fiche sur son socle de pierre bleu
 * nuit, le verre seul, et la même vue à travers le verre givré. L'idée : on la voit, on ne peut pas l'atteindre. Là où la
 * souris (ou le doigt) touche le verre, il se givre et la fiche devient illisible ; la main partie, il redevient clair. À
 * l'arrivée, la cloche se soulève, se pose, et une onde de givre la parcourt une fois. Aucune 3D en direct. Sans script : la fiche et le verre, immobiles. Mouvement réduit : le
 * verre entier se givre d'un fondu court, rien ne se déplace.
 */
import { useEffect, useRef } from 'react';
import { COURBE, DUREE, apresPreloader, apresRideau, gsap, reduit } from '@/lib/mouvement';
import fiche from './cloche-fiche.webp';
import fichePetite from './cloche-fiche-petite.webp';
import givreImg from './cloche-givre.webp';
import givrePetit from './cloche-givre-petit.webp';
import verre from './cloche-verre.webp';
import verrePetit from './cloche-verre-petit.webp';

const TAILLES = '(max-width: 1000px) 560px, 46vw';
/** Le verre dans l'image, en %. */
const VERRE = { gauche: 19, droite: 81, haut: 13.5, bas: 84 };
/** Rayon du givre sous la main, et quand il couvre toute la cloche (en % de l'image). */
const MAIN = 25, TOUT = 130;

export default function Cloche() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    const cloche = el?.querySelector<HTMLElement>('.cv__cloche');
    const givre = el?.querySelector<HTMLElement>('.cv__givre');
    if (!el || !cloche || !givre) return;
    const doux = reduit();
    let vivant = true, touche = false;
    let arrivee: gsap.core.Timeline | null = null;

    // x, y : centre du givre ; r : son rayon ; o : son opacité
    const e = { x: 50, y: 50, r: doux ? TOUT : 0, o: 0 };
    const poser = () => {
      givre.style.setProperty('--gx', e.x.toFixed(2));
      givre.style.setProperty('--gy', e.y.toFixed(2));
      givre.style.setProperty('--gr', e.r.toFixed(2));
      givre.style.opacity = e.o.toFixed(3);
      givre.style.visibility = e.o > 0.004 ? 'visible' : 'hidden';
    };
    const vers = (cible: Partial<typeof e>, duration: number, ease: string) => gsap.to(e, { ...cible, duration, ease, overwrite: 'auto', onUpdate: poser });

    const lacher = () => {
      if (!touche) return;
      touche = false;
      if (doux) vers({ o: 0 }, DUREE.reduit, 'none');
      else { vers({ r: 6 }, 1.3, COURBE.entree); vers({ o: 0 }, 0.8, 'power1.inOut'); }
    };
    const bouger = (ev: PointerEvent) => {
      const b = el.getBoundingClientRect();
      const x = ((ev.clientX - b.left) / b.width) * 100, y = ((ev.clientY - b.top) / b.height) * 100;
      if (x < VERRE.gauche || x > VERRE.droite || y < VERRE.haut || y > VERRE.bas) return lacher();
      if (doux) {
        if (!touche) vers({ o: 1 }, DUREE.reduit, 'none');
      } else {
        // première touche : le givre naît sous la main, il ne glisse pas depuis l'endroit d'avant
        if (!touche && e.o < 0.05) { e.x = x; e.y = y; e.r = 4; }
        vers({ x, y }, 0.45, 'power3.out');
        if (!touche) { vers({ r: MAIN }, 0.9, COURBE.entree); vers({ o: 1 }, 0.25, 'none'); }
      }
      touche = true;
    };
    el.addEventListener('pointermove', bouger);
    el.addEventListener('pointerdown', bouger);
    el.addEventListener('pointerleave', lacher);
    el.addEventListener('pointercancel', lacher);

    if (!doux && window.scrollY <= 80) {
      void Promise.all([apresPreloader(), apresRideau()]).then(() => {
        if (!vivant) return;
        arrivee = gsap.timeline({ delay: 0.35, onComplete: () => void gsap.set(cloche, { clearProps: 'transform,willChange' }) })
          .set(cloche, { willChange: 'transform' })
          .to(cloche, { yPercent: -5, rotation: -1.6, duration: 1.3, ease: 'power3.inOut' })
          .to(cloche, { yPercent: 0, rotation: 0, duration: 1.15, ease: 'power3.in' })
          .add(() => {
            if (touche) return;
            Object.assign(e, { x: 50, y: 86, r: 8, o: 0.95 });
            vers({ r: TOUT }, 1.1, 'power2.out');
            vers({ o: 0 }, 1.5, 'power2.in');
          });
      });
    }
    return () => {
      vivant = false;
      arrivee?.kill();
      gsap.killTweensOf(e);
      gsap.set(cloche, { clearProps: 'transform,willChange' });
      givre.removeAttribute('style');
      el.removeEventListener('pointermove', bouger);
      el.removeEventListener('pointerdown', bouger);
      el.removeEventListener('pointerleave', lacher);
      el.removeEventListener('pointercancel', lacher);
    };
  }, []);
  return (
    <div className="cv" ref={ref} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={fiche.src} srcSet={`${fichePetite.src} 750w, ${fiche.src} 1500w`} sizes={TAILLES} width={1500} height={1500} alt="" draggable={false} fetchPriority="high" />
      <div className="cv__cloche">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="cv__givre" src={givreImg.src} srcSet={`${givrePetit.src} 750w, ${givreImg.src} 1500w`} sizes={TAILLES} width={1500} height={1500} alt="" draggable={false} fetchPriority="low" decoding="async" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={verre.src} srcSet={`${verrePetit.src} 750w, ${verre.src} 1500w`} sizes={TAILLES} width={1500} height={1500} alt="" draggable={false} />
      </div>
    </div>
  );
}
