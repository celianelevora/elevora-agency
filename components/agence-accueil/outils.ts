'use client';

import { useEffect, type RefObject } from 'react';

/** Pas de 3D ni de gravure : économie de données, WebGL 2 absent, ou essai du repli (?sans3d). Même règle que la scène. */
export function sansRelief(): boolean {
  const reseau = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (reseau?.saveData || new URLSearchParams(window.location.search).has('sans3d')) return true;
  return typeof WebGL2RenderingContext === 'undefined';
}

export const borne = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));

export const calme = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Lance `poser` quand `ref` arrive à moins d'un écran de la vue, et nettoie en quittant la page. */
export function useApproche(ref: RefObject<HTMLElement | null>, poser: (el: HTMLElement) => Promise<(() => void) | void> | (() => void) | void, marge = '90% 0px') {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let fini = false;
    let nettoyer: (() => void) | void;
    const vigie = new IntersectionObserver(
      async (entrees) => {
        if (!entrees.some((e) => e.isIntersecting)) return;
        vigie.disconnect();
        try {
          const n = await poser(el);
          if (fini) n?.();
          else nettoyer = n;
        } catch (e) {
          console.info('Accueil de l’agence, repli : ' + (e instanceof Error ? e.message : e));
        }
      },
      { rootMargin: marge },
    );
    vigie.observe(el);
    return () => {
      fini = true;
      vigie.disconnect();
      nettoyer?.();
    };
    // `poser` est stable par construction : il ne lit que des références.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref]);
}
