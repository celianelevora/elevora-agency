/*
 * Les objets qui bougent, pose par pose (B4 et B6, accord de Célian du 27/12/2026). Chaque pose est une vraie image de la scène, calculée avec
 * sa perspective et son ombre ; le site les enchaîne (components/agence/rangee/Planche.tsx). Lu par lieux-services-taches.mjs et gestes.mjs.
 * poses : ce que la scène reçoit dans uGeste ; objet, ombre : les boîtes (en mètres) qui contiennent l'objet, puis tout ce qu'il ombre.
 */
const suite = (n, f) => Array.from({ length: n }, (_, k) => f(k / (n - 1)));
const doux = (u) => (1 - Math.cos(Math.PI * Math.min(1, Math.max(0, u)))) / 2;

/** La grue : 30 degrés vers la rue, une pause, puis le retour. La charge suit avec un léger retard, comme un pendule de 2,6 s.
 *  On calcule le mouvement finement, puis on garde une pose chaque fois que quelque chose a bougé de 5 mm. `t` : son instant, en secondes. */
export const GRUE = { dure: 12.4 };
const grue = () => {
  const angle = (t) => 0.52 * (t < 0.4 ? 0 : t < 5.2 ? doux((t - 0.4) / 4.8) : t < 6.8 ? 1 : t < 11.6 ? 1 - doux((t - 6.8) / 4.8) : 0), g = (2 * Math.PI) / 2.6, r = 0.36, l = 0.225, dt = 0.004;
  let x = 0, v = 0; const p = []; let avant = null;
  for (let t = 0; t <= GRUE.dure; t += dt) {
    const a = (angle(t + dt) - 2 * angle(t) + angle(t - dt)) / dt / dt; v += (-g * g * x - 2 * 0.16 * g * v - (r * a) / l) * dt; x += v * dt; const q = [angle(t), x];
    if (!avant || Math.hypot(0.4 * (q[0] - avant[0]), l * (q[1] - avant[1])) > 0.005) { p.push({ t, q }); avant = q; }
  }
  return p;
};
const POSES_GRUE = grue(); GRUE.instants = POSES_GRUE.map((p) => +p.t.toFixed(2));

const X = (bloc) => -2.668 + 1.772 * bloc + 0.32; // le milieu de la maquette de chaque étape
export const GESTES = {
  'chantiers-rouleau': { tache: 'application-chantiers', bloc: 0, poses: suite(9, (u) => [-0.017 + 0.034 * u]), objet: [[X(0) - 0.2, 0.15, 0.27], [X(0) + 0.24, 0.225, 0.67]], ombre: [[X(0) - 0.24, 0.13, 0.27], [X(0) + 0.36, 0.23, 0.68]], fin: 1, large: 4300 },
  'chantiers-maquette': { tache: 'application-chantiers', bloc: 1, poses: suite(28, (u) => [0.30 * doux(u)]), objet: [[X(1) - 0.45, 0.14, 0.02], [X(1) + 0.46, 0.86, 0.80]], ombre: [[X(1) - 0.62, 0.12, 0], [X(1) + 1.05, 0.92, 0.82]], large: 4000 },
  'chantiers-grue': { tache: 'application-chantiers', bloc: 2, poses: POSES_GRUE.map((p) => p.q), objet: [[X(2) - 0.27, 0.66, 0.02], [X(2) + 0.42, 1.09, 0.42]], ombre: [[X(2) - 0.30, 0.34, 0], [X(2) + 0.86, 1.02, 0.36]], large: 4300 },
};
