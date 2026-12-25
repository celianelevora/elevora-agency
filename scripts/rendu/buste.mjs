/*
 * Le buste blanc de l'agence (public/agence/statue-vivante.webp), détouré et complété, pour être posé dans les lieux
 * calculés par lieux.js. L'image d'origine est coupée net à gauche : le drapé, presque symétrique, est reflété de
 * l'autre côté du cou, sa lumière raccordée le long de la coupe.
 *   node scripts/rendu/buste.mjs   ->  scripts/rendu/sources/buste.webp (transparent)
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const sharp = createRequire(import.meta.url)('sharp');
const ici = path.dirname(fileURLToPath(import.meta.url));
const source = path.join(ici, '..', '..', 'public', 'agence', 'statue-vivante.webp');

// le contour, relevé à la main sur l'image, depuis le devant du cou, dans le sens de l'horloge
const CONTOUR = [
  [764, 712], [742, 696], [720, 678], [700, 660], [680, 632], [662, 595], [645, 565], [632, 536], [622, 530], [607, 515], [599, 500], [597, 480],
  [585, 465], [572, 450], [566, 430], [570, 407], [579, 395], [567, 375], [556, 357], [551, 335], [559, 312], [566, 300], [557, 285], [553, 260],
  [560, 235], [575, 217], [590, 212], [589, 190], [595, 165], [607, 145], [627, 122], [655, 102], [685, 102], [695, 85], [720, 62], [755, 47],
  [800, 40], [830, 41], [870, 42], [900, 36], [920, 45], [950, 57], [977, 60], [995, 69], [1012, 67], [1040, 80], [1057, 100], [1075, 120],
  [1102, 125], [1127, 145], [1142, 175], [1165, 192], [1182, 220], [1187, 243], [1212, 240], [1240, 255], [1260, 282], [1269, 320], [1267, 347],
  [1282, 372], [1292, 415], [1290, 455], [1275, 492], [1248, 516], [1252, 550], [1242, 585], [1220, 620], [1185, 640], [1152, 637], [1145, 665],
  [1127, 695], [1102, 712], [1077, 714], [1077, 760], [1085, 805], [1100, 842], [1125, 872], [1147, 891], [1165, 881], [1192, 876], [1222, 881],
  [1240, 896], [1265, 892], [1282, 907], [1315, 907], [1340, 922], [1355, 945], [1367, 962], [1415, 965], [1450, 982], [1480, 1002], [1494, 1030],
  [1487, 1065], [1467, 1100], [1455, 1145], [1440, 1185], [1420, 1225], [1405, 1257], [1392, 1280], [1375, 1307], [1362, 1345], [1345, 1372],
  [1325, 1405], [1317, 1435], [1297, 1450], [1220, 1472], [1180, 1494], [1050, 1500], [900, 1520], [777, 1510],
  // la partie complétée : le bas du drapé, l'épaule, le devant du cou
  [752, 1478], [712, 1402], [664, 1302], [610, 1186], [570, 1076], [556, 1000], [566, 944], [590, 906], [622, 890], [660, 884], [700, 884], [728, 862], [746, 826], [758, 780],
];
const COUPE = 780, AXE = 925;

const { data, info } = await sharp(source).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const l = info.width, h = info.height;
const lis = (x, y, k) => data[(Math.min(h - 1, Math.max(0, Math.round(y))) * l + Math.min(l - 1, Math.max(0, Math.round(x)))) * 3 + k];
const doux = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

const image = Buffer.alloc(l * h * 3);
data.copy(image);
// la lumière de chaque côté de la coupe, ligne par ligne, lissée
const rapport = new Float32Array(h);
for (let y = 0; y < h; y++) {
  let vrai = 0, reflet = 0;
  for (let i = 0; i < 26; i++) { vrai += lis(COUPE + 2 + i, y, 1); reflet += lis(2 * AXE - COUPE - i, y, 1); }
  rapport[y] = Math.min(1.5, Math.max(0.75, vrai / Math.max(1, reflet)));
}
const lisse = rapport.map((_, y) => { let s = 0, n = 0; for (let j = -46; j <= 46; j += 2) { const v = rapport[Math.min(h - 1, Math.max(0, y + j))]; s += v; n++; } return s / n; });
for (let y = 700; y < h; y++) for (let x = 480; x < COUPE + 36; x++) {
  const bas = doux(1150, 1290, y), t = 1 - doux(COUPE, COUPE + 36, x);
  if (t <= 0) continue;
  const u = 2 * AXE - x, v = 2 * (COUPE + 4) - x;
  const haut = [0, 1, 2].map((k) => lis(u, y, k));
  // le reflet du dos porte la lampe rose : ici, face au jour, la pierre est blanche
  const lum = 0.3 * haut[0] + 0.55 * haut[1] + 0.15 * haut[2], blanc = [lum * 1.0, lum * 0.985, lum * 0.995];
  for (let k = 0; k < 3; k++) {
    const a = Math.min(250, blanc[k] * lisse[y]), b = lis(v, y, k);
    // le volume tourne : la pierre s'assombrit doucement vers le bord
    const rond = 0.80 + 0.20 * doux(556 + 0.36 * Math.max(0, y - 1000), 700 + 0.2 * Math.max(0, y - 1000), x);
    const c = (a * (1 - bas) + b * bas) * rond, p = (y * l + x) * 3 + k;
    image[p] = Math.round(image[p] * (1 - t) + c * t);
  }
}

// le masque : une courbe douce par les points relevés, rentrée de deux pixels
const pts = CONTOUR, n = pts.length;
let d = `M${pts[0]}`;
for (let i = 0; i < n; i++) {
  const [a, b, c, e] = [-1, 0, 1, 2].map((k) => pts[(i + k + n) % n]);
  d += `C${b[0] + (c[0] - a[0]) / 6} ${b[1] + (c[1] - a[1]) / 6} ${c[0] - (e[0] - b[0]) / 6} ${c[1] - (e[1] - b[1]) / 6} ${c[0]} ${c[1]}`;
}
const masque = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${l}" height="${h}"><rect width="100%" height="100%" fill="#000"/><path d="${d}Z" fill="#fff" stroke="#000" stroke-width="5"/></svg>`)).blur(1.1).extractChannel(0).raw().toBuffer();
const cadre = { left: 530, top: 20, width: 980, height: 1510 };
const complet = await sharp(image, { raw: { width: l, height: h, channels: 3 } }).joinChannel(masque, { raw: { width: l, height: h, channels: 1 } }).png().toBuffer();
// retourné : elle regarde vers le texte
await sharp(complet).extract(cadre).flop().webp({ quality: 94, alphaQuality: 100, effort: 5 }).toFile(path.join(ici, 'sources', 'buste.webp'));
console.log('sources/buste.webp', cadre.width, cadre.height);
