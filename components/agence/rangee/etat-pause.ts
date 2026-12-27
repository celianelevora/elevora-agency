/**
 * LA PAUSE des décors qui bougent (27/12/2026) : tout ce qui bouge plus de cinq secondes doit pouvoir s'arrêter (WCAG 2.2.2). Un seul choix pour
 * toute la visite, gardé dans sessionStorage ; les scènes l'écoutent (Vivant, Rangee, Billes), le bouton le change (Pause.tsx).
 */
const CLE = 'elevora-decors-en-pause', suivis = new Set<() => void>(), visibles = new Set<object>();
let pause: boolean | null = null;

export const enPause = () => { if (pause === null) { try { pause = sessionStorage.getItem(CLE) === '1'; } catch { pause = false; } } return pause; };
export const ecouter = (suivre: () => void) => { suivis.add(suivre); return () => { suivis.delete(suivre); }; };
const dire = () => suivis.forEach((s) => s());
export const basculer = () => { pause = !enPause(); try { sessionStorage.setItem(CLE, pause ? '1' : '0'); } catch { /* le choix vaut alors pour cette page */ } dire(); };

/** Une scène prête à bouger dit si elle est à l'écran : le bouton ne se montre qu'à ce moment-là. */
export const annoncer = (scene: object, visible: boolean) => { if (visible === visibles.has(scene)) return; if (visible) visibles.add(scene); else visibles.delete(scene); dire(); };
export const aVoir = () => visibles.size > 0;
