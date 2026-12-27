/*
 * Prépare les images des billes de l'entonnoir (page « Landing page ») : le décor sans ses billes framboise, au soleil puis à l'ombre, et une bille
 * seule, au soleil puis à l'ombre. Les poses viennent de lieux-services.mjs (tâches geste-billes-*), le dessin dans la page est dans billes-rendu.ts.
 *   node scripts/rendu/billes.mjs <dossier des images calculées>     écrit public/agence/gestes/billes-*.webp et components/agence/rangee/billes.json
 *   node scripts/rendu/billes.mjs --plan                             le plan seul (où est l'oeil, la zone), sans image
 */
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
import { BILLES, TACHES } from './lieux-services-taches.mjs';

const racine = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..'), dossier = process.argv[2], vers = path.join(racine, 'public/agence/gestes');
const t = TACHES['landing-entonnoir'], c = t.camera, r6 = (x) => Math.round(x * 1e6) / 1e6;
fs.writeFileSync(path.join(racine, 'components/agence/rangee/billes.json'), JSON.stringify({ zone: BILLES.zone, forme: r6((BILLES.zone[3] * t.hauteur) / (BILLES.zone[2] * t.largeur)), oeil: c.pos[1], recul: c.pos[2], demi: c.demi.map(r6), decalage: c.decalage.map(r6), mate: BILLES.mate, zoneMate: BILLES.zoneMate.map(r6) }) + '\n');
if (dossier && dossier !== '--plan') {
  const { sharp } = await import('./detachement.mjs'), lire = (n) => path.join(dossier, `geste-billes-${n}.png`);
  for (const n of ['soleil', 'ombre']) await sharp(lire(n)).removeAlpha().webp({ quality: 95, effort: 6, smartSubsample: true }).toFile(path.join(vers, `billes-${n}.webp`));
  // la bille seule, sans le grain du calcul : la lumière du soleil suit sa pente (loi d'une matière mate), celle du décor une courbe douce, toutes deux
  // ajustées sur les points calculés ; REFLET : la part du reflet rasant, plus faible au milieu des autres billes que pour cette bille seule en l'air
  const lin = (v) => -Math.log(Math.max(1 - (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4), 0.004)), dev = (x) => { const v = 1 - Math.exp(-Math.max(x, 0)); return v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055; };
  const norme = (v) => v.map((x) => x / Math.hypot(...v)), vect = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const V = norme([0, 1, 2].map((i) => c.pos[i] - BILLES.mate[i])), X = norme(vect([0, 1, 0], V)), Y = vect(V, X), L = norme([-0.4, 0.54, 0.74]), C = 128;
  const normale = (u, v) => { const k = Math.min(1, 0.995 / Math.max(Math.hypot(u, v), 1e-6)), a = u * k, b = v * k, w = Math.sqrt(1 - a * a - b * b); return [0, 1, 2].map((i) => a * X[i] + b * Y[i] + w * V[i]); };
  const base = (n, reflet = 1) => { const [x, y, z] = n, r = reflet * (1 - n[0] * V[0] - n[1] * V[1] - n[2] * V[2]) ** 4; return [1, x, y, z, x * y, y * z, z * x, x * x - y * y, 3 * z * z - 1, r, r * x, r * y]; }, N = 12, REFLET = 0.4, pente = (n) => Math.max(0, n[0] * L[0] + n[1] * L[1] + n[2] * L[2]);
  const [clair, sombre] = await Promise.all(['bille-soleil', 'bille-ombre'].map((n) => sharp(lire(n)).ensureAlpha().raw().toBuffer({ resolveWithObject: true })));
  const { width: l } = clair.info, points = []; for (let y = 0; y < l; y++) for (let x = 0; x < l; x++) { const i = (y * l + x) * 4; if (clair.data[i + 3] < 255 || sombre.data[i + 3] < 255) continue; const u = ((x + 0.5) / l * 2 - 1) * 0.0625 / 0.062, v = (1 - (y + 0.5) / l * 2) * 0.0625 / 0.062; if (Math.hypot(u, v) < 0.96) points.push([normale(u, v), i]); }
  const resoudre = (M) => { const n = M.length; for (let i = 0; i < n; i++) { let p = i; for (let k = i; k < n; k++) if (Math.abs(M[k][i]) > Math.abs(M[p][i])) p = k; [M[i], M[p]] = [M[p], M[i]]; for (let k = 0; k < n; k++) if (k !== i) { const f = M[k][i] / M[i][i]; for (let j = i; j <= n; j++) M[k][j] -= f * M[i][j]; } } return M.map((r, i) => r[n] / r[i]); };
  const ciel = [], astre = []; for (let j = 0; j < 3; j++) { const M = Array.from({ length: N }, () => new Array(N + 1).fill(0)); let h = 0, b = 0;
    for (const [n, i] of points) { const o = lin(sombre.data[i + j] / 255), B = base(n), p = pente(n); for (let a = 0; a < N; a++) { for (let e = 0; e < N; e++) M[a][e] += B[a] * B[e]; M[a][N] += B[a] * o; } h += p * (lin(clair.data[i + j] / 255) - o); b += p * p; } ciel.push(resoudre(M)); astre.push(h / b); }
  const s = Buffer.alloc(C * 2 * C * 3); for (let y = 0; y < C; y++) for (let x = 0; x < C; x++) { const n = normale((x + 0.5) / C * 2 - 1, 1 - (y + 0.5) / C * 2), B = base(n, REFLET), p = pente(n);
    for (let j = 0; j < 3; j++) { const o = Math.max(0.004, B.reduce((t, b, a) => t + b * ciel[j][a], 0)); s[(y * C * 2 + x) * 3 + j] = Math.round(dev(o + astre[j] * p) * 255); s[(y * C * 2 + x + C) * 3 + j] = Math.round(dev(o) * 255); } }
  await sharp(s, { raw: { width: C * 2, height: C, channels: 3 } }).webp({ quality: 96, effort: 6 }).toFile(path.join(vers, 'billes-mate.webp'));
  console.log('soleil sur la bille', astre.map((x) => x.toFixed(3)).join(' '));
  for (const n of ['soleil', 'ombre', 'mate']) console.log(`billes-${n}.webp`, Math.round(fs.statSync(path.join(vers, `billes-${n}.webp`)).size / 1024) + ' Ko');
}
