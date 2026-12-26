/* Les images des quatre pages de services : où est l'oeil, le cadre, la taille. Lu par lieux-services.mjs. */
export const TACHES = {};
const n = (x) => x.toFixed(4); // un nombre à virgule, tel que la puce graphique le veut

/* Une pièce vue de face, réglée en mètres. Au nu du mur (z=0), l'image fait toujours 8,50 m de large : 177 px par mètre sur un
   écran de 1508, 324 sur 2752 ; la marge de la page tombe à x = -3,62 et x = +3,62.
   oeil : sa hauteur ; recul : sa distance au mur ; haut : ce qu'on voit du mur ; bord : où finit le sol.
   Le bas de l'image s'arrête juste sous la tranche du sol, sauf si `bas` (une tangente) est donné.
   filet : la profondeur du fil d'eau (landing page) ; il tombe à 76 % de la largeur dans toutes les images. */
const piece = (nom, { lieu, oeil, recul = 5.9, haut, bord = 1.5, bas, mur = 0, filet, defines = {}, ...reste }) => {
  const demi = (0.72 * 5.9) / recul, h = (haut - oeil) / (recul - mur), b = bas ?? (-0.34 - oeil) / (recul - bord);
  if (filet !== undefined) Object.assign(defines, { FX: n(demi * 0.52 * (recul - filet)), FZ: n(filet) });
  TACHES[nom] = { lieu, exposition: 1.3, saturation: 1.08, debruit: 0.3, largeur: 2752, hauteur: Math.round((2752 * (h - b)) / (2 * demi)), echantillons: 100, pas: 260,
    camera: { pos: [0, oeil, recul], lentille: [0, 6], demi: [demi, (h - b) / 2], decalage: [0, (h + b) / 2] },
    defines: { FORCE: '1.', BORD: n(bord), ...defines }, largeurs: [1600], vers: `public/agence/lieux/${nom}.webp`, ...reste };
};
const NUIT = { exposition: 1.7, saturation: 1.05, debruit: 0.35 };

/* Site vitrine : la salle du voile */
piece('vitrine-voile', { lieu: 'voile', voile: 'ouverture', oeil: 1.25, haut: 3.9 });
piece('vitrine-reserve', { lieu: 'reserve', voile: 'reserve', oeil: 1.5, haut: 5, ...NUIT });
piece('vitrine-glisse', { lieu: 'glisse', voile: 'glisse', oeil: 1.4, haut: 4.5, bord: 1.9, recul: 6.5 });
piece('vitrine-lumieres', { lieu: 'lumieres', oeil: 2.35, haut: 5.85, bord: 1.2, ...NUIT });
piece('vitrine-devoilee', { lieu: 'devoilee', voile: 'devoilee', oeil: 4.2, recul: 10, haut: 9.15, bord: 2.3, fondu: [[93, 1], [100, 0]] });

/* E-commerce : la halle du marchand */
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
