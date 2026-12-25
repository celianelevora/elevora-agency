/**
 * Le mur de marbre bleu nuit des promesses : bruit déformé, veines fines, quelques éclats roses et bleus très faibles.
 * Sortie : public/agence/marbre-nuit.webp. Lancer : node scripts/rendu/marbre.mjs
 */
import sharp from 'sharp';

const L = 2048, H = 1200;
const alea = (x, y, g) => {
  let h = (x * 374761393 + y * 668265263 + g * 982451653) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
const doux = (t) => t * t * (3 - 2 * t);
const bruit = (x, y, g) => {
  const i = Math.floor(x), j = Math.floor(y), u = doux(x - i), v = doux(y - j);
  const a = alea(i, j, g), b = alea(i + 1, j, g), c = alea(i, j + 1, g), d = alea(i + 1, j + 1, g);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};
const nuage = (x, y, g, n = 5) => {
  let s = 0, a = 0.5, f = 1;
  for (let k = 0; k < n; k++) {
    s += a * bruit(x * f, y * f, g + k);
    a *= 0.5;
    f *= 2.03;
  }
  return s;
};
const veine = (v, finesse) => Math.pow(1 - Math.min(1, Math.abs(v - 0.5) * 2), finesse);

const data = Buffer.alloc(L * H * 3);
for (let y = 0; y < H; y++)
  for (let x = 0; x < L; x++) {
    // les veines de la pierre suivent toutes la même pente : longues le long du lit, serrées en travers
    const px = x / 420, py = y / 420;
    const a = px * 0.87 + py * 0.5, b = py * 0.87 - px * 0.5;
    const dx = nuage(px, py, 1) - 0.5, dy = nuage(px + 5.2, py + 1.3, 9) - 0.5;
    const fond = nuage(a * 0.7 + dx, b * 2.1 + dy, 17);
    const lit = nuage(a * 0.42 + dx * 0.5, b * 1.5 + dy * 0.9, 23);
    const masque = doux(Math.min(1, Math.max(0, (nuage(a * 0.6, b, 41) - 0.3) * 2.4)));
    // une coulée large et laiteuse, son cœur fin, puis de petits filets
    const trait = veine(lit, 5) * masque * 0.2 + veine(lit, 22) * (0.25 + 0.75 * masque) * 0.22
      + veine(nuage(a * 1.1 + dx * 0.7, b * 3.4 + dy * 1.2, 31), 30) * masque * 0.12;
    const teinte = nuage(px * 0.6, py * 0.6, 57);
    const grain = (alea(x, y, 3) - 0.5) * 3;
    const ombre = (fond - 0.5) * 34;
    const i = (y * L + x) * 3;
    data[i] = Math.max(0, Math.min(255, 13 + ombre * 0.55 + trait * (teinte > 0.52 ? 80 : 56) + grain));
    data[i + 1] = Math.max(0, Math.min(255, 19 + ombre * 0.7 + trait * 70 + grain));
    data[i + 2] = Math.max(0, Math.min(255, 47 + ombre * 1.35 + trait * 112 + grain));
  }
const f = await sharp(data, { raw: { width: L, height: H, channels: 3 } }).webp({ quality: 74 }).toFile('public/agence/marbre-nuit.webp');
console.log('marbre', f.size);
