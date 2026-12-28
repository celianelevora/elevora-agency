/**
 * En portrait, un écran du logiciel tient entre l'en-tête et le texte posé sous lui : il ne recouvre ni l'un ni
 * l'autre, et ce qui compte est la hauteur réellement libre (retour du 28/12/2026 : écrans de téléphone courts). Tant
 * que l'écran tient à sa place, rien ne change ; sinon il se décale et, si la hauteur manque encore, il se réduit,
 * entier. Toutes les mesures sont en points de la page, depuis le haut de la scène.
 */

/** Tant que le texte n'est pas touché, la place d'origine est gardée (390 x 844 : 4 points entre la carte et le titre). */
const CONTACT = 2;
/** Quand il faut bouger : l'air visé au-dessus du texte et sous l'en-tête. */
const AIR = 10,
  AIR_TETE = 4;

/**
 * @param {object} o
 * @param {number} o.cy centre de l'écran à son arrêt
 * @param {number} o.s son échelle à cet arrêt
 * @param {number} o.haut ce qu'il montre au-dessus de son centre, à l'échelle 1
 * @param {number} o.bas ce qu'il montre sous son centre, à l'échelle 1
 * @param {number} o.texte le haut du texte posé sous lui
 * @param {number} o.tete le bas de l'en-tête
 * @returns {{ k: number, dy: number }} facteur d'échelle et décalage vertical à ajouter
 */
export function tenirSous({ cy, s, haut, bas, texte, tete }) {
  if (cy + bas * s <= texte - CONTACT && cy - haut * s >= tete) return { k: 1, dy: 0 };
  const sol = texte - AIR,
    plafond = tete + AIR_TETE,
    k = Math.max(0, Math.min(1, (sol - plafond) / ((haut + bas) * s)));
  return { k, dy: Math.min(Math.max(cy, plafond + haut * s * k), sol - bas * s * k) - cy };
}

/**
 * Entre deux arrêts d'un même écran, l'ajustement glisse de l'un à l'autre : jamais de saut.
 * @param {{ p: number, k: number, dy: number }[] | undefined} arrets dans l'ordre du défilement
 * @param {number} p
 */
export function ajustement(arrets, p) {
  if (!arrets?.length) return { k: 1, dy: 0 };
  let a = arrets[0];
  for (const b of arrets) {
    if (p <= b.p) {
      const t = b.p > a.p ? Math.max(0, (p - a.p) / (b.p - a.p)) : 0;
      return b === a ? { k: a.k, dy: a.dy } : { k: a.k + (b.k - a.k) * t, dy: a.dy + (b.dy - a.dy) * t };
    }
    a = b;
  }
  return { k: a.k, dy: a.dy };
}

/** Tablette : de chaque côté, part de la largeur que le centre d'un écran en vol ne franchit pas. */
const BORD = 0.2;

/**
 * Tablette tenue debout : entre deux arrêts, l'écran qui arrive ou s'en va reste dans le cadre, pas plus grand qu'à son
 * arrêt et sans monter sur l'en-tête. À son arrêt, rien ne change.
 */
export function garderDansLeCadre({ x, y, s, haut, w, tete }) {
  const k = Math.min(1, s);
  return { x: Math.min(w * (1 - BORD), Math.max(w * BORD, x)), y: Math.max(y, tete + haut * k), s: k };
}
