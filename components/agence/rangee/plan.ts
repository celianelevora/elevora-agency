/**
 * Où va chaque bloc d'une rangée quand l'un d'eux grandit. Calcul pur, en pixels de la scène (origine : son coin haut gauche).
 * Règles : le bloc choisi grandit autant que la place le permet, sans toucher le texte au-dessus ni les bords ; les autres diminuent
 * et se rangent de part et d'autre. Les bords avancent tous du même pas : personne n'en recouvre un autre, même en chemin.
 */
export interface Boite { x0: number; y0: number; x1: number; y1: number }
export interface Pose { x: number; echelle: number }

/** Au-delà, l'image du bloc manquerait de finesse sur un grand écran. */
const PLUS_GRAND = 2.1;

export function planifier(boites: readonly Boite[], choisi: number, largeur: number, plafond: number): Pose[] {
  const repos = boites.map(() => ({ x: 0, echelle: 1 }));
  if (choisi < 0) return repos;
  const marge = largeur * 0.022, air = largeur * 0.013, l = boites.map((b) => b.x1 - b.x0), c = boites.map((b) => (b.x0 + b.x1) / 2), b = boites[choisi];
  const autres = l.reduce((s, x, i) => (i === choisi ? s : s + x), 0), libre = largeur - 2 * marge - air * (boites.length - 1);
  const parHauteur = (b.y1 - plafond) / (b.y1 - b.y0);
  let grand = Math.min(PLUS_GRAND, parHauteur, (libre - autres * 0.6) / l[choisi]);
  if (grand < 1.06) grand = Math.max(1, grand); // presque pas de place : on ne rétrécit jamais le bloc choisi
  const petit = Math.min(0.8, Math.max(0.6, (libre - l[choisi] * grand) / autres));
  const poses = l.map((_, i) => ({ x: 0, echelle: i === choisi ? grand : petit }));
  const demi = (i: number) => (l[i] * poses[i].echelle) / 2;
  const cote = (de: number, a: number) => { let s = 0; for (let i = de; i < a; i++) s += 2 * demi(i) + air; return s; };
  const centre = c.slice();
  centre[choisi] = Math.min(largeur - marge - cote(choisi + 1, l.length) - demi(choisi), Math.max(marge + cote(0, choisi) + demi(choisi), c[choisi]));
  for (let i = choisi - 1; i >= 0; i--) centre[i] = Math.min(c[i], centre[i + 1] - demi(i + 1) - air - demi(i));
  for (let i = choisi + 1; i < l.length; i++) centre[i] = Math.max(c[i], centre[i - 1] + demi(i - 1) + air + demi(i));
  poses.forEach((p, i) => { p.x = centre[i] - c[i]; });
  return poses;
}
