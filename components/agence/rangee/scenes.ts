/**
 * CE QUI VIT dans chaque décor calculé (retours K2 à K6 de Célian, 27/12/2026) : l'image, les gestes posés dessus (geste.ts, gestes.json) et la
 * façon dont ils avancent. Visible du premier coup d'œil, jamais de saut à la reprise : une boucle finit exactement là où elle commence.
 */
import { gsap } from '@/lib/mouvement';
import PLANS from './gestes.json';
import type { NomGeste, Planche } from './geste';

export interface Acte { gestes: NomGeste[]; jeu: (planches: Planche[]) => gsap.core.Animation }

/** Sans fin, à vitesse constante : `suivre(t)` reçoit les secondes écoulées. */
const sansFin = (suivre: (t: number) => void) => { const e = { t: 0 }; return gsap.to(e, { t: 3600, duration: 3600, ease: 'none', repeat: -1, onUpdate: () => suivre(e.t) }); };
/** Une boucle de poses, un tour en `duree` secondes. */
const tourne = (geste: NomGeste, duree: number): Acte => ({ gestes: [geste], jeu: ([p]) => { const e = { p: 0 }; return gsap.to(e, { p: 1, duration: duree, ease: 'none', repeat: -1, onUpdate: () => p.avancer(e.p) }); } });

/** Une flamme : elle se promène dans ses poses, plus vite, moins vite, en arrière parfois ; on n'y lit aucun rythme. `d` : deux flammes ne dansent jamais ensemble. */
const flamme = (geste: NomGeste, d = 0): Acte => ({ gestes: [geste], jeu: ([p]) => sansFin((s) => { const t = s + d; p.avancer(0.36 * t + 0.21 * Math.sin(1.31 * t + d) + 0.13 * Math.sin(2.17 * t + 1) + 0.055 * Math.sin(5.3 * t + 2 * d)); }) });
/** Une lampe électrique : une respiration, sans clignotement. */
export const souffleLampe = (t: number, d = 0) => 0.5 + 0.34 * Math.sin(1.5 * t + d) + 0.16 * Math.sin(2.7 * t + 2.3 * d + 1);
const respire = (geste: NomGeste, d = 0): Acte => ({ gestes: [geste], jeu: ([p]) => sansFin((t) => p.avancer(souffleLampe(t, d))) });

/** Le sablier : il coule, se vide, se retourne tout seul et repart. La première fois, il finit de se vider là où l'image fixe l'a laissé. */
const sablier = (sable: NomGeste, tour: NomGeste): Acte => ({ gestes: [sable, tour], jeu: ([s, t]) => {
  const { depart, duree } = PLANS[sable] as unknown as { depart: number; duree: number }, { duree: retourne } = PLANS[tour] as unknown as { duree: number };
  const e = { s: depart, t: 0 }, couler = () => { t.montrer(false); s.montrer(true); s.avancer(e.s); }, tourner = () => { s.montrer(false); t.montrer(true); t.avancer(e.t); };
  couler();
  const boucle = gsap.timeline({ repeat: -1 }).fromTo(e, { t: 0 }, { t: 1, duration: retourne, ease: 'none', immediateRender: false, onUpdate: tourner }).fromTo(e, { s: 0 }, { s: 1, duration: duree, ease: 'none', immediateRender: false, onUpdate: couler }).to({}, { duration: 0.35 });
  return gsap.timeline().to(e, { s: 1, duration: duree * (1 - depart), ease: 'none', onUpdate: couler }).add(boucle, '+=0.35');
} });

/** La balance : le fléau part, dépasse un peu, revient, se pose ; puis l'autre côté l'emporte. De 0 à 1, la course de ses poses ; `repos`, l'image fixe. */
const balance: Acte = { gestes: ['balance'], jeu: ([p]) => {
  const repos = (PLANS.balance as unknown as { depart: number }).depart, autre = 1 - repos, e = { p: repos }, sens = Math.sign(autre - repos);
  const pose = (t: gsap.core.Timeline, but: number, s: number) => t.to(e, { p: but + 0.17 * s, duration: 1.15, ease: 'sine.inOut' }).to(e, { p: but - 0.10 * s, duration: 0.8, ease: 'sine.inOut' }).to(e, { p: but + 0.05 * s, duration: 0.65, ease: 'sine.inOut' }).to(e, { p: but, duration: 0.55, ease: 'sine.inOut' }).to({}, { duration: 0.7 });
  p.avancer(repos);
  return pose(pose(gsap.timeline({ repeat: -1, delay: 0.4, onUpdate: () => p.avancer(e.p) }), autre, sens), repos, -sens);
} };

export const SCENES = {
  'application-tour': [tourne('tour-roues', 7)],
  'application-bulles': [tourne('bulles-question', 4.2), tourne('bulles-points', 2.1)],
  'vitrine-reponses': [sablier('reponses-sable', 'reponses-tour')],
  'vitrine-outils': [tourne('outils-aiguille', 9)],
  'boutique-etage': [flamme('etage-lanterne')],
  'boutique-rue': [flamme('rue-lanterne', 3)],
  'boutique-balance': [balance],
  'boutique-barque': [flamme('barque-lanterne', 7)],
  'boutique-guichet': [respire('guichet-lampe')],
  // les rameaux de la porte balancent dans un petit vent qui forcit et faiblit
  'boutique-porte': [flamme('porte-lanterne', 11), { gestes: ['porte-rameaux'], jeu: ([p]) => sansFin((t) => p.avancer(0.19 * t + 0.07 * Math.sin(0.83 * t) + 0.03 * Math.sin(1.9 * t + 1))) }],
  'crm-modules': [sablier('modules-sable', 'modules-tour')],
  'crm-escalier': [flamme('escalier-1'), flamme('escalier-2', 4.3), flamme('escalier-3', 9.1), flamme('escalier-4', 13.7)],
  'crm-galerie': [respire('galerie-1'), respire('galerie-2', 2), respire('galerie-3', 4.1)],
  'crm-bassin': [respire('bassin-porte')],
  'landing-deroulee': [respire('deroulee-lampe')],
  'landing-etages': [respire('etages-lampe', 1.4)],
  'landing-carrefour': [respire('carrefour-lumiere')],
} satisfies Record<string, Acte[]>;
export type NomScene = keyof typeof SCENES;
