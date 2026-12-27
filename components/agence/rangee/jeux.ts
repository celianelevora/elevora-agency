/**
 * Comment chaque objet de la rangée « Un parcours clair » bouge, en petit comme en grand (B4, 27/12/2026). Un seul nombre avance, de 0
 * (l'image fixe) à 1 : geste.ts montre la pose. Assez vite pour se voir du premier coup d'œil (Célian, 27/12/2026 au soir), avec un court arrêt entre deux gestes, sans rebond.
 */
import { gsap } from '@/lib/mouvement';
import type { NomGeste } from './geste';

export type Jeu = (etat: { p: number }, avancer: () => void) => gsap.core.Timeline;

export const JEUX: Partial<Record<NomGeste, Jeu>> = {
  // la grue tourne, marque un arrêt, revient ; ses poses contiennent déjà le départ et l'arrivée en douceur, et le balancement de la charge
  'chantiers-grue': (e, onUpdate) => gsap.timeline({ repeat: -1, repeatDelay: 0.5, defaults: { ease: 'none', duration: 3.2, onUpdate } }).to(e, { p: 1 }).to(e, { p: 0 }, '+=0.4'),
  // la maquette pivote sur son plateau, comme quand on la présente
  'chantiers-maquette': (e, onUpdate) => gsap.timeline({ repeat: -1, repeatDelay: 0.4, defaults: { ease: 'sine.inOut', duration: 2.3, onUpdate } }).to(e, { p: 1 }).to(e, { p: 0 }, '+=0.3'),
  // le rouleau de plans roule un peu, puis revient
  'chantiers-rouleau': (e, onUpdate) => gsap.timeline({ repeat: -1, repeatDelay: 0.7, defaults: { ease: 'sine.inOut', duration: 1.1, onUpdate } }).to(e, { p: 1 }).to(e, { p: 0 }, '+=0.3'),
  // les dernières fenêtres s'allument l'une après l'autre, puis s'éteignent
  'chantiers-fenetres': (e, onUpdate) => { const t = gsap.timeline({ repeat: -1, repeatDelay: 0.6, defaults: { ease: 'none', duration: 0.2, onUpdate } }); for (let k = 1; k <= 8; k++) t.to(e, { p: k / 8 }, k * 0.28); for (let k = 7; k >= 0; k--) t.to(e, { p: k / 8 }, 3.6 + (7 - k) * 0.2); return t; },
};
