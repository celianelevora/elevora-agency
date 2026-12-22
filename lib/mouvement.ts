/**
 * SYSTÈME DE MOUVEMENT du site (accord de Célian du 16/12/2026 : « typé motion design, beau, propre »).
 * Une seule source pour les durées, les courbes et les règles ; mode d'emploi court : docs/motion.md.
 *
 * Personnalité : « premium » (musée, lumière, lenteur maîtrisée). Pas de rebond, pas d'élastique,
 * jamais de mouvement linéaire dans l'espace. Seules propriétés animées : transform, opacity,
 * clip-path (et un filtre léger quand il tient 60 images par seconde).
 *
 * « Réduire les animations » : fondus de 150 ms, sans aucun déplacement, et rien n'est jamais caché.
 * Sans JavaScript : tout est lisible et cliquable (les états de départ sont posés par le script).
 *
 * Fichier client (importe GSAP) : à n'utiliser que dans des composants « use client ».
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { useGSAP } from '@gsap/react';

/** Durées, en secondes. Trois tempos de base, plus la scène et le fondu réduit. */
export const DUREE = {
  /** Fondu « réduire les animations » (règle du site) et retour d'un survol. */
  reduit: 0.15,
  /** Réponse d'interface : survol, focus, petite pièce. */
  court: 0.35,
  /** Apparition d'un bloc, d'un titre, d'une carte. */
  standard: 0.7,
  /** Geste ample : passage d'un monde à l'autre, coupe du seuil. */
  ample: 1.0,
  /** Lumière qui monte sur une image entière (entrée de scène). */
  scene: 1.6,
} as const;

/**
 * Courbes (noms GSAP) et leurs équivalents CSS (variables --m-* de components/mouvement/mouvement.css).
 * - entree  : arrivée qui ralentit longuement (expo.out)          ~ cubic-bezier(0.16, 1, 0.3, 1)
 * - geste   : déplacement à l'écran, départ et arrivée doux       ~ cubic-bezier(0.76, 0, 0.24, 1)
 * - sortie  : départ qui accélère (ce qui quitte l'écran)          ~ cubic-bezier(0.55, 0, 1, 0.45)
 * - souffle : respiration lente des fonds (boucles)                ~ sine.inOut
 */
export const COURBE = {
  entree: 'expo.out',
  geste: 'power4.inOut',
  sortie: 'power3.in',
  souffle: 'sine.inOut',
} as const;

/** Décalages entre éléments d'un même groupe (total d'un groupe : moins d'une demi-seconde). */
export const DECALAGE = {
  serre: 0.04,
  standard: 0.08,
  large: 0.14,
} as const;

/** Distance d'une apparition « qui monte » (px) : courte, pour rester sur le registre du musée. */
export const MONTEE = 24;

let enregistre = false;
/** Enregistre les extensions GSAP une seule fois (côté navigateur uniquement). */
export function preparerGsap() {
  if (enregistre || typeof window === 'undefined') return;
  gsap.registerPlugin(ScrollTrigger, ScrollToPlugin, useGSAP);
  // Outil de réglage image par image : ajouter ?mouvement-debug à l'adresse expose GSAP dans la console
  // (gsap.globalTimeline.pause(), puis .time(1.2) pour figer une image). Rien d'autre ne change.
  // En développement seulement : la version en ligne n'expose rien, quelle que soit l'adresse.
  if (process.env.NODE_ENV !== 'production' && /[?&]mouvement-debug\b/.test(window.location.search)) {
    (window as unknown as { gsap: typeof gsap }).gsap = gsap;
  }
  enregistre = true;
}

/** Vrai si la personne a demandé de réduire les animations. */
export function reduit(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Vrai pour un pointeur précis (souris) : les survols « respirent » seulement dans ce cas. */
export function pointeurPrecis(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
}

/**
 * Attend la fin de l'écran de chargement (components/Preloader.tsx) avant une entrée de scène :
 * résout tout de suite s'il est déjà parti (ou absent, ex. navigation interne), sinon au signal
 * « elevora:preloader-sortie », avec une limite de 5 s pour ne jamais rester figé.
 */
export function apresPreloader(): Promise<void> {
  return new Promise((resolve) => {
    if (typeof document === 'undefined') return resolve();
    const html = document.documentElement;
    if (html.dataset.preloader === 'sortie' || !document.querySelector('.elv-preloader')) return resolve();
    let fini = false;
    const go = () => {
      if (fini) return;
      fini = true;
      window.removeEventListener('elevora:preloader-sortie', go);
      resolve();
    };
    window.addEventListener('elevora:preloader-sortie', go);
    window.setTimeout(go, 5000);
  });
}

/**
 * Vrai quand la page, chargée directement, est déjà visible au moment où le script arrive (écran d'ouverture absent
 * ou en train de partir). Une entrée de scène ne doit alors rien cacher de ce que le visiteur a sous les yeux.
 * Faux pour un changement de page interne : le contenu arrive avec son script, l'entrée se joue normalement.
 */
export function dejaALEcran(): boolean {
  if (typeof document === 'undefined' || document.documentElement.dataset.chargement !== 'direct') return false;
  const ecran = document.querySelector('.elv-preloader');
  if (!ecran) return true;
  const style = getComputedStyle(ecran);
  return style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) < 0.95;
}

/** L'élément touche-t-il la partie visible de la page ? */
export function dansLEcran(el: Element): boolean {
  const r = el.getBoundingClientRect();
  return r.bottom > 0 && r.top < window.innerHeight;
}

/**
 * Attend que le rideau d'un passage entre mondes commence à découvrir la page (PassageUnivers pose
 * `data-passage` sur <html> tant qu'il est là), pour qu'une apparition ne se joue pas derrière lui.
 * Résout tout de suite hors passage ; limite de 5 s pour ne jamais rester figé.
 */
export function apresRideau(): Promise<void> {
  return new Promise((resolve) => {
    const html = typeof document === 'undefined' ? null : document.documentElement;
    if (!html?.hasAttribute('data-passage')) return resolve();
    const debut = performance.now();
    const voir = () => {
      const vers = html.getAttribute('data-passage');
      // Première pièce du rideau encore à l'écran : colonne (elle remonte) ou dalle (elle descend).
      const piece = vers
        ? Array.from(document.querySelectorAll<HTMLElement>(vers === 'produit' ? '.passage__colonne' : '.passage__dalle')).find((n) => n.offsetParent !== null)
        : null;
      const r = piece?.getBoundingClientRect();
      const parti = !vers || performance.now() - debut > 5000;
      const enRoute = !!r && performance.now() - debut > 900 && (vers === 'produit' ? r.bottom < window.innerHeight * 0.75 : r.top > window.innerHeight * 0.25);
      if (parti || enRoute) return resolve();
      requestAnimationFrame(voir);
    };
    requestAnimationFrame(voir);
  });
}

let suiviHauteur = false;
/**
 * Recale les déclencheurs au défilement quand la hauteur de la page change (accordéon ouvert, onglet des
 * tarifs, image arrivée) : sans cela, un bloc pourrait ne jamais apparaître.
 */
export function suivreHauteur() {
  if (suiviHauteur || typeof ResizeObserver === 'undefined') return;
  suiviHauteur = true;
  let hauteur = document.body.offsetHeight;
  let attente = 0;
  // Recalage quand la page est immobile : pendant un défilement (retour du navigateur compris), on attend.
  const recaler = (vu: number) => {
    attente = window.setTimeout(() => {
      const y = window.scrollY;
      if (y !== vu) return recaler(y);
      // GSAP rétablit après coup une position mémorisée, parfois celle de la page précédente (on arrivait
      // au milieu d'une page, ou de retour sur le seuil) : la page reste exactement où elle est.
      ScrollTrigger.refresh();
      window.scrollTo({ top: y, behavior: 'instant' });
    }, 200);
  };
  new ResizeObserver(() => {
    const h = document.body.offsetHeight;
    if (h === hauteur) return;
    hauteur = h;
    window.clearTimeout(attente);
    recaler(window.scrollY);
  }).observe(document.body);
}

export { gsap, ScrollTrigger, ScrollToPlugin, useGSAP };
