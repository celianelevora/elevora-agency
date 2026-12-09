/**
 * Elevora CRM — mise en forme des montants (affichage seulement, aucun calcul de prix).
 * Fichier SANS import : il est aussi chargé par `node` dans les contrôles
 * (`tests/elevora-crm/*.check.mjs`).
 */

const NNBSP = '\u202F'; // espace fine insécable (milliers)
const NBSP = '\u00A0'; // espace insécable (avant €)

/**
 * Centimes entiers -> « 15 € », « 12,50 € », « 1 234,56 € ».
 * Deux décimales sauf montant rond ; espace fine insécable entre les milliers.
 */
export function formatEuros(cents: number): string {
  if (!Number.isInteger(cents) || cents < 0) throw new RangeError('Montant invalide.');
  const euros = Math.floor(cents / 100);
  const rest = cents % 100;
  const thousands = String(euros).replace(/\B(?=(\d{3})+(?!\d))/g, NNBSP);
  const decimals = rest === 0 ? '' : ',' + String(rest).padStart(2, '0');
  return `${thousands}${decimals}${NBSP}€`;
}

/** Points de base -> « 15 % », « 12,5 % ». */
export function formatPercent(basisPoints: number): string {
  if (!Number.isInteger(basisPoints) || basisPoints < 0) throw new RangeError('Taux invalide.');
  const fixed = (basisPoints / 100).toFixed(2);
  const value = fixed.includes('.') ? fixed.replace(/0+$/, '').replace(/\.$/, '').replace('.', ',') : fixed;
  return `${value}${NBSP}%`;
}
