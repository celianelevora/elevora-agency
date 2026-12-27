'use client';

/**
 * L'ARRÊT SUR UNE PARTIE (Célian, 27/12/2026 : « on est au milieu de la page et on voit des bouts d'autres pages »).
 * Sur les pages de l'agence, chaque partie remplit l'écran : quand le défilement s'arrête à cheval sur deux parties, la page
 * glisse jusqu'à la suivante dans le sens du geste, ou revient si le geste était infime. Une partie plus haute que l'écran se lit
 * librement jusqu'en bas.
 *
 * Le glissement ne part qu'après un vrai geste (molette, doigt, touches, barre de défilement), jamais après un saut du navigateur
 * (ancre, tabulation, recherche), et tout nouveau geste le coupe net. Écrans de 1180 px et plus : en dessous, les parties suivent
 * leur contenu. Rien avec « Réduire les animations ».
 *
 * Même composant pour la fin de page (calage.css) : la dernière partie attend, écran plein, que la brume du pied l'ait couverte.
 */
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import './calage.css';

/** Attente après le dernier mouvement avant de glisser (ms) : au-delà des trous d'une molette crantée. */
const REPOS = 150;
/** Part de l'intervalle à franchir pour partir vers la partie suivante. */
const SEUIL = 0.06;
const TOUCHES = new Set(['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' ', 'End', 'Home']);
const douce = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/** Les positions où l'on peut s'arrêter : [haut calé, bas calé] pour chaque partie, dans l'ordre. */
function etapes(racine: HTMLElement): [number, number][] {
  const H = window.innerHeight, fin = document.querySelector<HTMLElement>('main > .fin');
  const cadre = racine.parentElement!, bas = cadre.getBoundingClientRect().bottom + window.scrollY;
  const haut = racine.getBoundingClientRect().top;
  // la fin de la page est retenue (calage.css) : sa vraie place se compte depuis le bas de son cadre, qui ne bouge pas
  const origine = bas - (parseFloat(getComputedStyle(cadre, '::after').height) || 0) - racine.offsetHeight;
  const parties: { a: number; h: number }[] = [];
  const pages = racine.querySelector<HTMLElement>('.me-pages');
  if (pages) {
    // les pages de la méthode restent en place sous la suivante : leur position se compte, elle ne se lit pas
    let y = pages.getBoundingClientRect().top - haut + origine;
    for (const page of Array.from(pages.children) as HTMLElement[]) {
      const salles = page.querySelectorAll<HTMLElement>('.me-chemin__salle, .me-table');
      if (salles.length > 1) { let z = y; salles.forEach((s) => { parties.push({ a: z, h: s.offsetHeight }); z += s.offsetHeight; }); }
      else parties.push({ a: y, h: page.offsetHeight });
      y += page.offsetHeight + (parseFloat(getComputedStyle(page).marginBottom) || 0);
    }
  } else if (racine.classList.contains('lo')) parties.push({ a: 0, h: origine + racine.offsetHeight });
  else for (const p of cadre.querySelectorAll<HTMLElement>('.li-piece, .sv > section')) {
    const y = p.getBoundingClientRect().top;
    parties.push({ a: racine.contains(p) ? y - haut + origine : y + window.scrollY, h: p.offsetHeight });
  }
  const suite: [number, number][] = parties.map(({ a, h }) => [Math.round(a), Math.round(Math.max(a, a + h - H))]);
  if (fin) suite.push([Math.round(fin.getBoundingClientRect().top + window.scrollY), Infinity]);
  return suite;
}

export default function Calage() {
  const chemin = usePathname();

  useEffect(() => {
    const racine = document.querySelector<HTMLElement>('.page-enter > .li:not(:has(~ .li))');
    if (!racine) return;
    const mesurer = () => racine.style.setProperty('--li-h', `${racine.offsetHeight}px`);
    mesurer();
    const taille = new ResizeObserver(mesurer);
    taille.observe(racine);

    const calme = window.matchMedia('(prefers-reduced-motion: reduce)');
    const large = window.matchMedia('(min-width: 1180px)');
    let attente = 0, image = 0, geste = false, clavier = false, appui = false, sens = 0, avant = window.scrollY, vise = -1;

    const couper = () => { cancelAnimationFrame(image); image = 0; vise = -1; };
    const glisser = (vers: number) => {
      const de = window.scrollY, duree = Math.min(760, 360 + Math.abs(vers - de) * 0.55);
      let debut = 0;
      const pas = (t: number) => {
        debut ||= t;
        const k = Math.min(1, (t - debut) / duree);
        vise = de + (vers - de) * douce(k);
        window.scrollTo({ top: vise, behavior: 'instant' });
        if (k < 1) image = requestAnimationFrame(pas);
        else { image = 0; vise = -1; avant = window.scrollY; }
      };
      image = requestAnimationFrame(pas);
    };
    const caler = () => {
      if (!geste || appui || image || calme.matches || !large.matches) return;
      if (document.body.style.overflow === 'hidden' || !(window.getSelection()?.isCollapsed ?? true)) return;
      const y = window.scrollY, suite = etapes(racine);
      geste = false;
      const i = suite.findIndex(([a], k) => y >= a - 1 && (k === suite.length - 1 || y < suite[k + 1][0] - 1));
      if (i < 0 || i === suite.length - 1 || y <= suite[i][1] + 1) return;
      const bas = suite[i][1], haut = suite[i + 1][0], part = (y - bas) / (haut - bas), seuil = clavier ? 0 : SEUIL;
      const avance = sens >= 0 ? part > seuil : part > 1 - seuil;
      glisser(avance ? haut : bas);
    };
    const armer = () => { window.clearTimeout(attente); attente = window.setTimeout(caler, REPOS); };
    const defile = () => {
      const y = window.scrollY;
      if (image) return;
      if (y !== avant) sens = Math.sign(y - avant);
      avant = y;
      if (geste) armer();
    };
    const agir = (parClavier = false) => { couper(); geste = true; clavier = parClavier; armer(); };
    const molette = (e: WheelEvent) => { if (!e.ctrlKey && e.deltaY) agir(); };
    const touche = (e: KeyboardEvent) => {
      if (e.key === 'Tab') { couper(); geste = false; return; }
      if (!TOUCHES.has(e.key) || e.defaultPrevented || (e.target as HTMLElement).closest?.('input, textarea, select, [contenteditable]')) return;
      agir(true);
    };
    const presse = (e: PointerEvent) => { couper(); appui = true; geste = e.target === document.documentElement || e.pointerType === 'touch'; };
    const leve = () => { appui = false; if (geste) armer(); };

    window.addEventListener('scroll', defile, { passive: true });
    window.addEventListener('wheel', molette, { passive: true });
    window.addEventListener('keydown', touche);
    window.addEventListener('pointerdown', presse, { passive: true });
    window.addEventListener('pointerup', leve, { passive: true });
    window.addEventListener('pointercancel', leve, { passive: true });
    return () => {
      couper();
      window.clearTimeout(attente);
      taille.disconnect();
      racine.style.removeProperty('--li-h');
      window.removeEventListener('scroll', defile);
      window.removeEventListener('wheel', molette);
      window.removeEventListener('keydown', touche);
      window.removeEventListener('pointerdown', presse);
      window.removeEventListener('pointerup', leve);
      window.removeEventListener('pointercancel', leve);
    };
  }, [chemin]);

  return null;
}
