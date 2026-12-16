// Fonds PROVISOIRES des pages nouvelles (décision de Célian du 16/12/2026 : aucune image générée).
//
// Lancement, depuis la racine du site :  node scripts/fonds-provisoires.mjs
// (Node 22.6 ou plus : le manifeste lib/fonds.ts est lu directement.)
//
// Pour chaque fond du manifeste (lib/fonds.ts), crée dans public/fonds/ la version ordinateur et la
// version téléphone, au nom définitif, en WebP : dégradés de la charte (gris perle avec halos bleu et
// framboise et marbre suggéré pour les scènes claires ; nuit #0D0D1A vers #0D2B50 avec halos pour les
// scènes sombres), sujet lumineux HORS de la zone laissée au texte.
//
// Sécurité : chaque fichier provisoire porte une marque dans ses métadonnées (EXIF, « elevora-fond-provisoire »).
// Un fichier présent SANS cette marque est une vraie image (déposée par ChatGPT ou Célian) : le script
// ne l'écrase JAMAIS, il le signale et passe au suivant.
//
// Écrit aussi docs/images-a-faire-par-chatgpt.md (une entrée par fichier), d'après le même manifeste.
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { FONDS, STYLE_COMMUN, DOSSIER_FONDS, SUFFIXE_MOBILE, LARGEUR_MOBILE_MAX } from '../lib/fonds.ts';

// Sous Windows, le cache de sharp garde les fichiers ouverts : on le coupe (lecture par tampon).
sharp.cache(false);

const RACINE = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const PUBLIC = join(RACINE, 'public');
const MARQUE = 'elevora-fond-provisoire';

const COULEURS = {
  perle: '#EAE9EE',
  bleuClair: '#2B6CC4',
  bleu: '#1B4F8A',
  framboiseClair: '#E8527E',
  framboise: '#C9266A',
  nuitFonce: '#0D0D1A',
  bleuFonce: '#0D2B50',
  nuitTresClair: '#E6E5F0',
};

/**
 * Centres des deux halos : au milieu de la plus grande bande laissée hors de la zone du texte
 * (droite, gauche, bas ou haut) ; si la zone du texte couvre presque tout, sur deux bords opposés.
 */
function centresHalos(z) {
  const bandes = [
    { aire: (1 - z.x - z.l), c: [(z.x + z.l + 1) / 2, 0.5], d: [0, 1] },
    { aire: z.x, c: [z.x / 2, 0.5], d: [0, 1] },
    { aire: (1 - z.y - z.h), c: [0.5, (z.y + z.h + 1) / 2], d: [1, 0] },
    { aire: z.y, c: [0.5, z.y / 2], d: [1, 0] },
  ].sort((a, b) => b.aire - a.aire);
  const b = bandes[0];
  if (b.aire < 0.12) return [[0.06, 0.1], [0.94, 0.9], false];
  // Halo principal au centre de la bande, second décalé le long de la bande.
  return [b.c, [Math.min(0.95, Math.max(0.05, b.c[0] + b.d[0] * 0.3)), Math.min(0.95, Math.max(0.05, b.c[1] + b.d[1] * 0.32))], true];
}

/** Veines de marbre suggérées : quelques longues courbes fines, très pâles (déterministes selon la graine). */
function veines(largeur, hauteur, graine, couleur, opacite) {
  let x = graine * 9301 + 49297;
  const alea = () => ((x = (x * 9301 + 49297) % 233280) / 233280);
  const traits = [];
  for (let i = 0; i < 5; i++) {
    const y0 = alea() * hauteur;
    const y1 = alea() * hauteur;
    const p = [
      [-0.05 * largeur, y0],
      [largeur * (0.25 + alea() * 0.1), y0 + (alea() - 0.5) * hauteur * 0.5],
      [largeur * (0.65 + alea() * 0.1), y1 + (alea() - 0.5) * hauteur * 0.5],
      [largeur * 1.05, y1],
    ];
    const d = `M${p[0][0].toFixed(0)} ${p[0][1].toFixed(0)} C${p[1][0].toFixed(0)} ${p[1][1].toFixed(0)} ${p[2][0].toFixed(0)} ${p[2][1].toFixed(0)} ${p[3][0].toFixed(0)} ${p[3][1].toFixed(0)}`;
    const w = Math.max(1, Math.min(largeur, hauteur) / 900) * (0.6 + alea() * 1.2);
    traits.push(`<path d="${d}" fill="none" stroke="${couleur}" stroke-opacity="${(opacite * 0.45).toFixed(3)}" stroke-width="${(w * 7).toFixed(1)}" filter="url(#flou)"/>`);
    traits.push(`<path d="${d}" fill="none" stroke="${couleur}" stroke-opacity="${opacite.toFixed(3)}" stroke-width="${w.toFixed(1)}"/>`);
  }
  return traits.join('\n  ');
}

function svgFond(fond, largeur, hauteur, zone, graine) {
  const sombre = fond.scene === 'sombre';
  // `sujet` faux : le texte couvre presque toute l'image, aucun motif d'interface n'y est dessiné.
  const [h1, h2, sujet] = centresHalos(zone);
  const r = Math.max(largeur, hauteur) * (sombre ? 0.6 : 0.46);
  const produit = fond.cle.startsWith('produit') || fond.cle === 'seuil-produit';
  // Quelques filets d'interface suggérés (produit seulement), dans la zone du sujet, très pâles.
  const filets = [];
  if (produit && sujet) {
    const cx = h1[0] * largeur;
    const cy = h1[1] * hauteur;
    const u = Math.min(largeur, hauteur) / 9;
    const cartes = [
      [-1.6, -1.2, 2.4, 1.5],
      [0.2, -0.4, 2.0, 1.2],
      [-1.0, 0.7, 2.6, 0.9],
    ];
    for (const [dx, dy, w, h] of cartes) {
      const x = Math.max(4, Math.min(largeur - w * u - 4, cx + dx * u));
      const y = Math.max(4, Math.min(hauteur - h * u - 4, cy + dy * u));
      filets.push(`<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="${(w * u).toFixed(0)}" height="${(h * u).toFixed(0)}" rx="${(u * 0.14).toFixed(0)}" fill="${sombre ? '#E6E5F0' : '#FFFFFF'}" fill-opacity="${sombre ? 0.04 : 0.22}" stroke="${sombre ? '#E6E5F0' : '#FFFFFF'}" stroke-opacity="${sombre ? 0.16 : 0.55}" stroke-width="${Math.max(1, u * 0.012).toFixed(1)}"/>`);
    }
  }
  const fondBase = sombre
    ? `<linearGradient id="b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${COULEURS.nuitFonce}"/><stop offset="1" stop-color="${COULEURS.bleuFonce}"/></linearGradient>`
    : `<linearGradient id="b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${COULEURS.perle}"/><stop offset="1" stop-color="#E7E5EC"/></linearGradient>`;
  const halo1 = sombre ? COULEURS.bleuClair : COULEURS.framboiseClair;
  const halo2 = sombre ? COULEURS.framboise : COULEURS.bleuClair;
  const op1 = sombre ? 0.55 : 0.30;
  const op2 = sombre ? 0.42 : 0.24;
  const veine = sombre ? COULEURS.nuitTresClair : '#7A7A7A';
  const opVeine = sombre ? 0.10 : 0.10;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${largeur}" height="${hauteur}" viewBox="0 0 ${largeur} ${hauteur}">
  <defs>
    ${fondBase}
    <radialGradient id="h1" cx="${h1[0]}" cy="${h1[1]}" r="${(r / Math.max(largeur, hauteur)).toFixed(3)}" gradientUnits="objectBoundingBox">
      <stop offset="0" stop-color="${halo1}" stop-opacity="${op1}"/><stop offset="1" stop-color="${halo1}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="h2" cx="${h2[0]}" cy="${h2[1]}" r="${((r * 0.8) / Math.max(largeur, hauteur)).toFixed(3)}" gradientUnits="objectBoundingBox">
      <stop offset="0" stop-color="${halo2}" stop-opacity="${op2}"/><stop offset="1" stop-color="${halo2}" stop-opacity="0"/>
    </radialGradient>
    <filter id="flou" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="${(Math.min(largeur, hauteur) / 160).toFixed(1)}"/></filter>
    <filter id="grain" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="1" seed="${graine + 7}"/>
      <feColorMatrix type="matrix" values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 1.2 -0.6"/>
    </filter>
  </defs>
  <rect width="100%" height="100%" fill="url(#b)"/>
  <rect width="100%" height="100%" fill="url(#h1)"/>
  <rect width="100%" height="100%" fill="url(#h2)"/>
  ${veines(largeur, hauteur, graine, veine, opVeine)}
  ${filets.join('\n  ')}
  <rect width="100%" height="100%" opacity="${sombre ? 0.05 : 0.035}" filter="url(#grain)"/>
</svg>`;
}

async function estProvisoire(fichier) {
  try {
    const m = await sharp(readFileSync(fichier)).metadata();
    return !!m.exif && m.exif.toString('latin1').includes(MARQUE);
  } catch {
    return false;
  }
}

async function ecrire(fichier, svg, poidsMaxKo) {
  let qualite = 82;
  let buf;
  for (;;) {
    buf = await sharp(Buffer.from(svg)).webp({ quality: qualite, effort: 6 }).withExif({ IFD0: { ImageDescription: MARQUE } }).toBuffer();
    if (buf.length <= poidsMaxKo * 1024 || qualite <= 40) break;
    qualite -= 8;
  }
  writeFileSync(fichier, buf);
  return { ko: Math.round(buf.length / 1024), qualite };
}

const etat = [];
mkdirSync(join(PUBLIC, DOSSIER_FONDS), { recursive: true });
let graine = 3;
for (const fond of FONDS) {
  for (const format of ['ordinateur', 'mobile']) {
    const dim = fond[format];
    const nom = `${fond.cle}${format === 'mobile' ? SUFFIXE_MOBILE : ''}.webp`;
    const fichier = join(PUBLIC, DOSSIER_FONDS, nom);
    graine += 1;
    if (existsSync(fichier) && !(await estProvisoire(fichier))) {
      const ko = Math.round(statSync(fichier).size / 1024);
      etat.push({ nom, statut: 'vraie image (gardée)', ko });
      console.log(`GARDÉ   ${nom} : vraie image, jamais écrasée (${ko} Ko)`);
      continue;
    }
    const svg = svgFond(fond, dim.largeur, dim.hauteur, fond.zoneTexte[format], graine);
    const { ko, qualite } = await ecrire(fichier, svg, dim.poidsMaxKo);
    etat.push({ nom, statut: 'provisoire', ko });
    console.log(`ÉCRIT   ${nom} : ${dim.largeur} x ${dim.hauteur}, ${ko} Ko (qualité ${qualite}, max ${dim.poidsMaxKo} Ko)`);
  }
}

// --- Liste pour ChatGPT -------------------------------------------------------------------------
const pct = (v) => `${Math.round(v * 100)} %`;
const zoneTexte = (z) => `de ${pct(z.x)} à ${pct(z.x + z.l)} en largeur, de ${pct(z.y)} à ${pct(z.y + z.h)} en hauteur`;
const lignes = [];
lignes.push('# Images à faire par ChatGPT (fonds des pages nouvelles)');
lignes.push('');
lignes.push('Fichier écrit par `scripts/fonds-provisoires.mjs` d\'après le manifeste unique `lib/fonds.ts` : ne pas le modifier à la main,');
lignes.push('changer le manifeste puis relancer `node scripts/fonds-provisoires.mjs` depuis la racine du site.');
lignes.push('');
lignes.push('**Décision de Célian du 16/12/2026** : aucune image n\'est générée pour l\'instant. Chaque emplacement a déjà son fichier,');
lignes.push('sous son nom définitif, en version provisoire (dégradés de la charte). ChatGPT fait plus tard la vraie image **aux dimensions');
lignes.push('exactes** et la dépose **sous le même nom, au même endroit** (en WebP) : rien d\'autre à changer dans le code. Le script ne');
lignes.push('réécrit jamais une vraie image (il reconnaît les provisoires à une marque dans leurs métadonnées).');
lignes.push('');
lignes.push('## Règles communes');
lignes.push('');
lignes.push(`- ${STYLE_COMMUN}`);
lignes.push('- Deux fichiers par fond : version ordinateur et version téléphone (suffixe `' + SUFFIXE_MOBILE + '`, servie sous ' + (LARGEUR_MOBILE_MAX + 1) + ' px de large).');
lignes.push('- Format WebP, poids maximal indiqué pour chaque fichier, nom en minuscules sans espace (celui de la liste).');
lignes.push('- La **zone laissée au texte** reste presque unie et à faible contraste : le texte est posé en HTML par-dessus.');
lignes.push('- Les fonds sont décoratifs (texte alternatif vide) : aucun message ne doit passer par l\'image.');
lignes.push('- L\'ancienne liste `docs/images-a-generer-elevora-crm.md` (4 emplacements) est reprise ici : voir « Reprend ».');
lignes.push('');
lignes.push('## Fichiers');
lignes.push('');
let n = 0;
for (const fond of FONDS) {
  for (const format of ['ordinateur', 'mobile']) {
    n += 1;
    const dim = fond[format];
    const nom = `${fond.cle}${format === 'mobile' ? SUFFIXE_MOBILE : ''}.webp`;
    const chemin = join(PUBLIC, DOSSIER_FONDS, nom);
    const st = etat.find((e) => e.nom === nom);
    lignes.push(`### ${n}. ${nom} (${format === 'mobile' ? 'téléphone' : 'ordinateur'})`);
    lignes.push('');
    lignes.push(`- **Chemin complet** : \`${chemin}\``);
    lignes.push(`- **Dimensions** : ${dim.largeur} x ${dim.hauteur} px`);
    lignes.push(`- **Poids maximal** : ${dim.poidsMaxKo} Ko`);
    lignes.push(`- **Scène** : ${fond.scene === 'claire' ? 'claire (gris perle)' : 'sombre (nuit vers bleu nuit)'}`);
    lignes.push(`- **Usage** : ${fond.usage}`);
    lignes.push(`- **Zone laissée au texte** : ${zoneTexte(fond.zoneTexte[format])}. ${fond.zoneTexte.consigne}`);
    if (fond.reprend) lignes.push(`- **Reprend** : ${fond.reprend}`);
    lignes.push(`- **État au moment de l'écriture de cette liste** : ${st ? st.statut : 'inconnu'}${st ? `, ${st.ko} Ko` : ''}`);
    lignes.push(`- **Prompt** : ${fond.prompt}${format === 'mobile' ? ' Cadrage vertical pour téléphone : respecter la zone du texte ci-dessus.' : ''}`);
    lignes.push('');
  }
}
lignes.push('## Ce qui n\'est PAS à générer : les captures du produit');
lignes.push('');
lignes.push('Les quatre cadres « Capture d\'écran à ajouter » de la page `/elevora-crm` (bloc de confiance) attendent de **vraies');
lignes.push('captures d\'écran** du produit, faites dans le SaaS avec des données fictives (1600 x 1000 px, WebP, interface claire) :');
lignes.push('la vue du jour, l\'écran de devis par IA, la liste des factures avec les relances, le pipeline. Aucune capture propre du');
lignes.push('produit n\'existe aujourd\'hui dans les dossiers du site ni du SaaS (relevé du 16/12/2026).');
lignes.push('');
writeFileSync(join(RACINE, 'docs', 'images-a-faire-par-chatgpt.md'), lignes.join('\n'));
console.log(`\n${etat.length} fichiers traités, liste écrite : docs/images-a-faire-par-chatgpt.md`);
