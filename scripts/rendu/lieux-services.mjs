/*
 * Calcule les lieux des quatre pages de services (scènes : lieux-services.js, tâches : lieux-services-taches.mjs, moteur :
 * lieux.js, inchangé), dans un Chrome sans fenêtre, sur la puce graphique de ce PC.
 *   node scripts/rendu/lieux-services.mjs <tache>[,<tache>] [--apercu] [--zone=x,y,l,h]
 *   node scripts/rendu/lieux-services.mjs --liste      les tâches et leur taille, sans rien calculer
 * --apercu : un tiers de la taille et peu de passages, pour juger un cadrage ; jamais une image finale.
 * --zone : une partie de l'image (de 0 à 1) à la finesse finale, pour juger une matière ; demande RENDU_SORTIE.
 * Avant tout calcul : le verrou « CALCUL-EN-COURS.txt » du dossier « Site web Elevora » (un seul calcul à la fois sur ce PC).
 * RENDU_ANGLE : gl par défaut (d3d11 met plus d'une minute à préparer les grandes scènes et le pilote abandonne : « contexte perdu »).
 * Variables : PLAYWRIGHT_CORE, RENDU_MODULES (un package.json d'où prendre sharp), RENDU_SORTIE, RENDU_PASSAGES, RENDU_LARGEUR.
 */
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
import { TACHES } from './lieux-services-taches.mjs';
import { voile } from './voiles.mjs';
import { poserVerre } from './verre.mjs';

const ici = path.dirname(fileURLToPath(import.meta.url)), racine = path.join(ici, '..', '..');
const noms = (process.argv[2] ?? '').split(',').filter((x) => TACHES[x]);
if (!noms.length) {
  for (const [k, t] of Object.entries(TACHES)) console.log(k.padEnd(26), `${t.largeur} x ${t.hauteur}`.padEnd(14), 'scène', t.lieu);
  process.exit(process.argv[2] === '--liste' ? 0 : 1);
}
const apercu = process.argv.includes('--apercu'), sortie = process.env.RENDU_SORTIE, zoneDemandee = process.argv.find((a) => a.startsWith('--zone='))?.slice(7).split(',').map(Number);
if ((zoneDemandee || noms.some((x) => TACHES[x].zone)) && !sortie) throw new Error('--zone demande RENDU_SORTIE : un morceau ne doit jamais remplacer une image du site');
// des dizaines de poses d'une même scène : la puce garde le programme déjà préparé au lieu de le refaire à chaque image (3 s gagnées par pose)
const ancresGarde = [["cv.getContext('webgl2', { powerPreference: 'high-performance' });", "window.GARDE?.gl ?? cv.getContext('webgl2', { powerPreference: 'high-performance' }); if (!window.GARDE && t.garder) { const g = window.GARDE = { gl, programmes: new Map(), textures: [] }, creer = gl.createTexture.bind(gl); gl.createTexture = () => { const x = creer(); g.textures.push(x); return x; }; }"],
  ["  const programme = (src) => { const p", "  const programme = (src) => { const deja = window.GARDE?.programmes.get(src); if (deja) return deja; const p"],
  ["throw new Error(gl.getProgramInfoLog(p)); return p; };", "throw new Error(gl.getProgramInfoLog(p)); window.GARDE?.programmes.set(src, p); return p; };"],
  ["gl.getExtension('WEBGL_lose_context')?.loseContext();", "if (t.garder) window.GARDE.textures.splice(0).forEach((x) => gl.deleteTexture(x)); else { gl.getExtension('WEBGL_lose_context')?.loseContext(); window.GARDE = null; }"]];
const ancreTemps = 'uint graine;', ancreDepart = 'rnd(); rnd();', ancreRegard = 'float t=marche(o,d,fin,m);'; // uGeste, uGeste2 : la pose d'un objet qui bouge (0 : au repos) ; FLOU : pendant un passage, l'objet est quelque part entre deux poses, comme sur une vraie photo ; regard : vrai pour le premier rayon, celui de l'oeil
const ancre = 'const LIEUX = {};', ancreVoile = "gl.uniform1i(u('uPose'), 2);", ancreFiltre = 'max(dot(g.xyz,g.xyz),.01)', ancreFeu = 'if(vu) col+=flux*FLAMME; stop=true; alb=vec3(.9);', moteur = fs.readFileSync(path.join(ici, 'lieux.js'), 'utf8');
for (const a of [...ancresGarde.map((x) => x[0]), ancreTemps, ancreDepart, ancreRegard, ancre, ancreVoile, ancreFiltre, ancreFeu]) if (moteur.split(a).length !== 2) throw new Error('lieux.js a changé : « ' + a + ' » est introuvable');
// le débruitage : un point à cheval sur deux plis (pente moyenne courte) prenait la clarté de n'importe quel voisin, d'où des points clairs au bord de l'étoffe
const filtre = 'max(max(dot(g.xyz,g.xyz),dot(h.xyz,h.xyz)),.01)';
// un écran allumé (FLAMME lu dans une image) : le débruitage connaît son dessin, sinon il brouille le texte ; ECLAIRE : il éclaire aussi la pièce
const feu = 'if(vu||ECLAIRE) col+=flux*FLAMME; stop=true; alb=max(FLAMME*.45,vec3(.02));';
// un voile (voiles.mjs) : sa grille de distances devient une texture à trois dimensions, lue par la scène sous le nom uVoile
const poserVoile = `if (window.VOILE) { const w = window.VOILE; gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_3D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.texImage3D(gl.TEXTURE_3D, 0, gl.R16F, ...w.tailles, 0, gl.RED, gl.FLOAT, w.donnees);
    for (const p of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_3D, p, gl.LINEAR); for (const p of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_WRAP_R]) gl.texParameteri(gl.TEXTURE_3D, p, gl.CLAMP_TO_EDGE); gl.uniform1i(u('uVoile'), 6); }\n  `;

const require = createRequire(process.env.RENDU_MODULES || import.meta.url), sharp = require('sharp');
const { chromium } = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
// le bas de l'image s'efface dans l'image même (comme dans lieux.mjs) : [hauteur en %, opacité]
const fondre = async (image, l, h, arrets) => sharp(image).ensureAlpha().composite([{ blend: 'dest-in', input: await sharp(await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="16" height="1000"><linearGradient id="f" x2="0" y2="1">${arrets.map(([p, a]) => `<stop offset="${p}%" stop-color="#fff" stop-opacity="${a}"/>`).join('')}</linearGradient><rect width="100%" height="100%" fill="url(#f)"/></svg>`)).png().toBuffer()).resize(l, h, { fit: 'fill', kernel: 'cubic' }).png().toBuffer() }]).png().toBuffer();

const nav = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=' + (process.env.RENDU_ANGLE || 'gl'), '--enable-gpu', '--ignore-gpu-blocklist', '--disable-gpu-watchdog'] });
try {
  const page = await nav.newPage();
  page.setDefaultTimeout(0);
  page.on('console', (c) => c.text().startsWith('passage') && !apercu && console.log(new Date().toLocaleTimeString('fr-FR'), c.text()));
  await page.goto('about:blank');
  for (const f of ['lieux-services.js', 'appareils.js', 'lieux-vitrine.js', 'lieux-boutique.js', 'lieux-application.js', 'lieux-landing.js']) if (fs.existsSync(path.join(ici, f))) await page.addScriptTag({ path: path.join(ici, f) });
  await page.addScriptTag({ content: ancresGarde.reduce((m, [a, b]) => m.replace(a, () => b), poserVerre(moteur)).replace(ancre, () => 'const LIEUX = { ...window.LIEUX_SERVICES };').replace(ancreTemps, () => 'uniform vec4 uPoses[4]; vec4 uGeste, uGeste2; bool regard=false; ' + ancreTemps).replace(ancreDepart, () => ancreDepart + '\n  uGeste=uPoses[0]; uGeste2=uPoses[1];\n#ifdef FLOU\n  { float k=rnd(); uGeste=mix(uGeste,uPoses[2],k); uGeste2=mix(uGeste2,uPoses[3],k); }\n#endif\n').replace(ancreRegard, () => 'regard=e==0; ' + ancreRegard).replace(ancreVoile, () => poserVoile + "gl.uniform4fv(u('uPoses'), [0, 1, 2, 3].flatMap((i) => [0, 1, 2, 3].map((j) => ((i < 2 ? t.geste : t.gesteFin ?? t.geste) ?? [])[(i % 2) * 4 + j] ?? 0))); " + ancreVoile).replace(ancreFiltre, () => filtre).replace(ancreFeu, () => '\n#ifdef ECLAIRE\n' + feu + '\n#else\n' + ancreFeu + '\n#endif\n') });
  for (const nom of noms) {
    const { vers, qualite = 93, largeurs, fondu, voile: v, zone: zoneTache, pixels, ...t } = structuredClone(TACHES[nom]), zone = zoneDemandee ?? zoneTache;
    if (v) { // rangé en entiers de 16 bits pour le voyage : de 0 à 2 m
      const g = voile(v), T = g.tailles, vec = (x) => `vec3(${x.map((y) => y.toFixed(6)).join(',')})`, d = Uint16Array.from(g.donnees, (x) => Math.min(65535, Math.round(x * 32767.5))); Object.assign(t.defines, { VA: vec(g.boite[0]), VB: vec(g.boite[1]), VT: vec(T) });
      await page.evaluate(({ T, s }) => { const b = Uint8Array.from(atob(s), (c) => c.charCodeAt(0)), e = new Uint16Array(b.buffer); window.VOILE = { tailles: T, donnees: Float32Array.from(e, (x) => x / 32767.5) }; }, { T, s: Buffer.from(d.buffer).toString('base64') });
    } else await page.evaluate(() => { window.VOILE = null; });
    if (t.pose) t.pose.image = 'data:image/webp;base64,' + fs.readFileSync(path.join(racine, t.pose.image)).toString('base64');
    if (zone) { const [x, y, l, h] = zone, c = t.camera, [dx, dy] = c.decalage; Object.assign(t, { largeur: Math.round(t.largeur * l), hauteur: Math.round(t.hauteur * h) }); t.camera = { ...c, demi: [c.demi[0] * l, c.demi[1] * h], decalage: [dx + (2 * x + l - 1) * c.demi[0], dy + (1 - 2 * y - h) * c.demi[1]] }; }
    if (nom.startsWith('geste-')) t.garder = true;
    if (apercu) Object.assign(t, { largeur: Math.round(t.largeur / 3), hauteur: Math.round(t.hauteur / 3), echantillons: 40 });
    if (process.env.RENDU_LARGEUR || pixels) { const k = +(process.env.RENDU_LARGEUR || pixels) / t.largeur; // pixels : la largeur d'un morceau (zone), à sa finesse finale
      t.largeur = Math.round(t.largeur * k); t.hauteur = Math.round(t.hauteur * k); }
    if (process.env.RENDU_PASSAGES) t.echantillons = +process.env.RENDU_PASSAGES;
    try {
      const { png, infos } = await page.evaluate((x) => window.rendreLieu(x), t), brute = Buffer.from(png.split(',')[1], 'base64');
      const image = fondu && !zone ? await fondre(brute, t.largeur, t.hauteur, fondu) : brute, essai = apercu || sortie;
      const fichier = essai ? path.join(sortie ?? ici, nom + '.png') : path.join(racine, vers);
      fs.mkdirSync(path.dirname(fichier), { recursive: true });
      await (essai ? sharp(image).png() : sharp(image).webp({ quality: qualite, alphaQuality: 92, effort: 5 })).toFile(fichier);
      if (!essai) for (const l of largeurs) await sharp(image).resize(l).webp({ quality: qualite, alphaQuality: 92, effort: 5 }).toFile(fichier.replace(/\.webp$/, `-${l}.webp`));
      console.log(nom, t.largeur + 'x' + t.hauteur, t.echantillons, 'passages', JSON.stringify(infos), Math.round(fs.statSync(fichier).size / 1024) + ' Ko', fichier);
    } catch (e) { process.exitCode = 1; console.log(nom, 'ÉCHEC', String(e.message).slice(0, 900)); }
  }
} finally {
  await nav.close();
}
