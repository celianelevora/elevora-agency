/*
 * Calcule les images du site avec traceur.js, sur la puce graphique de ce PC, dans un Chrome sans fenêtre.
 *   node scripts/rendu/rendre.mjs <tache>[,<tache>] [--apercu]
 * --apercu : petite taille et peu de passages, pour juger un cadrage. Le site doit tourner (polices de la fiche).
 * Variables : RENDU_BASE (adresse du site), PLAYWRIGHT_CORE (dossier du paquet playwright-core), RENDU_SORTIE.
 */
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

const ici = path.dirname(fileURLToPath(import.meta.url));
const racine = path.join(ici, '..', '..');
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const sharp = require('sharp');

const norme = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); };
const croix = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
function viser(pos, cible, fovV, rapport) {
  const avant = norme(cible.map((x, i) => x - pos[i])), droite = norme(croix(avant, [0, 1, 0])), haut = croix(droite, avant);
  const h = Math.tan((fovV * Math.PI) / 360);
  return { pos, avant, droite, haut, demi: [h * rapport, h] };
}
const CLOCHE = viser([0, 2.15, 8.1], [0, 1.0, 0], 26.4, 1);
// façade vue de loin (verticales droites) : 27 m de large à l'aplomb des colonnes, le seuil à 60 % de la hauteur
const TEMPLE = (rapport) => ({ pos: [0, 1.2, 40], avant: [0, 0, -1], droite: [1, 0, 0], haut: [0, 1, 0], demi: [13.5 / 40, 13.5 / 40 / rapport], decalage: [0, (1.52 - 1.2) / 40] });

const TACHES = {
  cloche: { scene: 'cloche', exposition: 0.84, largeur: 1500, hauteur: 1500, echantillons: 220, camera: CLOCHE, vers: 'components/produit/securite/cloche-fiche.webp', qualite: 92 },
  verre: { scene: 'verre', largeur: 1500, hauteur: 1500, echantillons: 48, camera: CLOCHE, vers: 'components/produit/securite/cloche-verre.webp', qualite: 90 },
  'temple-nuit': { scene: 'temple', aube: 0, exposition: 1.25, largeur: 2560, hauteur: 1440, echantillons: 36, debruit: 0.22, camera: TEMPLE(16 / 9), vers: 'public/agence/temple/temple-nuit.webp', qualite: 86 },
  'temple-aube': { scene: 'temple', aube: 1, exposition: 0.72, largeur: 2560, hauteur: 1440, echantillons: 36, debruit: 0.22, camera: TEMPLE(16 / 9), vers: 'public/agence/temple/temple-aube.webp', qualite: 86 },
  'ciel-nuit': { scene: 'ciel', aube: 0, exposition: 1.1, largeur: 1920, hauteur: 1080, echantillons: 12, camera: TEMPLE(16 / 9), vers: 'public/agence/temple/ciel-nuit.webp', qualite: 84 },
  'ciel-aube': { scene: 'ciel', aube: 1, exposition: 0.85, largeur: 1920, hauteur: 1080, echantillons: 12, camera: TEMPLE(16 / 9), vers: 'public/agence/temple/ciel-aube.webp', qualite: 84 },
};

const noms = (process.argv[2] ?? '').split(',').filter((n) => TACHES[n]);
if (!noms.length) { console.log('tâches : ' + Object.keys(TACHES).join(', ')); process.exit(1); }
const apercu = process.argv.includes('--apercu');
const sortie = process.env.RENDU_SORTIE;
const nav = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-gpu-watchdog'] });
try {
  const page = await nav.newPage();
  page.setDefaultTimeout(0);
  page.on('console', (c) => c.text().startsWith('passage') && console.log(new Date().toLocaleTimeString('fr-FR'), c.text()));
  await page.goto((process.env.RENDU_BASE || 'http://localhost:3000') + '/elevora-crm/securite', { waitUntil: 'load' });
  await page.addScriptTag({ path: path.join(ici, 'traceur.js') });
  for (const n of noms) {
    const { vers, qualite, ...t } = TACHES[n];
    if (apercu) Object.assign(t, { largeur: Math.round(t.largeur / 3), hauteur: Math.round(t.hauteur / 3), echantillons: Math.max(6, Math.round(t.echantillons / 6)) });
    const debut = Date.now();
    const png = Buffer.from((await page.evaluate((x) => window.rendre(x), t)).split(',')[1], 'base64');
    const fichier = apercu || sortie ? path.join(sortie ?? ici, n + '.webp') : path.join(racine, vers);
    fs.mkdirSync(path.dirname(fichier), { recursive: true });
    await sharp(png).webp({ quality: qualite, alphaQuality: 92, effort: 5 }).toFile(fichier);
    console.log(n, t.largeur + 'x' + t.hauteur, t.echantillons, 'passages', Math.round((Date.now() - debut) / 1000) + ' s', Math.round(fs.statSync(fichier).size / 1024) + ' Ko', fichier);
  }
} finally {
  await nav.close();
}
