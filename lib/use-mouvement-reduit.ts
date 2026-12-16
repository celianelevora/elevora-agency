'use client';

/**
 * « Réduire les animations », lu sans casser l'hydratation : le serveur et le premier rendu du navigateur
 * répondent « non » (même HTML des deux côtés), puis React rejoue le rendu avec la vraie préférence.
 * À utiliser à la place de `useReducedMotion` dès que la réponse change ce qui est rendu (sinon React #418).
 */
import { useSyncExternalStore } from 'react';

const REQUETE = '(prefers-reduced-motion: reduce)';

function suivre(prevenir: () => void) {
  const media = window.matchMedia(REQUETE);
  media.addEventListener('change', prevenir);
  return () => media.removeEventListener('change', prevenir);
}

export function useMouvementReduit(): boolean {
  return useSyncExternalStore(suivre, () => window.matchMedia(REQUETE).matches, () => false);
}
