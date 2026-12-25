// @ts-check
/**
 * Réveille la carte graphique avant la première scène 3D, sans occuper la page : un ouvrier ouvre un premier contexte
 * (public/reveil-carte.js). Ensuite, la page obtient le sien en quelques millisecondes au lieu d'une seconde.
 * Sans ouvrier, ou s'il ne répond pas, on continue comme avant.
 */
/** @type {Promise<void> | undefined} */
let reveil;
export function reveillerCarte() {
  return (reveil ??= new Promise((fini) => {
    if (typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined') return fini();
    try {
      const ouvrier = new Worker('/reveil-carte.js');
      const delai = setTimeout(clore, 4000);
      function clore() {
        clearTimeout(delai);
        ouvrier.terminate();
        fini();
      }
      ouvrier.onmessage = ouvrier.onerror = clore;
    } catch {
      fini();
    }
  }));
}
