/*
 * Détache les blocs d'une rangée (RANGS, lieux-services-taches.mjs) pour qu'ils puissent grandir au survol sans image floue ni bord visible.
 *   node scripts/rendu/pieces-mobiles.mjs cadrer   <dossier> <rangée>   depuis des épreuves « -nu », « -N-plein », « -N-seul » : la zone de chaque bloc
 *   node scripts/rendu/pieces-mobiles.mjs detacher <dossier> <rangée>   depuis « -N-plein », « -vide », « -seul » : l'image de chaque bloc et sa place
 * Rien n'est retouché : ce que le bloc change à la console vide (son ombre, son reflet) est calculé, point par point, comme un voile
 * transparent ; posé sur la console vide, le bloc redonne l'image d'origine. « detacher » mesure l'écart.
 */
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
import { RANGS } from './lieux-services-taches.mjs';

const ici = path.dirname(fileURLToPath(import.meta.url)), racine = path.join(ici, '..', '..'), sharp = createRequire(process.env.RENDU_MODULES || import.meta.url)('sharp');
const [, , action, dossier, nom] = process.argv, combien = RANGS[nom];
if (!combien || !['cadrer', 'detacher'].includes(action)) { console.log('rangées :', Object.keys(RANGS).join(', ')); process.exit(1); }
const lire = async (f, k = 4) => { let i = sharp(path.join(dossier, f + '.png')); i = k === 4 ? i.ensureAlpha() : i.removeAlpha(); const { data, info } = await i.raw().toBuffer({ resolveWithObject: true }); return { d: data, L: info.width, H: info.height }; };
const flou = async ({ d, L, H }, s) => (await sharp(d, { raw: { width: L, height: H, channels: 3 } }).blur(s).raw().toBuffer());
const cherche = (L, H, dedans) => { let x0 = L, x1 = 0, y0 = H, y1 = 0; for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) if (dedans(y * L + x)) { x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1); } return [x0 / L, y0 / H, x1 / L, y1 / H]; };
const ecrire = (f, cle, v) => { const o = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {}; o[cle] = v; fs.writeFileSync(f, JSON.stringify(o, null, 1).replace(/\[\s+([^[\]{}]*?)\s+\]/g, (m, x) => '[' + x.replace(/\s+/g, ' ') + ']') + '\n'); };
const r5 = (x) => Math.round(x * 1e5) / 1e5;

if (action === 'cadrer') {
  const vide = await lire(nom + '-nu', 3), V = await flou(vide, 3), zones = [];
  for (let i = 1; i <= combien; i++) {
    const plein = await lire(`${nom}-${i}-plein`, 3), P = await flou(plein, 3), seul = await lire(`${nom}-${i}-seul`), { L, H } = plein;
    // l'objet et tout ce qu'il assombrit ou éclaire ; les ombres très pâles au loin se fondent d'elles-mêmes
    const o = cherche(L, H, (k) => seul.d[k * 4 + 3] > 40), z = cherche(L, H, (k) => seul.d[k * 4 + 3] > 40 || Math.abs(P[k * 3] - V[k * 3]) + Math.abs(P[k * 3 + 1] - V[k * 3 + 1]) + Math.abs(P[k * 3 + 2] - V[k * 3 + 2]) > 14);
    const x0 = Math.max(0, z[0] - 0.012), x1 = Math.min(1, z[2] + 0.012), y0 = Math.max(0, z[1] - 0.02), y1 = Math.min(1, z[3] + 0.015);
    zones.push([r5(x0), r5(y0), r5(x1 - x0), r5(y1 - y0)]); console.log(nom, i, 'objet', o.map((x) => x.toFixed(3)).join(' '), 'zone', zones.at(-1).join(' '));
  }
  ecrire(path.join(ici, 'zones-rangees.json'), nom, zones);
} else {
  const zones = JSON.parse(fs.readFileSync(path.join(ici, 'zones-rangees.json'), 'utf8'))[nom], places = [], vers = path.join(racine, 'public/agence/rangees'); fs.mkdirSync(vers, { recursive: true });
  for (let i = 1; i <= combien; i++) {
    const plein = await lire(`${nom}-${i}-plein`, 3), vide = await lire(`${nom}-${i}-vide`, 3), seul = await lire(`${nom}-${i}-seul`), { L, H } = plein, N = L * H;
    // 1. le voile (ombre, reflet), hors de l'objet : moyenne des voisins qui ne sont pas l'objet, pour que le grain du calcul ne compte pas
    const libre = new Uint8Array(N * 3); for (let k = 0; k < N; k++) libre[k * 3] = libre[k * 3 + 1] = libre[k * 3 + 2] = seul.d[k * 4 + 3] < 3 ? 255 : 0;
    const masque = (s) => { const b = Buffer.alloc(N * 3); for (let k = 0; k < N * 3; k++) b[k] = libre[k] ? s.d[k] : 0; return { d: b, L, H }; };
    const poids = [], cumul = []; for (const s of [1.6, 6]) { poids.push(await flou({ d: Buffer.from(libre), L, H }, s)); cumul.push([await flou(masque(plein), s), await flou(masque(vide), s)]); }
    const o = cherche(L, H, (k) => seul.d[k * 4 + 3] > 40), pied = o[3] * H, traine = 0.012 * (H / zones[i - 1][3]); // sous le pied de l'objet, le reflet s'arrête vite : agrandi, il quitterait sa marche
    const sortie = Buffer.alloc(N * 4); let ecart = 0, nb = 0, pire = 0;
    for (let k = 0; k < N; k++) {
      const ao = seul.d[k * 4 + 3] / 255, n = poids[0][k * 3] > 60 ? 0 : 1, w = poids[n][k * 3]; let a = 0; const c = [0, 0, 0];
      if (ao < 0.995 && w > 8) {
        const P = [0, 1, 2].map((j) => (cumul[n][0][k * 3 + j] / w) * 255), V = [0, 1, 2].map((j) => (cumul[n][1][k * 3 + j] / w) * 255);
        for (let j = 0; j < 3; j++) a = Math.max(a, P[j] < V[j] ? 1 - P[j] / Math.max(V[j], 1) : (P[j] - V[j]) / Math.max(255 - V[j], 1));
        const doux = Math.min(1, Math.max(0, (a - 0.008) / 0.02)), x = k % L, y = (k / L) | 0, bord = Math.min(1, Math.min(x, L - 1 - x, y, H - 1 - y) / (0.03 * L)); // le grain n'est pas une ombre ; au bord de la zone, l'ombre finit de se fondre
        if (a > 0.001) for (let j = 0; j < 3; j++) c[j] = Math.min(255, Math.max(0, (P[j] - (1 - a) * V[j]) / a)); a *= doux * doux * (3 - 2 * doux) * bord * Math.min(1, Math.max(0, 1 - (y - pied - traine * 0.5) / traine));
      }
      // 2. l'objet par-dessus
      const A = ao + (1 - ao) * a; for (let j = 0; j < 3; j++) sortie[k * 4 + j] = A > 0 ? Math.round((seul.d[k * 4 + j] * ao + c[j] * a * (1 - ao)) / A) : 0; sortie[k * 4 + 3] = Math.round(A * 255);
      const e = Math.max(...[0, 1, 2].map((j) => Math.abs(sortie[k * 4 + j] * A + vide.d[k * 3 + j] * (1 - A) - plein.d[k * 3 + j]))); ecart += e; nb++; if (e > pire) pire = e;
    }
    const image = sharp(sortie, { raw: { width: L, height: H, channels: 4 } }), [zx, zy, zl, zh] = zones[i - 1], poidsKo = [];
    for (const [s, k] of [['', 1], ['-moyen', 0.5]]) { const f = path.join(vers, `${nom}-${i}${s}.webp`); const r = await image.clone().resize(Math.round(L * k)).webp({ quality: k === 1 ? 84 : 86, alphaQuality: 70, effort: 6, smartSubsample: true }).toFile(f); poidsKo.push(Math.round(r.size / 1024)); }
    places.push({ zone: [zx, zy, zl, zh], objet: [zx + o[0] * zl, zy + o[1] * zh, zx + o[2] * zl, zy + o[3] * zh].map(r5), taille: [L, H] });
    console.log(nom, i, `${L}x${H}`, 'écart moyen', (ecart / nb).toFixed(2), 'pire', Math.round(pire), 'poids', poidsKo.join(' et ') + ' Ko');
  }
  fs.mkdirSync(path.join(racine, 'components/agence/rangee'), { recursive: true }); ecrire(path.join(racine, 'components/agence/rangee/places.json'), nom, places);
}
