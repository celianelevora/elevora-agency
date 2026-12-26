/**
 * Le mur des promesses : deux grandes dalles d'un marbre presque noir à veines d'or patiné (à la manière du Portor), sciées dans le même bloc et posées bord à bord
 * (pas en miroir : la symétrie dessinait une tache d'encre au centre). Calcul point par point, sans carte graphique :
 *  - la pierre coule : un champ de couches déformé plusieurs fois, d'où des veines qui s'étirent, se pincent et se perdent ;
 *  - elle se fracture : un réseau de cassures fines entre des blocs étirés dans le même sens ;
 *  - le dépôt n'est que d'un côté de la veine, comme dans la vraie pierre ; les veines sont d'or, presque couchées.
 *    (Des veines blanches en biais sur des nappes bleues se lisaient comme un ciel d'orage : à ne pas refaire.)
 * Rien ne dépasse, derrière le texte, une clarté qui ferait tomber le contraste sous 4,5 (voir `plafond`).
 * Sorties : public/agence/marbre-nuit.webp (2752 x 1200) et marbre-nuit-tel.webp (900 x 1800).
 * Lancer : node scripts/rendu/marbre.mjs [dossier d'essai]
 */
import sharp from 'sharp';

const dossier = process.argv[2] || 'public/agence';
const P = new Uint8Array(512), GX = new Float32Array(256), GY = new Float32Array(256);
{
  let g = 20261225;
  const h = () => ((g = (Math.imul(g, 1664525) + 1013904223) >>> 0) / 4294967296);
  const t = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i--) { const j = (h() * (i + 1)) | 0; [t[i], t[j]] = [t[j], t[i]]; }
  for (let i = 0; i < 512; i++) P[i] = t[i & 255];
  for (let i = 0; i < 256; i++) { const a = h() * 6.28318; GX[i] = Math.cos(a); GY[i] = Math.sin(a); }
}
const borne = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const lis = (a, b, v) => { const t = borne((v - a) / (b - a)); return t * t * (3 - 2 * t); };
function bruit(x, y) {
  const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, I = i & 255, J = j & 255;
  const a = P[P[I] + J], b = P[P[I + 1] + J], c = P[P[I] + J + 1], d = P[P[I + 1] + J + 1];
  const s = u * u * u * (u * (u * 6 - 15) + 10), t = v * v * v * (v * (v * 6 - 15) + 10);
  const n0 = GX[a] * u + GY[a] * v, n1 = GX[b] * (u - 1) + GY[b] * v, n2 = GX[c] * u + GY[c] * (v - 1), n3 = GX[d] * (u - 1) + GY[d] * (v - 1);
  return (n0 + (n1 - n0) * s + (n2 - n0 + (n0 - n1 - n2 + n3) * s) * t) * 1.42;
}
const fbm = (x, y, n) => { let a = 0.5, s = 0; for (let k = 0; k < n; k++) { s += a * bruit(x, y); x = x * 2.03 + 17.3; y = y * 2.03 - 9.1; a *= 0.5; } return s; };
/** distance au bord entre deux blocs, et numéro du bloc */
function blocs(x, y) {
  const i = Math.floor(x), j = Math.floor(y); let f1 = 9, f2 = 9, id = 0;
  for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
    const h = P[P[(i + a) & 255] + ((j + b) & 255)], px = i + a + 0.5 + GX[h] * 0.46, py = j + b + 0.5 + GY[h] * 0.46, d = Math.hypot(px - x, py - y);
    if (d < f1) { f2 = f1; f1 = d; id = h; } else if (d < f2) f2 = d;
  }
  return [f2 - f1, id];
}

const CAP = 0.27, CX = Math.cos(CAP), CY = Math.sin(CAP); // le sens des couches, en biais
/** le champ des couches en un point : ses niveaux entiers sont les veines */
function couches(x, y, freq, graine) {
  const u = x * CX + y * CY, v = -x * CY + y * CX;
  const g = graine * 7.7, w1 = fbm(u * 0.9 + g, v * 0.42 + 3 + g, 3), w2 = fbm(u * 2.6 + w1 * 1.7 + g, v * 1.15 - 5, 4);
  return v * freq + w1 * 0.8 + w2 * 0.4 + fbm(x * 9 + g, y * 9, 3) * 0.022 * freq + bruit(x * 44, y * 44 + g) * 0.004 * freq;
}

async function mur(nom, l, h, joint, qualite, plafond) {
  const img = Buffer.alloc(l * h * 3), E = 1 / 1200, pas = 1.5 * E;
  for (let y = 0; y < h; y++) for (let x = 0; x < l; x++) {
    // la deuxième dalle vient d'un autre endroit du bloc : les veines s'arrêtent net au joint
    const droite = joint && x > joint * l, X = x * E + (droite ? 4.2 : 0.35), Y = y * E + (droite ? 2.6 : 0);
    // le fond : des masses sombres et des nappes bleu gris
    const m1 = fbm(X * 1.1 + 4, Y * 1.1, 4), m2 = fbm(X * 3.4 + m1 * 2.2, Y * 2.2 - 8, 5);
    let clair = 0.3 + m1 * 0.2 + m2 * 0.24;
    // les cristaux : la pierre n'est jamais lisse de près
    const [bd, id] = blocs(X * 92 + m2 * 3, Y * 92);
    clair += ((id % 17) / 17 - 0.5) * 0.17 + (1 - lis(0, 0.12, bd)) * -0.05 + bruit(X * 150, Y * 150) * 0.1 + bruit(X * 420, Y * 420) * 0.13;
    let r = 7 + clair * 17, v = 8 + clair * 20, b = 17 + clair * 34;

    // les veines, en trois familles
    let blanc = 0, or = 0;
    // les veines vont par faisceaux, entre de longues plages de pierre nue
    const bande = fbm(X * 0.5 + 40, (Y - X * 0.27) * 2.4, 3) * 0.9 - 0.06;
    const famille = (freq, graine, large, forceMax, voile) => {
      const f = couches(X, Y, freq, graine), n = Math.round(f), d = f - n;
      const gx = couches(X + pas, Y, freq, graine) - f, gy = couches(X, Y + pas, freq, graine) - f, pente = Math.hypot(gx, gy) / 1.5 + 1e-5;
      const px = d / pente; // distance à la veine, en pixels, signée
      // chaque veine vit : elle s'épanouit, se pince, disparaît
      const vie = fbm(X * 1.5 + n * 5.3 + graine, Y * 1.5 - n * 3.1, 3) * 0.7 + bande, e = large * lis(-0.3, 0.55, vie) ** 1.6 + 0.35, la = lis(-0.24, 0.2, vie);
      // le bord ronge et le coeur se troue : du calcaire, pas un trait de peinture
      const ronge = bruit(X * 38, Y * 38) * 0.9 + bruit(X * 110, Y * 110) * 0.7;
      const coeur = (1 - lis(e * 0.4, e + 1, Math.abs(px + ronge * e))) * lis(-0.62, 0.05, bruit(X * 30 + 9, Y * 30) + bruit(X * 85, Y * 85) * 0.6 + 0.1);
      const grain = 0.62 + 0.38 * bruit(X * 46, Y * 46) + 0.25 * bruit(X * 130, Y * 130);
      const cote = px > 0 ? Math.exp(-px / (voile * (0.5 + e * 0.22))) : Math.exp(px / 2.4) * 0.6;
      blanc = Math.max(blanc, la * forceMax * borne(coeur * (0.72 + 0.4 * grain) + cote * 0.34 * grain));
      or = Math.max(or, la * coeur * lis(0.12, 0.5, fbm(X * 2.2 - n * 2, Y * 2.2 + 11, 3))); // le coeur pâlit par endroits
    };
    famille(2.1, 1, 6.4, 0.86, 30);
    famille(4.6, 2, 2.3, 0.5, 14);
    famille(9.5, 3, 0.8, 0.28, 8);
    // les cassures : fines, anguleuses, souvent absentes
    const cu = X * CX + Y * CY, cv = -X * CY + Y * CX, wa = fbm(X * 3, Y * 3, 3) * 0.55;
    const [fd] = blocs(cu * 3.1 + wa, cv * 6.4 + wa * 1.4);
    const la2 = lis(0.02, 0.34, fbm(X * 2.1 + 31, Y * 2.1, 3));
    const [fd2] = blocs((cu + pas * 2) * 3.1 + wa, cv * 6.4 + wa * 1.4), [fd3] = blocs(cu * 3.1 + wa, (cv + pas * 2) * 6.4 + wa * 1.4);
    const large2 = fd / (Math.hypot(fd2 - fd, fd3 - fd) / 3 + 1e-3); // en pixels : une cassure garde la même finesse partout
    blanc = Math.max(blanc, (1 - lis(0.3, 1.5, large2)) * la2 * 0.16 * (0.7 + 0.5 * bruit(X * 50, Y * 50)));

    // derrière le texte la pierre se retient, dans les marges elle parle
    const xx = x / l, yy = y / h, marge = joint ? Math.max(1 - lis(0.035, 0.085, xx), lis(0.935, 0.975, xx), (1 - lis(0.02, 0.1, yy)), lis(0.93, 1, yy), lis(0.55, 0.66, xx) * (1 - lis(0.16, 0.26, yy))) : Math.max(1 - lis(0, 0.05, xx), lis(0.95, 1, xx));
    const k = plafond + (1 - plafond) * marge;
    blanc *= k; or *= k;
    r += (184 - r) * blanc; v += (143 - v) * blanc; b += (84 - b) * blanc;
    r += (236 - r) * or * 0.42; v += (214 - v) * or * 0.42; b += (172 - b) * or * 0.42;
    // le poli : un long reflet, différent sur chaque dalle
    const re = Math.exp(-(((xx - (droite ? 0.78 : 0.2) - (yy - 0.5) * 0.22) / 0.13) ** 2)) * 7;
    r += re * 0.8; v += re * 0.9; b += re * 1.25;
    if (joint) { // le joint : une rainure d'un cheveu, une arête qui prend la lumière
      const j = x - Math.round(joint * l);
      if (j === 0 || j === -1) { r *= 0.25; v *= 0.25; b *= 0.3; } else if (j === 1) { r += 26; v += 30; b += 44; }
    }
    const i = (y * l + x) * 3; img[i] = borne(r, 0, 255); img[i + 1] = borne(v, 0, 255); img[i + 2] = borne(b, 0, 255);
  }
  const f = await sharp(img, { raw: { width: l, height: h, channels: 3 } }).webp({ quality: qualite, effort: 5 }).toFile(`${dossier}/${nom}.webp`);
  if (process.argv[2]) await sharp(img, { raw: { width: l, height: h, channels: 3 } }).resize({ width: 1500 }).jpeg({ quality: 88 }).toFile(`${dossier}/${nom}.jpg`);
  if (process.argv[2]) await sharp(img, { raw: { width: l, height: h, channels: 3 } }).extract({ left: Math.round(l * 0.52), top: 0, width: Math.min(1100, Math.round(l * 0.4)), height: 560 }).jpeg({ quality: 92 }).toFile(`${dossier}/${nom}-detail.jpg`);
  console.log(nom, Math.round(f.size / 1024), 'Ko');
}

await mur('marbre-nuit', 2752, 1200, 0.5, 86, 0.42);
await mur('marbre-nuit-tel', 900, 1800, 0, 80, 0.4);
