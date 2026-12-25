/*
 * CRM/ERP, la dernière pièce : le ciel de l'accueil (public/agence/temple/ciel-aube.webp), ramené à l'aube, rose et indigo
 * (le plein jour n'arrive qu'après, avec le temple du pied commun), et rendu plus haut pour
 * porter les questions. Le haut du ciel est étiré, un peu assombri (texte blanc), et le bas se perd dans la brume du pied commun.
 *   node scripts/rendu/crm-matin.mjs
 */
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const sharp = createRequire(import.meta.url)('sharp'), racine = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'public', 'agence');
const L = 2752, HAUT = 1060, BAS = 1090, COUPE = 250, H = HAUT + BAS, BRUME = '#eae9ee'; // COUPE : hauteur du haut du ciel d'origine que l'on étire
const source = await sharp(path.join(racine, 'temple', 'ciel-aube.webp')).removeAlpha().recomb([[0.98, 0.02, 0.12], [0.05, 0.82, 0.02], [0.02, 0.06, 0.84]]).toBuffer(), { width: l, height: h } = await sharp(source).metadata();
const k = L / l, haut = await sharp(source).extract({ left: 0, top: 0, width: l, height: COUPE }).resize(L, HAUT, { fit: 'fill', kernel: 'cubic' }).blur(3).toBuffer();
const bas = await sharp(source).extract({ left: 0, top: COUPE, width: l, height: Math.min(h - COUPE, Math.round(BAS / k)) }).resize(L, BAS, { fit: 'fill', kernel: 'lanczos3' }).toBuffer();
// dessiné petit puis agrandi : au-delà de 2000 px de haut, le dessin se fait par tranches et leur jointure se voit
const voile = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${L / 4}" height="${Math.round(H / 4)}"><defs>
<linearGradient id="n" x2="0" y2="1"><stop offset="0" stop-color="#141a4e" stop-opacity=".66"/><stop offset=".5" stop-color="#262c78" stop-opacity=".36"/><stop offset=".68" stop-color="#4a4a98" stop-opacity="0"/></linearGradient>
<linearGradient id="g" x2="1" y2="0"><stop offset="0" stop-color="#fff"/><stop offset=".56" stop-color="#fff"/><stop offset=".86" stop-color="#000"/></linearGradient><mask id="m"><rect width="100%" height="100%" fill="url(#g)"/></mask>
<linearGradient id="b" x2="0" y2="1">${[[78, 0], [83, .06], [88, .26], [92, .52], [96, .82], [99, .98], [100, 1]].map(([p, a]) => `<stop offset="${p}%" stop-color="${BRUME}" stop-opacity="${a}"/>`).join("")}</linearGradient></defs>
<rect width="100%" height="100%" fill="url(#n)" mask="url(#m)"/><rect width="100%" height="100%" fill="url(#b)"/></svg>`)).resize(L, H, { fit: 'fill', kernel: 'cubic' }).png().toBuffer();
const image = await sharp({ create: { width: L, height: H, channels: 3, background: BRUME } }).composite([{ input: haut, left: 0, top: 0 }, { input: bas, left: 0, top: HAUT }, { input: voile }]).png().toBuffer();
for (const t of [L, 1600]) { const f = path.join(racine, 'lieux', t === L ? 'crm-matin.webp' : `crm-matin-${t}.webp`), r = await sharp(image).resize(t).webp({ quality: 90, effort: 5 }).toFile(f); console.log(f, r.width + 'x' + r.height, Math.round(r.size / 1024) + ' Ko'); }
