'use client';

/**
 * La cloche de verre : une image fixe (tirée de la même scène), remplacée par la scène dès qu'elle est prête. Un seul
 * geste, la cloche se soulève puis se repose sur la fiche ; ensuite les reflets suivent la souris. On ne peint que
 * lorsqu'une valeur change. Sans WebGL, sans script, ou en mouvement réduit : l'image suffit.
 */
import { useEffect, useRef } from 'react';
import { apresPreloader, apresRideau, gsap, preparerGsap, reduit } from '@/lib/mouvement';
import image from './cloche.webp';

export default function Cloche() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
    if (!cv || reduit() || nav.connection?.saveData) return;
    let vivant = true, scene: ReturnType<typeof import('./verre').creerCloche> | null = null, attente = 0;
    const e = { leve: 0, x: 0, y: 0 };
    const peindre = () => { if (!attente) attente = requestAnimationFrame(() => { attente = 0; scene?.image(e); }); };
    const taille = () => { scene?.taille(); peindre(); };
    const bouger = (ev: PointerEvent) => { if (ev.pointerType === 'mouse' && window.scrollY < window.innerHeight) gsap.to(e, { x: (ev.clientX / window.innerWidth) * 2 - 1, y: (ev.clientY / window.innerHeight) * 2 - 1, duration: 1.4, ease: 'power3.out', overwrite: 'auto', onUpdate: peindre }); };
    void Promise.all([import('./verre'), document.fonts.ready, apresPreloader(), apresRideau()]).then(([m]) => {
      if (!vivant) return;
      try { scene = m.creerCloche(cv); } catch { return; }
      preparerGsap();
      taille();
      cv.parentElement?.classList.add('est-vive');
      if (window.scrollY < 80) gsap.timeline({ delay: 0.35, onUpdate: peindre }).to(e, { leve: 0.32, duration: 1.3, ease: 'power2.inOut' }).to(e, { leve: 0, duration: 1.7, ease: 'power3.inOut' });
      window.addEventListener('resize', taille); window.addEventListener('pointermove', bouger, { passive: true });
    });
    return () => { vivant = false; cancelAnimationFrame(attente); gsap.killTweensOf(e); window.removeEventListener('resize', taille); window.removeEventListener('pointermove', bouger); scene?.detruire(); };
  }, []);
  return (
    <div className="cv" aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={image.src} width={image.width} height={image.height} alt="" fetchPriority="high" />
      <canvas ref={ref} />
    </div>
  );
}
