/*
 * Détacher un objet de son décor, sans rien retoucher : l'objet, et ce qu'il change autour de lui (ombre, reflet, lumière), calculé point
 * par point comme un voile transparent. Posé sur le décor vide, le résultat redonne l'image d'origine. Sert aux blocs qui grandissent
 * (pieces-mobiles.mjs) et aux objets qui bougent (gestes.mjs).
 */
import { createRequire } from 'node:module';
import path from 'node:path';
export const sharp = createRequire(process.env.RENDU_MODULES || import.meta.url)('sharp');

export const lire = async (dossier, f, k = 4) => { let i = sharp(path.join(dossier, f + '.png')); i = k === 4 ? i.ensureAlpha() : i.removeAlpha(); const { data, info } = await i.raw().toBuffer({ resolveWithObject: true }); return { d: data, L: info.width, H: info.height }; };
/** Lissage en nombres à virgule : arrondi à l'unité, il découperait les ombres en paliers sur un mur sombre. */
export function flou({ d, L, H }, s) {
  const r = Math.ceil(3 * s), g = Float32Array.from({ length: 2 * r + 1 }, (_, i) => Math.exp(-((i - r) ** 2) / (2 * s * s))), t = g.reduce((a, b) => a + b); for (let i = 0; i < g.length; i++) g[i] /= t;
  const passe = (a, l, h, pas, saut) => { const o = new Float32Array(a.length); for (let y = 0; y < h; y++) for (let x = 0; x < l; x++) { let u = 0, v = 0, w = 0; for (let i = -r; i <= r; i++) { const X = x + i < 0 ? 0 : x + i >= l ? l - 1 : x + i, q = y * saut + X * pas, p = g[i + r]; u += a[q] * p; v += a[q + 1] * p; w += a[q + 2] * p; } const q = y * saut + x * pas; o[q] = u; o[q + 1] = v; o[q + 2] = w; } return o; };
  return passe(passe(d, L, H, 3, L * 3), H, L, L * 3, 3);
}
export const cherche = (L, H, dedans) => { let x0 = L, x1 = 0, y0 = H, y1 = 0; for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) if (dedans(y * L + x)) { x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1); } return [x0 / L, y0 / H, x1 / L, y1 / H]; };

/** plein : avec l'objet ; vide : sans lui ; seul : lui sur fond transparent (absent : seule la lumière change). grain : le lissage du voile, en
 *  points ; seuil : ce qui compte encore comme du bruit ; bas : la part
 *  de la hauteur où les ombres se fondent vers le bas de la zone ; traine : sous le pied de l'objet, la distance (en points) où son reflet finit. */
export async function detache({ plein, vide, seul, grains = [1.6, 6], seuil = 0.008, traine = 0, bordure = 0.03, bas = 0 }) {
  const { L, H } = plein, N = L * H, ombre = (k) => (seul ? seul.d[k * 4 + 3] : 0);
  // 1. le voile, hors de l'objet : moyenne des voisins qui ne sont pas l'objet, pour que le grain du calcul ne compte pas
  const libre = new Uint8Array(N * 3); for (let k = 0; k < N; k++) libre[k * 3] = libre[k * 3 + 1] = libre[k * 3 + 2] = ombre(k) < 3 ? 255 : 0;
  const masque = (s) => { const b = Buffer.alloc(N * 3); for (let k = 0; k < N * 3; k++) b[k] = libre[k] ? s.d[k] : 0; return { d: b, L, H }; };
  const poids = [], cumul = []; for (const s of grains) { poids.push(await flou({ d: Buffer.from(libre), L, H }, s)); cumul.push([await flou(masque(plein), s), await flou(masque(vide), s)]); }
  const o = seul ? cherche(L, H, (k) => ombre(k) > 40) : null, pied = o ? o[3] * H : H, image = Buffer.alloc(N * 4); let ecart = 0, pire = 0, auBord = 0;
  for (let k = 0; k < N; k++) {
    const ao = ombre(k) / 255, n = poids[0][k * 3] > 60 ? 0 : 1, w = poids[n][k * 3]; let a = 0; const c = [0, 0, 0];
    if (ao < 0.995 && w > 8) {
      const P = [0, 1, 2].map((j) => (cumul[n][0][k * 3 + j] / w) * 255), V = [0, 1, 2].map((j) => (cumul[n][1][k * 3 + j] / w) * 255);
      for (let j = 0; j < 3; j++) a = Math.max(a, P[j] < V[j] ? 1 - P[j] / Math.max(V[j], 1) : (P[j] - V[j]) / Math.max(255 - V[j], 1));
      const doux = Math.min(1, Math.max(0, (a - seuil) / 0.02)), x = k % L, y = (k / L) | 0, m = Math.min(x, L - 1 - x, y, H - 1 - y), bord = Math.min(1, m / (bordure * L), bas ? (H - 1 - y) / (bas * H) : 1); // au bord de la zone, l'ombre finit de se fondre
      if (m < bordure * L * 0.5 && doux === 1 && !(bas && y > H / 2)) auBord = Math.max(auBord, a);
      if (a > 0.001) for (let j = 0; j < 3; j++) c[j] = Math.min(255, Math.max(0, (P[j] - (1 - a) * V[j]) / a)); a *= doux * doux * (3 - 2 * doux) * bord * (traine ? Math.min(1, Math.max(0, 1 - (y - pied - traine * 0.5) / traine)) : 1);
    }
    // 2. l'objet par-dessus
    const A = ao + (1 - ao) * a; for (let j = 0; j < 3; j++) image[k * 4 + j] = A > 0 ? Math.round((seul ? seul.d[k * 4 + j] * ao : 0) / A + (c[j] * a * (1 - ao)) / A) : 0; image[k * 4 + 3] = Math.round(A * 255);
    const e = Math.max(...[0, 1, 2].map((j) => Math.abs(image[k * 4 + j] * A + vide.d[k * 3 + j] * (1 - A) - plein.d[k * 3 + j]))); ecart += e; if (e > pire) pire = e;
  }
  return { image, L, H, objet: o, ecart: ecart / N, pire, auBord };
}
