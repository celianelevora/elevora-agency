/*
 * Détache les blocs d'une rangée (RANGS, lieux-services-taches.mjs) pour qu'ils puissent grandir au survol sans image floue ni bord visible.
 *   node scripts/rendu/pieces-mobiles.mjs cadrer   <dossier> <rangée>   depuis des épreuves « -nu », « -N-plein », « -N-seul » : la zone de chaque bloc
 *   node scripts/rendu/pieces-mobiles.mjs detacher <dossier> <rangée>   depuis « -N-plein », « -vide », « -seul » : l'image de chaque bloc et sa place ; « fonds » à la fin : les seules images « -fond »
 * Le détachement lui-même : detachement.mjs ; « detacher » mesure l'écart avec l'image d'origine.
 */
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
import { RANGS } from './lieux-services-taches.mjs';
import { cherche, detache, flou, lire as ouvrir, sharp } from './detachement.mjs';

const ici = path.dirname(fileURLToPath(import.meta.url)), racine = path.join(ici, '..', '..');
const [, , action, dossier, nom, seulement] = process.argv, combien = RANGS[nom];
if (!combien || !['cadrer', 'detacher'].includes(action)) { console.log('rangées :', Object.keys(RANGS).join(', ')); process.exit(1); }
const lire = (f, k) => ouvrir(dossier, f, k);
const ecrire = (f, cle, v) => { const o = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {}; o[cle] = v; fs.writeFileSync(f, JSON.stringify(o, null, 1).replace(/\[\s+([^[\]{}]*?)\s+\]/g, (m, x) => '[' + x.replace(/\s+/g, ' ') + ']') + '\n'); };
const r5 = (x) => Math.round(x * 1e5) / 1e5;

if (action === 'cadrer') {
  const vide = await lire(nom + '-nu', 3), V = await flou(vide, 3), zones = [];
  for (let i = 1; i <= combien; i++) {
    const plein = await lire(`${nom}-${i}-plein`, 3), P = await flou(plein, 3), seul = await lire(`${nom}-${i}-seul`), { L, H } = plein;
    // l'objet et tout ce qu'il assombrit ou éclaire ; les ombres très pâles au loin se fondent d'elles-mêmes
    const o = cherche(L, H, (k) => seul.d[k * 4 + 3] > 40), z = cherche(L, H, (k) => seul.d[k * 4 + 3] > 40 || Math.abs(P[k * 3] - V[k * 3]) + Math.abs(P[k * 3 + 1] - V[k * 3 + 1]) + Math.abs(P[k * 3 + 2] - V[k * 3 + 2]) > 14);
    const x0 = Math.max(0, z[0] - 0.012), x1 = Math.min(1, z[2] + 0.012), y0 = Math.max(0, z[1] - 0.02), y1 = Math.min(1, z[3] + 0.015);
    zones.push([r5(x0), r5(y0), r5(x1 - x0), r5(y1 - y0)]); console.log(nom, i, 'objet', o.map((x) => x.toFixed(3)).join(' '), 'zone', zones.at(-1).join(' '));
  }
  ecrire(path.join(ici, 'zones-rangees.json'), nom, zones);
} else {
  const zones = JSON.parse(fs.readFileSync(path.join(ici, 'zones-rangees.json'), 'utf8'))[nom], places = [], vers = path.join(racine, 'public/agence/rangees'); fs.mkdirSync(vers, { recursive: true });
  for (let i = 1; i <= combien; i++) {
    if (seulement && !fs.existsSync(path.join(dossier, `${nom}-${i}-fond-plein.png`))) continue;
    const vide = await lire(`${nom}-${i}-vide`, 3), [zx, zy, zl, zh] = zones[i - 1];
    // « -fond » : le même bloc sans l'objet qui bouge (gestes-poses.mjs), s'il a été calculé
    for (const f of seulement ? ['-fond'] : ['', '-fond']) {
      if (f && !fs.existsSync(path.join(dossier, `${nom}-${i}${f}-plein.png`))) continue;
      const r = await detache({ plein: await lire(`${nom}-${i}${f}-plein`, 3), vide, seul: await lire(`${nom}-${i}${f}-seul`), traine: 0.012 * (vide.H / zh) }), { L, H, objet: o } = r, poidsKo = []; // agrandi, un long reflet quitterait sa marche
      for (const [s, k] of [['', 1], ['-moyen', 0.5]]) { const x = await sharp(r.image, { raw: { width: L, height: H, channels: 4 } }).resize(Math.round(L * k)).webp({ quality: k === 1 ? 84 : 86, alphaQuality: 92, effort: 6, smartSubsample: true }).toFile(path.join(vers, `${nom}-${i}${f}${s}.webp`)); poidsKo.push(Math.round(x.size / 1024)); }
      if (!f) places.push({ zone: [zx, zy, zl, zh], objet: [zx + o[0] * zl, zy + o[1] * zh, zx + o[2] * zl, zy + o[3] * zh].map(r5), taille: [L, H] });
      console.log(nom, i + f, `${L}x${H}`, 'écart moyen', r.ecart.toFixed(2), 'pire', Math.round(r.pire), 'poids', poidsKo.join(' et ') + ' Ko');
    }
  }
  fs.mkdirSync(path.join(racine, 'components/agence/rangee'), { recursive: true }); if (!seulement) ecrire(path.join(racine, 'components/agence/rangee/places.json'), nom, places);
}
