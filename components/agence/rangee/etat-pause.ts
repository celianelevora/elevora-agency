/**
 * LA PAUSE des décors qui bougent (27/12/2026) : tout ce qui bouge plus de cinq secondes doit pouvoir s'arrêter (WCAG 2.2.2). Un seul choix pour
 * toute la visite, gardé en mémoire d'une page du site à l'autre : rien n'est déposé sur l'appareil, la page Cookies reste exacte. Les scènes
 * l'écoutent (Vivant, Rangee), le bouton le change (Pause.tsx).
 */
const suivis = new Set<() => void>(), visibles = new Set<object>();
let pause = false;

export const enPause = () => pause;
export const ecouter = (suivre: () => void) => { suivis.add(suivre); return () => { suivis.delete(suivre); }; };
const dire = () => suivis.forEach((s) => s());
export const basculer = () => { pause = !pause; dire(); };

/** Une scène qui bouge, ou qui bougerait sans la pause, dit si elle est à l'écran : le bouton ne se montre qu'à ce moment-là. */
export const annoncer = (scene: object, visible: boolean) => { if (visible === visibles.has(scene)) return; if (visible) visibles.add(scene); else visibles.delete(scene); dire(); };
export const aVoir = () => visibles.size > 0;
