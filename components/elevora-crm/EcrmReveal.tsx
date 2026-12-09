'use client';

/**
 * Apparitions au défilement des blocs marqués `data-ecrm-reveal` (GSAP ScrollTrigger).
 * Sans JavaScript, tout reste visible : le masquage initial est fait par GSAP.
 */
import { useRef, type ReactNode } from 'react';
import { MOTION, ScrollTrigger, gsap, registerGsap, useGSAP } from './motion';

registerGsap();

export default function EcrmReveal({ children }: { children: ReactNode }) {
  const scope = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      const targets = () => gsap.utils.toArray<HTMLElement>('[data-ecrm-reveal]', scope.current);
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.set(targets(), { autoAlpha: 0, y: 28 });
        ScrollTrigger.batch(targets(), {
          start: 'top 88%',
          once: true,
          onEnter: (els) => gsap.to(els, { autoAlpha: 1, y: 0, duration: MOTION.reveal, ease: MOTION.ease, stagger: 0.08, overwrite: true }),
        });
      });
      mm.add('(prefers-reduced-motion: reduce)', () => {
        gsap.set(targets(), { autoAlpha: 0 });
        ScrollTrigger.batch(targets(), {
          start: 'top 92%',
          once: true,
          onEnter: (els) => gsap.to(els, { autoAlpha: 1, duration: MOTION.reduced, overwrite: true }),
        });
      });
      return () => mm.revert();
    },
    { scope },
  );

  return <div ref={scope}>{children}</div>;
}
