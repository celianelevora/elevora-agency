/**
 * Menu de téléphone ouvert : Tab et Maj + Tab tournent dans la zone passée (l'en-tête et son menu), sans partir
 * sur la page cachée derrière. À appeler depuis un écouteur « keydown ».
 */
export function retenirTab(e: KeyboardEvent, zone: HTMLElement | null) {
  if (e.key !== 'Tab' || !zone) return;
  const cibles = [...zone.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input, [tabindex]:not([tabindex="-1"])')].filter(
    (el) => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden',
  );
  if (!cibles.length) return;
  const rang = cibles.indexOf(document.activeElement as HTMLElement);
  const auBord = e.shiftKey ? rang <= 0 : rang === -1 || rang === cibles.length - 1;
  if (!auBord) return;
  e.preventDefault();
  cibles[e.shiftKey ? cibles.length - 1 : 0].focus();
}
