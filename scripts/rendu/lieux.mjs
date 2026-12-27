/*
 * Calcule les lieux des pages de l'agence avec lieux.js, dans un Chrome sans fenêtre, sur la puce graphique de ce PC.
 *   node scripts/rendu/lieux.mjs <tache>[,<tache>] [--apercu]
 * --zone=x,y,l,h : une partie de l'image seulement (de 0 à 1), à la finesse finale, pour juger une matière ; avec RENDU_SORTIE.
 * --apercu : un tiers de la taille et peu de passages, pour juger un cadrage. Aucun site n'a besoin de tourner.
 * Variables : PLAYWRIGHT_CORE (dossier du paquet playwright-core), RENDU_SORTIE (dossier de sortie), RENDU_PASSAGES, RENDU_LARGEUR.
 */
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
import { TACHES } from './lieux-taches.mjs';
import { poserVerre } from './verre.mjs';

const ici = path.dirname(fileURLToPath(import.meta.url)), racine = path.join(ici, '..', '..');
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const sharp = require('sharp');

// le haut ou le bas de l'image s'efface : [hauteur en %, opacité]. Dans l'image plutôt que par un masque CSS, bien plus lourd en défilant
const fondre = async (image, l, h, arrets) => sharp(image).ensureAlpha().composite([{ blend: 'dest-in', input: await sharp(await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="16" height="1000"><linearGradient id="f" x2="0" y2="1">${arrets.map(([p, a]) => `<stop offset="${p}%" stop-color="#fff" stop-opacity="${a}"/>`).join('')}</linearGradient><rect width="100%" height="100%" fill="url(#f)"/></svg>`)).png().toBuffer()).resize(l, h, { fit: 'fill', kernel: 'cubic' }).png().toBuffer() }]).png().toBuffer(); // (un dessin de plus de 2000 px de haut serait fait par tranches, avec une jointure visible)

const noms = (process.argv[2] ?? '').split(',').filter((n) => TACHES[n]);
if (!noms.length) { console.log('tâches : ' + Object.keys(TACHES).join(', ')); process.exit(1); }
const apercu = process.argv.includes('--apercu'), sortie = process.env.RENDU_SORTIE;
const nav = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-gpu-watchdog'] });
try {
  const page = await nav.newPage();
  page.setDefaultTimeout(0);
  page.on('console', (c) => c.text().startsWith('passage') && console.log(new Date().toLocaleTimeString('fr-FR'), c.text()));
  await page.goto('about:blank');
  await page.addScriptTag({ content: poserVerre(fs.readFileSync(path.join(ici, 'lieux.js'), 'utf8')) });
  for (const n of noms) {
    const { vers, qualite = 93, largeurs, decoupes, fondu, ...t } = structuredClone(TACHES[n]);
    const zone = process.argv.find((a) => a.startsWith('--zone='))?.slice(7).split(',').map(Number);
    if (zone) { const [x, y, l, h] = zone, c = t.camera, [dx, dy] = c.decalage ?? [0, 0]; Object.assign(t, { largeur: Math.round(t.largeur * l), hauteur: Math.round(t.hauteur * h) }); t.camera = { ...c, demi: [c.demi[0] * l, c.demi[1] * h], decalage: [dx + (2 * x + l - 1) * c.demi[0], dy + (1 - 2 * y - h) * c.demi[1]] }; }
    if (apercu) Object.assign(t, { largeur: Math.round(t.largeur / 3), hauteur: Math.round(t.hauteur / 3), echantillons: 40 });
    // une épreuve à la largeur voulue, pour monter une page avant le calcul final
    if (process.env.RENDU_LARGEUR) { const k = +process.env.RENDU_LARGEUR / t.largeur; t.largeur = Math.round(t.largeur * k); t.hauteur = Math.round(t.hauteur * k); }
    if (process.env.RENDU_PASSAGES) t.echantillons = +process.env.RENDU_PASSAGES;
    if (t.pose) t.pose.image = 'data:image/webp;base64,' + fs.readFileSync(path.join(racine, t.pose.image)).toString('base64');
    const { png, infos } = await page.evaluate((x) => window.rendreLieu(x), t);
    const brute = Buffer.from(png.split(',')[1], 'base64'), image = fondu ? await fondre(brute, t.largeur, t.hauteur, fondu) : brute, dossier = apercu || sortie;
    if (process.env.RENDU_ARCHIVE && !dossier) fs.writeFileSync(path.join(process.env.RENDU_ARCHIVE, n + '.png'), brute); // pour changer la compression sans recalculer
    const fichier = dossier ? path.join(sortie ?? ici, n + (apercu ? '.png' : '.webp')) : path.join(racine, vers);
    fs.mkdirSync(path.dirname(fichier), { recursive: true });
    await (apercu ? sharp(image).png() : sharp(image).webp({ quality: qualite, alphaQuality: 92, effort: 5 })).toFile(fichier);
    // les tailles plus petites, pour les écrans qui n'ont pas besoin de la grande
    if (!dossier) for (const l of largeurs ?? []) await sharp(image).resize(l).webp({ quality: qualite, alphaQuality: 92, effort: 5 }).toFile(fichier.replace(/\.webp$/, '-' + l + '.webp'));
    // des morceaux de la grande image, en fractions : gauche, haut, largeur, hauteur
    for (const [nom, [x, y, w, h]] of Object.entries(decoupes ?? {})) await sharp(image).extract({ left: Math.round(x * t.largeur), top: Math.round(y * t.hauteur), width: Math.round(w * t.largeur), height: Math.round(h * t.hauteur) }).resize(428).webp({ quality: qualite, effort: 5 }).toFile(path.join(path.dirname(fichier), nom + '.webp'));
    console.log(n, t.largeur + 'x' + t.hauteur, t.echantillons, 'passages', JSON.stringify(infos), Math.round(fs.statSync(fichier).size / 1024) + ' Ko', fichier);
  }
} finally {
  await nav.close();
}
