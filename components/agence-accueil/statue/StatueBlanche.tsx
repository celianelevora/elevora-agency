'use client';

/**
 * Le lieu des questions : le mur de pierre pâle, la grande dalle, le cercle et la statue blanche (public/faq-fond.webp),
 * qui restent en place pendant qu'on lit. La lumière rose et bleue tourne sur la statue et suit la souris, d'après une
 * carte de relief (scene.js). Sans 3D, en économie de données ou en mouvement réduit, c'est l'image seule.
 */
import { useEffect, useRef } from 'react';
import { calme, sansRelief, useApproche } from '../outils';

export default function StatueBlanche() {
  const ref = useRef<HTMLDivElement>(null);

  useApproche(ref, async (cadre) => {
    if (calme() || sansRelief()) return;
    const { creerStatueBlanche } = await import('./scene');
    return creerStatueBlanche(cadre);
  });

  // le rail de chiffres passe sur la joue : il se retire tant que cette partie tient l'écran
  useEffect(() => {
    const partie = ref.current?.closest('section');
    if (!partie) return;
    const vigie = new IntersectionObserver((e) => document.documentElement.classList.toggle('ga-devant-statue', e[0].isIntersecting), { rootMargin: '-50% 0px' });
    vigie.observe(partie);
    return () => {
      vigie.disconnect();
      document.documentElement.classList.remove('ga-devant-statue');
    };
  }, []);

  return (
    <div className="ga-questions__decor" aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/agence/questions-mur.webp" width={5400} height={2000} alt="" loading="lazy" decoding="async" draggable={false} />
      <div className="ga-statue" ref={ref} />
    </div>
  );
}
