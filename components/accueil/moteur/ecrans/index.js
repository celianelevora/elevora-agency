/**
 * Les cinq écrans du logiciel : de vrais éléments de page, posés dans le ciel. Rien n'est une image.
 * Entreprise, clients et montants inventés. Une scène qui arrive se met en vie ; une scène partie retrouve
 * son état de départ. Sans personne aux commandes, l'écran avance seul.
 */
import gsap from 'gsap';
import { $$, el } from './dessin';
import { creerGestes } from './gestes';
import { creerVueEnsemble } from './vue-ensemble';
import { creerPipeline } from './pipeline';
import { creerPlanning } from './planning';
import { creerFacture } from './facture';
import { creerModules } from './modules';

/** @param {{calme:boolean, tactile:boolean, logo:string, occupe:(v:boolean)=>void, modules?:boolean}} options */
export function creerEcrans({ calme, tactile, logo, occupe, modules = true }) {
  const hote = el('<div class="ecrans" data-de="saas"></div>'),
    reglages = { etroit: false };
  const outils = { calme, tactile, occupe, reglages, ...creerGestes({ hote, calme, tactile, occupe }) };
  const E = {
    vue: creerVueEnsemble(outils),
    pip: creerPipeline(outils),
    pla: creerPlanning(outils),
    fac: creerFacture(outils),
    ...(modules && { mod: creerModules(outils) }),
  };
  const L = Object.values(E);
  hote.append(...L.map((o) => o.el));
  for (const i of $$(hote, '[data-logo]')) i.src = logo;
  for (const n of $$(hote, '.nuage')) {
    n.dataset.z = '95';
    n.classList.add('couche');
  }
  for (const o of L) {
    o.raz?.();
    o.couches = $$(o.el, '.couche').map((c) => [c, +c.dataset.z]);
  }
  let actif = null,
    prochain = 0;
  return {
    hote,
    E,
    L,
    etroit(v) {
      for (const geste of this.format(v)) geste();
    },
    /** Même chose, écran par écran : à la préparation, la page reprend la main entre deux. */
    format(v) {
      reglages.etroit = v;
      hote.classList.toggle('etroit', v);
      return L.filter((o) => o !== actif && o.raz).map((o) => () => o.raz());
    },
    activer(o) {
      if (o === actif) return;
      const vieux = actif;
      actif = o;
      vieux?.el.classList.remove('active');
      if (o) {
        o.sale = true;
        o.el.classList.add('active');
        o.debut?.();
        prochain = performance.now() + 2600;
      }
    },
    partie(o) {
      if (o.sale) {
        o.sale = false;
        o.raz?.();
      }
    },
    tic(t) {
      if (!actif?.auto || calme) return;
      if (t < prochain || t - actif.main < 9000 || hote.querySelector('.prise,.tenue')) return;
      actif.auto();
      prochain = t + actif.rythme * 1000;
    },
    actif: () => actif,
    detruire() {
      for (const o of L) o.tl?.kill();
      gsap.killTweensOf($$(hote, '*'));
      hote.remove();
    },
  };
}
