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
import { deriver } from './derive.mjs';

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
// le temple, vu de loin (verticales droites) : 30 m de large ; le pied des colonnes à 57 % de la hauteur
const TEMPLE = { pos: [0, 1.5, 40], avant: [0, 0, -1], droite: [1, 0, 0], haut: [0, 1, 0], demi: [15 / 40, (15 / 40) * (9 / 16)], decalage: [0, -0.008] };
// la planche des six questions, vue de face, un peu d'en haut à gauche : les bords restent droits, les épaisseurs se voient
const PLANCHE = { pos: [-1.3, 1.9, 12], avant: [0, 0, -1], droite: [1, 0, 0], haut: [0, 1, 0], demi: [1.3 / 11.87, 1.95 / 11.87], decalage: [1.3 / 11.87, -1.96 / 11.87] };
/** Un morceau de la même vue (u, v depuis le haut à gauche, en fractions), pour le regarder de près sans le flouter. */
function partie(c, u0, v0, du, dv) {
  return { ...c, demi: [c.demi[0] * du, c.demi[1] * dv], decalage: [c.decalage[0] + (2 * (u0 + du / 2) - 1) * c.demi[0], c.decalage[1] + (1 - 2 * (v0 + dv / 2)) * c.demi[1]] };
}
const temple = (aube, exposition, reste) => ({ scene: 'temple', aube, exposition, echantillons: 48, debruit: 0.2, qualite: 84, ...reste });

const TACHES = {
  cloche: { scene: 'cloche', exposition: 1.35, largeur: 1500, hauteur: 1500, echantillons: 400, debruit: 0.12, camera: CLOCHE, vers: 'components/produit/securite/cloche-fiche.webp', qualite: 92 },
  givre: { scene: 'givre', exposition: 1.35, largeur: 1500, hauteur: 1500, echantillons: 220, camera: CLOCHE, vers: 'components/produit/securite/cloche-givre.webp', qualite: 76 },
  verre: { scene: 'verre', largeur: 1500, hauteur: 1500, echantillons: 64, camera: CLOCHE, vers: 'components/produit/securite/cloche-verre.webp', qualite: 90 },
  planche: { scene: 'planche', exposition: 1.3, largeur: 1200, hauteur: 1800, echantillons: 400, debruit: 0.1, camera: PLANCHE, vers: 'components/produit/securite/planche.webp', qualite: 88 },
  'planche-givre': { scene: 'planche-givre', exposition: 1.3, largeur: 1200, hauteur: 1800, echantillons: 160, camera: PLANCHE, vers: 'components/produit/securite/planche-givre.webp', qualite: 74 },
  'temple-nuit': temple(0, 1.05, { largeur: 3840, hauteur: 2160, camera: TEMPLE, vers: 'public/agence/temple/temple-nuit.webp' }),
  'temple-aube': temple(1, 0.6, { largeur: 3840, hauteur: 2160, camera: TEMPLE, vers: 'public/agence/temple/temple-aube.webp' }),
  // les deux vues rapprochées de l'entrée : l'entablement, puis la seule pierre du titre
  'temple-pres': temple(0, 1.05, { largeur: 2560, hauteur: 1440, camera: partie(TEMPLE, 0.33, 0, 0.34, 0.34), vers: 'public/agence/temple/temple-pres.webp' }),
  'temple-mur': temple(0, 1.05, { largeur: 1920, hauteur: 1080, camera: partie(TEMPLE, 0.44, 0.089, 0.12, 0.12), vers: 'public/agence/temple/temple-mur.webp' }),
  'banc-nuit': { scene: 'banc', aube: 0, exposition: 0.72, largeur: 3840, hauteur: 540, echantillons: 14, camera: partie(TEMPLE, -0.5, 0.5, 2, 0.5), vers: 'public/agence/temple/banc-nuit.webp', qualite: 82 },
  'banc-aube': { scene: 'banc', aube: 1, exposition: 0.78, largeur: 3840, hauteur: 540, echantillons: 14, camera: partie(TEMPLE, -0.5, 0.5, 2, 0.5), vers: 'public/agence/temple/banc-aube.webp', qualite: 82 },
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
    await deriver(n, fichier, qualite);
    console.log(n, t.largeur + 'x' + t.hauteur, t.echantillons, 'passages', Math.round((Date.now() - debut) / 1000) + ' s', Math.round(fs.statSync(fichier).size / 1024) + ' Ko', fichier);
  }
} finally {
  await nav.close();
}
