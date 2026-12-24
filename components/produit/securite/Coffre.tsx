'use client';

/**
 * La porte de la chambre forte, derrière le titre. Une image fixe (tirée de la même scène) attend dessous : elle suffit
 * sans WebGL, sans script, en économie de données ou en mouvement réduit. Au chargement, les couronnes tournent, les douze
 * verrous se ferment. Ensuite le cadran avance d'un cran de temps en temps et la lumière suit la souris.
 */
import { useEffect, useRef } from 'react';
import { rythmer } from '@/components/produit/decors/rythme';
import { apresPreloader, apresRideau, gsap, preparerGsap, reduit } from '@/lib/mouvement';
import image from './coffre.webp';
import petite from './coffre-mobile.webp';

const CRAN = Math.PI / 36;

export default function Coffre() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current, cadre = cv?.parentElement;
    const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
    if (!cv || !cadre || reduit() || nav.connection?.saveData) return;
    let vivant = true, scene: ReturnType<typeof import('./coffre-scene').creerCoffre> | null = null, rythme: ReturnType<typeof rythmer> | null = null, attente = 0, cran = 0;
    const e = { verrou: 1, couronne: 0, contre: 0, lueur: 1, x: 0, y: 0 };
    const but = { x: 0, y: 0 };
    const taille = () => { window.clearTimeout(attente); attente = window.setTimeout(() => { scene?.taille(); scene?.image(e); }, 120); };
    const bouger = (ev: PointerEvent) => { if (ev.pointerType === 'mouse') { but.x = (ev.clientX / window.innerWidth) * 2 - 1; but.y = (ev.clientY / window.innerHeight) * 2 - 1; } };
    const perdu = (ev: Event) => { ev.preventDefault(); rythme?.arreter(); cadre.classList.remove('est-vif'); };
    void Promise.all([import('./coffre-scene'), document.fonts.ready, apresPreloader(), apresRideau()]).then(([m]) => {
      if (!vivant) return;
      try { scene = m.creerCoffre(cv); } catch { return; }
      preparerGsap();
      const s = scene;
      const ouverture = window.scrollY < 80;
      if (ouverture) Object.assign(e, { verrou: 0, couronne: -2.6, contre: 1.9, lueur: 0.15 });
      rythme = rythmer(cadre, {
        image: (dt) => { const k = 1 - Math.exp(-dt * 2.6); e.x += (but.x - e.x) * k; e.y += (but.y - e.y) * k; s.image(e); },
        finesse: (q) => s.taille(q),
      }, { cadence: 15 });
      s.image(e);
      cadre.classList.add('est-vif');
      const avancer = () => { cran = window.setTimeout(() => { if (!document.hidden) gsap.to(e, { couronne: `+=${CRAN}`, contre: `-=${CRAN * 2}`, duration: 0.7, ease: 'power3.inOut' }); avancer(); }, 4200); };
      if (ouverture) {
        gsap.timeline({ delay: 0.25, onComplete: avancer })
          .to(e, { couronne: 0, duration: 2, ease: 'power3.inOut' }, 0)
          .to(e, { contre: 0, duration: 2, ease: 'power3.inOut' }, 0.12)
          .to(e, { lueur: 1, duration: 1.3, ease: 'power2.out' }, 0.5)
          .to(e, { verrou: 1, duration: 0.5, ease: 'power4.in' }, 1.75);
      } else avancer();
      window.addEventListener('resize', taille);
      cv.addEventListener('webglcontextlost', perdu);
      if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) window.addEventListener('pointermove', bouger, { passive: true });
    });
    return () => {
      vivant = false; window.clearTimeout(attente); window.clearTimeout(cran); gsap.killTweensOf(e); rythme?.arreter();
      window.removeEventListener('resize', taille); window.removeEventListener('pointermove', bouger); cv.removeEventListener('webglcontextlost', perdu);
      scene?.detruire(); cadre.classList.remove('est-vif');
    };
  }, []);
  return (
    <div className="co" aria-hidden="true">
      <picture>
        <source media="(max-width: 1000px)" srcSet={petite.src} width={petite.width} height={petite.height} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={image.src} width={image.width} height={image.height} alt="" fetchPriority="high" />
      </picture>
      <canvas ref={ref} />
    </div>
  );
}
