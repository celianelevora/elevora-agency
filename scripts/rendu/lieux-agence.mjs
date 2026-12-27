/*
 * Calcule les lieux d'Agence, de Méthode, de Contact et de Démarrer un projet (scènes : lieux-agence.js ; moteur : lieux.js, inchangé).
 *   node scripts/rendu/lieux-agence.mjs <tache>[,<tache>] [--epreuve]
 * --epreuve : 1376 px de large et peu de passages, pour juger une composition. Jamais une image finale.
 * Variables : RENDU_MODULES (un package.json d'où prendre sharp), PLAYWRIGHT_CORE, RENDU_SORTIE, RENDU_LARGEUR, RENDU_PASSAGES.
 */
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
import { poserVerre } from './verre.mjs';

const ici = path.dirname(fileURLToPath(import.meta.url)), racine = path.join(ici, '..', '..');
const require = createRequire(process.env.RENDU_MODULES || import.meta.url), sharp = require('sharp');
const { chromium } = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');

/* une vue de face, l'objectif décentré : les verticales restent droites. haut et bas : le cadre, en tangentes depuis l'oeil */
const face = (lieu, { oeil = [0, 1.5, 6], demi = 0.6, haut = 0.32, bas = -0.36, dx = 0, ...reste }) => ({ lieu, exposition: 1.25, saturation: 1.05, debruit: 0.35, largeur: 2752, hauteur: Math.round((2752 * (haut - bas)) / (2 * demi)), echantillons: 64,
  camera: { pos: oeil, lentille: [0, 6], demi: [demi, (haut - bas) / 2], decalage: [dx, (haut + bas) / 2] }, vers: `public/agence/lieux/${reste.nom}.webp`, largeurs: [1600], ...reste });
const T = {};
T['agence-atelier'] = face('atelier', { nom: 'agence-atelier', oeil: [0, 1.52, 6.0], demi: 0.60, haut: 0.34, bas: -0.30, exposition: 1.22, saturation: 1.10 });
T['agence-carriere'] = face('carriere', { nom: 'agence-carriere', oeil: [0, 1.75, 14], demi: 0.60, haut: 0.42, bas: -0.24, exposition: 1.0, saturation: 1.12, debruit: 0.18, echantillons: 80, pas: 600 }); // 600 pas : le flanc du bloc de devant est vu de chant, à 150 le regard s'y perdait et peignait un liseré bleuté
T['agence-machine'] = face('machine', { nom: 'agence-machine', oeil: [0, 0, 6], demi: 0.825, dx: 0.165, haut: 0.545, bas: -0.38, exposition: 1.8 });
T['agence-temps'] = face('temps', { nom: 'agence-temps', oeil: [0, 1.62, 8.05], demi: 0.90, haut: 0.68, bas: -0.34, exposition: 1.22, saturation: 1.1, echantillons: 72, debruit: 0.28, defines: { FEUILLE: '.95' },
  branches: [[-0.15, 1, 0.1, 0.62], [0.35, 0.95, 0.1, 0.55], [-0.6, 0.8, 0.15, 0.45], [0.75, 0.6, 0.05, 0.42], [0.05, 1, -0.2, 0.7]].map(([a, b, c, l]) => ({ o: [4.42, 0.62, 0.26], d: [a, b, c], l, e: 0.62, r: 0.012, tombe: 0.03 })).concat([[-0.3, 1, 0.1, 0.36], [0.4, 0.9, 0.1, 0.32], [0, 1, -0.1, 0.40]].map(([a, b, c, l]) => ({ o: [-2.05, 0.58, 0.24], d: [a, b, c], l, e: 0.5, r: 0.009, tombe: 0.04 }))) });
T['agence-cloitre'] = face('cloitre', { nom: 'agence-cloitre', oeil: [0, 1.65, 7.4], demi: 0.68, haut: 0.50, bas: -0.25, exposition: 1.52, saturation: 1.12, defines: { FEUILLE: '.95' },
  branches: [0, 1, 2].flatMap((i) => [[-0.2, 1, 0.1, 0.95], [-0.7, 0.8, 0.1, 0.8], [0.3, 1, -0.2, 0.85], [-0.4, 0.9, -0.5, 0.75]].map(([a, b, c, l]) => ({ o: [5.13, 0.34, -1.62 - 2.9 * i], d: [a, b, c], l, e: 0.8, r: 0.014, tombe: 0.03 }))) });
// l'ancienne rotonde au fil à plomb (scène « plomb ») reste calculable ; la page montre maintenant le portique
T['agence-plomb'] = face('plomb', { nom: 'agence-plomb', oeil: [0, 1.25, 7.2], demi: 0.60, haut: 0.36, bas: -0.30, exposition: 1.7, debruit: 0.5, echantillons: 72 });
T['agence-portique'] = face('portique', { nom: 'agence-portique', oeil: [0, 1.15, 8], demi: 0.60, haut: 0.64, bas: -0.17, exposition: 1.32, saturation: 1.0, debruit: 0.4, echantillons: 96 });
const ARBRE = { x: 2.98, y: 0.76, z: 0.42 };
const jeune = [[-0.10, 1, 0.05, 1.45], [-0.55, 0.95, 0.20, 1.15], [0.45, 1, 0.10, 1.15], [-0.25, 1, -0.30, 1.25], [0.20, 1, 0.35, 1.05], [-0.80, 0.75, 0.05, 0.85], [0.75, 0.80, -0.10, 0.85]];
T['agence-orangerie'] = face('orangerie', { nom: 'agence-orangerie', oeil: [0, 1.55, 6.4], demi: 0.66, haut: 0.54, bas: -0.265, exposition: 1.48, saturation: 1.12, defines: { FEUILLE: '.95', VOILE: '1' },
  branches: jeune.map(([a, b, c, l]) => ({ o: [ARBRE.x, ARBRE.y, ARBRE.z], d: [a, b, c], l: l * 0.94, e: 0.70, r: 0.016, tombe: 0.022 })) });
const AMPHORE = [[-0.35, 1, 0.15, 1.05], [0.30, 1, 0.05, 0.95], [-0.75, 0.75, 0.10, 0.85], [0.05, 1, -0.15, 1.15], [0.70, 0.70, 0.12, 0.75]];
/* l'ombre d'un olivier qu'on ne voit pas, dans la tache de soleil */
const ombre = (x) => [{ o: [x, 5.0, 3.6], d: [0.95, -0.28, 0.05], l: 2.3, e: 1.1, r: 0.018, tombe: 0.03 }, { o: [x + 0.1, 4.1, 3.5], d: [0.95, -0.10, 0.05], l: 1.6, e: 1.0, r: 0.016, tombe: 0.03 }];
T['loggia-contact'] = face('loggia', { nom: 'loggia-contact', oeil: [0, 1.55, 6.6], demi: 0.70, haut: 0.36, bas: -0.34, exposition: 1.4, saturation: 1.16, finesse: 1.5, echantillons: 56, defines: { TACHE_X: '4.02', FEUILLE: '.95' }, ombres: ombre(-1.9),
  branches: AMPHORE.map(([a, b, c, l]) => ({ o: [3.30, 1.02, 1.0], d: [a, b, c], l, e: 0.74, r: 0.014, tombe: 0.024 })) });
T['loggia-projet'] = face('loggia', { nom: 'loggia-projet', oeil: [0, 1.55, 6.6], demi: 0.70, haut: 0.36, bas: -0.34, exposition: 1.4, saturation: 1.16, finesse: 1.5, echantillons: 56, defines: { SENS: '-1.', PIERRE: '1', TACHE_X: '-4.02', FEUILLE: '.95' }, ombres: ombre(-8.9),
  branches: [{ o: [4.95, 2.2, 1.6], d: [-0.85, 0.35, 0.05], l: 1.7, e: 0.9, r: 0.018, tombe: 0.03 }, { o: [5.0, 1.7, 1.5], d: [-0.8, 0.5, 0.05], l: 1.4, e: 0.86, r: 0.016, tombe: 0.03 }] });

/* Méthode (27/12/2026) : une image fait une fois et demie sa hauteur, pour couvrir un écran entier à toutes les tailles (.li-fond) */
const chemin = (nom, { oeil = [0, 1.5, 8], demi = 0.72, bas = -0.25, x = 0, ...reste }) => face('methode-' + nom, { nom: 'methode-' + nom, oeil, demi, dx: x, haut: bas + (2 * demi) / 1.5, bas, echantillons: 56, pas: 280, finesse: 1.5, ...reste }); // finesse : calculée une fois et demie plus grande, puis réduite, pour des bords sans crans
T['methode-chemin'] = chemin('chemin', { oeil: [3.78, 1.5, 8], demi: 0.675, x: -0.425, exposition: 1.25, saturation: 1.08 });
T['methode-table'] = chemin('table', { oeil: [0, 1.45, 6.2], demi: 0.62, bas: -0.27, exposition: 1.25, saturation: 1.1 });
T['methode-montee'] = chemin('montee', { exposition: 1.42, saturation: 1.12 });
T['methode-rive'] = chemin('rive', { oeil: [0, 1.0, 9], demi: 0.84, bas: -0.18, exposition: 1.65, saturation: 1.05, debruit: 0.45, echantillons: 80 });
T['methode-chantier'] = chemin('chantier', { exposition: 1.2, saturation: 1.1 });
T['methode-amphore'] = chemin('amphore', { oeil: [0, 1.6, 7], demi: 0.84, bas: -0.29, exposition: 1.3, saturation: 1.08 });
T['methode-porte'] = chemin('porte', { oeil: [0, 1.55, 8], demi: 0.80, bas: -0.24, exposition: 1.5, saturation: 1.05, debruit: 0.45, echantillons: 80 });

const noms = (process.argv[2] ?? '').split(',').filter((n) => T[n]);
if (!noms.length) { console.log('tâches : ' + Object.keys(T).join(', ')); process.exit(1); }
const epreuve = process.argv.includes('--epreuve'), moteur = fs.readFileSync(path.join(ici, 'lieux.js'), 'utf8'), ancre = 'const LIEUX = {};';
if (!moteur.includes(ancre)) throw new Error('lieux.js a changé : « ' + ancre + ' » est introuvable');
const nav = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-gpu-watchdog'] });
try {
  const page = await nav.newPage(); page.setDefaultTimeout(0); await page.goto('about:blank');
  page.on('console', (c) => c.text().startsWith('passage') && !epreuve && console.log(new Date().toLocaleTimeString('fr-FR'), c.text()));
  await page.addScriptTag({ path: path.join(ici, 'lieux-agence.js') });
  await page.addScriptTag({ content: poserVerre(moteur).replace(ancre, () => 'const LIEUX = window.LIEUX_SUITE;') });
  for (const n of noms) {
    const { vers, largeurs, qualite = 93, nom, ...t } = structuredClone(T[n]);
    const large = +(process.env.RENDU_LARGEUR || (epreuve ? 1376 : 0)); const fin = t.largeur; if (large || t.finesse) { const k = large ? large / t.largeur : t.finesse; t.largeur = Math.round(t.largeur * k); t.hauteur = Math.round(t.hauteur * k); }
    if (epreuve) t.echantillons = 36; if (process.env.RENDU_PASSAGES) t.echantillons = +process.env.RENDU_PASSAGES;
    try {
      const { png, infos } = await page.evaluate((x) => window.rendreLieu(x), t), brute = Buffer.from(png.split(',')[1], 'base64');
      const fichier = epreuve || process.env.RENDU_SORTIE ? path.join(process.env.RENDU_SORTIE ?? ici, n + '.png') : path.join(racine, vers);
      fs.mkdirSync(path.dirname(fichier), { recursive: true });
      await (fichier.endsWith('.png') ? sharp(brute).png() : sharp(brute).resize(fin).webp({ quality: qualite, effort: 5 })).toFile(fichier);
      if (fichier.endsWith('.webp')) for (const l of largeurs) await sharp(brute).resize(l).webp({ quality: qualite, effort: 5 }).toFile(fichier.replace(/\.webp$/, `-${l}.webp`));
      console.log(n, t.largeur + 'x' + t.hauteur, t.echantillons, 'passages', JSON.stringify(infos), fichier);
    } catch (e) { console.log(n, 'ÉCHEC', String(e.message).slice(0, 900)); }
  }
} finally { await nav.close(); }
