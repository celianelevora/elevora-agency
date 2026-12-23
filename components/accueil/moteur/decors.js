/** Tout ce que la caméra voit : la statue, son buste, le ciel des deux univers, le cadran, les titres, les bancs de brume. */
import * as THREE from 'three';
import { creerStatue, BUSTE, MESURES as M } from './statue';
import { creerFond, creerPoussieres, creerGrains, creerVoile } from './fond';
import { creerBancs, creerEtoiles, creerCadran, creerTitre, creerLever } from './decor';
import { OU } from './partitions';

const BL = [0.16, 0.36, 0.8],
  BP = [0.1, 0.24, 0.62],
  RO = [0.62, 0.07, 0.27],
  BLANC = [0.7, 0.79, 0.945];

/** @param {{ r: THREE.WebGLRenderer, petit: boolean, famille: string }} o famille : la police des titres */
export async function creerDecors({ r, petit, famille }) {
  const [st, bu, fo] = await Promise.all([creerStatue(petit), creerStatue(petit, BUSTE), creerFond()]);
  const piv = new THREE.Vector3(...M.pivot),
    sc = new THREE.Scene();
  bu.mesh.renderOrder = 2;
  st.mesh.renderOrder = 2.5;
  // les deux maillages se touchent : sans cela ils se percent l'un l'autre pendant le relais
  st.mesh.onBeforeRender = () => {
    if (bu.mesh.visible) r.clearDepth();
  };
  const po = creerPoussieres(petit ? 70 : 170),
    gr = creerGrains(petit ? 420 : 1100),
    vo = creerVoile(fo.u.tN.value),
    et = creerEtoiles(petit ? 700 : 1500),
    ca = creerCadran(petit),
    t1 = creerTitre('Ce qu’on dit,', '500', famille),
    t2 = creerTitre('on le tient.', 'italic 500', famille, [
      [0, '#9cc2ff'],
      [0.55, '#f3b3cf'],
      [1, '#ffffff'],
    ]),
    le = creerLever();
  ca.mesh.position.set(piv.x, piv.y - 0.06, piv.z - 0.02);
  t1.mesh.renderOrder = 1.5;
  t2.mesh.renderOrder = 4;
  const bancs = (liste, jour, ordre) => {
    const b = creerBancs(fo.u.tN.value, liste, jour);
    b.mesh.renderOrder = ordre;
    b.mesh.matrixAutoUpdate = false;
    return b;
  };
  const bN = bancs(
    [
      { p: [-0.55, -0.1, -2.2], t: [2.4, 1.3], c: [...BP, 0.5], a: -0.5 },
      { p: [0.95, -0.05, -2.4], t: [1.9, 1.4], c: [...RO, 0.3], a: 0.5, r: 1 },
      { p: [-0.3, -0.47, -1.55], t: [1.7, 0.6], c: [...BP, 0.55], r: 1 },
    ],
    false,
    1.2,
  );
  const bD = bancs(
    [
      { p: [-0.12, -0.5, -0.72], t: [1.15, 0.4], c: [...BP, 0.62], r: 1 },
      { p: [0.42, -0.53, -0.62], t: [1.05, 0.4], c: [...RO, 0.26], a: 0.1 },
      { p: [0.1, -0.6, -0.42], t: [1.4, 0.42], c: [...BL, 0.34], a: -0.05 },
      { p: [-0.55, 0.1, 0.15], t: [0.9, 0.5], c: [...BP, 0.26], a: -0.45 },
    ],
    false,
    3.5,
  );
  // au téléphone, le bas du buste ne touche pas le cadre : une vraie nappe de brume l'entoure
  const bPied = bancs(
    [
      { p: [-0.16, -0.4, -0.8], t: [0.8, 0.3], c: [...BL, 0.95], r: 1, v: 1.6 },
      { p: [0.22, -0.42, -0.74], t: [0.95, 0.46], c: [...RO, 0.3], a: 0.12, v: 1.3, r: 1 },
      { p: [0.05, -0.47, -0.66], t: [0.95, 0.3], c: [...BP, 0.95], a: -0.05, r: 1 },
      { p: [0.1, -0.36, -1.25], t: [1.1, 0.34], c: [...BL, 0.55], a: 0.05 },
    ],
    false,
    3.4,
  );
  // les nuages du logiciel, autour des points où flottent les écrans
  const bJ = bancs(
    OU.flatMap(([x, y, z], i) => {
      const s = i % 2 ? -1 : 1;
      return [
        { p: [x - s * 0.26, y - 0.19, z + 0.62], t: [0.62, 0.26], c: [...BLANC, 0.95], r: 1, v: 1.4 },
        { p: [x + s * 0.05, y - 0.17, z + 0.1], t: [0.62, 0.2], c: [...BLANC, 0.96], r: 0, a: 0.04 },
        { p: [x + s * 0.44, y + 0.14, z + 0.3], t: [0.7, 0.34], c: [...BLANC, 0.85], r: 1, a: s * 0.3 },
        { p: [x - s * 0.3, y + 0.02, z - 0.45], t: [0.95, 0.5], c: [...BLANC, 0.9], r: 0, a: -s * 0.35 },
      ];
    }),
    true,
    45,
  );
  const tous = [fo, bu, st, po, gr, vo, et, ca, t1, t2, bN, bD, bPied, le, bJ];
  sc.add(...tous.map((o) => o.mesh));
  return {
    sc,
    piv,
    st,
    bu,
    fo,
    po,
    gr,
    vo,
    et,
    ca,
    t1,
    t2,
    le,
    bN,
    bD,
    bPied,
    bJ,
    jour: [gr, vo, bJ],
    tous,
    detruire() {
      sc.traverse((o) => {
        o.geometry?.dispose();
        if (!o.material) return;
        for (const u of Object.values(o.material.uniforms ?? {})) {
          if (!u.value?.isTexture) continue;
          u.value.image?.close?.(); // ImageBitmap : mémoire rendue tout de suite
          u.value.dispose();
        }
        o.material.dispose();
      });
    },
  };
}
