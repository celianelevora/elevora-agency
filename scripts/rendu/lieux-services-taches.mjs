/* Les images des quatre pages de services : où est l'oeil, le cadre, la taille. Lu par lieux-services.mjs. */
import fs from 'node:fs';
import { CAMION, GESTES } from './gestes-poses.mjs';
import { TACHES as LIEUX_TACHES } from './lieux-taches.mjs';
export const TACHES = {};
const n = (x) => x.toFixed(4); // un nombre à virgule, tel que la puce graphique le veut

/* Une pièce vue de face, réglée en mètres. Au nu du mur (z=0), l'image fait toujours 8,50 m de large : 177 px par mètre sur un
   écran de 1508, 324 sur 2752 ; la marge de la page tombe à x = -3,62 et x = +3,62.
   oeil : sa hauteur ; recul : sa distance au mur ; haut : ce qu'on voit du mur ; bord : où finit le sol.
   Le bas de l'image s'arrête juste sous la tranche du sol, sauf si `bas` (une tangente) est donné.
   filet : la profondeur du fil d'eau (landing page) ; il tombe à 76 % de la largeur dans toutes les images. */
const piece = (nom, { lieu, oeil, recul = 5.9, large = 8.496, haut, bord = 1.5, bas, mur = 0, filet, defines = {}, ...reste }) => {
  const demi = large / 2 / recul, h = (haut - oeil) / (recul - mur), b = bas ?? (-0.34 - oeil) / (recul - bord);
  if (filet !== undefined) Object.assign(defines, { FX: n(demi * 0.52 * (recul - filet)), FZ: n(filet) });
  TACHES[nom] = { lieu, exposition: 1.3, saturation: 1.08, debruit: 0.3, largeur: 2752, hauteur: Math.round((2752 * (h - b)) / (2 * demi)), echantillons: 100, pas: 260,
    camera: { pos: [0, oeil, recul], lentille: [0, 6], demi: [demi, (h - b) / 2], decalage: [0, (h + b) / 2] },
    defines: { FORCE: '1.', BORD: n(bord), ...defines }, largeurs: [1600], vers: `public/agence/lieux/${nom}.webp`, ...reste };
};
const NUIT = { exposition: 1.7, saturation: 1.05, debruit: 0.35 };

/* Site vitrine : la salle du voile */
/* Une pièce tient dans un écran : l'image fait 1573 de haut pour 2752 de large, et tout ce qui compte est dans les 1032 du bas */
const APPAREILS = { image: 'scripts/rendu/sources/ecrans-appareils.webp', ciel: true };
const ETAPES = { image: 'scripts/rendu/sources/ecrans-etapes.webp', ciel: true }, COMPTOIR = { image: 'scripts/rendu/sources/ecrans-comptoir.webp', ciel: true }; // retours du 27/12/2026
const VITRINE = { image: 'scripts/rendu/sources/ecrans-vitrine.webp', ciel: true };
const ecran = (nom, { oeil, recul = 5.9, bord = 1.5, large = 8.496, bas = (-0.34 - oeil) / (recul - bord), exposition = 1.3, defines = {}, ...reste }) =>
  piece(nom, { oeil, recul, bord, large, bas, haut: oeil + recul * (bas + (0.5716 * large) / recul), exposition, defines: { EXPO: exposition.toFixed(3), ...defines }, ...reste });
ecran('vitrine-site', { lieu: 'site', voile: 'ecran', oeil: 0.7, large: 9.2, exposition: 1.24, pas: 380, pose: APPAREILS,
  branches: [{ o: [3.92, 1.2, 0.45], d: [-0.35, 1, 0.1], l: 0.95, r: 0.013, e: 0.80, tombe: 0.04, n: 1 }, { o: [3.94, 1.2, 0.45], d: [0.30, 1, 0.05], l: 1.05, r: 0.013, e: 0.80, tombe: 0.05, n: 1 }],
  ombres: [{ o: [-0.9, 3.75, 1.5], d: [1, -0.22, 0.05], l: 2.3, r: 0.02, e: 1.25, tombe: 0.03, n: 1 }] });
ecran('vitrine-metiers', { lieu: 'metiers', oeil: 0.78, large: 9.4, pas: 360, pose: VITRINE, ...NUIT });
ecran('vitrine-outils', { lieu: 'outils', oeil: 0.6, large: 9.2, pas: 380, pose: ETAPES, exposition: 1.24, branches: [{ o: [-1.02, 2.5, 0.37], d: [-0.3, 1, 0.1], l: 0.5, r: 0.008, e: 0.5, tombe: 0.05, n: 1 }] });
ecran('vitrine-panneaux', { lieu: 'panneaux', oeil: 0.85, pas: 380, pose: ETAPES, ...NUIT });
ecran('vitrine-socle', { lieu: 'socle_vitrine', oeil: 0.72, large: 9.7, pas: 360, pose: VITRINE, exposition: 1.24,
  branches: [[-0.75, 1, 0.1, 0.95], [-0.25, 1, 0.3, 1.0], [0.3, 1, -0.1, 1.05], [0.8, 1, 0.2, 0.9], [0.05, 1, -0.4, 0.95], [-1.1, 0.7, -0.1, 0.7], [1.1, 0.7, 0, 0.7]].map(([x, y, z, l]) => ({ o: [2.25 + x * 0.05, 1.66, 0.85], d: [x, y, z], l: l * 0.8, r: 0.018, e: 0.9, tombe: 0.06, n: 2 })) });
ecran('vitrine-devis', { lieu: 'devis', oeil: 0.74, large: 9.4, pas: 360, pose: ETAPES, exposition: 1.24, branches: [{ o: [3.22, 1.30, 0.68], d: [0.35, 1, 0.1], l: 0.6, r: 0.009, e: 0.6, tombe: 0.05, n: 1 }, { o: [3.21, 1.32, 0.68], d: [-0.4, 1, 0.1], l: 0.55, r: 0.009, e: 0.6, tombe: 0.05, n: 1 }] });
ecran('vitrine-chantier', { lieu: 'chantier_vitrine', oeil: 0.62, large: 7.3, pas: 360, pose: VITRINE, exposition: 1.24, branches: [{ o: [2.70, 0.86, 0.6], d: [0.2, 1, 0.1], l: 0.6, r: 0.009, e: 0.6, tombe: 0.05, n: 1 }] });
piece('vitrine-reserve', { lieu: 'reserve', voile: 'reserve', oeil: 1.5, haut: 5, ...NUIT });
piece('vitrine-glisse', { lieu: 'glisse', voile: 'glisse', oeil: 1.4, haut: 4.5, bord: 1.9, recul: 6.5 });
piece('vitrine-lumieres', { lieu: 'lumieres', oeil: 2.35, haut: 5.85, bord: 1.2, ...NUIT });
piece('vitrine-devoilee', { lieu: 'devoilee', voile: 'devoilee', oeil: 4.2, recul: 10, haut: 9.15, bord: 2.3, fondu: [[93, 1], [100, 0]] });

/* E-commerce : on achète ici (scènes : lieux-boutique.js). Une branche : son pied, sa direction, sa longueur */
const BOUTIQUE = { image: 'scripts/rendu/sources/ecrans-boutique.webp', ciel: true };
const pousses = (x, y, z, l, n = 5, e = 0.7) => Array.from({ length: n }, (_, i) => { const a = (i / (n - 1) - 0.5) * 1.7; return { o: [x + a * 0.04, y, z], d: [Math.sin(a), Math.cos(a) * 1.1, ((i * 7) % 3 - 1) * 0.25], l: l * (1 - 0.12 * ((i * 5) % 3)), r: 0.012 * e, e, tombe: 0.06, n: 1 }; });
ecran('boutique-telephone', { lieu: 'telephone', oeil: 0.7, large: 9.2, pas: 400, pose: APPAREILS, exposition: 1.24, branches: [{ o: [4.04, 1.048, 0.52], d: [-0.35, 1, 0.1], l: 0.6, r: 0.012, e: 0.7, tombe: 0.05, n: 1 }, { o: [4.05, 1.048, 0.52], d: [0.25, 1, 0.1], l: 0.65, r: 0.012, e: 0.7, tombe: 0.05, n: 1 }] });
ecran('boutique-etage', { lieu: 'etage_marchand', oeil: 1.15, bord: 0.7, large: 9.2, pas: 380, pose: COMPTOIR, ...NUIT, branches: [...[-3.72, -2.59, -1.46].flatMap((x) => [-0.26, 0, 0.26].flatMap((d) => pousses(x + d, 0.17, 0.3, 0.30, 3, 0.55))), ...pousses(4.1, 0.26, 0.32, 0.5, 5, 0.6)] });
ecran('boutique-rue', { lieu: 'rue', oeil: 0.95, bord: 1.4, large: 9.2, pas: 380, pose: COMPTOIR, ...NUIT, branches: [...pousses(3.66, 0.36, 0.42, 0.5, 5, 0.62)] });
ecran('boutique-balance', { lieu: 'balance', oeil: 0.72, large: 9.2, pas: 380, pose: BOUTIQUE, exposition: 1.24, branches: [{ o: [3.065, 0.58, 1.12], d: [-0.2, 1, 0.1], l: 0.3, r: 0.008, e: 0.42, tombe: 0.05, n: 1 }] });
ecran('boutique-fonctions', { lieu: 'fonctions', oeil: 0.78, large: 9.4, pas: 380, pose: COMPTOIR, ...NUIT });
ecran('boutique-barque', { lieu: 'barque', oeil: 1.3, large: 9.2, pas: 380, pose: BOUTIQUE, exposition: 1.24, branches: [{ o: [1.64, 1.07, 0.21], d: [-0.35, 1, 0.1], l: 0.55, r: 0.010, e: 0.65, tombe: 0.05, n: 1 }, { o: [1.65, 1.07, 0.21], d: [0.3, 1, 0.1], l: 0.5, r: 0.010, e: 0.65, tombe: 0.05, n: 1 }] });
ecran('boutique-guichet', { lieu: 'guichet', oeil: 0.9, large: 9.2, pas: 380, pose: COMPTOIR, ...NUIT, branches: [{ o: [-0.352, 0.43, 1.02], d: [0.15, 1, 0.1], l: 0.45, r: 0.008, e: 0.5, tombe: 0.05, n: 1 }] });
ecran('boutique-porte', { lieu: 'porte', oeil: 0.8, large: 9.2, pas: 380, pose: BOUTIQUE, exposition: 1.24, branches: [...pousses(1.2, 0.45, 0.6, 0.66, 6, 0.72), ...pousses(3.68, 0.45, 0.6, 0.66, 6, 0.72)] });
ecran('vitrine-reponses', { lieu: 'reponses', oeil: 0.72, large: 9.2, pas: 380, pose: COMPTOIR, exposition: 1.24, branches: [{ o: [-3.92, 1.05, 0.36], d: [-0.2, 1, 0.1], l: 0.7, r: 0.012, e: 0.75, tombe: 0.05, n: 1 }, { o: [-3.91, 1.05, 0.36], d: [0.35, 1, 0.1], l: 0.65, r: 0.012, e: 0.75, tombe: 0.05, n: 1 }] });

/* E-commerce, première version (26/12/2026) : images en archive */
piece('boutique-etal', { lieu: 'etal', oeil: 1.35, haut: 4.1, pas: 320 });
piece('boutique-devanture', { lieu: 'devanture', oeil: 3.2, recul: 9, haut: 7.9, bord: 1.4, ...NUIT });
piece('boutique-comptoir', { lieu: 'comptoir', oeil: 0.95, haut: 4.1 });
piece('boutique-depart', { lieu: 'depart', oeil: 1.5, haut: 4.2, ...NUIT });
piece('boutique-quai', { lieu: 'quai', oeil: 1.9, haut: 6.6, mur: -2.4, bas: -1.15, pas: 320, fondu: [[89, 1], [100, 0]] });

/* Landing page : la fontaine */
piece('landing-source', { lieu: 'source', oeil: 1.8, haut: 4.9, filet: 0.2, pas: 380, ...NUIT });
piece('landing-goutte', { lieu: 'goutte', oeil: 0, haut: 1, filet: 0 });
// vue d'aplomb : l'oeil à 5,90 m au-dessus de l'eau, même échelle que les autres
Object.assign(TACHES['landing-goutte'], { hauteur: 1500, camera: { pos: [0, 5.9, 0], lentille: [0, 6], demi: [0.72, (0.72 * 1500) / 2752], decalage: [0, 0], droite: [1, 0, 0], haut: [0, 0, -1], avant: [0, -1, 0] } });
piece('landing-cascade', { lieu: 'cascade', oeil: 2.2, recul: 8, haut: 5.4, bord: 2.85, filet: 1.45, pas: 420, ...NUIT });
piece('landing-becs', { lieu: 'becs', oeil: 2.2, haut: 4.9, filet: 0.46, pas: 380, exposition: 1.12 });
piece('landing-clepsydre', { lieu: 'clepsydre', oeil: 1.8, haut: 4.6, bord: 1.7, pas: 380, filet: 0.8, ...NUIT });
piece('landing-bassin', { lieu: 'bassin_clair', oeil: 2.1, recul: 8, haut: 4.8, bas: -0.98, pas: 320, exposition: 1.12, filet: 0.5, defines: { OEIL_Z: '8.' } });

/* Application : l'observatoire */
piece('application-sphere', { lieu: 'observatoire', oeil: 1.45, recul: 7.5, haut: 4.6, bord: 2.3, pas: 420, exposition: 1.14 });
piece('application-trace', { lieu: 'traceur', oeil: 1.6, haut: 4.5, bord: 1.8, ...NUIT });
piece('application-anneaux', { lieu: 'anneaux', oeil: 1.5, haut: 4.7, pas: 320, exposition: 1.14 });
piece('application-meridienne', { lieu: 'meridienne', oeil: 2.7, recul: 9, haut: 5, bord: 2.9, defines: { ZL: '1.7', GX: n((9 - 1.7) / 9) }, ...NUIT });
piece('application-socle', { lieu: 'socle', oeil: 4.5, recul: 14, haut: 9.4, bord: 2.2, pas: 420, exposition: 1.14 });
// la même pièce qu'à l'ouverture, le soir, retournée : la sphère à gauche, son globe allumé
piece('application-soir', { lieu: 'observatoire', oeil: 1.45, recul: 7.5, haut: 4.9, bord: 2.3, pas: 420, defines: { NUIT: '1', SENS: '-1.' }, ...NUIT, fondu: [[80, 1], [100, 0]] });

/* Application, la page (27/12/2026) : le quartier miniature (scènes : lieux-application.js) ; les six images ci-dessus sont en archive */
const APPLI = { image: 'scripts/rendu/sources/ecrans-application.webp', ciel: true }, APPLI_ETAPES = { ...APPLI, image: 'scripts/rendu/sources/ecrans-application-etapes.webp' }, APPLI_FIN = { ...APPLI, image: 'scripts/rendu/sources/ecrans-application-fin.webp' };
ecran('application-quartier', { lieu: 'quartier', oeil: 1.15, bord: 1.8, large: 9.2, pas: 420, pose: APPLI, exposition: 1.32 });
ecran('application-maisons', { lieu: 'maisons', oeil: 0.78, large: 9.4, pas: 420, pose: APPLI, ...NUIT });
ecran('application-relie', { lieu: 'relie', oeil: 0.95, bord: 1.6, large: 9.2, pas: 420, pose: APPLI, exposition: 1.32 });
ecran('application-chantiers', { lieu: 'chantiers', oeil: 0.85, pas: 420, pose: APPLI_ETAPES, ...NUIT });
ecran('application-cadre', { lieu: 'cadre', oeil: 0.8, large: 9.2, pas: 420, pose: APPLI_ETAPES, exposition: 1.32 });
ecran('application-tour', { lieu: 'tour', oeil: 0.9, bord: 1.3, large: 9.2, pas: 420, pose: APPLI, ...NUIT });
ecran('application-bulles', { lieu: 'bulles', oeil: 0.8, large: 9.2, pas: 420, pose: APPLI_FIN, exposition: 1.32 });
ecran('application-icone', { lieu: 'icone', oeil: 0.9, bord: 1.7, large: 9.2, pas: 420, pose: APPLI_FIN, exposition: 1.32, branches: pousses(2.86, 1.40, 0.53, 0.5, 5, 0.7) });

/* Les « photos » des faux sites montrés à l'écran (ecrans-services.mjs) : des poteries, à la taille d'un produit */
const photo = (nom, defines, l, h, reste) => { piece(nom, { lieu: 'photo', oeil: 0.62, recul: 4.2, large: (1.9 * l) / 1500, haut: 1.2, bas: -0.17, exposition: 0.86, saturation: 1.12, defines, ...reste }); const t = TACHES[nom], d = t.camera.demi[0]; Object.assign(t, { largeur: l, hauteur: h, largeurs: [], vers: `scripts/rendu/sources/${nom}.webp` }); t.camera.demi[1] = (d * h) / l; t.camera.decalage = [0, reste?.vise ?? -0.04]; };
photo('photo-atelier', { SUJET: '0' }, 1600, 1100, { large: 2.3, vise: 0.012, branches: [{ o: [0.30, 0.92, 0.42], d: [0.45, 1, 0.1], l: 0.62, r: 0.008, e: 0.42, tombe: 0.05, n: 1 }, { o: [0.29, 0.92, 0.42], d: [-0.35, 1, 0.2], l: 0.5, r: 0.007, e: 0.42, tombe: 0.06, n: 1 }] });
photo('photo-vase', { SUJET: '1' }, 800, 1000, { vise: -0.06 });
photo('photo-bol', { SUJET: '2' }, 800, 1000, { vise: -0.07 });
photo('photo-pichet', { SUJET: '3' }, 800, 1000, { vise: -0.06 });

/* Landing page, la page (27/12/2026) : la page déroulée et son bouton (scènes : lieux-landing.js). La lampe qu'elle vend, en photo */
photo('photo-lampe', { SUJET: '0' }, 1600, 1100, { lieu: 'photo_lampe', large: 2.3, vise: 0.012, exposition: 1.5, pose: APPAREILS, branches: [{ o: [0.62, 0.72, 0.34], d: [0.25, 1, 0.1], l: 0.6, r: 0.008, e: 0.42, tombe: 0.05, n: 1 }, { o: [0.61, 0.72, 0.34], d: [-0.4, 1, 0.1], l: 0.5, r: 0.007, e: 0.42, tombe: 0.06, n: 1 }] });
photo('photo-lampe-pres', { SUJET: '1' }, 800, 1000, { lieu: 'photo_lampe', vise: -0.05, exposition: 1.5, pose: APPAREILS });
const PAGES = { image: 'scripts/rendu/sources/ecrans-landing.webp', ciel: true }, PAGES_MOMENTS = { ...PAGES, image: 'scripts/rendu/sources/ecrans-landing-moments.webp' };
ecran('landing-deroulee', { lieu: 'deroulee', oeil: 1.05, bord: 1.6, large: 9.2, pas: 420, pose: PAGES, exposition: 1.32 });
ecran('landing-carrefour', { lieu: 'carrefour', oeil: 0.9, large: 9.2, pas: 420, pose: PAGES, ...NUIT });
ecran('landing-etages', { lieu: 'etages', oeil: 0.9, bord: 1.6, large: 9.2, pas: 420, pose: PAGES_MOMENTS, exposition: 1.32 });
ecran('landing-moments', { lieu: 'moments', oeil: 0.85, pas: 420, pose: PAGES_MOMENTS, ...NUIT });
ecran('landing-calendrier', { lieu: 'calendrier', oeil: 0.9, bord: 1.6, large: 9.2, pas: 420, pose: PAGES, exposition: 1.32 });
ecran('landing-versions', { lieu: 'versions', oeil: 0.85, large: 9.2, pas: 420, pose: PAGES_MOMENTS, ...NUIT });
ecran('landing-entonnoir', { lieu: 'entonnoir', oeil: 0.9, bord: 1.6, large: 9.2, pas: 420, pose: PAGES, exposition: 1.32 });
ecran('landing-geste', { lieu: 'geste', oeil: 0.9, bord: 1.7, large: 9.2, pas: 420, pose: PAGES, exposition: 1.32 });

/* Les rangées de blocs qui s'agrandissent au survol (27/12/2026) : la console vide (« -nu »), puis chaque bloc seul, dans sa zone, à la finesse
   de sa taille agrandie : « -plein » (le bloc et ses ombres), « -vide » (la même zone sans lui), « -seul » (lui sur fond transparent).
   pieces-mobiles.mjs en tire une image par bloc, l'objet et son ombre sur fond transparent, et leur place : components/agence/rangee/. */
const ZONES = JSON.parse(fs.readFileSync(new URL('./zones-rangees.json', import.meta.url), 'utf8')), FIN = 5400; // la largeur qu'aurait l'image entière, en pixels
export const RANGS = { 'application-maisons': 3, 'application-chantiers': 4, 'vitrine-metiers': 3, 'vitrine-panneaux': 4, 'landing-moments': 4, 'boutique-fonctions': 3 };
for (const [nom, combien] of Object.entries(RANGS)) {
  const t = TACHES[nom], avec = (d) => ({ ...t, vers: undefined, defines: { ...t.defines, ...d } });
  TACHES[`${nom}-nu`] = { ...avec({ BLOC: '-1' }), vers: `public/agence/lieux/${nom}-nu.webp` };
  for (let i = 0; i < combien; i++) { const z = ZONES[nom]?.[i], zone = z && { zone: z, pixels: Math.round(z[2] * FIN) };
    TACHES[`${nom}-${i + 1}-plein`] = { ...avec({ BLOC: String(i) }), ...zone }; TACHES[`${nom}-${i + 1}-vide`] = { ...avec({ BLOC: '-1' }), ...zone }; TACHES[`${nom}-${i + 1}-seul`] = { ...avec({ BLOC: String(i), SEUL: 'seule>0' }), ...zone }; }
}

/* Les objets qui bougent (27/12/2026, gestes-poses.mjs) : « geste-<nom>-fond », la zone sans l'objet ; puis chaque pose, « -plein » (l'objet et ses
   ombres) et « -seul » (lui sur fond transparent). « <rangée>-<n>-fond-plein|seul » : le bloc entier sans son objet. gestes.mjs les assemble. */
for (const [nom, g] of Object.entries(GESTES)) {
  const t = TACHES[g.tache] ?? LIEUX_TACHES[g.tache], { demi, decalage: [dx, dy], pos: [, oeil, recul] } = t.camera, bloc = g.bloc === undefined ? {} : { BLOC: String(g.bloc) }, r5 = (x) => Math.round(x * 1e5) / 1e5;
  // un point en mètres, vu par l'oeil : sa place dans l'image, de 0 à 1
  g.voir = ([x, y, z]) => [((x / (recul - z) - dx) / demi[0] + 1) / 2, (1 - ((y - oeil) / (recul - z) - dy) / demi[1]) / 2];
  // les boîtes en mètres : la plus petite zone de l'image qui les contient
  const zone = (d) => { const p = [g.objet, g.ombre].flatMap(([a, b]) => [0, 1, 2, 3, 4, 5, 6, 7].map((k) => g.voir([d + (k & 1 ? b[0] : a[0]), k & 2 ? b[1] : a[1], k & 4 ? b[2] : a[2]]))), x = p.map((q) => q[0]), y = p.map((q) => q[1]); return [Math.min(...x), Math.min(...y), Math.max(...x) - Math.min(...x), Math.max(...y) - Math.min(...y)].map(r5); };
  if (g.pas) { // l'objet voyage : la case voyage avec lui, toujours de la même taille
    const c = g.objet[1][2], large = zone(0), milieu = g.voir([0, 0, c])[0]; g.zones = g.poses.map((_, k) => [r5(large[0] + g.voir([g.pas(k), 0, c])[0] - milieu), ...large.slice(1)]); g.zone = g.zones[0];
  } else g.zone = zone(0);
  const avec = (d, geste, k = 0) => ({ ...t, vers: undefined, fondu: undefined, decoupes: undefined, zone: g.zones?.[k] ?? g.zone, pixels: Math.round(g.zone[2] * g.large), defines: { ...t.defines, ...bloc, ...g.defines, ...(geste?.a ? { FLOU: '1' } : {}), ...d }, geste: geste?.a ?? geste ?? [], gesteFin: geste?.b, ...(g.branches ? { branches: g.branches(t.branches, k) } : {}) });
  if (g.opaque) g.poses.forEach((q, k) => { TACHES[`geste-${nom}-${k}-plein`] = avec({}, q, k); });
  else if (g.pas) g.poses.forEach((q, k) => { const S = { SANSDEVANT: '1' }; Object.assign(TACHES, { [`geste-${nom}-${k}-fond`]: avec({ ...S, CAMION: 'false' }, q, k), [`geste-${nom}-${k}-plein`]: avec(S, q, k), [`geste-${nom}-${k}-seul`]: avec({ ...S, SEUL: 'seule==1' }, q, k) }); });
  else {
    TACHES[`geste-${nom}-fond`] = avec(g.lumiere ? {} : { CALQUE: '0' });
    g.poses.forEach((q, k) => { TACHES[`geste-${nom}-${k}-plein`] = avec({}, q); if (!g.lumiere) TACHES[`geste-${nom}-${k}-seul`] = avec({ CALQUE: '1', SEUL: 'seule==1' }, q); });
  }
  if (g.bloc !== undefined && !g.lumiere) for (const f of ['plein', 'seul']) { const b = TACHES[`${g.tache}-${g.bloc + 1}-${f}`]; TACHES[`${g.tache}-${g.bloc + 1}-fond-${f}`] = { ...b, defines: { ...b.defines, CALQUE: '0' } }; }
}
// le quartier sans sa camionnette, ce qui passe devant elle (sur fond transparent), et un moyeu de roue vu de face
{ const g = GESTES['quartier-camion'], t = TACHES['application-quartier'], C = CAMION, [x, y] = g.voir([C.place + 0.56 * C.h, C.sol + 0.17 * C.h, C.z + 0.38 * C.h]), r = (g.voir([1 + 0.124 * C.h, 0, C.z + 0.38 * C.h])[0] - g.voir([1, 0, C.z + 0.38 * C.h])[0]), rh = (r * t.largeur) / t.hauteur;
  TACHES['application-quartier-fond'] = { ...t, vers: undefined, defines: { ...t.defines, CAMION: 'false' } };
  TACHES['application-quartier-devant'] = { ...t, vers: undefined, defines: { ...t.defines, CAMION: 'false', SEUL: 'seule==5' } };
  TACHES['geste-quartier-camion-moyeu'] = { ...t, vers: undefined, zone: [x - r, y - rh, 2 * r, 2 * rh], pixels: 64, defines: { ...t.defines, SEUL: 'seule==1&&roue==1' } };
  g.moyeu = r; }
// les billes de l'entonnoir (K5) : le décor sans elles, au soleil et à l'ombre ; une bille seule, à toutes ses lumières (billes.mjs, billes-rendu.ts)
export const BILLES = { zone: [0.17, 0.655, 0.31, 0.28], mate: [-1.36, 0.5, 1.2] };
{ const t = TACHES['landing-entonnoir'], { demi, decalage: [dx, dy], pos: [, oeil, recul] } = t.camera, [x, y, z] = BILLES.mate, w = recul - z, S = { SANSBILLES: '1' }, B = { ...S, BILLE: `vec3(${BILLES.mate.map(n).join(',')})`, SEUL: 'id==37.' };
  const u = ((x / w - dx) / demi[0] + 1) / 2, v = (1 - ((y - oeil) / w - dy) / demi[1]) / 2, a = (0.0625 / w / demi[0]) / 2, b = (0.0625 / w / demi[1]) / 2; BILLES.zoneMate = [u - a, v - b, 2 * a, 2 * b];
  const de = (zone, pixels, defines) => ({ ...t, vers: undefined, echantillons: 200, zone, pixels, defines: { ...t.defines, ...defines } });
  Object.assign(TACHES, { 'geste-billes-soleil': de(BILLES.zone, 1100, S), 'geste-billes-ombre': de(BILLES.zone, 1100, { ...S, OMBRE: '1' }), 'geste-billes-bille-soleil': de(BILLES.zoneMate, 192, B), 'geste-billes-bille-ombre': de(BILLES.zoneMate, 192, { ...B, OMBRE: '1' }) }); }
export { GESTES };
