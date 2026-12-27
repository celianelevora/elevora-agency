/*
 * Les objets qui bougent, pose par pose (B4 et B6, accord de Célian du 27/12/2026). Chaque pose est une vraie image de la scène, calculée avec
 * sa perspective et son ombre ; le site les enchaîne (components/agence/rangee/geste.ts). Lu par lieux-services-taches.mjs et gestes.mjs.
 * poses : ce que la scène reçoit dans uGeste, la première étant celle de l'image fixe ; instants : où chaque pose tombe dans le mouvement,
 * de 0 à 1 (absent : à intervalles égaux) ; objet, ombre : les boîtes (en mètres) qui contiennent l'objet, puis tout ce qu'il ombre ;
 * opaque : la case est un morceau entier de l'image, l'objet n'est pas détaché ; pas : la case suit l'objet, qui avance de `pas(k)` mètres ;
 * bas : la part de la hauteur où les ombres se fondent vers le bas ; large : la finesse (la largeur qu'aurait l'image entière, en pixels) ; lumiere : rien ne bouge, seule la lumière change ;
 * defines : ce que la scène reçoit en plus ; bords : la part de la largeur où un morceau opaque se fond dans l'image (0,04) ; qualite : celle de l'AVIF (42) ;
 * jeu : ce que la page doit savoir en plus (depart : où en est l'image fixe, de 0 à 1 ; duree, en secondes) ;
 * branches : les rameaux de la tâche, pose par pose. Une pose { a, b } est floue comme sur une photo : l'objet passe de a à b pendant qu'on la prend.
 */
import { MODULES, VITRINE } from './sablier.mjs';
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

/* ---------- Les décors qui vivent (retours K2 à K6 de Célian, 27/12/2026 au soir) ---------- */
const G = { GESTES: '1' }, tour = (n, f) => Array.from({ length: n }, (_, k) => f((k / n) * 2 * Math.PI));

/* K2. Les sabliers : le sable coule (sable), puis l'objet se retourne (tour) ; ample : la place en plus qu'il lui faut pour tourner, avec son ombre. */
const sablier = (tache, s, reste, ample) => ({ sable: { tache, opaque: true, defines: G, poses: s.ecoule, instants: s.instants, jeu: { depart: s.depart, duree: s.duree }, large: 2752, qualite: 50, ...reste }, tour: { tache, opaque: true, defines: G, poses: s.tourne, jeu: { duree: s.dureeTour }, large: 2752, qualite: 46, ...reste, ...ample } });
const reponses = sablier('vitrine-reponses', VITRINE, { objet: [[-1.45, 0.80, 0.42], [-0.55, 2.02, 0.98]], ombre: [[-1.30, 0.40, 0], [-0.22, 1.62, 0.1]] });
const modules = sablier('crm-modules', MODULES, { objet: [[0.93, 1.34, 0.10], [2.09, 2.76, 1.0]], ombre: [[1.10, 1.28, -0.3], [2.02, 2.6, 0.1]] }, { objet: [[0.80, 1.20, 0.10], [2.52, 2.90, 1.0]] });

/* K4. La balance de la boutique : le fléau va d'un bout à l'autre de sa course, plateaux droits. BALANCE : l'angle ajouté à celui de l'image fixe. */
export const BALANCE = { de: -0.185, a: 0.045 };
const balance = suite(27, (u) => [BALANCE.de + (BALANCE.a - BALANCE.de) * u]);

/* K3. Une flamme : elle penche, s'allonge, éclaire un peu plus ou un peu moins. Quatorze poses en boucle ; le site s'y promène sans rythme (jeux.ts). */
const flamme = (penche, haut, lumiere) => tour(14, (t) => [penche * (Math.sin(t) + 0.45 * Math.sin(2 * t + 1.1)), haut * (0.7 * Math.sin(t + 1.9) + 0.6 * Math.sin(2 * t + 0.4)), lumiere * (0.75 * Math.sin(t + 1.5) + 0.5 * Math.sin(2 * t + 0.2))]);
const FEU = { ...G, FEU: '1', VIF: '(1.+uGeste.z)' }, lanterne = (tache, objet, ombre, [p, h, l]) => ({ tache, opaque: true, boucle: true, bords: [0.34, 0.5, 0.14], defines: FEU, poses: flamme(p, h, l), objet, ombre, large: 2752, qualite: 52 });
const huile = (v) => { const x = -3.62 + v * 1.915 + 0.30, y = 0.42 + v * 0.42; return { ...lanterne('crm-escalier', [[x - 0.98, y - 0.04, -0.2], [x + 0.98, y + 1.30, -0.2]], [[x - 0.9, y, -0.6], [x + 0.9, y + 1.2, -0.6]], [0.030, 0.26, 0.30]) }; };
// une lampe électrique ne danse pas : deux poses, moins et plus de lumière (l : de combien elle baisse, elle monte de moitié moins)
const respire = (tache, objet, ombre, l, defines = {}) => ({ tache, opaque: true, bords: 0.16, defines: { ...FEU, ...defines }, poses: [[0, 0, -l], [0, 0, l / 2]], objet, ombre, large: 2752, qualite: 60 });
const tableau = (i) => respire('crm-galerie', [[i * 2.47 - 1.22, 2.0, 0], [i * 2.47 + 1.22, 4.3, 0.2]], [[i * 2.47 - 1.2, 2.0, 0], [i * 2.47 + 1.2, 4.2, 0.1]], 0.38);

/* K6. Les autres gestes, un ou deux par page. */
const Y = (bloc) => -2.668 + 1.772 * bloc + 0.32;
const leve = (t, k) => 0.045 * Math.max(0, Math.sin(t - k * 0.85)) ** 2; // les trois points de « la réponse arrive » se lèvent l'un après l'autre
Object.assign(GESTES, {
  'reponses-sable': reponses.sable, 'reponses-tour': reponses.tour, 'modules-sable': modules.sable, 'modules-tour': modules.tour,
  balance: { tache: 'boutique-balance', opaque: true, defines: G, poses: balance, jeu: { depart: -BALANCE.de / (BALANCE.a - BALANCE.de) }, objet: [[1.05, 0.30, 0.30], [3.72, 2.10, 1.02]], ombre: [[1.10, 0.20, 0], [4.25, 1.9, 0.1]], large: 2752, qualite: 46 },
  'etage-lanterne': lanterne('boutique-etage', [[2.40, 0.0, 0.30], [4.30, 1.30, 0.70]], [[2.90, 0.0, 0], [4.28, 0.95, 0.65]], [0.040, 0.30, 0.30]),
  'rue-lanterne': lanterne('boutique-rue', [[1.90, 0.0, 0.70], [4.1, 1.40, 1.2]], [[2.30, 0.0, 0.1], [4.1, 1.1, 1.3]], [0.040, 0.30, 0.30]),
  'barque-lanterne': lanterne('boutique-barque', [[3.05, 1.0, 0.1], [4.28, 2.2, 0.35]], [[3.05, 1.0, 0], [4.3, 2.2, 0.3]], [0.045, 0.34, 0.34]),
  'porte-lanterne': lanterne('boutique-porte', [[3.05, 0.02, 0.85], [3.66, 0.66, 1.2]], [[3.05, 0.02, 0.7], [3.70, 0.62, 1.3]], [0.045, 0.34, 0.34]),
  'escalier-1': huile(0), 'escalier-2': huile(1), 'escalier-3': huile(2), 'escalier-4': huile(3),
  'guichet-lampe': respire('boutique-guichet', [[-4.25, 0.80, 0.3], [-2.75, 1.62, 0.8]], [[-4.2, 0.8, 0], [-2.7, 1.6, 0.9]], 0.5),
  'galerie-1': tableau(-1), 'galerie-2': tableau(0), 'galerie-3': tableau(1),
  'bassin-porte': { ...respire('crm-bassin', [[2.02, 0.28, 0], [3.22, 1.55, 0.4]], [[2.1, 0.3, -0.3], [3.1, 1.5, 0.35]], 0.5, { VIF: '(1.+.30*uGeste.z)' }), poses: [[0, 0, 0], [0, 0, 0.9]] },
  'deroulee-lampe': respire('landing-deroulee', [[3.26, 0.76, 0.5], [3.98, 1.46, 0.6]], [[3.3, 0.8, 0.5], [3.9, 1.4, 0.6]], 0.62),
  'etages-lampe': respire('landing-etages', [[-1.36, 0.16, 0.86], [-0.72, 0.78, 0.96]], [[-1.3, 0.2, 0.86], [-0.76, 0.7, 0.96]], 0.62),
  'carrefour-lumiere': respire('landing-carrefour', [[1.72, 0.0, 0.2], [4.10, 1.5, 1.4]], [[1.8, 0.1, 0], [4.05, 1.5, 0.3]], 0.36),
  'metiers-lampe': { tache: 'vitrine-metiers', bloc: 1, lumiere: true, defines: { ...FEU, VIF: '(1.+.45*uGeste.z)' }, poses: suite(4, (u) => [0, 0, u]), objet: [[-0.42, 0.48, 0.2], [0.90, 1.12, 1.0]], ombre: [[-0.40, 0.45, 0.1], [0.86, 1.15, 1.02]], large: 3800 },
  'moments-lampe': { tache: 'landing-moments', bloc: 0, lumiere: true, defines: { ...FEU, VIF: '(1.+.45*uGeste.z)' }, poses: suite(4, (u) => [0, 0, u]), objet: [[Y(0) - 0.42, 0.14, 0.2], [Y(0) + 0.42, 1.02, 0.66]], ombre: [[Y(0) - 0.42, 0.13, 0.1], [Y(0) + 0.42, 1.0, 0.7]], large: 3800 },
  'moments-ballons': { tache: 'landing-moments', bloc: 2, boucle: true, defines: G, poses: tour(28, (t) => [t]), objet: [[Y(2) - 0.36, 0.24, 0.1], [Y(2) + 0.36, 1.42, 0.62]], ombre: [[Y(2) - 0.32, 0.30, 0], [Y(2) + 0.62, 1.32, 0.3]], large: 3800 },
  'moments-drapeau': { tache: 'landing-moments', bloc: 3, defines: G, poses: suite(24, (u) => [1.42 * u]), objet: [[Y(3) + 0.10, 0.58, 0.32], [Y(3) + 0.27, 0.92, 0.68]], ombre: [[Y(3) + 0.06, 0.50, 0.1], [Y(3) + 0.42, 0.92, 0.3]], large: 3800 },
  'bulles-question': { tache: 'application-bulles', opaque: true, boucle: true, defines: G, poses: tour(24, (t) => [0.075 * Math.sin(t), 0.24 * Math.sin(t + 0.9), 0.022 * (1 - Math.cos(2 * t))]), objet: [[-3.93, 0.70, 0.35], [-3.04, 1.60, 0.90]], ombre: [[-3.84, 0.5, 0], [-2.72, 1.42, 0.1]], large: 2752, qualite: 46 },
  'bulles-points': { tache: 'application-bulles', opaque: true, boucle: true, defines: G, poses: tour(24, (t) => [0, 0, 0, 0, leve(t, 0), leve(t, 1), leve(t, 2)]), objet: [[-1.42, 0.68, 0.72], [-0.86, 0.94, 0.86]], ombre: [[-1.4, 0.68, 0.72], [-0.88, 0.94, 0.86]], large: 2752, qualite: 54 },
  'porte-rameaux': { tache: 'boutique-porte', opaque: true, boucle: true, defines: G, poses: tour(20, () => [0]), branches: (b, k) => b.map((r, i) => { const t = (k / 20) * 2 * Math.PI; return i > 5 ? r : { ...r, d: [r.d[0] + 0.085 * Math.sin(t + i * 0.55) + 0.03 * Math.sin(2 * t + i), r.d[1], r.d[2] + 0.05 * Math.cos(t + i * 0.8)] }; }), objet: [[0.50, 0.42, 0.25], [1.80, 1.52, 0.95]], ombre: [[0.62, 0.30, 0], [2.0, 1.30, 0.1]], large: 2752, qualite: 46 },
  'outils-aiguille': { tache: 'vitrine-outils', opaque: true, boucle: true, defines: G, poses: tour(60, (t) => [t]), objet: [[-1.70, 0.25, 0.50], [-1.10, 0.82, 0.58]], ombre: [[-1.70, 0.25, 0.50], [-1.10, 0.82, 0.58]], large: 2752, qualite: 52 },
});
