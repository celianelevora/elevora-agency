/*
 * La statue ailée de la partie « pour qui », posée sur le piédestal calculé par traceur.js (tâche « parvis ») et
 * étalonnée à la lumière du matin.
 * La matière vient de l'image d'origine du portfolio d'Elevora (figure-origine.webp : le marbre et ses veines, sans
 * les traits durcis du détourage animé) ; le détourage vient de ses deux calques (figure-corps, figure-ailes).
 *   node scripts/rendu/rendre.mjs parvis   puis   node scripts/rendu/victoire.mjs
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const sharp = createRequire(import.meta.url)('sharp');
const ici = path.dirname(fileURLToPath(import.meta.url));
const source = (f) => path.join(ici, 'sources', f);
const vers = (f) => path.join(ici, '..', '..', 'public', 'agence', 'temple', f);
const l = 1440, h = 1656;

// du creux (bleu-violet, la couleur du ciel) à la crête (crème, le soleil bas)
const RAMPE = [[0, 62, 50, 68], [0.3, 124, 106, 108], [0.58, 196, 170, 144], [0.82, 243, 218, 182], [1, 255, 246, 222]];
function teinte(v) {
  let i = 0;
  while (i < RAMPE.length - 2 && v > RAMPE[i + 1][0]) i++;
  const a = RAMPE[i], b = RAMPE[i + 1], t = Math.min(1, Math.max(0, (v - a[0]) / (b[0] - a[0])));
  return [1, 2, 3].map((k) => a[k] + (b[k] - a[k]) * t);
}
const gris = (d, p) => (0.3 * d[p] + 0.52 * d[p + 1] + 0.18 * d[p + 2]) / 255;
const brut = (s) => s.raw().toBuffer({ resolveWithObject: true });

const calques = await sharp({ create: { width: l, height: h, channels: 4, background: '#00000000' } })
  .composite([{ input: source('figure-ailes.webp') }, { input: source('figure-corps.webp') }]).png().toBuffer();
const { data: decoupe } = await brut(sharp(calques));
const alpha = Buffer.alloc(l * h);
for (let i = 0; i < l * h; i++) alpha[i] = decoupe[i * 4 + 3];
const { data: marbre, info } = await brut(sharp(source('figure-origine.webp')).resize(l, h, { kernel: 'lanczos3' }).sharpen({ sigma: 1.3, m1: 0.5, m2: 1 }).removeAlpha());
const masque = (x, y) => (x < 0 || y < 0 || x >= l || y >= h ? 0 : alpha[y * l + x]);
/** La clarté de la pierre un peu plus à l’intérieur, pour les points du bord. */
function dedans(x, y) {
  let somme = 0, n = 0;
  for (const [dx, dy] of [[14, 0], [-14, 0], [0, 14], [0, -14], [10, 10], [-10, 10], [10, -10], [-10, -10]]) {
    const u = x + dx, v = y + dy;
    if (masque(u, v) > 250 && masque(u + Math.sign(dx) * 6, v + Math.sign(dy) * 6) > 250) { somme += gris(marbre, (v * l + u) * info.channels); n++; }
  }
  return n ? somme / n : 0.6;
}

const data = Buffer.alloc(l * h * 4);
for (let y = 0; y < h; y++) for (let x = 0; x < l; x++) {
  const i = y * l + x, p = i * 4;
  // le liseré du détourage : on rogne de deux pixels
  const a = alpha[i] ? Math.min(alpha[i], masque(x - 2, y), masque(x + 2, y), masque(x, y - 2), masque(x, y + 2)) : 0;
  // au bord, l'image d'origine a le blanc de l'arche derrière elle : on garde la plus sombre des deux matières
  const bord = a && Math.min(masque(x - 10, y), masque(x + 10, y), masque(x, y - 10), masque(x, y + 10)) < 200;
  let lum = gris(marbre, i * info.channels);
  if (bord) lum = Math.min(lum, gris(decoupe, p) + 0.06, dedans(x, y) + 0.04);
  lum = Math.min(1, Math.max(0, (lum - 0.56) * 1.3 + 0.55));
  const c = teinte(lum);
  // le soleil vient de droite et un peu d'en haut : un liseré chaud sur les arêtes qui lui font face
  const rasant = a ? Math.max(0, a - masque(x + 9, y - 4)) / 255 : 0;
  const jour = 1 + 0.1 * (x / l - 0.55);
  data[p] = Math.min(255, c[0] * jour + 64 * rasant);
  data[p + 1] = Math.min(255, c[1] * jour + 44 * rasant);
  data[p + 2] = Math.min(255, c[2] * jour + 14 * rasant);
  // sous cette ligne, le piédestal remplace le rocher d'origine
  // les franges à moitié transparentes laissaient voir le ciel autour de la pierre : le bord est tranché
  data[p + 3] = y > 1474 ? 0 : Math.min(255, Math.max(0, (a - 110) * 2.1));
}
const statue = await sharp(data, { raw: { width: l, height: h, channels: 4 } }).resize({ height: 1500 }).png().toBuffer();
const image = await sharp(source('parvis.webp')).composite([{ input: statue, left: 340, top: 60 }]).png().toBuffer();
for (const [nom, largeur] of [['victoire.webp', 1800], ['victoire-petit.webp', 900]]) {
  await sharp(image).resize(largeur).webp({ quality: 86, alphaQuality: 92, effort: 5 }).toFile(vers(nom));
}
console.log('victoire.webp');
