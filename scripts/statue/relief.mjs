/**
 * Le relief de la statue blanche des questions, calculé une fois (public/agence/statue-questions.webp, 760 x 2000).
 * Le film ne tourne pas autour d'elle : pas de stéréo possible. Le volume est donc modelé ici, forme par forme, sur
 * l'image (crâne, visage, cou, épaules, nez, paupières, lèvres…), affiné par les creux et les reflets du marbre.
 * Le bord droit de l'image est le milieu du visage : il ne s'arrondit pas.
 *   node scripts/statue/relief.mjs
 * Sorties : components/agence-accueil/statue/relief.webp (R et G : profondeur sur 16 bits, B : où la lumière agit)
 * et normales.webp, en demi-résolution ; public/agence/questions-mur.webp, le mur de la partie.
 */
import { mkdirSync } from 'node:fs';
import sharp from 'sharp';

const SOURCE = 'public/agence/statue-questions.webp';
const SORTIE = 'components/agence-accueil/statue';
const PROFOND = 700; // la profondeur maximale, en pixels de l'image

const { data, info } = await sharp(SOURCE).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const L = info.width, H = info.height, n = L * H;

/* --- la découpe : on rogne le liseré clair autour de la silhouette --- */
const dist = new Float32Array(n).fill(1e6);
for (let i = 0; i < n; i++) if (data[i * 4 + 3] < 128) dist[i] = 0;
const passe = (sens) => {
  const voisins = [[-1, 0, 1], [0, -1, 1], [-1, -1, 1.414], [1, -1, 1.414]];
  for (let k = 0; k < n; k++) {
    const i = sens > 0 ? k : n - 1 - k, x = i % L, y = (i / L) | 0;
    for (const [dx, dy, c] of voisins) {
      const a = x + dx * sens, b = y + dy * sens;
      if (a < 0 || a >= L || b < 0 || b >= H) continue;
      const v = dist[b * L + a] + c;
      if (v < dist[i]) dist[i] = v;
    }
  }
};
passe(1); passe(-1);

/* --- la lumière du marbre, pour le détail --- */
const gris = Buffer.alloc(n);
for (let i = 0; i < n; i++) gris[i] = data[i * 4 + 3] < 128 ? 205 : Math.round(data[i * 4] * 0.3 + data[i * 4 + 1] * 0.59 + data[i * 4 + 2] * 0.11);
const flou = async (s) => sharp(gris, { raw: { width: L, height: H, channels: 1 } }).blur(s).toColourspace('b-w').raw().toBuffer();
const [f1, f5, f24] = [await flou(1.2), await flou(5), await flou(24)];

/* --- les formes --- */
const doux = (a, b, k = 90) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + (h * h * k) / 4; };
/** une calotte : centre, demi-axes, hauteur, socle, rotation */
const calotte = (x, y, cx, cy, rx, ry, h, z0 = 0, a = 0) => {
  const c = Math.cos(a), s = Math.sin(a), u = ((x - cx) * c + (y - cy) * s) / rx, v = (-(x - cx) * s + (y - cy) * c) / ry, d = 1 - u * u - v * v;
  // le bord raccorde en pente douce : jamais de marche ni d'arête au pourtour d'une forme
  return d > 0 ? z0 * marche(0, 0.6, d) + h * Math.sqrt(d * Math.min(1, d * 3)) : 0;
};
/** une bosse douce (ou un creux si h < 0) */
const bosse = (x, y, cx, cy, rx, ry, h, a = 0) => {
  const c = Math.cos(a), s = Math.sin(a), u = ((x - cx) * c + (y - cy) * s) / rx, v = (-(x - cx) * s + (y - cy) * c) / ry;
  return h * Math.exp(-(u * u + v * v) * 1.6);
};
function marche(a, b, t) {
  const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k);
}

const z = new Float32Array(n);
for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) {
  const i = y * L + x;
  // le crâne et la chevelure, le visage, le cou, puis les épaules drapées
  let p = calotte(x, y, 790, 640, 620, 640, 330);
  p = doux(p, calotte(x, y, 800, 830, 430, 530, 320, 100));
  const cou = 1 - ((x - 800) / 285) ** 2;
  if (cou > 0) p = doux(p, 250 * Math.sqrt(cou) * marche(1060, 1250, y) * (1 - 0.35 * marche(1700, 1900, y)), 60);
  p = doux(p, calotte(x, y, 720, 2180, 780, 640, 300, 40), 70);
  // la mâchoire, le menton et les boucles : des bosses larges, sans arête
  p += bosse(x, y, 800, 1110, 320, 250, 96);
  p += bosse(x, y, 350, 610, 200, 230, 66) + bosse(x, y, 480, 440, 250, 150, 52, -0.35) + bosse(x, y, 640, 250, 300, 190, 56, -0.3);
  p += bosse(x, y, 360, 940, 40, 75, 34); // le lobe de l'oreille
  p += bosse(x, y, 590, 650, 150, 34, 30, 0.06) - bosse(x, y, 575, 720, 120, 62, 46); // l'arcade, puis le creux de l'œil
  p += bosse(x, y, 577, 738, 78, 40, 34) + bosse(x, y, 577, 697, 88, 17, 16) - bosse(x, y, 578, 716, 92, 8, 10); // le globe, la paupière, son pli
  p += bosse(x, y, 752, 840, 48, 200, 84) + bosse(x, y, 742, 968, 56, 50, 74) + bosse(x, y, 700, 988, 36, 30, 34); // l'arête, le bout, l'aile
  p -= bosse(x, y, 714, 997, 22, 12, 22);
  p += bosse(x, y, 735, 1108, 92, 24, 24, 0.06) - bosse(x, y, 722, 1128, 100, 8, 20, 0.05) + bosse(x, y, 732, 1157, 82, 30, 30); // les lèvres
  p += bosse(x, y, 752, 1255, 105, 70, 40) + bosse(x, y, 545, 955, 150, 180, 26); // le menton, la pommette
  // le marbre : les mèches, les plis du drapé, le grain
  const cheveux = Math.max(1 - marche(360, 480, x), 1 - marche(380, 520, y)), drape = marche(1640, 1720, y);
  p += (f1[i] - f5[i]) * (0.12 + 0.3 * cheveux + 0.2 * drape) + (f5[i] - f24[i]) * (0.14 + 0.34 * cheveux + 0.5 * drape);
  // le bord de la silhouette s'arrondit vers l'arrière
  const b = Math.min(1, Math.max(0, (dist[i] - 8) / 80));
  z[i] = Math.max(0, Math.min(PROFOND, p)) * (0.25 + 0.75 * Math.sqrt(b * (2 - b)));
}

/* --- à demi-résolution, adoucie, avec ses normales --- */
const l = L / 2, h = H / 2;
let demi = new Float32Array(l * h);
for (let y = 0; y < h; y++) for (let x = 0; x < l; x++) {
  const a = 2 * y * L + 2 * x;
  demi[y * l + x] = (z[a] + z[a + 1] + z[a + L] + z[a + L + 1]) / 4;
}
for (let tour = 0; tour < 5; tour++) {
  const s = new Float32Array(l * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < l; x++) {
    let t = 0, k = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const a = x + dx, b = y + dy;
      if (a >= 0 && a < l && b >= 0 && b < h) { const p = (dx ? 1 : 2) * (dy ? 1 : 2); t += demi[b * l + a] * p; k += p; }
    }
    s[y * l + x] = t / k;
  }
  demi = s;
}
/* où la lumière peut changer : la statue seule, en bord doux (l'image, elle, reste l'originale) */
const plein = Buffer.alloc(n);
for (let i = 0; i < n; i++) plein[i] = data[i * 4 + 3] < 128 ? 0 : 255;
const rond = await sharp(plein, { raw: { width: L, height: H, channels: 1 } }).blur(4).toColourspace('b-w').raw().toBuffer();
const masque = Buffer.alloc(n);
// la lumière meurt bien avant le contour (14 à 40 pixels de l'image, soit 5 à 14 à l'écran d'un portable) : aucun liseré
for (let i = 0; i < n; i++) masque[i] = Math.round(marche(0.5, 0.95, rond[i] / 255) * marche(14, 40, dist[i]) * 255);
const relief = Buffer.alloc(l * h * 3), normales = Buffer.alloc(l * h * 3);
// les normales viennent d'un relief adouci : sinon le grain fait briller le marbre comme du métal
let adouci = demi;
for (let k = 0; k < 8; k++) {
  const t = Float32Array.from(adouci);
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < l - 1; x++) {
    const i = y * l + x;
    t[i] = (adouci[i] * 4 + adouci[i - 1] + adouci[i + 1] + adouci[i - l] + adouci[i + l]) / 8;
  }
  adouci = t;
}
const lire = (x, y) => adouci[Math.min(h - 1, Math.max(0, y)) * l + Math.min(l - 1, Math.max(0, x))];
for (let y = 0; y < h; y++) for (let x = 0; x < l; x++) {
  const i = y * l + x, v = Math.round((demi[i] / PROFOND) * 65535);
  relief[i * 3] = v >> 8;
  relief[i * 3 + 1] = v & 255;
  relief[i * 3 + 2] = masque[(2 * y) * L + 2 * x];
  const nx = -(lire(x + 1, y) - lire(x - 1, y)) / 4, ny = (lire(x, y + 1) - lire(x, y - 1)) / 4, k = Math.hypot(nx, ny, 1);
  normales[i * 3] = Math.round((nx / k / 2 + 0.5) * 255);
  normales[i * 3 + 1] = Math.round((ny / k / 2 + 0.5) * 255);
  normales[i * 3 + 2] = Math.round((1 / k / 2 + 0.5) * 255);
}
mkdirSync(SORTIE, { recursive: true });
const ecrire = (buf, nom, q) => sharp(buf, { raw: { width: l, height: h, channels: 3 } }).webp(q).toFile(`${SORTIE}/${nom}.webp`);
const a = await ecrire(relief, 'relief', { lossless: true }), b = await ecrire(normales, 'normales', { quality: 92 });
console.log('relief', a.size, 'normales', b.size);

/* --- le mur de la partie : l'image d'origine (public/faq-fond.webp), élargie par sa pierre nue pour les grands écrans.
   La statue reste à sa place exacte, contre le bord droit. --- */
const MUR = 'public/faq-fond.webp', LARGE = 5400;
const bande = await sharp(MUR).extract({ left: 620, top: 0, width: 560, height: H }).toBuffer(); // après le cercle du coin, qui ferait des arches
const miroir = await sharp(bande).flop().toBuffer();
const morceaux = [{ input: await sharp(MUR).extract({ left: 0, top: 0, width: 1180, height: H }).toBuffer(), left: 0, top: 0 }];
for (let x = 1180, k = 0; x < LARGE - 868; x += 560, k++) morceaux.push({ input: k % 2 ? bande : miroir, left: x, top: 0 });
morceaux.push({ input: await sharp(MUR).extract({ left: 1180, top: 0, width: 868, height: H }).toBuffer(), left: LARGE - 868, top: 0 });
const mur = await sharp({ create: { width: LARGE, height: H, channels: 3, background: '#e9e7ed' } }).composite(morceaux).webp({ quality: 80 }).toFile('public/agence/questions-mur.webp');
console.log('mur', mur.size);
