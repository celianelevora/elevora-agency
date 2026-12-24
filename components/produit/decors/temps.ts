/**
 * L'heure de chaque scène : un décor qui prend la suite d'un autre (passage d'un métier à l'autre) reprend au même
 * instant, sans saut. Au-delà de quatre secondes sans l'autre, la scène recommence à zéro.
 */
const debuts = new Map<string, number>();

/** Ouvre l'heure d'une scène maintenant. */
export function commencer(scene: string) { debuts.set(scene, performance.now()); }

export function tempsDe(scene: string): () => number {
  const vu = debuts.get(scene), la = performance.now();
  const debut = vu !== undefined && la - vu < 4000 ? vu : la;
  debuts.delete(scene);
  return () => (performance.now() - debut) / 1000;
}
