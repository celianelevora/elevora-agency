/**
 * La limite entre la nuit et le jour sur la perle du commutateur (components/Perle.tsx).
 * `b` : 0 = tout du côté de l'agence, 1 = du côté du logiciel. `ecart` : léger tour au survol.
 * Même calcul au serveur (perle immobile des en-têtes) et pendant la bascule de l'accueil (moteur).
 */
export function tracePerle(b: number, ecart = 0): string {
  const k = Math.cos(Math.PI * (0.29 + 0.42 * b)) + ecart;
  return `M20 3A17 17 0 0 1 20 37A${(17 * Math.abs(k)).toFixed(2)} 17 0 0 ${k > 0 ? 0 : 1} 20 3Z`;
}
