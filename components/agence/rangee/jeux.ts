/**
 * Comment chaque objet de la rangée « Un parcours clair » bouge, une fois son bloc agrandi (B4, 27/12/2026). Un seul nombre avance, de 0
 * (l'image fixe) à 1 : geste.ts montre la pose. Vitesses de chantier : lentes, avec un arrêt entre deux gestes, sans rebond.
 */
import { gsap } from '@/lib/mouvement';
import type { NomGeste } from './geste';

export type Jeu = (etat: { p: number }, avancer: () => void) => gsap.core.Timeline;

export const JEUX: Partial<Record<NomGeste, Jeu>> = {
  // la grue tourne, marque un arrêt, revient ; ses poses contiennent déjà le départ et l'arrivée en douceur, et le balancement de la charge
  'chantiers-grue': (e, onUpdate) => gsap.timeline({ repeat: -1, repeatDelay: 1.6, defaults: { ease: 'none', duration: 7, onUpdate } }).to(e, { p: 1 }).to(e, { p: 0 }, '+=1.4'),
  // la maquette pivote sur son plateau, comme quand on la présente
  'chantiers-maquette': (e, onUpdate) => gsap.timeline({ repeat: -1, repeatDelay: 1.2, defaults: { ease: 'sine.inOut', duration: 5.2, onUpdate } }).to(e, { p: 1 }).to(e, { p: 0 }, '+=0.9'),
  // le rouleau de plans roule un peu, revient et se cale : une seule fois
  'chantiers-rouleau': (e, onUpdate) => gsap.timeline({ defaults: { ease: 'sine.inOut', onUpdate } }).to(e, { p: 1, duration: 1.5 }).to(e, { p: 0.5, duration: 1.2 }).to(e, { p: 0.72, duration: 1 }),
  // les dernières fenêtres s'allument l'une après l'autre, puis s'éteignent
  'chantiers-fenetres': (e, onUpdate) => { const t = gsap.timeline({ repeat: -1, repeatDelay: 1.2, defaults: { ease: 'none', duration: 0.3, onUpdate } }); for (let k = 1; k <= 8; k++) t.to(e, { p: k / 8 }, k * 0.6); for (let k = 7; k >= 0; k--) t.to(e, { p: k / 8 }, 8 + (7 - k) * 0.6); return t; },
};
