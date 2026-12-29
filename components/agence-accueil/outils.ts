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
/**
 * Charge et décode d'avance, une image après l'autre : sans cela, chacune bloquait le défilement à sa première apparition.
 * Les images que cet écran n'affiche pas restent de côté.
 */
export async function devancer(images: Iterable<HTMLImageElement>) {
  for (const i of images) {
    if (i.checkVisibility?.() === false) continue;
    i.loading = 'eager';
    try {
      await i.decode();
    } catch {
      /* image absente ou remplacée en route : elle arrivera comme avant */
    }
  }
}

/** La scène de l'accueil, au-dessus, n'a pas encore pris sa hauteur : la page est courte et tout paraît proche. */
const sceneEnAttente = () => window.scrollY === 0 && !!document.querySelector('.acc-piste:not(.pret, .sans3d)');

/** `apresScene` : ne juger la distance qu'une fois la scène de l'accueil à sa hauteur, pour les images lourdes. */
export function useApproche(ref: RefObject<HTMLElement | null>, poser: (el: HTMLElement) => Promise<(() => void) | void> | (() => void) | void, marge = '90% 0px', apresScene = false) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let fini = false;
    let nettoyer: (() => void) | void;
    let attente = 0;
    const vigie = new IntersectionObserver(
      async (entrees) => {
        if (!entrees.some((e) => e.isIntersecting)) return;
        vigie.disconnect();
        if (apresScene && sceneEnAttente()) {
          // on repose la question un peu plus tard, sur la page à sa vraie hauteur
          attente = window.setTimeout(() => vigie.observe(el), 400);
          return;
        }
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
      window.clearTimeout(attente);
      vigie.disconnect();
      nettoyer?.();
    };
    // `poser` est stable par construction : il ne lit que des références.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref]);
}
