/*
 * Assemble les poses calculées d'un objet qui bouge (gestes-poses.mjs) en une planche : une pose par case, l'objet et son ombre sur fond
 * transparent, prête à être posée sur l'image sans l'objet.
 *   node scripts/rendu/gestes.mjs <dossier des poses> <geste>[,<geste>]
 * Écrit public/agence/gestes/<geste>.avif (deux fois plus léger que WebP pour des ombres transparentes), sa moitié « -moyen », et leur plan dans components/agence/rangee/gestes.json.
 */
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
import { CAMION } from './gestes-poses.mjs';
import { GESTES } from './lieux-services-taches.mjs';
import { cherche, detache, lire, sharp } from './detachement.mjs';

const racine = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..'), [, , dossier, noms = ''] = process.argv, vers = path.join(racine, 'public/agence/gestes'), plan = path.join(racine, 'components/agence/rangee/gestes.json');
fs.mkdirSync(vers, { recursive: true });
/** Autour du voyage : la place de la camionnette sans elle (bords fondus), ce qui passe devant elle, un moyeu. Pris dans les grandes images, à la taille du site. */
async function quartier(g) {
  const ecrire = (i, f) => i.webp({ quality: 88, alphaQuality: 90, effort: 6, smartSubsample: true }).toFile(path.join(vers, f + '.webp')), r5 = (x) => Math.round(x * 1e5) / 1e5;
  const fond = await lire(dossier, 'application-quartier-fond', 4), devant = await lire(dossier, 'application-quartier-devant', 4), { L, H } = fond;
  // des bords au point près, pour que rien ne se décale
  const morceau = async (s, [x, y, l, h], fondu) => { const a = Math.round(x * L), b = Math.round(y * H), c = Math.round(l * L), d = Math.round(h * H), m = await sharp(s.d, { raw: { width: L, height: H, channels: 4 } }).extract({ left: a, top: b, width: c, height: d }).raw().toBuffer();
    if (fondu) for (let i = 0; i < c * d; i++) { const u = Math.min(1, Math.min(i % c, c - 1 - (i % c), (i / c) | 0, d - 1 - ((i / c) | 0)) / (0.03 * c)); m[i * 4 + 3] = Math.round(255 * u * u * (3 - 2 * u)); }
    return [sharp(m, { raw: { width: c, height: d, channels: 4 } }).resize(Math.round((c * 2752) / L)), [a / L, b / H, c / L, d / H].map(r5)]; };
  const [x, y, l, h] = g.zones[CAMION.poses.findIndex((p) => Math.abs(p.x - CAMION.place) < 1e-6)], [sans, zs] = await morceau(fond, [x - 0.004, y - 0.006, l + 0.008, h + 0.012], true); await ecrire(sans, 'quartier-sans');
  const o = cherche(L, H, (k) => devant.d[k * 4 + 3] > 4), [av, zd] = await morceau(devant, [o[0], o[1], o[2] - o[0], o[3] - o[1]]); await ecrire(av, 'quartier-devant');
  await ecrire(sharp(path.join(dossier, 'geste-quartier-camion-moyeu.png')), 'quartier-moyeu');
  return { sans: zs, devant: zd };
}
for (const nom of noms.split(',')) {
  const g = GESTES[nom], n = g.poses.length, { L, H } = await lire(dossier, `geste-${nom}-0-plein`, 3), vide = g.opaque || g.pas ? null : await lire(dossier, `geste-${nom}-fond`, 3), bord = 2, l = 2 * Math.ceil(L / 2) + 2 * bord, h = 2 * Math.ceil(H / 2) + 2 * bord;
  const ajuste = (d) => sharp(d, { raw: { width: L, height: H, channels: 4 } }).resize(l - 2 * bord, h - 2 * bord, { fit: 'fill' }).png().toBuffer(); // la pose remplit sa case, d'une taille paire : sinon elle se décale d'un point
  let colonnes = 1; while (colonnes * l < Math.ceil(n / colonnes) * h) colonnes++;
  const cases = []; let ecart = 0, pire = 0, auBord = 0;
  for (let k = 0; k < n; k++) {
    if (g.opaque) { // un morceau de l'image, dont les bords se fondent dans l'image fixe
      const p = await lire(dossier, `geste-${nom}-${k}-plein`, 4), b = g.bords ?? 0.04, [bx, haut, bas] = Array.isArray(b) ? [b[0] * L, b[1] * H, b[2] * H] : [b * L, b * L, b * L], doux = (u) => (u >= 1 ? 1 : u * u * (3 - 2 * u)); // un halo : trois bords à part, coins arrondis
      for (let i = 0; i < L * H; i++) { const x = i % L, y = (i / L) | 0; p.d[i * 4 + 3] = Math.round(255 * doux(Math.min(x, L - 1 - x) / bx) * doux(y / haut) * doux((H - 1 - y) / bas)); }
      cases.push({ input: await ajuste(p.d), left: (k % colonnes) * l + bord, top: Math.floor(k / colonnes) * h + bord }); continue;
    }
    const r = await detache({ plein: await lire(dossier, `geste-${nom}-${k}-plein`, 3), vide: vide ?? (await lire(dossier, `geste-${nom}-${k}-fond`, 3)), seul: g.lumiere ? null : await lire(dossier, `geste-${nom}-${k}-seul`), ...(g.lumiere ? { grains: [0.4, 0.4], seuil: 0.02 } : { grains: [3, 7], seuil: 0.01, bas: g.bas ?? 0, traine: g.traine ? 0.012 * (H / g.zone[3]) : 0 }), bordure: 0.02 });
    ecart += r.ecart / n; pire = Math.max(pire, r.pire); auBord = Math.max(auBord, r.auBord);
    cases.push({ input: await ajuste(r.image), left: (k % colonnes) * l + bord, top: Math.floor(k / colonnes) * h + bord });
  }
  const planche = await sharp({ create: { width: colonnes * l, height: Math.ceil(n / colonnes) * h, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite(cases).png().toBuffer(), ko = [];
  for (const [s, k] of [['', 1], ['-moyen', 0.5]]) ko.push(Math.round((await sharp(planche).resize((colonnes * l) * k).avif({ quality: g.qualite ?? 42, effort: 5, chromaSubsampling: '4:4:4' }).toFile(path.join(vers, `${nom}${s}.avif`))).size / 1024));
  const o = fs.existsSync(plan) ? JSON.parse(fs.readFileSync(plan, 'utf8')) : {}; o[nom] = { zone: g.zone, poses: n, colonnes, case: [l, h], bord, ...(g.boucle ? { boucle: true } : {}), ...(g.instants ? { instants: g.instants } : {}), ...g.jeu };
  if (g.pas) { // le voyage : où est la case à chaque pose, où sont les deux moyeux dedans, leur rayon, et la distance parcourue pour un rayon de roue
    const C = CAMION, [zx0, zy, zl, zh] = g.zone, r = (x) => Math.round(x * 1e4) / 1e4;
    Object.assign(o[nom], { cases: g.zones.map((z) => z[0]), moyeux: g.poses.map((_, k) => { const { x, y, penche } = C.poses[k]; return C.essieux.flatMap((e) => { const [u, v] = g.voir([x + C.h * (e * Math.cos(penche) - 0.17 * Math.sin(penche)), C.sol + y + C.h * (e * Math.sin(penche) + 0.17 * Math.cos(penche)), C.z + 0.38 * C.h]); return [r((u - g.zones[k][0]) / zl), r((v - zy) / zh)]; }); }), moyeu: r(g.moyeu / zl), tour: C.rayon, ...(await quartier(g)), pas: 1 / 30, depart: C.poses.findIndex((p) => Math.abs(p.x - C.place) < 1e-6) });
  }
  fs.writeFileSync(plan, JSON.stringify(o, null, 1).replace(/\[\s+([^[\]{}]*?)\s+\]/g, (m, x) => '[' + x.replace(/\s+/g, ' ') + ']') + '\n');
  console.log(nom, n, 'poses', `${colonnes * l}x${Math.ceil(n / colonnes) * h}`, 'écart moyen', ecart.toFixed(2), 'pire', Math.round(pire), "ombre au bord", auBord.toFixed(3), 'poids', ko.join(' et ') + ' Ko');
}
