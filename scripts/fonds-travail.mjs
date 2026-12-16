// Fonds DE TRAVAIL des pages nouvelles (demande de Célian du 16/12/2026 : « prépare quand même les fonds,
// qu'on se donne une idée claire »). Ils remplacent les dégradés provisoires (archivés dans
// docs/archives/fonds-provisoires-2026-12-16/) et restent REMPLAÇABLES : ChatGPT pourra déposer plus tard
// les images définitives sous les mêmes noms (manifeste lib/fonds.ts), rien d'autre à changer.
//
// Lancement, depuis la racine du site :  node scripts/fonds-travail.mjs  [clé …]
// (Node 22.6 ou plus : le manifeste lib/fonds.ts est lu directement.)
//
// Aucune génération d'image en ligne : chaque fond est COMPOSÉ avec sharp à partir des visuels déjà
// présents sur le PC (statues, colonnes, arches, amphore, escalier, marbre du site d'origine) :
// recadrage, retournement, fondu vers le gris perle ou la nuit, étalonnage, fragments d'interface très
// fins (SVG, sans texte), grain photographique. La source de chaque fond est écrite dans RECETTES.
//
// Sécurité : chaque fichier porte la marque « elevora-fond-travail » dans ses métadonnées (EXIF). Un
// fichier présent sans marque « provisoire » ni « travail » est une vraie image : jamais écrasée.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { FONDS, SUFFIXE_MOBILE } from '../lib/fonds.ts';

sharp.cache(false);

const RACINE = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const PUBLIC = join(RACINE, 'public');
/** Dossier des sources graphiques, à côté du dépôt (lecture seule). */
const SOURCES = resolve(RACINE, '..', 'Sources graphiques');
const MARQUES_REMPLACABLES = ['elevora-fond-provisoire', 'elevora-fond-travail'];
const MARQUE = 'elevora-fond-travail';

const PERLE = { r: 234, g: 233, b: 238 };
const NUIT = '#0D0D1A';
const BLEU_NUIT = '#0D2B50';

const pub = (f) => join(PUBLIC, f);
const src = (f) => join(SOURCES, f);

/**
 * Une recette par fond. `source` : fichier d'origine ; `zone` : partie gardée (fractions) ; `retourne` :
 * miroir horizontal (sujet ramené à droite) ; `traitement` : 'clair' (source claire), 'sombre' (source
 * sombre), 'jour' (statue de nuit passée en lumière du jour) ; `boite` : place du sujet dans le fond
 * (fractions), ordinateur et téléphone ; `interface` : fragments d'interface (true / false).
 */
const RECETTES = {
  'produit-accueil-entete': {
    source: pub('faq-fond.webp'), origine: 'public/faq-fond.webp (buste de la FAQ de l’accueil agence)',
    zone: { x: 0.665, y: 0, l: 0.335, h: 0.92 }, traitement: 'clair',
    boite: { ordinateur: { x: 0.6, y: 0, l: 0.4, h: 1 }, mobile: { x: 0, y: 0.5, l: 1, h: 0.5 } }, interface: true,
  },
  'produit-fond-page': {
    source: pub('fond-demarrer-projet.webp'), origine: 'public/fond-demarrer-projet.webp (voiles et marbre de « Démarrer un projet »)',
    traitement: 'texture',
  },
  'produit-questionnaire': {
    source: pub('reali-cta-bg.jpg'), origine: 'public/reali-cta-bg.jpg (statue à la main levée, appel des Réalisations)',
    zone: { x: 0.4, y: 0, l: 0.52, h: 1 }, traitement: 'clair',
    boite: { ordinateur: { x: 0.5, y: 0, l: 0.5, h: 1 }, mobile: { x: 0, y: 0.56, l: 1, h: 0.44 } }, interface: true,
  },
  'produit-fin': {
    source: src('scrub-frames-HD-backup/f_001.webp'), origine: 'Sources graphiques/scrub-frames-HD-backup/f_001.webp (statue de l’ouverture, première image)',
    zone: { x: 0.22, y: 0, l: 0.62, h: 1 }, traitement: 'sombre',
    boite: { ordinateur: { x: 0.5, y: 0, l: 0.5, h: 1 }, mobile: { x: 0, y: 0.48, l: 1, h: 0.52 } }, interface: true,
  },
  'produit-modules-entete': {
    source: pub('eng-fond.webp'), origine: 'public/eng-fond.webp (buste et dalles de verre des Engagements)',
    zone: { x: 0.28, y: 0.12, l: 0.7, h: 0.76 }, traitement: 'clair',
    boite: { ordinateur: { x: 0.44, y: 0, l: 0.56, h: 1 }, mobile: { x: 0, y: 0.58, l: 1, h: 0.42 } }, interface: false,
  },
  'produit-tarifs-entete': {
    source: pub('agence-bg-hero.jpg'), origine: 'public/agence-bg-hero.jpg (socle de marbre et voile, page Agence)',
    zone: { x: 0, y: 0.3, l: 0.62, h: 0.7 }, traitement: 'clair', contraste: 1.35, retourne: true,
    boite: { ordinateur: { x: 0.46, y: 0, l: 0.54, h: 1 }, mobile: { x: 0, y: 0.56, l: 1, h: 0.44 } }, interface: true,
  },
  'produit-metiers': {
    source: pub('methode-step-2.png'), origine: 'public/methode-step-2.png (arche et ruines de nuit, page Méthode)',
    traitement: 'nuit-pleine',
  },
  'seuil-agence': {
    source: src('scrub-frames-HD-backup/f_122.webp'), origine: 'Sources graphiques/scrub-frames-HD-backup/f_122.webp (statue de l’ouverture, dernière image)',
    zone: { x: 0.26, y: 0, l: 0.5, h: 1 }, traitement: 'sombre',
    boite: { ordinateur: { x: 0, y: 0, l: 1, h: 0.62 }, mobile: { x: 0, y: 0, l: 1, h: 0.56 } }, interface: false, fonduVertical: true,
  },
  'seuil-produit': {
    source: src('scrub-frames-HD-backup/f_122.webp'), origine: 'Sources graphiques/scrub-frames-HD-backup/f_122.webp (même statue, passée en lumière du jour)',
    zone: { x: 0.26, y: 0, l: 0.5, h: 1 }, traitement: 'jour',
    boite: { ordinateur: { x: 0, y: 0, l: 1, h: 0.62 }, mobile: { x: 0, y: 0, l: 1, h: 0.56 } }, interface: true, fonduVertical: true,
  },
  'produit-metiers-entete': {
    source: pub('methode-step-1.png'), origine: 'public/methode-step-1.png (escalier et colonnes, page Méthode)',
    zone: { x: 0.4, y: 0, l: 0.6, h: 1 }, traitement: 'clair',
    boite: { ordinateur: { x: 0.44, y: 0, l: 0.56, h: 1 }, mobile: { x: 0, y: 0.56, l: 1, h: 0.44 } }, interface: true,
  },
  'produit-metier-batiment': {
    source: pub('agence-bg-approche-concerns.jpg'), origine: 'public/agence-bg-approche-concerns.jpg (colonne ionique, page Agence)',
    zone: { x: 0.45, y: 0, l: 0.55, h: 1 }, traitement: 'clair', contraste: 1.35,
    boite: { ordinateur: { x: 0.5, y: 0, l: 0.5, h: 1 }, mobile: { x: 0, y: 0.56, l: 1, h: 0.44 } }, interface: true,
  },
  'produit-metier-entretien': {
    source: src('Image Services/SITE VITRINE/IMAGE 2.png'), origine: 'Sources graphiques/Image Services/SITE VITRINE/IMAGE 2.png (rameaux d’olivier)',
    zone: { x: 0, y: 0, l: 0.6, h: 1 }, traitement: 'clair', contraste: 1.35, retourne: true,
    boite: { ordinateur: { x: 0.46, y: 0, l: 0.54, h: 1 }, mobile: { x: 0, y: 0.56, l: 1, h: 0.44 } }, interface: true,
  },
  'produit-metier-immobilier': {
    source: pub('methode-step-3.png'), origine: 'public/methode-step-3.png (façade de temple et arches, page Méthode)',
    zone: { x: 0.38, y: 0, l: 0.62, h: 1 }, traitement: 'clair',
    boite: { ordinateur: { x: 0.46, y: 0, l: 0.54, h: 1 }, mobile: { x: 0, y: 0.56, l: 1, h: 0.44 } }, interface: true,
  },
  'produit-metier-camping-hebergement': {
    source: pub('agence-bg-eco-cta.jpg'), origine: 'public/agence-bg-eco-cta.jpg (arche et olivier, page Agence)',
    zone: { x: 0, y: 0, l: 0.62, h: 1 }, traitement: 'clair', retourne: true,
    boite: { ordinateur: { x: 0.48, y: 0, l: 0.52, h: 1 }, mobile: { x: 0, y: 0.56, l: 1, h: 0.44 } }, interface: true,
  },
  'produit-metier-traiteur-reception': {
    source: pub('methode-step-4.png'), origine: 'public/methode-step-4.png (amphore et laurier, page Méthode)',
    zone: { x: 0.42, y: 0, l: 0.58, h: 1 }, traitement: 'clair',
    boite: { ordinateur: { x: 0.46, y: 0, l: 0.54, h: 1 }, mobile: { x: 0, y: 0.56, l: 1, h: 0.44 } }, interface: true,
  },
  'produit-metier-dossiers-juridique': {
    source: pub('method-fond.webp'), origine: 'public/method-fond.webp (statue au bras tendu, fond de la page Méthode)',
    zone: { x: 0.36, y: 0.46, l: 0.64, h: 0.54 }, traitement: 'clair',
    boite: { ordinateur: { x: 0.52, y: 0, l: 0.48, h: 1 }, mobile: { x: 0, y: 0.56, l: 1, h: 0.44 } }, interface: true,
  },
  'produit-metier-commerce': {
    source: src('Image Services/Site e commerce/image 1.png'), origine: 'Sources graphiques/Image Services/Site e commerce/image 1.png (amphore et colonne au trait)',
    zone: { x: 0.36, y: 0, l: 0.64, h: 1 }, traitement: 'clair', contraste: 1.6,
    boite: { ordinateur: { x: 0.46, y: 0, l: 0.54, h: 1 }, mobile: { x: 0, y: 0.56, l: 1, h: 0.44 } }, interface: true,
  },
  'produit-securite-entete': {
    source: src('scrub-frames-HD-backup/f_060.webp'), origine: 'Sources graphiques/scrub-frames-HD-backup/f_060.webp (statue couronnée, la main sur le cœur, passée en lumière du jour)',
    zone: { x: 0.3, y: 0, l: 0.5, h: 1 }, traitement: 'jour',
    boite: { ordinateur: { x: 0.54, y: 0, l: 0.46, h: 1 }, mobile: { x: 0, y: 0.54, l: 1, h: 0.46 } }, interface: true,
  },
};

/** Grain photographique : bruit gris, alpha faible (déterministe). */
function grain(l, h, alpha) {
  const buf = Buffer.alloc(l * h * 4);
  let x = 1234567;
  for (let i = 0; i < l * h; i++) {
    x = (x * 1103515245 + 12345) & 0x7fffffff;
    const v = (x >> 16) & 0xff;
    buf[i * 4] = v; buf[i * 4 + 1] = v; buf[i * 4 + 2] = v; buf[i * 4 + 3] = alpha;
  }
  return sharp(buf, { raw: { width: l, height: h, channels: 4 } }).png().toBuffer();
}

/** Masque de fondu (SVG) : opaque dans la boîte, transparent vers la zone du texte. */
function masque(l, h, horizontal, sens) {
  // sens 'droite' : transparent à gauche ; 'bas' : transparent en haut ; 'haut' : transparent en bas.
  const g = horizontal
    ? `<linearGradient id="g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.42" stop-color="#fff" stop-opacity="0.85"/><stop offset="0.62" stop-color="#fff" stop-opacity="1"/></linearGradient>`
    : sens === 'haut'
      ? `<linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0.55" stop-color="#fff" stop-opacity="1"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`
      : `<linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.45" stop-color="#fff" stop-opacity="1"/></linearGradient>`;
  // Fondu supplémentaire en haut et en bas (pas de couture avec les sections voisines).
  const v = horizontal
    ? `<linearGradient id="v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.2"/><stop offset="0.14" stop-color="#fff" stop-opacity="1"/><stop offset="0.86" stop-color="#fff" stop-opacity="1"/><stop offset="1" stop-color="#fff" stop-opacity="0.2"/></linearGradient>`
    : `<linearGradient id="v" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="1"/><stop offset="1" stop-color="#fff" stop-opacity="1"/></linearGradient>`;
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${l}" height="${h}"><defs>${g}${v}<mask id="m"><rect width="100%" height="100%" fill="url(#v)"/></mask></defs><rect width="100%" height="100%" fill="url(#g)" mask="url(#m)"/></svg>`);
}

/**
 * Fragments d'interface : deux cartes au trait (une courbe, trois lignes de tableau), sans aucun texte,
 * posées SUR le sujet comme des éclats de verre. Pas de point framboise ajouté : la seule touche
 * framboise d'un fond est le halo déjà présent dans la source (charte : un seul point framboise).
 */
function fragments(l, h, boite, sombre, place = { x: 0.34, y: 0.6 }) {
  const bx = boite.x * l, by = boite.y * h, bl = boite.l * l, bh = boite.h * h;
  const trait = sombre ? 'rgba(234,233,238,0.30)' : 'rgba(255,255,255,0.72)';
  const fond = sombre ? 'rgba(234,233,238,0.05)' : 'rgba(255,255,255,0.22)';
  const ligne = sombre ? 'rgba(234,233,238,0.20)' : 'rgba(27,79,138,0.14)';
  const u = Math.min(bl, bh) / 11;
  const c1 = { x: bx + bl * place.x, y: by + bh * place.y, l: u * 3.4, h: u * 2 };
  const c2 = { x: c1.x + u * 1.5, y: c1.y + u * 1.15, l: u * 3, h: u * 1.8 };
  const rangs = [0.5, 0.88, 1.26].map((k) => `<line x1="${c2.x + u * 0.35}" y1="${c2.y + u * k}" x2="${c2.x + c2.l - u * 0.35 - (k > 1 ? u : 0)}" y2="${c2.y + u * k}" stroke="${ligne}" stroke-width="${Math.max(1, u * 0.03)}"/>`).join('');
  const courbe = `<path d="M ${c1.x + u * 0.3} ${c1.y + c1.h * 0.72} C ${c1.x + u * 1.2} ${c1.y + c1.h * 0.3}, ${c1.x + u * 2} ${c1.y + c1.h * 0.86}, ${c1.x + c1.l - u * 0.3} ${c1.y + c1.h * 0.32}" fill="none" stroke="${sombre ? 'rgba(122,170,232,0.5)' : 'rgba(43,108,196,0.36)'}" stroke-width="${Math.max(1.2, u * 0.04)}" stroke-linecap="round"/>`;
  const r = u * 0.16;
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${l}" height="${h}">
    <rect x="${c1.x}" y="${c1.y}" width="${c1.l}" height="${c1.h}" rx="${r}" fill="${fond}" stroke="${trait}" stroke-width="${Math.max(1, u * 0.032)}"/>
    ${courbe}
    <rect x="${c2.x}" y="${c2.y}" width="${c2.l}" height="${c2.h}" rx="${r}" fill="${fond}" stroke="${trait}" stroke-width="${Math.max(1, u * 0.032)}"/>
    ${rangs}
  </svg>`);
}

/** Sujet découpé, étalonné et redimensionné pour remplir la boîte (cover). */
async function sujet(recette, bl, bh) {
  const img = sharp(readFileSync(recette.source));
  const m = await img.metadata();
  const z = recette.zone ?? { x: 0, y: 0, l: 1, h: 1 };
  const left = Math.round(z.x * m.width), top = Math.round(z.y * m.height);
  let p = sharp(readFileSync(recette.source)).extract({
    left, top, width: Math.min(m.width - left, Math.round(z.l * m.width)), height: Math.min(m.height - top, Math.round(z.h * m.height)),
  });
  if (recette.retourne) p = p.flop();
  p = p.resize(bl, bh, { fit: 'cover', position: recette.fonduVertical ? 'top' : 'right' });
  if (recette.traitement === 'clair') {
    // Garde le relief du sujet (contraste léger), teinte rapprochée du gris perle.
    p = p.modulate({ saturation: 0.86 }).linear(recette.contraste ?? 1.12, -(recette.contraste ?? 1.12) * 236 + 236);
  } else if (recette.traitement === 'sombre') {
    p = p.modulate({ saturation: 0.9, brightness: 0.88 });
  } else if (recette.traitement === 'jour') {
    // Statue de nuit passée en lumière du jour : le noir du fond devient transparent (masque de
    // luminance), le marbre est éclairci et refroidi ; il se pose ensuite sur le gris perle.
    const rgb = await p.clone().removeAlpha().raw().toBuffer();
    const n = bl * bh;
    const rgba = Buffer.alloc(n * 4);
    for (let i = 0; i < n; i++) {
      const v = Math.min(255, (0.3 * rgb[i * 3] + 0.59 * rgb[i * 3 + 1] + 0.11 * rgb[i * 3 + 2]) * 1.35);
      const clair = 255 - (255 - v) * 0.46; // marbre éclairci : les ombres restent, en gris doux
      rgba[i * 4] = Math.min(255, clair * 0.93);
      rgba[i * 4 + 1] = Math.min(255, clair * 0.95);
      rgba[i * 4 + 2] = Math.min(255, clair * 1.0);
      rgba[i * 4 + 3] = Math.max(0, Math.min(255, (v - 22) * 2.6));
    }
    return sharp(rgba, { raw: { width: bl, height: bh, channels: 4 } }).png().toBuffer();
  }
  return p.png().toBuffer();
}

async function composer(fond, format) {
  const recette = RECETTES[fond.cle];
  const { largeur: l, hauteur: h } = fond[format];
  const sombre = fond.scene === 'sombre';

  if (recette.traitement === 'texture') {
    // Grande texture verticale : la source couvre le format, éclaircie vers le gris perle, grille d'interface presque invisible.
    // Haut et bas fondus dans le gris perle : posée en mosaïque verticale (.pdt-texture), elle ne laisse pas de couture.
    const base = await sharp(readFileSync(recette.source)).resize(l, h, { fit: 'cover' })
      .modulate({ saturation: 0.75 }).linear(0.72, 0.28 * 236).png().toBuffer();
    const pas = format === 'mobile' ? 72 : 96;
    let grille = '';
    for (let x = pas; x < l; x += pas) grille += `<line x1="${x}" y1="0" x2="${x}" y2="${h}" stroke="rgba(27,79,138,0.035)" stroke-width="1"/>`;
    for (let y = pas; y < h; y += pas) grille += `<line x1="0" y1="${y}" x2="${l}" y2="${y}" stroke="rgba(27,79,138,0.035)" stroke-width="1"/>`;
    const fondu = `<linearGradient id="f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EAE9EE" stop-opacity="1"/><stop offset="0.08" stop-color="#EAE9EE" stop-opacity="0"/><stop offset="0.7" stop-color="#EAE9EE" stop-opacity="0"/><stop offset="1" stop-color="#EAE9EE" stop-opacity="1"/></linearGradient>`;
    const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${l}" height="${h}"><defs>${fondu}</defs>${grille}<rect width="100%" height="100%" fill="url(#f)"/></svg>`);
    return sharp(base).composite([{ input: svg }, { input: await grain(l, h, 9), blend: 'over' }]);
  }

  if (recette.traitement === 'nuit-pleine') {
    // Scène de nuit sur toute la surface : la source couvre, le centre est assombri pour un texte clair.
    const base = await sharp(readFileSync(recette.source)).resize(l, h, { fit: 'cover', position: 'right' })
      .modulate({ brightness: 0.82, saturation: 0.95 }).png().toBuffer();
    const voile = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${l}" height="${h}"><defs>
      <radialGradient id="r" cx="0.42" cy="0.5" r="0.62"><stop offset="0" stop-color="${NUIT}" stop-opacity="0.78"/><stop offset="0.7" stop-color="${NUIT}" stop-opacity="0.5"/><stop offset="1" stop-color="${NUIT}" stop-opacity="0.12"/></radialGradient>
      </defs><rect width="100%" height="100%" fill="url(#r)"/></svg>`);
    return sharp(base).composite([{ input: voile }, { input: await grain(l, h, 10), blend: 'over' }]);
  }

  const boite = recette.boite[format];
  const bx = Math.round(boite.x * l), by = Math.round(boite.y * h);
  const bl = Math.round(boite.l * l), bh = Math.round(boite.h * h);
  const horizontal = format === 'ordinateur' && !recette.fonduVertical;
  const sensVertical = recette.fonduVertical ? 'haut' : 'bas';

  const s = await sujet(recette, bl, bh);
  const decoupe = await sharp(s).ensureAlpha().composite([{ input: masque(bl, bh, horizontal, sensVertical), blend: 'dest-in' }]).png().toBuffer();

  // Base : gris perle avec un léger voile de lumière (claires) ou nuit vers bleu nuit (sombres).
  const base = sombre
    ? Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${l}" height="${h}"><defs><linearGradient id="n" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${NUIT}"/><stop offset="1" stop-color="${BLEU_NUIT}"/></linearGradient>
        <radialGradient id="b" cx="0.85" cy="0.1" r="0.6"><stop offset="0" stop-color="#2B6CC4" stop-opacity="0.22"/><stop offset="1" stop-color="#2B6CC4" stop-opacity="0"/></radialGradient></defs>
        <rect width="100%" height="100%" fill="url(#n)"/><rect width="100%" height="100%" fill="url(#b)"/></svg>`)
    : Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${l}" height="${h}"><defs>
        <radialGradient id="a" cx="0.78" cy="0.35" r="0.7"><stop offset="0" stop-color="#E6E9F4" stop-opacity="1"/><stop offset="1" stop-color="#EAE9EE" stop-opacity="1"/></radialGradient></defs>
        <rect width="100%" height="100%" fill="url(#a)"/></svg>`);

  const couches = [{ input: decoupe, left: bx, top: by }];
  if (recette.interface) couches.push({ input: fragments(l, h, boite, sombre, recette.fragments?.[format]) });
  couches.push({ input: await grain(l, h, sombre ? 12 : 9), blend: 'over' });
  return sharp(base).composite(couches);
}

function marqueDe(chemin) {
  return sharp(readFileSync(chemin)).metadata().then((m) => (m.exif ? m.exif.toString('latin1') : ''));
}

const demandes = process.argv.slice(2);
let faits = 0;
for (const fond of FONDS) {
  if (demandes.length && !demandes.includes(fond.cle)) continue;
  if (!RECETTES[fond.cle]) { console.log(`?  ${fond.cle} : aucune recette`); continue; }
  for (const format of ['ordinateur', 'mobile']) {
    const nom = `${fond.cle}${format === 'mobile' ? SUFFIXE_MOBILE : ''}.webp`;
    const chemin = join(PUBLIC, 'fonds', nom);
    if (existsSync(chemin)) {
      const marque = await marqueDe(chemin);
      if (!MARQUES_REMPLACABLES.some((x) => marque.includes(x))) { console.log(`!  ${nom} : vraie image, laissée telle quelle`); continue; }
    }
    const max = fond[format].poidsMaxKo * 1024;
    let qualite = 80, buf;
    for (;;) {
      const image = await composer(fond, format);
      buf = await sharp(await image.png().toBuffer()).webp({ quality: qualite, effort: 6, smartSubsample: true })
        .withExif({ IFD0: { ImageDescription: MARQUE } }).toBuffer();
      if (buf.length <= max || qualite <= 40) break;
      qualite -= 8;
    }
    writeFileSync(chemin, buf);
    faits++;
    console.log(`ok ${nom}  ${fond[format].largeur}x${fond[format].hauteur}  ${Math.round(buf.length / 1024)} Ko (max ${fond[format].poidsMaxKo}, qualité ${qualite})`);
  }
}
console.log(`${faits} fichiers écrits.`);

