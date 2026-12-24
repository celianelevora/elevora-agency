/**
 * L'heure de chaque scène : un décor qui prend la suite d'un autre (passage d'un métier à l'autre) reprend au même
 * instant, sans saut. Au-delà de quatre secondes, la scène recommence à zéro.
 */
const debuts = new Map<string, number>();

/** Ouvre l'heure d'une scène maintenant. */
export function commencer(scene: string): () => number {
  const debut = performance.now();
  debuts.set(scene, debut);
  return () => (performance.now() - debut) / 1000;
}

export function tempsDe(scene: string): () => number {
  const vu = debuts.get(scene), la = performance.now();
  const debut = vu !== undefined && la - vu < 4000 ? vu : la;
  return () => (performance.now() - debut) / 1000;
}
