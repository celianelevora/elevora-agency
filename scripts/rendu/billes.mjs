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
  // la bille seule : le bord, à moitié transparent, reprend la couleur d'un peu plus au centre
  const mates = []; for (const n of ['bille-soleil', 'bille-ombre']) { const { data: d, info: { width: l, height: h } } = await sharp(lire(n)).ensureAlpha().raw().toBuffer({ resolveWithObject: true }), s = Buffer.alloc(l * h * 3);
    for (let y = 0; y < h; y++) for (let x = 0; x < l; x++) { const u = x - (l - 1) / 2, v = y - (h - 1) / 2, a = Math.hypot(u / l, v / h) * 2, k = a > 0.93 ? 0.93 / a : 1, i = (Math.round(v * k + (h - 1) / 2) * l + Math.round(u * k + (l - 1) / 2)) * 4; for (let j = 0; j < 3; j++) s[(y * l + x) * 3 + j] = d[i + j]; }
    mates.push({ input: await sharp(s, { raw: { width: l, height: h, channels: 3 } }).png().toBuffer(), left: mates.length * l, top: 0, l, h }); }
  await sharp({ create: { width: mates[0].l * 2, height: mates[0].h, channels: 3, background: '#000' } }).composite(mates.map(({ input, left, top }) => ({ input, left, top }))).webp({ quality: 96, effort: 6 }).toFile(path.join(vers, 'billes-mate.webp'));
  for (const n of ['soleil', 'ombre', 'mate']) console.log(`billes-${n}.webp`, Math.round(fs.statSync(path.join(vers, `billes-${n}.webp`)).size / 1024) + ' Ko');
}
