/*
 * Les voiles du site vitrine (26/12/2026) : une vraie toile qui tombe, calculée une fois sur le processeur (un seul fil).
 * Une feuille de petits points liés entre eux tombe sur un objet simple, se plie et se pose ; elle est ensuite rangée dans une
 * grille de distances que lieux-services.mjs donne à la puce graphique. Même départ, même résultat : aucun hasard.
 *   voile(nom) -> { boite: [min, max], tailles: [x, y, z], donnees: Float32Array }   (gardé dans un dossier temporaire)
 *   node scripts/rendu/voiles.mjs <nom>[,<nom>] [--refaire]
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

/* ---------- des formes simples, en mètres, y=0 au sol ---------- */
const borne = (x, a, b) => Math.min(b, Math.max(a, x));
const bille = (x, y, z, r) => (p) => Math.hypot(p[0] - x, p[1] - y, p[2] - z) - r;
const tige = (a, b, r) => { const v = a.map((x, i) => b[i] - x), vv = v[0] ** 2 + v[1] ** 2 + v[2] ** 2; return (p) => { const u = [p[0] - a[0], p[1] - a[1], p[2] - a[2]], h = borne((u[0] * v[0] + u[1] * v[1] + u[2] * v[2]) / vv, 0, 1); return Math.hypot(u[0] - v[0] * h, u[1] - v[1] * h, u[2] - v[2] * h) - r; }; };
const cylindre = (x, y0, y1, z, r, a = 0.02) => (p) => { const u = Math.hypot(p[0] - x, p[2] - z) - r + a, w = Math.abs(p[1] - (y0 + y1) / 2) - (y1 - y0) / 2 + a; return Math.min(Math.max(u, w), 0) + Math.hypot(Math.max(u, 0), Math.max(w, 0)) - a; };
const oeuf = (c, r) => (p) => { const q = [p[0] - c[0], p[1] - c[1], p[2] - c[2]], a = Math.hypot(q[0] / r[0], q[1] / r[1], q[2] / r[2]), b = Math.hypot(q[0] / r[0] ** 2, q[1] / r[1] ** 2, q[2] / r[2] ** 2); return (a * (a - 1)) / Math.max(b, 1e-4); };
const pave = (c, d, a = 0.02) => (p) => { const q = [0, 1, 2].map((i) => Math.abs(p[i] - c[i]) - d[i] + a); return Math.min(Math.max(...q), 0) + Math.hypot(...q.map((x) => Math.max(x, 0))) - a; };
const union = (...f) => (p) => { let m = 1e9; for (const g of f) { const d = g(p); if (d < m) m = d; } return m; };
const place = (f, [x, y, z], k = 1, a = 0) => { const c = Math.cos(a), s = Math.sin(a); return (p) => { const u = (p[0] - x) / k, v = (p[2] - z) / k; return f([c * u - s * v, (p[1] - y) / k, s * u + c * v]) * k; }; };

const COL = 1.31;
const caisse = oeuf([0, 0.375, 0], [0.29, 0.255, 0.11]);
const bras = (s) => union(tige([s * 0.22, 0.52, 0], [s * 0.38, 0.8, 0], 0.036), tige([s * 0.38, 0.8, 0], [s * 0.37, 1.05, 0], 0.034), tige([s * 0.37, 1.05, 0], [s * 0.31, COL, 0], 0.032), tige([s * 0.31, COL, 0], [s * 0.37, 1.395, 0], 0.032), tige([s * 0.37, 1.395, 0], [s * 0.445, COL, 0], 0.034));
const lyre = union(caisse, bras(1), bras(-1), tige([-0.46, 1.13, 0], [0.46, 1.13, 0], 0.026), pave([0, 0.06, 0], [0.2, 0.06, 0.115]));

// la même lyre, pleine et plus épaisse : ce que la toile sent quand elle la recouvre tout entière
const lyrePleine = union(caisse, pave([0, 0.68, 0], [0.33, 0.36, 0.075], 0.06), tige([-0.33, 0.8, 0], [-0.40, 1.36, 0], 0.075), tige([0.33, 0.8, 0], [0.40, 1.36, 0], 0.075), pave([0, 0.06, 0], [0.2, 0.06, 0.115]));

/* ---------- les voiles ---------- */
// objet : ce qui est dessous ; r : le rayon de la toile, ronde (ou demi : une toile rectangulaire) ; centre : au-dessus de quoi elle
// est lâchée ; boite : la grille ; toiles : plusieurs toiles dans la même grille ; tenir : les points accrochés
const amphore = (h) => union(cylindre(0, h - 0.1, h, 0, 0.1, 0.03), cylindre(0, h - 0.34, h - 0.05, 0, 0.068), oeuf([0, h * 0.5, 0], [0.245, h * 0.36, 0.235]), cylindre(0, 0, h * 0.35, 0, 0.13));
const buste = (h) => union(oeuf([0.012, h - 0.165, 0.03], [0.118, 0.165, 0.14]), cylindre(0, h - 0.45, h - 0.2, 0, 0.075), oeuf([0, h - 0.5, 0], [0.31, 0.125, 0.155]), oeuf([0, h - 0.62, 0.015], [0.235, 0.24, 0.15]), cylindre(0, 0, h - 0.6, 0, 0.17));
const banc = pave([0, -0.046, 0], [8, 0.046, 0.43], 0.01), mur = pave([0, 0, -0.86], [8, 6, 0.3]);
const [HM, ZM] = [4.15, 1.1];
const VOILES = {
  // l'ouverture : la lyre sur son socle, tout entière sous la toile
  ouverture: { objet: union(place(lyrePleine, [0, 0.72, 0], 1.16), cylindre(0, 0, 0.72, 0, 0.36), cylindre(0, -0.3, 0, 0, 1.26), cylindre(0, -0.3, -0.095, 0, 1.42)), sol: -0.19, r: 2.86, pas: 0.025, centre: [0, 2.6, 0], boite: [[-1.75, -0.2, -1.75], [1.75, 2.5, 1.75]], cellule: 0.0125, duree: 3 },
  // le site dévoilé : la toile a glissé vers la droite de l'écran, elle pend encore de son coin et coule jusqu'au sol. x, z depuis le milieu de l'écran, y depuis la marche
  ecran: { objet: union(pave([0, 1.025, 0], [1.08, 0.70, 0.032], 0.02), pave([0, 0.165, 0], [0.46, 0.165, 0.19]), cylindre(0, -0.3, 0, 0, 1.42), cylindre(0, -0.3, -0.07, 0, 1.58)), sol: -0.14, demi: [0.62, 1.62], pas: 0.0205, centre: [0, 0, 0], boite: [[0.25, -0.16, -0.95], [2.2, 1.95, 1.45]], cellule: 0.0115, duree: 2.6,
    pose: (x, z) => { const s = z + 0.62, pli = 0.045 * Math.sin(x * 31 + 1.2 * Math.sin(x * 6)), X = 1.02 + x * 0.56 + (s > 0 ? 0.10 * s : -0.12 * s); return Math.abs(s) < 0.05 ? [X, 1.75 + 0.02, s] : s > 0 ? [X, 1.77 - (s - 0.05), 0.075 + pli] : [X, 1.77 + (s + 0.05), -0.075 - pli]; }, tenir: (x, z) => Math.abs(z + 0.62) < 0.03 },
  // la réserve : trois formes sur un banc
  reserve: { boite: [[-3.45, -0.35, -0.55], [2.75, 1.55, 0.75]], cellule: 0.0108, toiles: [
    { objet: union(place(amphore(0.88), [-2.62, 0, 0]), banc, mur), r: 0.98, centre: [-2.62, 0.96, 0] }, { objet: union(place(buste(1.12), [-0.4, 0, 0]), banc, mur), r: 1.17, centre: [-0.4, 1.2, 0] },
    { objet: union(place(lyrePleine, [1.82, 0, 0], 1.0, 0.22), banc, mur), r: 1.47, centre: [1.82, 1.52, 0] }].map((t) => ({ ...t, champ: [[t.centre[0] - 1.6, -0.6, -0.75], [t.centre[0] + 1.6, 1.8, 1.6]], sol: -0.462, pas: 0.0165, duree: 2.4,
      pose: (x, z) => (z > -0.5 ? [t.centre[0] + x, t.centre[1], z] : [t.centre[0] + x, t.centre[1] - 0.5 - z, -0.5]) })) },
  // le voile glisse : accroché à une volute, il coule le long de la lyre, sur le socle, puis au sol
  glisse: { objet: union(place(lyre, [0, 0.94, 0], 1.38, 0.34), cylindre(0, 0, 0.94, 0, 0.47), cylindre(0, 0.86, 0.94, 0, 0.54), cylindre(0, 0.12, 0.24, 0, 0.55), cylindre(0, -0.3, 0.12, 0, 1.16)), sol: 0, r: 1.95, pas: 0.0235, centre: [1.55, 2.92, 0.62], boite: [[-1.3, -0.02, -1.1], [2.2, 3.0, 1.75]], cellule: 0.0125, duree: 3.4,
    tenir: (x, z) => Math.hypot(x + 1.0, z + 0.78) < 0.06 },
  // la lyre dévoilée : la toile, froncée, pend du massif jusqu'au sol. x depuis son milieu, z depuis la face du massif
  devoilee: { objet: union(pave([1.6, HM / 2, -ZM / 2], [3, HM / 2, ZM / 2]), pave([1.6, HM - 0.05, -ZM / 2], [3.1, 0.05, ZM / 2 + 0.112]), pave([1.6, 0.16, -ZM / 2], [3.08, 0.16, ZM / 2 + 0.09])), sol: 0, demi: [0.86, 2.37], pas: 0.0225, centre: [0, 0, 0], boite: [[-0.95, -0.02, -0.4], [0.95, 4.35, 1.25]], cellule: 0.0118, duree: 2.6, raideur: 0.03,
    pose: (x, z) => { const s = z + 2.37, pli = 0.062 * Math.sin(x * 34 + 1.3 * Math.sin(x * 5 + 1)), X = x * (0.40 + 0.05 * s); if (s < 0.42) return [X, HM + 0.075 + pli, -0.27 + s]; const y = HM + 0.05 - (s - 0.42); return y > 0.09 ? [X, y, 0.21 + pli] : [X, 0.09 + pli, 0.21 + 0.09 - y]; }, tenir: (x, z) => z < -2.34 || Math.abs(z + 1.95) < 0.012 },
};

/* ---------- la toile ---------- */
function tomber(v) {
  const { r, pas, centre, sol, ep = 0.012, duree, pose, tenir, vent } = v, n = Math.ceil((v.demi?.[0] ?? r) / pas), m = Math.ceil((v.demi?.[1] ?? r) / pas), W = 2 * n + 1, H = 2 * m + 1;
  const id = new Int32Array(W * H).fill(-1), P = []; let nb = 0;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = (i - n) * pas, z = (j - m) * pas; if (!v.demi && Math.hypot(x, z) > r) continue; id[j * W + i] = nb++; const q = pose ? pose(x, z) : [centre[0] + x, centre[1] + 0.004 * Math.sin(x * 7 + 1) * Math.sin(z * 6 + 2), centre[2] + z]; P.push(...q); }
  const p = Float64Array.from(P), o = Float64Array.from(P), tenu = new Uint8Array(nb);
  const A = [], B = [], L = [], S = [], lier = (a, b, l, s) => { if (a >= 0 && b >= 0) { A.push(a); B.push(b); L.push(l); S.push(s); } }, de = (i, j) => (i < 0 || j < 0 || i >= W || j >= H ? -1 : id[j * W + i]);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const a = de(i, j); if (a < 0) continue; if (tenir?.((i - n) * pas, (j - m) * pas)) tenu[a] = 1;
    lier(a, de(i + 1, j), pas, 1); lier(a, de(i, j + 1), pas, 1); lier(a, de(i + 1, j + 1), pas * Math.SQRT2, 0.35); lier(a, de(i - 1, j + 1), pas * Math.SQRT2, 0.35); lier(a, de(i + 2, j), pas * 2, v.raideur ?? 0.05); lier(a, de(i, j + 2), pas * 2, v.raideur ?? 0.05); lier(a, de(i + 4, j), pas * 4, (v.raideur ?? 0.05) * 0.5); lier(a, de(i, j + 4), pas * 4, (v.raideur ?? 0.05) * 0.5); }
  const a = Int32Array.from(A), b = Int32Array.from(B), l = Float64Array.from(L), s = Float64Array.from(S), nl = a.length;
  // la distance à l'objet, rangée une fois dans une grille grossière
  const [mn, mx] = v.champ ?? v.boite.map((c, k) => c.map((x) => x + (k ? 0.6 : -0.6))), g = 0.02, T = [0, 1, 2].map((k) => Math.ceil((mx[k] - mn[k]) / g) + 1), D = new Float32Array(T[0] * T[1] * T[2]);
  for (let z = 0, i = 0; z < T[2]; z++) for (let y = 0; y < T[1]; y++) for (let x = 0; x < T[0]; x++) D[i++] = v.objet([mn[0] + x * g, mn[1] + y * g, mn[2] + z * g]);
  const Y = T[0], Z = T[0] * T[1], lire = (x, y, z) => { const u = (x - mn[0]) / g, w = (y - mn[1]) / g, q = (z - mn[2]) / g; if (u < 0 || w < 0 || q < 0 || u >= T[0] - 1 || w >= T[1] - 1 || q >= T[2] - 1) return 1; const i = u | 0, j = w | 0, k = q | 0, fx = u - i, fy = w - j, fz = q - k, c = k * Z + j * Y + i; const e = (t) => (D[t] * (1 - fx) + D[t + 1] * fx) * (1 - fy) + (D[t + Y] * (1 - fx) + D[t + Y + 1] * fx) * fy; return e(c) * (1 - fz) + e(c + Z) * fz; };
  const h = 1 / 60 / 22, total = Math.round(duree / h), gh = -9.81 * h * h, seau = new Map();
  for (let t = 0; t < total; t++) {
    const k = t / total, frein = k > 0.8 ? 0.985 : v.air ?? 0.9985, tire = vent?.(t * h);
    for (let i = 0; i < nb; i++) { if (tenu[i]) continue; const e = i * 3; for (let c = 0; c < 3; c++) { let d = (p[e + c] - o[e + c]) * frein; d = borne(d, -0.012, 0.012); o[e + c] = p[e + c]; p[e + c] += d + (c === 1 ? gh : 0) + (tire ? tire[c] * h * h : 0); } }
    v.mener?.(p, t * h, { id: de, n, m, pas });
    for (let tour = 0; tour < 2; tour++) for (let q = 0; q < nl; q++) { const i = ((t + tour) & 1 ? nl - 1 - q : q), u = a[i] * 3, w = b[i] * 3, x = p[w] - p[u], y = p[w + 1] - p[u + 1], z = p[w + 2] - p[u + 2], d = Math.sqrt(x * x + y * y + z * z) || 1e-9, wa = tenu[a[i]] ? 0 : 1, wb = tenu[b[i]] ? 0 : 1, sw = wa + wb; if (!sw) continue; const f = (s[i] * (d - l[i])) / d / sw; p[u] += x * f * wa; p[u + 1] += y * f * wa; p[u + 2] += z * f * wa; p[w] -= x * f * wb; p[w + 1] -= y * f * wb; p[w + 2] -= z * f * wb; }
    // la toile ne se traverse pas elle-même : les points trop proches s'écartent
    if (t % 4 === 0 && v.soi !== false) { const c = pas * 0.95; seau.clear(); const cle = (x, y, z) => ((x + 512) << 20) | ((y + 512) << 10) | (z + 512); const suiv = new Int32Array(nb);
      for (let i = 0; i < nb; i++) { const q = cle(Math.floor(p[i * 3] / c), Math.floor(p[i * 3 + 1] / c), Math.floor(p[i * 3 + 2] / c)); const pr = seau.get(q); suiv[i] = pr === undefined ? -1 : pr; seau.set(q, i); }
      for (let i = 0; i < nb; i++) { const X = Math.floor(p[i * 3] / c), YY = Math.floor(p[i * 3 + 1] / c), ZZ = Math.floor(p[i * 3 + 2] / c); for (let d = 0; d < 14; d++) { const dx = d % 3 - 1, dy = Math.floor(d / 3) % 3 - 1, dz = Math.floor(d / 9) - 1; let j = seau.get(cle(X + dx, YY + dy, ZZ + dz)); for (; j !== undefined && j >= 0; j = suiv[j]) { if (j === i || (d === 13 && j > i)) continue; const x = p[j * 3] - p[i * 3], y = p[j * 3 + 1] - p[i * 3 + 1], z = p[j * 3 + 2] - p[i * 3 + 2], e2 = x * x + y * y + z * z; if (e2 >= c * c || e2 < 1e-12) continue; const e = Math.sqrt(e2), f = (0.3 * (c - e)) / e; if (!tenu[i]) { p[i * 3] -= x * f; p[i * 3 + 1] -= y * f; p[i * 3 + 2] -= z * f; } if (!tenu[j]) { p[j * 3] += x * f; p[j * 3 + 1] += y * f; p[j * 3 + 2] += z * f; } } } } }
    for (let i = 0; i < nb; i++) { if (tenu[i]) continue; const e = i * 3; const d = lire(p[e], p[e + 1], p[e + 2]); let touche = 0;
      if (d < ep) { const q = 0.008, gx = lire(p[e] + q, p[e + 1], p[e + 2]) - lire(p[e] - q, p[e + 1], p[e + 2]), gy = lire(p[e], p[e + 1] + q, p[e + 2]) - lire(p[e], p[e + 1] - q, p[e + 2]), gz = lire(p[e], p[e + 1], p[e + 2] + q) - lire(p[e], p[e + 1], p[e + 2] - q), gl = Math.hypot(gx, gy, gz) || 1, f = (ep - d) / gl; p[e] += gx * f; p[e + 1] += gy * f; p[e + 2] += gz * f; touche = v.frotte ?? 0.5; }
      if (p[e + 1] < sol + ep) { p[e + 1] = sol + ep; touche = Math.max(touche, 0.5); }
      if (touche) for (let c = 0; c < 3; c++) o[e + c] += (p[e + c] - o[e + c]) * touche; }
  }
  return { p, de, W, H, pas };
}

/* ---------- de la toile à la grille de distances ---------- */
function ranger(v, { p, de, W, H, pas }, grille) {
  for (let k = 0; k < 3; k++) { const q = p.slice(); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const a = de(i, j), v4 = [de(i - 1, j), de(i + 1, j), de(i, j - 1), de(i, j + 1)]; if (a < 0 || v4.some((x) => x < 0)) continue; for (let c = 0; c < 3; c++) p[a * 3 + c] = 0.5 * q[a * 3 + c] + 0.125 * v4.reduce((s, x) => s + q[x * 3 + c], 0); } } // les petites rides du calcul s'effacent, les plis restent
  const F = 3, w = (t) => [(1 - t) ** 3 / 6, (3 * t ** 3 - 6 * t * t + 4) / 6, (-3 * t ** 3 + 3 * t * t + 3 * t + 1) / 6, t ** 3 / 6]; // la toile, lissée et trois fois plus fine
  const W2 = (W - 1) * F + 1, H2 = (H - 1) * F + 1, fin = new Float32Array(W2 * H2 * 3).fill(NaN), n = (W - 1) / 2, m = (H - 1) / 2;
  for (let j = 0; j < H2; j++) for (let i = 0; i < W2; i++) { let gx = i / F, gz = j / F;
    if (!v.demi) { const X = gx - n, Z = gz - m, R = Math.hypot(X, Z), q = v.r / pas - 1.6; if (R > q + 1.5) continue; if (R > q) { gx = n + (X * q) / R; gz = m + (Z * q) / R; } } // au bord, chaque point rejoint l'ourlet : il est net
    const I = Math.min(Math.floor(gx), W - 2), J = Math.min(Math.floor(gz), H - 2), wu = w(gx - I), wv = w(gz - J); let x = 0, y = 0, z = 0, s = 0;
    for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) { const k = de(I + b - 1, J + a - 1); if (k < 0) continue; const f = wu[b] * wv[a]; x += p[k * 3] * f; y += p[k * 3 + 1] * f; z += p[k * 3 + 2] * f; s += f; } if (s < 0.5) continue; const e = (j * W2 + i) * 3; fin[e] = x / s; fin[e + 1] = y / s; fin[e + 2] = z / s; }
  const c = v.cellule, [mn, mx] = v.boite, T = [0, 1, 2].map((k) => Math.ceil((mx[k] - mn[k]) / c) + 1), D = grille ?? new Float32Array(T[0] * T[1] * T[2]).fill(9), bande = 3 * c;
  const tri = (a, b, d) => { const A = fin.subarray(a * 3, a * 3 + 3), B = fin.subarray(b * 3, b * 3 + 3), C = fin.subarray(d * 3, d * 3 + 3); if (A[0] !== A[0] || B[0] !== B[0] || C[0] !== C[0]) return;
    const lo = [0, 1, 2].map((k) => Math.max(0, Math.ceil((Math.min(A[k], B[k], C[k]) - bande - mn[k]) / c))), hi = [0, 1, 2].map((k) => Math.min(T[k] - 1, Math.floor((Math.max(A[k], B[k], C[k]) + bande - mn[k]) / c)));
    const abx = B[0] - A[0], aby = B[1] - A[1], abz = B[2] - A[2], acx = C[0] - A[0], acy = C[1] - A[1], acz = C[2] - A[2];
    for (let z = lo[2]; z <= hi[2]; z++) for (let y = lo[1]; y <= hi[1]; y++) for (let x = lo[0]; x <= hi[0]; x++) { const X = mn[0] + x * c, Y = mn[1] + y * c, Z = mn[2] + z * c;
      const apx = X - A[0], apy = Y - A[1], apz = Z - A[2], d1 = abx * apx + aby * apy + abz * apz, d2 = acx * apx + acy * apy + acz * apz; let s = 0, t = 0;
      const bpx = X - B[0], bpy = Y - B[1], bpz = Z - B[2], d3 = abx * bpx + aby * bpy + abz * bpz, d4 = acx * bpx + acy * bpy + acz * bpz, cpx = X - C[0], cpy = Y - C[1], cpz = Z - C[2], d5 = abx * cpx + aby * cpy + abz * cpz, d6 = acx * cpx + acy * cpy + acz * cpz, vc = d1 * d4 - d3 * d2, vb = d5 * d2 - d1 * d6, va = d3 * d6 - d5 * d4;
      if (d1 <= 0 && d2 <= 0) { /* A */ } else if (d3 >= 0 && d4 <= d3) s = 1; else if (vc <= 0 && d1 >= 0 && d3 <= 0) s = d1 / (d1 - d3); else if (d6 >= 0 && d5 <= d6) t = 1; else if (vb <= 0 && d2 >= 0 && d6 <= 0) t = d2 / (d2 - d6); else if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { t = (d4 - d3) / (d4 - d3 + d5 - d6); s = 1 - t; } else { const q = 1 / (va + vb + vc); s = vb * q; t = vc * q; }
      const dx = apx - abx * s - acx * t, dy = apy - aby * s - acy * t, dz = apz - abz * s - acz * t, d = Math.sqrt(dx * dx + dy * dy + dz * dz), i = (z * T[1] + y) * T[0] + x; if (d < D[i]) D[i] = d; } };
  for (let j = 0; j < H2 - 1; j++) for (let i = 0; i < W2 - 1; i++) { const a = j * W2 + i; tri(a, a + 1, a + W2); tri(a + 1, a + W2 + 1, a + W2); }
  if (v.suite) return D;
  // plus loin : une distance de proche en proche, pour avancer vite
  const [X, Y, Z] = T, pr = (i, j, d) => { if (D[j] + d < D[i]) D[i] = D[j] + d; }, k2 = c * 1.36, k1 = c * 0.96;
  for (let z = 0; z < Z; z++) for (let y = 0; y < Y; y++) for (let x = 0; x < X; x++) { const i = (z * Y + y) * X + x; if (D[i] < bande) continue; if (x) pr(i, i - 1, k1); if (y) { pr(i, i - X, k1); if (x) pr(i, i - X - 1, k2); if (x < X - 1) pr(i, i - X + 1, k2); } if (z) { pr(i, i - X * Y, k1); if (x) pr(i, i - X * Y - 1, k2); if (y) pr(i, i - X * Y - X, k2); if (x < X - 1) pr(i, i - X * Y + 1, k2); if (y < Y - 1) pr(i, i - X * Y + X, k2); } }
  for (let z = Z - 1; z >= 0; z--) for (let y = Y - 1; y >= 0; y--) for (let x = X - 1; x >= 0; x--) { const i = (z * Y + y) * X + x; if (D[i] < bande) continue; if (x < X - 1) pr(i, i + 1, k1); if (y < Y - 1) { pr(i, i + X, k1); if (x) pr(i, i + X - 1, k2); if (x < X - 1) pr(i, i + X + 1, k2); } if (z < Z - 1) { pr(i, i + X * Y, k1); if (x) pr(i, i + X * Y - 1, k2); if (y) pr(i, i + X * Y - X, k2); if (x < X - 1) pr(i, i + X * Y + 1, k2); if (y < Y - 1) pr(i, i + X * Y + X, k2); } }
  // un léger lissage de la grille : ni ride ni point sale dans le creux des plis
  for (const d of [1, X, X * Y]) { const q = D.slice(); for (let i = d; i < D.length - d; i++) D[i] = 0.25 * q[i - d] + 0.5 * q[i] + 0.25 * q[i + d]; }
  const M = mn.map((x, k) => x + (T[k] - 1) * c); return { boite: [mn, M], tailles: T, donnees: D };
}

const dossier = process.env.RENDU_CACHE || path.join(os.tmpdir(), 'elevora-voiles');
export function voile(nom, refaire) {
  const v = VOILES[nom]; if (!v) throw new Error('voile inconnu : ' + nom);
  const cle = createHash('sha1').update(fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').replace(/\r/g, '')).digest('hex').slice(0, 10), f = path.join(dossier, `${nom}-${cle}`);
  if (refaire || !fs.existsSync(f + '.bin')) {
    const t = Date.now(), l = v.toiles?.map((x) => ({ ...x, boite: v.boite, cellule: v.cellule })) ?? [v]; let r; l.forEach((x, i) => { r = ranger({ ...x, suite: i < l.length - 1 }, tomber(x), r); }); fs.mkdirSync(dossier, { recursive: true });
    fs.writeFileSync(f + '.json', JSON.stringify({ boite: r.boite, tailles: r.tailles })); fs.writeFileSync(f + '.bin', Buffer.from(r.donnees.buffer)); console.log('voile', nom, r.tailles.join('x'), Math.round((Date.now() - t) / 1000) + ' s');
  }
  const b = fs.readFileSync(f + '.bin'); return { ...JSON.parse(fs.readFileSync(f + '.json', 'utf8')), donnees: new Float32Array(b.buffer, b.byteOffset, b.length / 4) };
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) for (const n of (process.argv[2] ?? Object.keys(VOILES).join(',')).split(',')) voile(n, process.argv.includes('--refaire'));
