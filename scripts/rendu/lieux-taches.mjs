/* Les images des lieux : où est l'oeil, ce qui est posé, la taille. Lu par lieux.mjs. */
export const TACHES = {};
const BUSTE = 'scripts/rendu/sources/buste.webp';

/* Tarifs. Un seul oeil pour toute la descente : à 1,10 m au-dessus du balcon, à 5,5 m du bord ; seule la fenêtre
   descend (objectif décentré), les verticales restent droites et les images se raccordent. */
const OEIL = { pos: [0, 1.1, 9], lentille: [0.02, 6.6] };
const fenetre = (demiX, haut, bas) => ({ ...OEIL, demi: [demiX, (haut - bas) / 2], decalage: [0, (haut + bas) / 2] });
const OLIVIER = [
  { o: [5.5, 0.55, 2.5], d: [-0.86, 0.62, 0.05], l: 2.7, e: 0.86, r: 0.018, tombe: 0.028 },
  { o: [5.6, 1.5, 2.2], d: [-0.8, 0.75, 0.1], l: 2.0, e: 0.84, r: 0.016, tombe: 0.03 },
  { o: [5.5, 0.2, 2.9], d: [-0.95, 0.25, 0.1], l: 1.5, e: 0.8, r: 0.014, tombe: 0.02 },
];
// hors champ, devant le mur des prix : on n'en voit que l'ombre
const OMBRES = [
  { o: [-0.9, 0.55, 5.3], d: [-0.9, -0.32, 0.05], l: 2.6, e: 1.35, r: 0.02, tombe: 0.03 },
  { o: [-0.8, -0.45, 5.1], d: [-0.95, -0.12, 0.05], l: 1.9, e: 1.3, r: 0.018, tombe: 0.03 },
];
// les mêmes, plus écartées l'une de l'autre
const OMBRES_MUR = [
  { o: [-1.0, 0.72, 5.2], d: [-0.92, -0.30, 0.02], l: 2.7, e: 1.25, r: 0.018, tombe: 0.03 },
  { o: [-0.75, -0.80, 5.0], d: [-0.97, -0.16, 0.02], l: 1.8, e: 1.1, r: 0.016, tombe: 0.03 },
];
const nef = (reste) => ({ lieu: 'nef', exposition: 1.5, saturation: 1.15, debruit: 0.5, branches: OLIVIER, ombres: OMBRES, defines: { SOCLE: 'vec3(-3.5,0.,2.35)' }, pose: { image: BUSTE, pied: [-3.5, 0.105, 2.35], hauteur: 2.55, eclat: 1.75 }, ...reste });
// deux plans pour l'ouverture : la nef au loin, puis le balcon avec la statue et l'olivier, sur fond transparent
TACHES['tarifs-nef'] = nef({ largeur: 2752, hauteur: 1960, echantillons: 100, camera: fenetre(0.72, 0.79, -0.2356), branches: [], pose: null, defines: { FOND: '1' }, largeurs: [1600], vers: 'public/agence/lieux/tarifs-nef.webp' });
TACHES['tarifs-balcon'] = nef({ largeur: 2752, hauteur: 1376, echantillons: 100, camera: fenetre(0.72, 0.485, -0.235), defines: { SOCLE: 'vec3(-3.5,0.,2.35)', SEUL: 'id==2.||id==3.||id==5.||id==6.||id>=20.' }, largeurs: [1600], vers: 'public/agence/lieux/tarifs-balcon.webp' });
// épreuve des deux plans ensemble
TACHES['tarifs-voute'] = nef({ largeur: 2752, hauteur: 1835, echantillons: 100, camera: fenetre(0.72, 0.725, -0.235), vers: 'public/agence/lieux/tarifs-voute.webp' });
// le mur entier, jusque derrière le sol des prix ; un soleil plus net, pour que l'ombre des feuilles se lise
TACHES['tarifs-mur'] = nef({ largeur: 2752, hauteur: 3164, echantillons: 100, debruit: 0.16, camera: { ...fenetre(0.72, -0.235, -1.89), lentille: [0, 6] }, ombres: OMBRES_MUR, defines: { SOCLE: 'vec3(-3.5,0.,2.35)', PENOMBRE: '.013', FENETRE: '1.24', JOINTS: '.25' }, pose: null, fondu: [[90, 1], [100, 0]], largeurs: [1600], vers: 'public/agence/lieux/tarifs-mur.webp' });
/* les étages du dessous : même distance au mur, même échelle, l'oeil à hauteur de chaque sol */
const etage = ({ haut, bas, oeil = 1.35, recul = 5.9, ...reste }) => ({ lieu: 'etage', exposition: 1.5, saturation: 1.15, debruit: 0.2, largeur: 2752, hauteur: Math.round(2752 * (haut - bas) / 1.44), echantillons: 100,
  camera: { pos: [0, oeil, recul], lentille: [0, 6], demi: [0.72, (haut - bas) / 2], decalage: [0, (haut + bas) / 2] }, ...reste });
TACHES['tarifs-sol-des-prix'] = etage({ exposition: 1.72, haut: 0.30, bas: -0.385, defines: { FORCE: '0.', DRAP_G: '.62' }, fondu: [[0, 0], [34, 1]], largeurs: [1600], vers: 'public/agence/lieux/tarifs-sol-des-prix.webp' });
// le drap de gauche, seul, sur fond transparent : il se pose au même endroit et monte aussi haut que la pièce
TACHES['tarifs-drap'] = { ...etage({ exposition: 1.72, haut: 1.30, bas: -0.385, defines: { FORCE: '0.', DRAP_G: '.62', SEUL: 'id==8.' }, vers: 'public/agence/lieux/tarifs-drap.webp' }), largeur: 688,
  camera: { pos: [0, 1.35, 5.9], lentille: [0, 6], demi: [0.18, 0.8425], decalage: [-0.54, 0.4575] } };
TACHES['tarifs-draps'] = etage({ haut: 0.62, bas: -0.42, oeil: 1.6, defines: { FORCE: '.55', DRAP_G: '.85', DRAP_D: '.85', DRAP_HAUT: '1.1' }, largeurs: [1600], vers: 'public/agence/lieux/tarifs-draps.webp' });
TACHES['tarifs-eau'] = nef({ largeur: 2752, hauteur: 1500, echantillons: 100, camera: { pos: [0, -3.2, 12], lentille: [0.02, 9], demi: [0.72, 0.3925], decalage: [0, 0.10] }, defines: { SOL: '-4.6', FOND: '1', FEUILLE: '.62', FORCE: '.34' }, pose: null, ombres: [],
  branches: [{ o: [6.9, -0.75, 4.6], d: [-0.9, 0.5, 0.05], l: 2.6, e: 1.0, r: 0.018, tombe: 0.03 }, { o: [6.9, 0.0, 4.4], d: [-0.85, 0.6, 0.1], l: 2.0, e: 0.95, r: 0.016, tombe: 0.03 }], fondu: [[0, 0], [22, 1], [76, 1], [99, 0]], largeurs: [1600], vers: 'public/agence/lieux/tarifs-eau.webp' });

/* Une rangée d'arches vue de face : la nuit de Tarifs, puis deux moments de CRM/ERP. */
const arches = ({ defines, ...reste }) => ({ lieu: 'arches', exposition: 1.4, debruit: 0.4, largeur: 2752, hauteur: 1500, echantillons: 100,
  camera: { pos: [0, 1.7, 9.5], lentille: [0, 9], demi: [0.76, 0.414], decalage: [0, -0.006] },
  defines: { FORCE: '1.', LUEUR: '1.', FOND_CLAIR: '.62', TEINTE_G: 'vec3(1.35,1.0,1.08)', TEINTE_D: 'vec3(1.35,1.0,1.08)', ...defines }, ...reste });
TACHES['tarifs-nuit'] = arches({ hauteur: 1724, camera: { pos: [0, 1.7, 9.5], lentille: [0, 9], demi: [0.76, 0.476], decalage: [0, 0.024] }, exposition: 1.9, saturation: 1.1, defines: { NUIT: '1', LUEUR: '.84', NOMBRE: '1.', ESPACE: '4.2', DEMI: '1.62', NAISS: '2.5', BORD: '5.', SANS_CORNICHE: '1' }, largeurs: [1600], vers: 'public/agence/lieux/tarifs-nuit.webp' });
// CRM/ERP, de la nuit au matin. La façade : une seule arche allumée, le jour est derrière elle
TACHES['crm-arches'] = arches({ hauteur: 1640, exposition: 1.7, saturation: 1.05, camera: { pos: [0, 1.7, 9.5], lentille: [0, 9], demi: [0.76, 0.453], decalage: [0, 0.045] },
  pose: { image: 'public/agence/temple/mer-soir.webp', ciel: true },
  defines: { NUIT: '1', JOUR_DERRIERE: '1', 'OUVERTE(i)': '(i==1.)', NOMBRE: '3.', ESPACE: '4.2', DEMI: '1.35', NAISS: '2.6', DECAL: '-.5', BORD: '5.', ARRIERE: '1.7', LUMIERE: 'vec3(.26,.36,-.88)', BLOCS: '1', LUNE: 'vec3(.15,.175,.34)', LUEUR: '.98', CIEL_POIDS: '.3', PANORAMA: 'vec4(.21,.39,.80,.55)' }, largeurs: [1600], vers: 'public/agence/lieux/crm-arches.webp' });
// la salle des modules : cinq niches, un objet de marbre dans chacune, un mur nu dessus et dessous ; puis le bas de la salle, où l'écran est posé
TACHES['crm-modules'] = etage({ lieu: 'modules', oeil: 1.95, haut: 0.4576, bas: -0.3560, exposition: 1.18, saturation: 1.05, defines: { FORCE: '1.' },
  decoupes: Object.fromEntries([-2, -1, 0, 1, 2].map((i) => [`crm-module-${i + 3}`, [0.5 + (i * 1.51 - 0.588) / 8.496, (4.65 - 2.788) / 4.8, 1.176 / 8.496, 1.588 / 4.8]])), largeurs: [1600], vers: 'public/agence/lieux/crm-modules.webp' });
TACHES['crm-etabli'] = etage({ lieu: 'etabli', haut: 0.2965, bas: -0.398, exposition: 1.18, saturation: 1.05, defines: { FORCE: '1.', BORD: '1.9' }, largeurs: [1600], vers: 'public/agence/lieux/crm-etabli.webp' });
// le grand escalier, la nuit : un palier par étape
TACHES['crm-escalier'] = etage({ lieu: 'escalier', pas: 420, haut: 0.3627, bas: -0.555, oeil: 2.7, exposition: 1.7, saturation: 1.05, debruit: 0.35, defines: { FORCE: '1.', LAMPES: '.115', BORD: '.6' }, largeurs: [1600], vers: 'public/agence/lieux/crm-escalier.webp' });
// le rebord de marbre sous le grand écran de l'ouverture, seul, sur fond transparent
TACHES['crm-rebord'] = etage({ haut: -0.215, bas: -0.385, exposition: 1.75, defines: { FORCE: '0.', SEUL: 'id==2.||id==5.' }, largeurs: [1600], vers: 'public/agence/lieux/crm-rebord.webp' });
// les deux portes, le matin : l'abonnement à gauche, le sur-mesure à droite, sous le soleil
TACHES['crm-portes'] = etage({ lieu: 'portes', haut: 0.613, bas: -0.251, oeil: 1.5, recul: 9.17, exposition: 1.62, saturation: 1.05, defines: { FORCE: '1.', BORD: '2.2' }, largeurs: [1600], vers: 'public/agence/lieux/crm-portes.webp' });
// la galerie, la nuit : trois écrans encadrés (les mêmes que dans la page, pour leur reflet dans le sol)
TACHES['crm-galerie'] = etage({ lieu: 'galerie', haut: 0.52, bas: -0.36, oeil: 1.5, exposition: 1.7, saturation: 1.05, debruit: 0.35, pose: { image: 'scripts/rendu/sources/crm-galerie.webp', ciel: true }, defines: { FORCE: '1.', BORD: '.7' }, largeurs: [1600], vers: 'public/agence/lieux/crm-galerie.webp' });
// la niche du prix, au bord du bassin : la maquette d'un petit temple
TACHES['crm-bassin'] = etage({ lieu: 'bassin', haut: 0.5166, bas: -0.405, oeil: 1.5, exposition: 1.25, saturation: 1.08, defines: { FORCE: '1.', BORD: '1.5' }, largeurs: [1600], vers: 'public/agence/lieux/crm-bassin.webp' });
// les questions : la bibliothèque, la nuit
TACHES['crm-bibliotheque'] = etage({ lieu: 'bibliotheque', pas: 220, haut: 0.62, bas: -0.46, oeil: 1.9, exposition: 1.7, saturation: 1.05, debruit: 0.35, defines: { FORCE: '1.', BORD: '1.2' }, largeurs: [1600], vers: 'public/agence/lieux/crm-bibliotheque.webp' });

/* Méthode : un chemin. Chaque image couvre une page entière (largeur de l'écran, 1,5 fois sa hauteur au moins).
   demi : la demi-largeur vue ; haut, bas : ce qu'on voit au-dessus et au-dessous de l'horizon. */
const methode = ({ lieu, pos, demi, x = 0, haut, bas, vers, ...reste }) => ({ lieu, exposition: 1.35, saturation: 1.05, debruit: 0.35, largeur: 2752, hauteur: Math.round(2752 * (haut - bas) / (2 * demi)), echantillons: 100, pas: 260,
  camera: { pos, lentille: [0, 9], demi: [demi, (haut - bas) / 2], decalage: [x, (haut + bas) / 2] }, defines: { FORCE: '1.', ...reste.defines }, largeurs: [1600], vers: `public/agence/lieux/${vers}.webp`, ...Object.fromEntries(Object.entries(reste).filter(([k]) => k !== 'defines')) });
TACHES['methode-chemin'] = methode({ lieu: 'chemin', pos: [-0.6, 1.65, 0], demi: 0.67, x: -0.279, haut: 0.42, bas: -0.75, exposition: 1.2, branches: [{ o: [0.98, 2.92, -3.0], d: [-0.9, -0.34, 0.05], l: 1.35, e: 0.8, r: 0.013, tombe: 0.03 }], vers: 'methode-chemin' });
TACHES['methode-montee'] = methode({ lieu: 'montee', pos: [0, 1.5, 7], demi: 0.72, haut: 0.64, bas: -0.32, exposition: 1.2, saturation: 1.12, branches: [{ o: [3.05, -0.1, 1.7], d: [-0.2, 1, 0.05], l: 1.5, e: 0.85, r: 0.014, tombe: 0.02 }], vers: 'methode-montee' });
TACHES['methode-rive'] = methode({ lieu: 'rive', pos: [0, 1.1, 9], demi: 0.84, haut: 0.82, bas: -0.30, exposition: 1.05, vers: 'methode-rive' });
TACHES['methode-chantier'] = methode({ lieu: 'chantier', pos: [0, 1.5, 10], demi: 0.68, haut: 0.607, bas: -0.30, exposition: 1.06, saturation: 1.18, vers: 'methode-chantier' });
TACHES['methode-amphore'] = methode({ lieu: 'amphore', pos: [0, 1.7, 7], demi: 0.84, haut: 0.78, bas: -0.34, branches: [{ o: [0.42, -0.05, 1.3], d: [-0.12, 1, 0.05], l: 1.8, e: 1.05, r: 0.018, tombe: 0.025 }], vers: 'methode-amphore' });
TACHES['methode-porte'] = methode({ lieu: 'entrouverte', pos: [0, 1.6, 8], demi: 0.84, haut: 0.82, bas: -0.30, exposition: 1.5, vers: 'methode-porte' });
