/*
 * La statue ailée de la partie « pour qui » : la figure détourée (scripts/rendu/sources, reprise du portfolio
 * d'Elevora), étalonnée à la lumière du matin, posée sur le piédestal calculé par traceur.js (tâche « parvis »).
 *   node scripts/rendu/rendre.mjs parvis   puis   node scripts/rendu/victoire.mjs
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const sharp = createRequire(import.meta.url)('sharp');
const ici = path.dirname(fileURLToPath(import.meta.url));
const source = (f) => path.join(ici, 'sources', f);
const vers = (f) => path.join(ici, '..', '..', 'public', 'agence', 'temple', f);

// du creux (bleu-violet) à la crête (crème) : les ombres prennent le ciel, les lumières le soleil bas
const RAMPE = [[0, 56, 48, 70], [0.28, 118, 98, 108], [0.55, 190, 162, 138], [0.78, 240, 212, 176], [1, 255, 244, 218]];
function teinte(v) {
  let i = 0;
  while (i < RAMPE.length - 2 && v > RAMPE[i + 1][0]) i++;
  const a = RAMPE[i], b = RAMPE[i + 1], t = Math.min(1, Math.max(0, (v - a[0]) / (b[0] - a[0])));
  return [1, 2, 3].map((k) => a[k] + (b[k] - a[k]) * t);
}

const corps = await sharp(source('figure-corps.webp')).png().toBuffer();
const ailes = await sharp(source('figure-ailes.webp')).png().toBuffer();
const { data, info } = await sharp({ create: { width: 1440, height: 1656, channels: 4, background: '#00000000' } })
  .composite([{ input: ailes }, { input: corps }]).raw().toBuffer({ resolveWithObject: true });
const { width: l, height: h } = info;
const alpha = Buffer.alloc(l * h);
for (let i = 0; i < l * h; i++) alpha[i] = data[i * 4 + 3];
for (let y = 0; y < h; y++) for (let x = 0; x < l; x++) {
  const i = y * l + x, p = i * 4;
  // le liseré clair du détourage : on rogne d'un pixel
  let a = alpha[i];
  if (a && x && y && x < l - 1 && y < h - 1) a = Math.min(a, alpha[i - 1], alpha[i + 1], alpha[i - l], alpha[i + l]);
  // sous cette ligne, le piédestal remplace le rocher d'origine
  data[p + 3] = y > 1474 ? 0 : a;
  const lum = (0.33 * data[p] + 0.45 * data[p + 1] + 0.22 * data[p + 2]) / 255;
  const c = teinte(lum ** 0.95);
  // le soleil vient de droite
  const jour = 1 + 0.08 * (x / l - 0.5);
  for (let k = 0; k < 3; k++) data[p + k] = Math.min(255, c[k] * jour);
}
const statue = await sharp(data, { raw: info }).resize({ height: 1500 }).png().toBuffer();
const image = await sharp(source('parvis.webp')).composite([{ input: statue, left: 340, top: 60 }]).png().toBuffer();
for (const [nom, largeur] of [['victoire.webp', 1800], ['victoire-petit.webp', 900]]) {
  await sharp(image).resize(largeur).webp({ quality: 84, alphaQuality: 92, effort: 5 }).toFile(vers(nom));
}
console.log('victoire.webp');
