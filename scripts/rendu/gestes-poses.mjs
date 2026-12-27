/*
 * Les objets qui bougent, pose par pose (B4 et B6, accord de Célian du 27/12/2026). Chaque pose est une vraie image de la scène, calculée avec
 * sa perspective et son ombre ; le site les enchaîne (components/agence/rangee/geste.ts). Lu par lieux-services-taches.mjs et gestes.mjs.
 * poses : ce que la scène reçoit dans uGeste, la première étant celle de l'image fixe ; instants : où chaque pose tombe dans le mouvement,
 * de 0 à 1 (absent : à intervalles égaux) ; objet, ombre : les boîtes (en mètres) qui contiennent l'objet, puis tout ce qu'il ombre ;
 * opaque : la case est un morceau entier de l'image, l'objet n'est pas détaché ; pas : la case suit l'objet, qui avance de `pas(k)` mètres ;
 * bas : la part de la hauteur où les ombres se fondent vers le bas ; large : la finesse (la largeur qu'aurait l'image entière, en pixels) ; lumiere : rien ne bouge, seule la lumière change.
 */
const suite = (n, f) => Array.from({ length: n }, (_, k) => f(k / (n - 1)));

/* La grue tourne d'un peu plus de 50 degrés vers la rue (vue de face, un angle plus petit ne se verrait pas), en douceur (départ et arrivée sans à-coup), puis revient par le même chemin. La charge suit avec
   un léger retard au départ et prend un peu d'avance à l'arrivée, comme un poids au bout d'un câble : l'écart suit l'accélération. On garde une
   pose chaque fois que le bout de la flèche ou la charge a bougé de 7 mm. */
const TOURNE = 0.95, CABLE = 0.175; export const DUREE_GRUE = 7; const douce = (u) => u * u * u * (10 - 15 * u + 6 * u * u), pousse = (u) => 60 * u - 180 * u * u + 120 * u * u * u;
const grue = () => {
  const p = [], pose = (u) => [TOURNE * douce(u), (-(0.36 / CABLE) * 1.5 * TOURNE * pousse(u)) / (DUREE_GRUE * DUREE_GRUE) / (((2 * Math.PI) / 2.6) ** 2)]; let avant = null;
  for (let k = 0; k <= 4000; k++) { const u = k / 4000, q = pose(u); if (!avant || Math.max(0.4 * Math.abs(q[0] - avant[0]), Math.abs(0.36 * (q[0] - avant[0]) + CABLE * (q[1] - avant[1]))) > 0.007) { p.push({ u, q }); avant = q; } }
  p.push({ u: 1, q: pose(1) }); return p;
};
const GRUE = grue();

/* La camionnette du quartier sort de son dépôt, suit sa route, passe le pont et quitte le décor à droite. dos() : la chaussée, comme dans la scène.
   Une pose tous les 3,3 cm ; entre deux, l'image avance avec elle. Les moyeux tournent à part (MOYEU), de la distance parcourue sur le rayon. */
const PLACE = 1.34, H = 0.165, dos = (x) => { const u = Math.min(1, Math.max(0, (Math.abs(x - 2.12) - 0.13) / 0.33)); return 0.046 * (1 - u * u * (3 - 2 * u)); };
export const CAMION = { place: PLACE, h: H, rayon: 0.173 * H, z: 1.365, sol: 0.085 + 0.010, essieux: [-0.58, 0.56], poses: Array.from({ length: 98 }, (_, k) => { const x = 0.54 + k / 30, a = dos(x - 0.58 * H), b = dos(x + 0.56 * H); return { x, y: a + ((b - a) * 0.58) / 1.14, penche: Math.atan2(b - a, 1.14 * H) }; }) };

const X = (bloc) => -2.668 + 1.772 * bloc + 0.32; // le milieu de la maquette de chaque étape
export const GESTES = {
  'chantiers-rouleau': { tache: 'application-chantiers', bloc: 0, poses: suite(9, (u) => [0.034 * u]), objet: [[X(0) - 0.2, 0.15, 0.5], [X(0) + 0.24, 0.225, 0.69]], ombre: [[X(0) - 0.26, 0.13, 0.4], [X(0) + 0.38, 0.25, 0.70]], large: 3800 },
  'chantiers-maquette': { traine: true, tache: 'application-chantiers', bloc: 1, poses: suite(28, (u) => [0.3 * u]), objet: [[X(1) - 0.45, 0.14, 0.02], [X(1) + 0.46, 0.86, 0.80]], ombre: [[X(1) - 0.50, 0.10, 0], [X(1) + 0.90, 0.92, 0.82]], large: 3800 },
  'chantiers-grue': { tache: 'application-chantiers', bloc: 2, bas: 0.3, poses: GRUE.map((p) => p.q), instants: GRUE.map((p) => +p.u.toFixed(4)), objet: [[X(2) - 0.27, 0.66, 0.02], [X(2) + 0.42, 1.10, 0.56]], ombre: [[X(2) - 0.30, 0.34, 0], [X(2) + 0.86, 1.09, 0.36]], large: 3800 },
  'chantiers-fenetres': { tache: 'application-chantiers', bloc: 3, lumiere: true, poses: suite(9, (u) => [0.2 * u]), objet: [[X(3) - 0.26, 0.14, 0.18], [X(3) + 0.26, 0.84, 0.56]], ombre: [[X(3) - 0.45, 0.13, 0.1], [X(3) + 0.42, 0.86, 0.72]], large: 3800 },
  // les roues dentées de la tour, la nuit : un tour de deux dents, et tout est revenu à sa place (14 dents et 7 trous contre 10 et 5)
  'tour-roues': { tache: 'application-tour', opaque: true, boucle: true, poses: Array.from({ length: 36 }, (_, k) => [(k / 36) * ((2 * Math.PI) / 7)]), objet: [[-2.59, 1.15, 0.5], [-1.93, 1.57, 0.58]], ombre: [[-2.63, 1.14, 0.14], [-1.86, 1.62, 0.58]], large: 2752 },
  'quartier-camion': { tache: 'application-quartier', poses: CAMION.poses.map((p) => [p.x - PLACE, p.y, p.penche, 0]), pas: (k) => CAMION.poses[k].x, objet: [[-0.19, 0.08, 1.29], [0.19, 0.29, 1.44]], ombre: [[-0.32, 0.08, 1.12], [0.40, 0.29, 1.45]], large: 2752 },
};
