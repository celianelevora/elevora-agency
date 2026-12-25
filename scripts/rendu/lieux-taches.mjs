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
  { o: [2.3, 1.1, 5.4], d: [-0.8, -0.45, 0.05], l: 3.1, e: 1.35, r: 0.02, tombe: 0.03 },
  { o: [2.4, 0.2, 5.2], d: [-0.85, -0.2, 0.05], l: 2.4, e: 1.3, r: 0.018, tombe: 0.03 },
];
const nef = (reste) => ({ lieu: 'nef', exposition: 1.5, saturation: 1.15, debruit: 0.5, branches: OLIVIER, ombres: OMBRES, defines: { SOCLE: 'vec3(-3.5,0.,2.35)' }, pose: { image: BUSTE, pied: [-3.5, 0.105, 2.35], hauteur: 2.55, eclat: 1.75 }, ...reste });
TACHES['tarifs-voute'] = nef({ largeur: 2752, hauteur: 1835, echantillons: 110, camera: fenetre(0.72, 0.725, -0.235), vers: 'public/agence/lieux/tarifs-voute.webp' });
TACHES['tarifs-mur'] = nef({ largeur: 2752, hauteur: 2848, echantillons: 110, debruit: 0.22, camera: { ...fenetre(0.72, -0.235, -1.725), lentille: [0, 6] }, vers: 'public/agence/lieux/tarifs-mur.webp' });
