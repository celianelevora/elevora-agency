/*
 * Met une photo à la place d'un rendu de l'accueil, sans toucher au code (voir IMAGES-A-GENERER.md).
 *   node scripts/rendu/poser.mjs <emplacement> <fichier>
 * Emplacements : temple-nuit, temple-aube (PNG à fond transparent), ciel-nuit, ciel-aube, ciel-nuit-debout,
 * ciel-aube-debout, statue (la statue et son piédestal, PNG à fond transparent), colonne. Puis reconstruire le site. Git garde l'image d'avant.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { deriver } from './derive.mjs';

const sharp = createRequire(import.meta.url)('sharp');
const racine = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const chez = (f) => path.join(racine, f);
const T = 'public/agence/temple/';
const EMPLACEMENTS = {
  'temple-nuit': [T + 'temple-nuit.webp', 3840, 2160],
  'temple-aube': [T + 'temple-aube.webp', 3840, 2160],
  'ciel-nuit': [T + 'ciel-nuit.webp', 1920, 1080],
  'ciel-aube': [T + 'ciel-aube.webp', 1920, 1080],
  'ciel-nuit-debout': [T + 'ciel-nuit-debout.webp', 780, 1688],
  'ciel-aube-debout': [T + 'ciel-aube-debout.webp', 780, 1688],
  statue: [T + 'victoire.webp', 1800, 2000],
  colonne: ['public/agence/colonnade.webp', 2200, 900],
};
const [nom, source] = process.argv.slice(2);
if (!EMPLACEMENTS[nom] || !source) { console.log('node scripts/rendu/poser.mjs <' + Object.keys(EMPLACEMENTS).join('|') + '> <fichier>'); process.exit(1); }
const [vers, l, h] = EMPLACEMENTS[nom];
const image = await sharp(source).resize(l, h, { fit: 'cover' }).webp({ quality: 86, alphaQuality: 94, effort: 5 }).toBuffer();
fs.writeFileSync(chez(vers), image);
await deriver(nom, chez(vers), 84);
if (nom === 'statue') await sharp(image).resize(900).webp({ quality: 84, alphaQuality: 92 }).toFile(chez(T + 'victoire-petit.webp'));
if (nom === 'temple-nuit') {
  // les deux vues rapprochées de l'entrée, découpées dans la même photo (mêmes cadrages que rendre.mjs)
  for (const [cible, u, v, d, L, H] of [['temple-pres', 0.33, 0, 0.34, 2560, 1440], ['temple-mur', 0.44, 0.089, 0.12, 1920, 1080]]) {
    await sharp(image).extract({ left: Math.round(u * l), top: Math.round(v * h), width: Math.round(d * l), height: Math.round(d * h) }).resize(L, H).webp({ quality: 84, alphaQuality: 92 }).toFile(chez(T + cible + '.webp'));
  }
}
const reglages = chez('components/agence-accueil/images.json');
const choix = JSON.parse(fs.readFileSync(reglages, 'utf8'));
if (nom.startsWith('ciel')) choix.cielVivant = false;
fs.writeFileSync(reglages, JSON.stringify(choix, null, 2) + '\n');
console.log(nom, '->', vers, l + 'x' + h, JSON.stringify(choix));
