/**
 * Le mouvement de l'univers SaaS de l'accueil (components/accueil/UniversSaas.tsx). Deux fonctions que
 * l'HÔTE joue quand il veut (le seuil aujourd'hui, la bascule plein écran demain) : ce fichier ne
 * déclenche rien tout seul. Règles du site (docs/motion.md) : seuls transform et opacity bougent ;
 * « réduire les animations » = un fondu de 150 ms, sans déplacement, et aucune boucle.
 *
 * Fichier client (importe GSAP par lib/mouvement) : à n'appeler que dans un composant « use client ».
 */
import { COURBE, DECALAGE, DUREE, MONTEE, gsap, reduit } from '@/lib/mouvement';

const pieces = (racine: HTMLElement) => {
  const q = (s: string) => Array.from(racine.querySelectorAll<HTMLElement>(s));
  return {
    visuel: racine.querySelector<HTMLElement>('.usaas__visuel'),
    fenetres: q('[data-usaas="fenetre"]'), // dans l'ordre du HTML : celle du fond, puis celle de devant
    bulle: q('[data-usaas="bulle"]'),
    parole: q('[data-usaas="parole"]'),
    prix: q('[data-usaas="prix"]'),
    yeux: Array.from(racine.querySelectorAll<SVGGElement>('[data-bulle="oeil"]')),
    halo: Array.from(racine.querySelectorAll<SVGCircleElement>('[data-bulle="halo"]')),
    corps: Array.from(racine.querySelectorAll<SVGGElement>('[data-bulle="tout"]')),
    sol: Array.from(racine.querySelectorAll<SVGEllipseElement>('[data-bulle="sol"]')),
  };
};

/**
 * Entrée du visuel : les deux fenêtres se posent (celle du fond d'abord), le prix s'accroche, Bulle
 * arrive et dit sa phrase. Pose les états de départ tout de suite et rend une ligne de temps à insérer
 * dans celle de l'hôte (`tl.add(entreeUniversSaas(racine), 'interface')`) ou à jouer seule.
 * `k` resserre le tempo (0,55 pour une version courte). Une fois jouée, aucun style en ligne ne reste.
 */
export function entreeUniversSaas(racine: HTMLElement, k = 1): gsap.core.Timeline {
  const p = pieces(racine);
  const toutes = [...p.fenetres, ...p.bulle, ...p.parole, ...p.prix];
  const tl = gsap.timeline({
    defaults: { ease: COURBE.entree },
    onComplete: () => { gsap.set(toutes, { clearProps: 'opacity,visibility,transform,transformOrigin' }); },
  });
  if (reduit()) {
    if (p.visuel) tl.fromTo(p.visuel, { autoAlpha: 0 }, { autoAlpha: 1, duration: DUREE.reduit, ease: 'none', clearProps: 'opacity,visibility' });
    return tl;
  }
  gsap.set(p.fenetres, { autoAlpha: 0, y: MONTEE });
  gsap.set(p.prix, { autoAlpha: 0, y: 14 });
  gsap.set(p.bulle, { autoAlpha: 0, y: 10, scale: 0.86, transformOrigin: '50% 100%' });
  gsap.set(p.parole, { autoAlpha: 0, x: -8 });
  tl.to(p.fenetres, { autoAlpha: 1, y: 0, duration: 1.1 * k, stagger: DECALAGE.large }, 0)
    .to(p.prix, { autoAlpha: 1, y: 0, duration: DUREE.standard }, 0.4 * k)
    .to(p.bulle, { autoAlpha: 1, y: 0, scale: 1, duration: DUREE.standard }, 0.55 * k)
    .to(p.parole, { autoAlpha: 1, x: 0, duration: DUREE.standard }, 0.8 * k);
  return tl;
}

/**
 * Fond vivant : Bulle flotte doucement, cligne des yeux, la boule de son antenne respire. Ligne de
 * temps en boucle, rendue EN PAUSE : l'hôte fait `play()` quand le visuel est à l'écran et `pause()`
 * quand il en sort. Vide en mouvement réduit.
 */
export function ambianceUniversSaas(racine: HTMLElement): gsap.core.Timeline {
  const p = pieces(racine);
  const tl = gsap.timeline({ paused: true, repeat: -1 });
  if (reduit() || !p.corps.length) return tl;
  tl.to(p.corps, { y: -4, duration: 2.6, ease: COURBE.souffle, yoyo: true, repeat: 1 }, 0)
    .to(p.sol, { scaleX: 0.84, opacity: 0.7, transformOrigin: '50% 50%', duration: 2.6, ease: COURBE.souffle, yoyo: true, repeat: 1 }, 0)
    .to(p.halo, { opacity: 0.5, duration: 1.3, ease: COURBE.souffle, yoyo: true, repeat: 3 }, 0)
    .to(p.yeux, { scaleY: 0.12, transformOrigin: '50% 50%', duration: 0.09, ease: 'power2.in', yoyo: true, repeat: 1 }, 1.9)
    .to(p.yeux, { scaleY: 0.12, transformOrigin: '50% 50%', duration: 0.09, ease: 'power2.in', yoyo: true, repeat: 1 }, 4.3);
  return tl;
}
