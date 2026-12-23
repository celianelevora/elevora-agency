'use client';

/**
 * Apparitions au défilement des blocs marqués `data-ecrm-reveal` (GSAP ScrollTrigger).
 * Sans JavaScript, tout reste visible : le masquage initial est fait par GSAP.
 */
import { useRef, type ReactNode } from 'react';
import { COURBE, DECALAGE, DUREE, MONTEE, apresPreloader, apresRideau, dansLEcran, dejaALEcran, suivreHauteur } from '@/lib/mouvement';
import { ScrollTrigger, gsap, registerGsap, useGSAP } from './motion';

registerGsap();

export default function EcrmReveal({ children }: { children: ReactNode }) {
  const scope = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      suivreHauteur();
      let vivant = true;
      // Page déjà visible : ce qui est à l'écran y reste, seule la suite apparaît au défilement.
      const blocs = gsap.utils.toArray<HTMLElement>('[data-ecrm-reveal]', scope.current);
      const poses = new Set(dejaALEcran() ? blocs.filter(dansLEcran) : []);
      const targets = () => blocs.filter((el) => !poses.has(el));
      // L'entrée attend la fin de l'écran de chargement et du rideau ; ensuite, plus aucun style en ligne.
      const apres = (jouer: () => void) => void Promise.all([apresPreloader(), apresRideau()]).then(() => vivant && jouer());
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        if (!targets().length) return;
        gsap.set(targets(), { opacity: 0, y: MONTEE });
        ScrollTrigger.batch(targets(), {
          start: 'top 86%',
          once: true,
          onEnter: (els) => apres(() => gsap.to(els, { opacity: 1, y: 0, duration: 0.9, ease: COURBE.entree, stagger: DECALAGE.standard, overwrite: true, clearProps: 'opacity,transform' })),
        });
      });
      mm.add('(prefers-reduced-motion: reduce)', () => {
        if (!targets().length) return;
        gsap.set(targets(), { opacity: 0 });
        ScrollTrigger.batch(targets(), {
          start: 'top 92%',
          once: true,
          onEnter: (els) => apres(() => gsap.to(els, { opacity: 1, duration: DUREE.reduit, overwrite: true, clearProps: 'opacity' })),
        });
      });
      return () => {
        vivant = false;
        mm.revert();
      };
    },
    { scope },
  );

  return <div ref={scope}>{children}</div>;
}
