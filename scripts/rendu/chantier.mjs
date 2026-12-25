/*
 * Assemble les images du chantier de la colonne, à partir des rendus de scripts/rendu/sources/chantier :
 * les états (grands et petits), le tambour qui attend (découpé là où il change quelque chose), les pièces qui volent
 * (découpées au plus près) et l'image fixe de repli.
 *   node scripts/rendu/rendre.mjs chantier-0,chantier-1,...   puis   node scripts/rendu/chantier.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const sharp = createRequire(import.meta.url)('sharp');
const ici = path.dirname(fileURLToPath(import.meta.url));
const source = (n) => path.join(ici, 'sources', 'chantier', n + '.png');
const temple = path.join(ici, '..', '..', 'public', 'agence', 'temple');
const dossier = path.join(temple, 'chantier');
fs.mkdirSync(dossier, { recursive: true });
const webp = { quality: 82, alphaQuality: 92, effort: 5 };
const brut = (f) => sharp(f).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const pieces = {};

for (let i = 0; i <= 8; i++) {
  await sharp(source(String(i))).webp(webp).toFile(path.join(dossier, `etat-${i}.webp`));
  await sharp(source(String(i))).resize(1600).webp(webp).toFile(path.join(dossier, `etat-${i}-petit.webp`));
}

/** Découpe une image selon son rectangle utile et note la place du morceau, en parts d'image. */
async function decouper(nom, data, l, h) {
  let x0 = l, y0 = h, x1 = 0, y1 = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < l; x++) {
    if (data[(y * l + x) * 4 + 3] < 8) continue;
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
  }
  if (x1 <= x0) throw new Error(nom + ' : image vide');
  const [w, t] = [x1 - x0 + 1, y1 - y0 + 1];
  await sharp(data, { raw: { width: l, height: h, channels: 4 } }).extract({ left: x0, top: y0, width: w, height: t }).webp(webp).toFile(path.join(dossier, nom + '.webp'));
  pieces[nom] = [x0 / l, y0 / h, w / l, t / h].map((v) => Math.round(v * 1e5) / 1e5);
}

for (let j = 0; j <= 4; j++) {
  const { data, info } = await brut(source('piece-' + j));
  await decouper('piece-' + j, data, info.width, info.height);
}

{ // le tambour qui attend : la différence entre le chantier avec et sans lui, ombre comprise, aux bords fondus
  const { data: avec, info } = await brut(source('attente'));
  const { data: sans } = await brut(source('2'));
  const { width: l, height: h } = info;
  const change = Buffer.alloc(l * h);
  for (let i = 0; i < l * h; i++) {
    const p = i * 4;
    const ecart = Math.abs(avec[p] - sans[p]) + Math.abs(avec[p + 1] - sans[p + 1]) + Math.abs(avec[p + 2] - sans[p + 2]) + Math.abs(avec[p + 3] - sans[p + 3]);
    change[i] = ecart > 78 ? 255 : 0;
  }
  // on élargit la zone, puis on la fond : le bruit isolé du calcul disparaît
  const { data: large } = await sharp(change, { raw: { width: l, height: h, channels: 1 } }).median(5).blur(5).linear(6, -120).blur(4).raw().toBuffer({ resolveWithObject: true });
  const canaux = large.length / (l * h);
  const morceau = Buffer.from(avec);
  for (let i = 0; i < l * h; i++) morceau[i * 4 + 3] = Math.round((avec[i * 4 + 3] * large[i * canaux]) / 255);
  await decouper('attente', morceau, l, h);
}

{ // l'image fixe (sans script, économie de données) : la colonne achevée sur son ciel
  const l = 1600, h = 900;
  const ciel = await sharp(path.join(temple, 'ciel-aube.webp')).resize(l, h, { fit: 'cover' }).toBuffer();
  const banc = await sharp(path.join(temple, 'banc-aube-1920.webp')).resize(Math.round(l * 1.4)).extract({ left: Math.round(l * 0.2), top: 0, width: l, height: Math.round(h * 0.17) }).toBuffer();
  const couche = await sharp(source('8')).resize(l, h).png().toBuffer();
  await sharp(ciel).composite([{ input: couche }, { input: banc, left: 0, top: h - Math.round(h * 0.17) }]).webp({ quality: 80, effort: 5 }).toFile(path.join(dossier, 'fin.webp'));
}

fs.writeFileSync(path.join(ici, '..', '..', 'components', 'agence-accueil', 'chantier-pieces.json'), JSON.stringify(pieces, null, 2) + '\n');
console.log('chantier : ' + Object.keys(pieces).join(', '));
