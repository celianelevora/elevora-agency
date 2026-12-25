/** Les images du temple de l'accueil, calculées à l'avance par scripts/rendu (voir IMAGES-A-GENERER.md pour les
    remplacer par des photos : mêmes noms, mêmes cadrages, rien à recoder). */
export const DOSSIER = '/agence/temple';

const tailles = (nom: string, grande: number, petite: number) => ({
  src: `${DOSSIER}/${nom}.webp`,
  srcSet: `${DOSSIER}/${nom}-${petite}.webp ${petite}w, ${DOSSIER}/${nom}.webp ${grande}w`,
});

/* L'aube gagne colonne par colonne : quatre tranches de la même image, aux bords fondus (mêmes bornes que
   scripts/rendu/rendre.mjs). */
const BORNES = [0, 0.318, 0.5, 0.682, 1];
const FONDU = 0.025;
const tranche = (i: number) => {
  const a = Math.max(0, BORNES[i] - 2 * FONDU);
  const b = Math.min(1, BORNES[i + 1] + 2 * FONDU);
  const l = Math.round((b - a) * 3840);
  return {
    src: `${DOSSIER}/temple-aube-${i}.webp`,
    srcSet: `${DOSSIER}/temple-aube-${i}-petit.webp ${Math.round(l / 2)}w, ${DOSSIER}/temple-aube-${i}.webp ${l}w`,
    gauche: `${(a * 100).toFixed(3)}%`,
    largeur: `${((b - a) * 100).toFixed(3)}%`,
  };
};

export const TEMPLE = {
  nuit: tailles('temple-nuit', 3840, 1920),
  aube: [0, 1, 2, 3].map(tranche),
  pres: `${DOSSIER}/temple-pres.webp`,
  mur: `${DOSSIER}/temple-mur.webp`,
};
export const BANC = { nuit: tailles('banc-nuit', 3840, 1920), aube: tailles('banc-aube', 3840, 1920) };
/* partie « pour qui » : la statue ailée sur son piédestal (scripts/rendu/victoire.mjs) */
export const VICTOIRE = {
  src: `${DOSSIER}/victoire.webp`,
  srcSet: `${DOSSIER}/victoire-petit.webp 900w, ${DOSSIER}/victoire.webp 1800w`,
};
export const CIEL = {
  nuit: `${DOSSIER}/ciel-nuit.webp`,
  aube: `${DOSSIER}/ciel-aube.webp`,
  nuitDebout: `${DOSSIER}/ciel-nuit-debout.webp`,
  aubeDebout: `${DOSSIER}/ciel-aube-debout.webp`,
};
/* la dernière partie : la mer de nuages du soir puis de la nuit, et le temple vu du large, colonne rebâtie */
export const LOIN = {
  merSoir: tailles('mer-soir', 2560, 1280),
  merNuit: tailles('mer-nuit', 2560, 1280),
  soir: tailles('loin-soir', 2560, 1280),
  nuit: tailles('loin-nuit', 2560, 1280),
};
