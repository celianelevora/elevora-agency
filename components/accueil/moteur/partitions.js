/**
 * La mise en scène : deux partitions, une par univers, lues par le défilement. Tout y est en unités de temps
 * (0 à 102 pour l'agence, 0 à 114 pour le logiciel) ; `arrets` dit où un geste s'arrête.
 */
import * as THREE from 'three';
import gsap from 'gsap';

const D2 = Math.PI / 180;

/** Où flottent les écrans du logiciel : l'un derrière l'autre, de part et d'autre du chemin. */
export const OU = [
  [0.44, -0.09, -1.52],
  [-0.02, -0.18, -2.5],
  [0.42, -0.27, -3.48],
  [0.02, -0.37, -4.46],
];
/** Distance à laquelle un écran est net, à sa taille réelle. */
export const REPOS = 0.5;

/**
 * En hauteur : où se pose le centre de chaque écran du logiciel (part de la hauteur) à son arrêt ; `ouverture` est le
 * repos de la première vue, avant tout défilement.
 */
export const PORTRAIT = { ouverture: { y: 0.33, echelle: 0.8 }, arrets: [0.385, 0.4, 0.4, 0.385, 0.345] };

export const ARRETS = { agence: [0, 0.31, 0.575, 0.84, 1], saas: [0, 19 / 114, 43 / 114, 61.5 / 114, 82 / 114, 101 / 114, 1] };

/** Quand chaque écran est vivant, sur la partition du logiciel. */
export const SCENES = [
  [-1, 25.5],
  [32, 47],
  [53, 66],
  [69, 86],
  [91, 108],
];

/** Géométrie de l'écran : le cadrage « cover » de l'image d'origine et ses conversions. */
export function creerCadrage(w, h, F) {
  const portrait = w / h < 0.8;
  // en portrait : la tête entière, collée en haut
  const ech = portrait ? (w * 1.42) / 1200 : Math.max(w / 1916, h / 1080),
    cx = portrait ? 1215 : 958,
    cy = portrait ? h / 2 / ech + 8 : 540;
  const R = new THREE.Euler(0, 0, 0, 'YXZ');
  // un point de l'écran (0 à 1) à la distance d devant la caméra
  const devant = (x, y, d) => new THREE.Vector3((((x * w - w / 2) / ech + cx - 958) / F) * d, (-((y * h - h / 2) / ech + cy - 540) / F) * d, -d);
  const orbite = (cible, x, y, d, lac, tan) => {
    R.set(-tan * D2, lac * D2, 0, 'YXZ');
    return cible.clone().sub(devant(x, y, d).applyEuler(R));
  };
  return { w, h, F, portrait, ech, cx, cy, devant, orbite };
}

/**
 * @param {object} o
 * @param {ReturnType<typeof creerCadrage>} o.cadre
 * @param {any} o.piv le pivot de la statue
 * @param {any[]} o.points les écrans, dans l'espace
 * @param {(nom: string) => Element | null} o.etape
 */
export function creerPartitions({ cadre, piv, points, etape }) {
  const { w, h, F, portrait, ech, cx, cy, devant, orbite } = cadre;
  const d0 = -piv.z,
    x0 = (((piv.x / d0) * F - (cx - 958)) * ech) / w + 0.5,
    y0 = (((-piv.y / d0) * F - (cy - 540)) * ech) / h + 0.5; // le repos : la caméra d'origine, exactement
  // la tête occupe « part » de la hauteur (ou de la largeur, en portrait)
  const loin = (part) => (0.4 * F * ech) / (part * (portrait ? w * 1.15 : h));
  const K = portrait
    ? { a: [0.5, 0.275, loin(0.5), -7, 1], b: [0.52, 0.185, loin(0.56), -4.5, 0.6], c: [0.5, 0.27, loin(0.44), -6.5, 0.8], d: [0.5, 0.78, loin(0.42), -7, 1] }
    : { a: [0.7, 0.365, loin(0.545), -5, 1], b: [0.315, 0.345, loin(0.555), -15, 0.6], c: [0.7, 0.425, loin(0.505), -4, 0.8], d: [0.66, 0.98, loin(0.47), -6, 1] };
  const vue = (k) => ({ x: k[0], y: k[1], d: k[2], lac: k[3], tan: k[4] });
  // V : la caméra et la lumière côté agence ; W : la caméra côté logiciel
  const V = { x: x0, y: y0, d: d0, lac: 0, tan: 0, buste: 0, tete: 1, profond: 0, t1: 0, t2: 0, tp: 1, foyer: 0, cadran: 0, ouvre: 0, tour: 0, lampe: 0, lever: 0, ambiance: 1, voile: 1, pied: 0 };
  const W = { x: 0, y: 0, z: 0, lac: 0, tan: 0, lever: 0, voile: 1, pres: 0 };

  const entre = (T, nom, a, b, sens = 1) => {
    const e = etape(nom);
    if (!e) return;
    const l = [...e.children];
    T.fromTo(l, { opacity: 0, y: 46 * sens }, { opacity: 1, y: 0, duration: 5, ease: 'sine.out', stagger: 1.1 }, a);
    if (b) T.to(l, { opacity: 0, y: -40 * sens, duration: 4, ease: 'sine.in', stagger: 0.5 }, b);
  };
  const part = (T, nom) => {
    const e = etape(nom);
    if (!e) return;
    T.fromTo(e.querySelector('.monde__texte'), { opacity: 1, y: 0 }, { opacity: 0, y: -h * 0.14, duration: 5.5, ease: 'sine.inOut' }, 0.8).fromTo(
      e.querySelector('.ligne'),
      { opacity: 1, y: 0 },
      { opacity: 0, y: -h * 0.08, duration: 5, ease: 'sine.inOut' },
      0.8,
    );
  };

  // ---------- l'agence : la statue s'éloigne, tourne, le cadran s'ouvre, le jour se lève ----------
  const T = gsap.timeline({ paused: true, defaults: { ease: 'sine.inOut' } });
  part(T, 'agence');
  T.to(V, { buste: 1, duration: 3, ease: 'none' }, 0.5)
    .to(V, { ...vue(K.a), duration: 22 }, 1)
    .to(V, { profond: 1, duration: 13 }, 3)
    .to(V, { voile: 0, duration: 10 }, 3)
    .to(V, { tete: 0, duration: 7 }, 9)
    .to(V, { t1: 1, duration: 9, ease: 'none' }, 15)
    .to(V, { t2: 1, duration: 9, ease: 'none' }, 20)
    .to(V, { tp: 0, duration: 6 }, 37)
    .to(V, { ...vue(K.b), duration: 18 }, 36)
    .to(V, { foyer: 1, duration: 10 }, 45)
    .to(V, { lampe: 0.07, duration: 18 }, 36)
    .to(V, { ...vue(K.c), duration: 18 }, 63)
    .to(V, { foyer: 0, duration: 9 }, 63)
    .to(V, { lampe: -0.06, duration: 28 }, 64)
    .to(V, { cadran: 1, duration: 9 }, 66)
    .to(V, { ouvre: 1, duration: 24, ease: 'none' }, 67)
    .to(V, { tour: 1, duration: 33, ease: 'none' }, 67)
    .to(V, { ...vue(K.d), duration: 14, ease: 'sine.in' }, 88)
    .to(V, { pied: 1, duration: 4 }, 88)
    .to(V, { lever: 1, duration: 10, ease: 'none' }, 91.5)
    .to(V, { cadran: 0, duration: 6 }, 95);
  entre(T, 'a1', 14, 36);
  entre(T, 'a2', 49, 62);
  entre(T, 'a3', 76, 88);
  T.to({}, { duration: 0.01 }, 101.99);

  /** Le titre dans l'espace : première ligne derrière la tête, seconde devant le buste, réglées pour la vue « a ». */
  const poserTitres = (t1, t2) => {
    const c = orbite(piv, K.a[0], K.a[1], K.a[2], K.a[3], K.a[4]),
      rot = new THREE.Quaternion().setFromEuler(new THREE.Euler(-K.a[4] * D2, K.a[3] * D2, 0, 'YXZ'));
    const poser = (t, x, y, d, em) => {
      const s = ((em * w) / ech / F) * d;
      t.mesh.scale.setScalar(s);
      const a = devant(x - 0.15 * em, y, d);
      a.x += (t.em * s) / 2;
      a.y -= t.base * t.ligne * s;
      t.mesh.position.copy(a.applyQuaternion(rot).add(c));
      t.mesh.quaternion.copy(rot);
    };
    const d = K.a[2];
    if (portrait) {
      poser(t1, 0.055, 0.655, d + 0.34, 0.158);
      poser(t2, 0.13, 0.75, d - 0.42, 0.172);
    } else {
      poser(t1, 0.0465, 0.462, d + 0.36, 0.0945);
      poser(t2, 0.285, 0.735, d - 0.4, 0.118);
    }
  };

  // ---------- le logiciel : un voyage d'un écran à l'autre ----------
  const cad = (i, x, y, lac) => {
    const c = orbite(points[i], x, y, REPOS, lac, 0);
    return { x: c.x, y: c.y, z: c.z, lac, tan: 0 };
  };
  const C = portrait
    ? [5, 4, -4, 3, -2].map((lac, i) => cad(i, 0.5, PORTRAIT.arrets[i], lac))
    : [cad(0, 0.335, 0.53, 7), cad(1, 0.675, 0.53, -5), cad(2, 0.335, 0.53, 5), cad(3, 0.672, 0.53, -5), cad(4, 0.675, 0.53, -3)];
  const U = gsap.timeline({ paused: true, defaults: { ease: 'sine.inOut' } });
  part(U, 'saas');
  // aller d'un écran au suivant : on s'écarte d'abord, on avance ensuite, on se pose enfin
  const aller = (c, t, d) =>
    U.to(W, { x: c.x, duration: d * 0.82, ease: 'sine.inOut' }, t)
      .to(W, { y: c.y, duration: d }, t)
      .to(W, { z: c.z, duration: d, ease: 'power2.inOut' }, t)
      .to(W, { lac: c.lac, tan: c.tan, duration: d }, t);
  U.to(W, { voile: 0, duration: 9 }, 2).to(W, { pres: 1, duration: 8 }, 2);
  aller(C[0], 3, 13);
  entre(U, 's1', 11, 22);
  aller(C[1], 23, 14);
  entre(U, 's2', 31, 45);
  aller(C[2], 45, 13);
  entre(U, 's3', 53, 64);
  aller(C[3], 64, 13);
  entre(U, 's4', 72, 84);
  aller(C[4], 84, 12);
  entre(U, 's5', 91, 0);
  U.to(W, { lever: 1, duration: 9, ease: 'none' }, 105).to({}, { duration: 0.01 }, 113.99);

  return {
    lignes: { agence: T, saas: U },
    V,
    W,
    poserTitres,
    detruire() {
      T.kill();
      U.kill();
    },
  };
}
