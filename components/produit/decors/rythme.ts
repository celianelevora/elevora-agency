/**
 * Le rythme commun des scènes peintes par la carte graphique (pages Modules, Métiers et Sécurité). Règles du site :
 * rien ne tourne hors de l'écran ni dans un onglet caché ; la finesse baisse après deux séries lentes et remonte dès
 * que c'est fluide (même méthode que components/produit/final/CielFinal.tsx) ; au-delà de 80 images par seconde, la
 * machine respire ; « réduire les animations » : quelques images pour poser la vue, puis plus rien.
 */
export interface Scene {
  /** Peint une image. dt et t en secondes. */
  image: (dt: number, t: number) => void;
  /** 1 = le plus fin, 0 = le plus léger. */
  finesse?: (q: number) => void;
}

export const calme = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const econome = () => Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);

/** La finesse de départ, selon la machine. */
export function visee() {
  if (window.matchMedia('(pointer: coarse)').matches) return 0.45;
  return (navigator.hardwareConcurrency || 8) <= 4 ? 0.5 : 1;
}

export function rythmer(zone: Element, scene: Scene, options: { fige?: number; depart?: number; cadence?: number } = {}) {
  const { fige = 1, depart = 0, cadence = 11.5 } = options;
  const fixe = calme();
  const but = visee();
  let q = but, vue = false, vivant = true, demande = 0, avant = 0, somme = 0, nb = 0, lentes = 0, fluides = 0, patience = 4, t = depart;
  scene.finesse?.(q);

  const boucle = (h: number) => {
    demande = 0;
    if (!vivant || !vue || document.hidden) return;
    demande = requestAnimationFrame(boucle);
    const ecart = avant ? h - avant : 16;
    if (avant && ecart < cadence) return;
    if (avant && scene.finesse) {
      somme += ecart;
      if (++nb === 45) {
        const moy = somme / nb, large = Math.max(16.7, cadence);
        lentes = moy > large + 1.7 ? lentes + 1 : 0;
        fluides = moy < large + 0.4 ? fluides + 1 : 0;
        if (lentes >= 2 && q > 0) { q = Math.max(0, q - (moy > large + 9 ? 0.5 : 0.25)); lentes = 0; patience = Math.min(64, patience * 2); scene.finesse(q); }
        else if (fluides >= patience && q < but) { q = Math.min(but, q + 0.25); fluides = 0; scene.finesse(q); }
        nb = 0; somme = 0;
      }
    }
    avant = h;
    const dt = Math.min(0.1, ecart / 1000);
    t += dt;
    scene.image(dt, t);
  };
  const lancer = () => {
    if (!vivant || !vue || demande || document.hidden) return;
    avant = 0; nb = 0; somme = 0;
    if (!fixe) { demande = requestAnimationFrame(boucle); return; }
    let reste = fige;
    const pas = () => { if (!vivant) return; scene.image(0, t); if (--reste > 0) requestAnimationFrame(pas); };
    pas();
  };
  const oeil = new IntersectionObserver(([e]) => { vue = e.isIntersecting; lancer(); });
  oeil.observe(zone);
  document.addEventListener('visibilitychange', lancer);
  return {
    fixe,
    /** Repeint une fois (taille changée, monde changé) quand la scène est arrêtée. */
    reprendre: () => { if (fixe) lancer(); },
    enCours: () => demande !== 0,
    arreter() {
      vivant = false;
      cancelAnimationFrame(demande);
      oeil.disconnect();
      document.removeEventListener('visibilitychange', lancer);
    },
  };
}
