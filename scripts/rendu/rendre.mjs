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
// le parvis (partie « pour qui ») : même axe horizontal ; 250 pixels pour un mètre, le dessus du piédestal à la ligne 1380
const PARVIS = { pos: [0, 1.6, 30], avant: [0, 0, -1], droite: [1, 0, 0], haut: [0, 1, 0], demi: [0.12, 0.1333], decalage: [0, -0.0027] };
const BLOC = { pos: [0, 2.4, 20], avant: [0, 0, -1], droite: [1, 0, 0], haut: [0, 1, 0], demi: [0.25, 0.225], decalage: [0, -0.3175] };
// le chantier de la colonne (partie « méthode ») : de trois quarts, verticales droites
const CHANTIER = { pos: [-19.5, 5.6, 17], avant: [0.24, 0, -0.971], droite: [0.971, 0, 0.24], haut: [0, 1, 0], demi: [0.588, 0.33075], decalage: [0, -0.068] };
const temple = (aube, exposition, reste) => ({ scene: 'temple', aube, exposition, echantillons: 48, debruit: 0.2, qualite: 84, ...reste });

const TACHES = {
  cloche: { scene: 'cloche', exposition: 1.35, largeur: 1500, hauteur: 1500, echantillons: 400, debruit: 0.12, camera: CLOCHE, vers: 'components/produit/securite/cloche-fiche.webp', qualite: 92 },
  givre: { scene: 'givre', exposition: 1.35, largeur: 1500, hauteur: 1500, echantillons: 220, camera: CLOCHE, vers: 'components/produit/securite/cloche-givre.webp', qualite: 84 },
  verre: { scene: 'verre', largeur: 1500, hauteur: 1500, echantillons: 64, camera: CLOCHE, vers: 'components/produit/securite/cloche-verre.webp', qualite: 90 },
  planche: { scene: 'planche', exposition: 1.3, largeur: 1200, hauteur: 1800, echantillons: 400, debruit: 0.1, camera: PLANCHE, vers: 'components/produit/securite/planche.webp', qualite: 88 },
  'planche-givre': { scene: 'planche-givre', exposition: 1.3, largeur: 1200, hauteur: 1800, echantillons: 160, camera: PLANCHE, vers: 'components/produit/securite/planche-givre.webp', qualite: 84 },
  parvis: temple(1, 0.66, { scene: 'parvis', largeur: 1800, hauteur: 2000, camera: PARVIS, vers: 'scripts/rendu/sources/parvis.webp', qualite: 92 }),
  bloc: temple(1, 0.8, { scene: 'bloc', largeur: 2000, hauteur: 1800, echantillons: 32, camera: BLOC, vers: 'public/agence/temple/bloc.webp', qualite: 82, saturation: 0.72 }),
  'temple-nuit': temple(0, 1.05, { largeur: 3840, hauteur: 2160, camera: TEMPLE, vers: 'public/agence/temple/temple-nuit.webp' }),
  'temple-aube': temple(1, 0.6, { largeur: 3840, hauteur: 2160, camera: TEMPLE, vers: 'public/agence/temple/temple-aube.webp' }),
  // les deux vues rapprochées de l'entrée : l'entablement, puis la seule pierre du titre
  'temple-pres': temple(0, 1.05, { largeur: 2560, hauteur: 1440, camera: partie(TEMPLE, 0.33, 0, 0.34, 0.34), vers: 'public/agence/temple/temple-pres.webp' }),
  'temple-mur': temple(0, 1.05, { largeur: 1920, hauteur: 1080, camera: partie(TEMPLE, 0.44, 0.089, 0.12, 0.12), vers: 'public/agence/temple/temple-mur.webp' }),
  'banc-nuit': { scene: 'banc', aube: 0, exposition: 0.72, largeur: 3840, hauteur: 540, echantillons: 14, camera: partie(TEMPLE, -0.5, 0.5, 2, 0.5), vers: 'public/agence/temple/banc-nuit.webp', qualite: 82 },
  'banc-aube': { scene: 'banc', aube: 1, exposition: 0.78, largeur: 3840, hauteur: 540, echantillons: 14, camera: partie(TEMPLE, -0.5, 0.5, 2, 0.5), vers: 'public/agence/temple/banc-aube.webp', qualite: 82 },
};

// la fin du jour : la pierre des questions, la mer de nuages, le temple au loin
const MER_CAM = { pos: [0, 3.2, 0], avant: [0, 0, -1], droite: [1, 0, 0], haut: [0, 1, 0], demi: [0.62, 0.62 * (9 / 16)], decalage: [0, 0] };
TACHES.pierre = { scene: 'pierre', exposition: 0.82, largeur: 2048, hauteur: 1280, echantillons: 16, camera: MER_CAM, vers: 'public/agence/temple/pierre.webp', qualite: 74 };
for (const [n, aube, exposition] of [['soir', 1, 0.68], ['nuit', 0, 0.86]]) {
  TACHES['mer-' + n] = { scene: 'mer', aube, exposition, largeur: 2560, hauteur: 1440, echantillons: 10, camera: MER_CAM, vers: 'public/agence/temple/mer-' + n + '.webp', qualite: 80 };
}
TACHES['loin-soir'] = temple(1, 0.62, { scene: 'soir', largeur: 2560, hauteur: 1440, echantillons: 40, camera: TEMPLE, vers: 'public/agence/temple/loin-soir.webp' });
TACHES['loin-nuit'] = temple(0, 1.15, { scene: 'soir', largeur: 2560, hauteur: 1440, echantillons: 40, camera: TEMPLE, vers: 'public/agence/temple/loin-nuit.webp' });

// les états du chantier (ce qui est présent)
const chantier = (defines, reste) => temple(1, 0.62, { scene: "chantier", largeur: 1920, hauteur: 1080, echantillons: 32, camera: CHANTIER, defines: { POSES: 0, ...defines }, vers: "scripts/rendu/sources/chantier-essai.webp", qualite: 92, ...reste });
TACHES["chantier-essai"] = chantier({ POSES: 1, SUSPENDU: 1, HAUT: "4.55", ATTENTE: 1, OUTILS: 1, TRACE: 1 });
/* Les images du site, puis scripts/rendu/chantier.mjs les assemble. Sources : scripts/rendu/sources (hors du site). */
const ETATS = {
  0: { SANSCORDE: 1 }, // le fût à hauteur des deux tambours posés : rien au départ qui doive disparaître ensuite
  1: { TRACE: 1, SANSCORDE: 1 },
  2: { TRACE: 1, OUTILS: 1, SANSCORDE: 1 },
  attente: { TRACE: 1, OUTILS: 1, ATTENTE: 1, SANSCORDE: 1 },
  3: { TRACE: 1, OUTILS: 1, POSES: 1, SANSCORDE: 1 },
  4: { TRACE: 1, OUTILS: 1, POSES: 2, SANSCORDE: 1 },
  5: { TRACE: 1, OUTILS: 1, POSES: 3, SANSCORDE: 1 },
  6: { TRACE: 1, OUTILS: 1, POSES: 4, SANSCORDE: 1 },
  7: { TRACE: 1, OUTILS: 1, POSES: 4, CHAPITEAU: 1, SANSCORDE: 1 },
  8: { TRACE: 1, OUTILS: 1, POSES: 4, CHAPITEAU: 1, SANSCORDE: 1, CHAUD: 1 },
};
// les pièces qui volent : seules dans l'image (SEUL), l'élingue comprise, à leur place finale
for (let j = 0; j < 4; j++) ETATS['piece-' + j] = { POSES: j, SUSPENDU: j, HAUT: (2.12 + j * 1.06).toFixed(2), SEUL: 10 + j, SANSCORDE: 1 };
ETATS['piece-4'] = { POSES: 4, CHAPITEAU: 1, SEUL: 14, SANSCORDE: 1 };
for (const [n, defines] of Object.entries(ETATS)) TACHES['chantier-' + n] = chantier(defines, { largeur: 2560, hauteur: 1440, vers: 'scripts/rendu/sources/chantier/' + n + '.png', png: true, ...(defines.SEUL ? { echantillons: 24 } : {}) });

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
    const { vers, qualite, saturation = 1, png: sansPerte, ...t } = TACHES[n];
    if (apercu) Object.assign(t, { largeur: Math.round(t.largeur / 3), hauteur: Math.round(t.hauteur / 3), echantillons: Math.max(6, Math.round(t.echantillons / 6)) });
    const debut = Date.now();
    const png = Buffer.from((await page.evaluate((x) => window.rendre(x), t)).split(',')[1], 'base64');
    const fichier = apercu || sortie ? path.join(sortie ?? ici, n + '.webp') : path.join(racine, vers);
    fs.mkdirSync(path.dirname(fichier), { recursive: true });
    // une source qui sera retouchée reste sans perte
    await (sansPerte && !apercu ? sharp(png).png() : sharp(png).modulate({ saturation }).webp({ quality: qualite, alphaQuality: 92, effort: 5 })).toFile(fichier);
    await deriver(n, fichier, qualite);
    console.log(n, t.largeur + 'x' + t.hauteur, t.echantillons, 'passages', Math.round((Date.now() - debut) / 1000) + ' s', Math.round(fs.statSync(fichier).size / 1024) + ' Ko', fichier);
  }
} finally {
  await nav.close();
}
