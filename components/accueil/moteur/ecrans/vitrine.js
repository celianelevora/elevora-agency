/**
 * Les écrans du logiciel hors de la scène 3D : un seul à la fois, posé au centre d'un cadre de la page (« Écran par
 * écran » et sa vue agrandie). Du texte dessiné à sa taille exacte, jamais une image étirée : net quelle que soit la taille.
 */
import gsap from 'gsap';
import { creerEcrans } from './index';

/** Taille de dessin de chaque écran (large, étroit), en unités : ce qu'il occupe avec ses cartes flottantes. */
const TAILLES = {
  vue: [8.3, 5.5, 3.62, 5.3],
  pip: [8.72, 5.85, 3.62, 5.3],
  pla: [8.72, 6.05, 3.62, 5.3],
  fac: [6.2, 7, 3.5, 5.15],
};

/** @param {{ lieu: HTMLElement, calme: boolean, tactile: boolean, logo: string }} o */
export function creerVitrine({ lieu, calme, tactile, logo }) {
  const ecrans = creerEcrans({ calme, tactile, logo, occupe: () => {}, modules: false }),
    { E, hote } = ecrans;
  hote.classList.add('vitrine');
  delete hote.dataset.de;
  lieu.append(hote);
  let ici = null,
    etroit = null,
    pas = null,
    vu = false;
  const placer = () => {
    const l = lieu.clientWidth,
      h = lieu.clientHeight,
      g = window.devicePixelRatio || 1;
    if (!l || !h) return;
    if (etroit !== l / h < 1) {
      etroit = l / h < 1;
      ecrans.etroit(etroit);
    }
    // tout écrire, puis tout lire, puis tout poser : la page n'est recalculée qu'une fois
    const poses = Object.entries(TAILLES).map(([k, t]) => {
      const e = E[k].el;
      e.style.setProperty('--U', Math.min((l * 0.93) / t[etroit ? 2 : 0], (h * 0.93) / t[etroit ? 3 : 1]).toFixed(3) + 'px');
      return e;
    });
    const lues = poses.map((e) => {
      const s = getComputedStyle(e);
      return { e, q: +s.zoom || 1, w: parseFloat(s.width), h: parseFloat(s.height) };
    });
    for (const x of lues) {
      const cale = (v) => (Math.round(v * g) / g / x.q).toFixed(4) + 'px';
      x.e.style.left = cale((l - x.w * x.q) / 2);
      x.e.style.top = cale((h - x.h * x.q) / 2);
    }
  };
  const taille = new ResizeObserver(placer);
  taille.observe(lieu);
  placer();
  // l'écran n'avance seul que lorsqu'on le regarde
  const oeil = new IntersectionObserver(
    ([e]) => {
      vu = e.isIntersecting;
      ecrans.activer(vu ? ici : null);
    },
    { threshold: 0.35 },
  );
  oeil.observe(lieu);
  const tic = window.setInterval(() => vu && !document.hidden && ecrans.tic(performance.now()), 400);
  return {
    /** @param {'vue'|'pip'|'pla'|'fac'} cle */
    montrer(cle, anime = true) {
      const o = E[cle],
        de = ici;
      if (o === de) return;
      const sens = de && ecrans.L.indexOf(o) < ecrans.L.indexOf(de) ? -1 : 1;
      ici = o;
      pas?.kill();
      for (const e of ecrans.L)
        if (e !== o && e !== de) gsap.set(e.el, { autoAlpha: 0, x: 0 });
      const doux = anime && de;
      pas = gsap.timeline();
      if (de) pas.to(de.el, { autoAlpha: 0, x: calme ? 0 : -34 * sens, duration: doux ? 0.16 : 0, ease: 'power1.in', onComplete: () => ecrans.partie(de) });
      pas
        .call(() => ecrans.activer(vu ? o : null))
        .fromTo(
          o.el,
          { autoAlpha: 0, x: doux && !calme ? 46 * sens : 0 },
          { autoAlpha: 1, x: 0, duration: doux ? (calme ? 0.15 : 0.5) : 0, ease: 'power3.out', clearProps: 'transform' },
        );
    },
    detruire() {
      window.clearInterval(tic);
      taille.disconnect();
      oeil.disconnect();
      pas?.kill();
      ecrans.detruire();
    },
  };
}
