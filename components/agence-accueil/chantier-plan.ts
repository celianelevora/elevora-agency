/**
 * La géométrie et l'ordre du chantier de la colonne (partie « méthode »). Les images sont calculées à l'avance
 * (scripts/rendu, scène « chantier ») : ici on ne fait que dire laquelle montrer, où va la pièce qui vole, et d'où
 * la regarder. `a` est l'avancée dans le texte : -1 au titre, puis une unité par étape.
 */
type Point = [number, number, number];

/* la caméra des images : les mêmes valeurs que CHANTIER dans scripts/rendu/rendre.mjs */
const CAMERA = { pos: [-19.5, 5.6, 17] as Point, avant: [0.24, 0, -0.971] as Point, droite: [0.971, 0, 0.24] as Point, demi: [0.588, 0.33075], decalage: [0, -0.068] };

/** Où tombe un point du chantier dans l'image (u, v depuis le haut à gauche), et à quelle profondeur. */
export function voir([x, y, z]: Point) {
  const r = [x - CAMERA.pos[0], y - CAMERA.pos[1], z - CAMERA.pos[2]];
  const profondeur = r[0] * CAMERA.avant[0] + r[2] * CAMERA.avant[2];
  const X = (r[0] * CAMERA.droite[0] + r[2] * CAMERA.droite[2]) / profondeur;
  const Y = r[1] / profondeur;
  return { u: ((X - CAMERA.decalage[0]) / CAMERA.demi[0] + 1) / 2, v: 1 - ((Y - CAMERA.decalage[1]) / CAMERA.demi[1] + 1) / 2, profondeur };
}
/** La largeur, en part d'image, d'une longueur vue à cette profondeur. */
export const large = (longueur: number, profondeur: number) => longueur / profondeur / (2 * CAMERA.demi[0]);

const AXE = { x: -12.55, z: -0.3 };
/** Là où le tambour neuf attend son tour (SOLDRUM, sur ses cales). */
const SOL: Point = [-14.95, 0.17, 0.75];
const HAUTEUR_TAMBOUR = 1.06;
/** La base du tambour `j` (0 à 3) quand il est à sa place. */
export const base = (j: number): Point => [AXE.x, 2.12 + j * HAUTEUR_TAMBOUR, AXE.z];
export const POULIE: Point = [AXE.x, 7.92, AXE.z];
const REPOS: Point = [AXE.x, 7.25, AXE.z];
/** Le pied de la colonne : le centre du tracé. */
export const PIED = voir([AXE.x, 0, AXE.z]);

const borne = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const palier = (de: number, a: number, x: number) => {
  const t = borne((x - de) / (a - de));
  return t * t * (3 - 2 * t);
};
const entre = (p: Point, q: Point, t: number): Point => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
/** Le crochet, au sommet de l'élingue d'un tambour. */
const crochet = (b: Point): Point => [b[0], b[1] + 2.05, b[2]];

export type Moment = {
  /** image du chantier : la partie entière est dessous, la suivante vient par-dessus à la hauteur de la fraction.
      0 fût nu (deux tambours) · 1 tracé · 2 outils · 3 à 6 un à quatre tambours · 7 chapiteau · 8 lumière du matin */
  image: number;
  attente: number;
  /** le tambour (0 à 3) ou le chapiteau (4) en l'air, à cette place */
  vol: { piece: number; ou: Point; opacite: number } | null;
  crochet: Point;
};

export function moment(a: number): Moment {
  const m: Moment = { image: 0, attente: 0, vol: null, crochet: REPOS };
  if (a < 1.15) m.image = borne((a - 0.12) / 0.66);
  else if (a < 1.9) {
    // court : deux images à demi fondues ne doivent pas rester à l'écran
    m.image = 1 + palier(1.18, 1.32, a);
    m.attente = m.image - 1;
  } else if (a < 3.26) {
    // quatre tambours, le plus long moment du chantier : on accroche, il monte, passe au-dessus de l'axe et se pose
    const j = Math.min(3, Math.floor((a - 1.9) / 0.34));
    const s = borne((a - 1.9) / 0.34 - j);
    const fin = base(j);
    const haut = fin[1] + 0.34;
    const ou = s < 0.42 ? entre(SOL, [SOL[0], haut, SOL[2]], palier(0.14, 0.42, s)) : s < 0.72 ? entre([SOL[0], haut, SOL[2]], [AXE.x, haut, AXE.z], palier(0.42, 0.72, s)) : entre([AXE.x, haut, AXE.z], fin, palier(0.72, 0.9, s));
    m.image = 2 + j + palier(0.9, 1, s);
    m.attente = Math.max(1 - palier(0.06, 0.16, s), j < 3 ? palier(0.76, 0.96, s) : 0);
    if (s > 0.06 && s < 1) m.vol = { piece: j, ou, opacite: palier(0.06, 0.14, s) * (1 - palier(0.96, 1, s)) };
    m.crochet = s < 0.14 ? entre(REPOS, crochet(SOL), palier(0, 0.12, s)) : s < 0.92 ? crochet(ou) : entre(crochet(fin), REPOS, palier(0.92, 1, s));
  } else if (a < 3.64) {
    const c = borne((a - 3.26) / 0.34);
    const ou: Point = [AXE.x, 1.25 * (1 - palier(0.1, 0.9, c)), AXE.z];
    m.image = 6 + palier(0.9, 1, c);
    if (c < 1) m.vol = { piece: 4, ou, opacite: palier(0, 0.2, c) * (1 - palier(0.96, 1, c)) };
    m.crochet = c < 0.92 ? [AXE.x, 6.95 + ou[1], AXE.z] : entre([AXE.x, 6.95, AXE.z], REPOS, palier(0.92, 1, c));
  } else m.image = 7 + borne((a - 3.65) / 0.33);
  return m;
}

/** Le point (u, v) de l'image posé au point (x, y) de l'écran, au zoom `s`. */
export type Vue = { s: number; u: number; v: number; x: number; y: number };

const TAS = voir([-14.2, 0.7, 1.4]);
const CHEMIN = (grand: boolean): [number, Vue][] => {
  const x = grand ? 0.66 : 0.5, y = grand ? 0.56 : 0.37;
  const entier: Vue = { s: 1, u: PIED.u, v: 0.52, x: grand ? 0.62 : 0.5, y: grand ? 0.545 : 0.41 };
  const trace: Vue = { s: grand ? 1.9 : 1.8, u: PIED.u, v: PIED.v - 0.07, x, y: y + 0.08 };
  const taille: Vue = { s: grand ? 1.8 : 1.7, u: TAS.u + 0.02, v: TAS.v - 0.04, x, y: y + 0.04 };
  // la poulie reste sous le menu
  const levage: Vue = { s: grand ? 1.02 : 1.14, u: PIED.u - 0.02, v: grand ? 0.5 : 0.52, x, y: grand ? 0.55 : 0.41 };
  return [[-1, entier], [0, entier], [0.45, trace], [1.05, trace], [1.45, taille], [1.82, taille], [2.08, levage], [3.24, levage], [3.78, entier], [4, entier]];
};

/** D'où l'on regarde à l'avancée `a`. */
export function regard(a: number, grand: boolean): Vue {
  const chemin = CHEMIN(grand);
  let i = 0;
  while (i < chemin.length - 2 && a > chemin[i + 1][0]) i++;
  const [de, p] = chemin[i], [vers, q] = chemin[i + 1];
  const t = palier(de, vers, a);
  const mix = (k: keyof Vue) => p[k] + (q[k] - p[k]) * t;
  return { s: mix('s'), u: mix('u'), v: mix('v'), x: mix('x'), y: mix('y') };
}
