/** Ce que tous les écrans partagent : compter, déplacer en douceur, saisir et déposer, annoncer aux lecteurs d'écran. */
import gsap from 'gsap';
import { $$, el, eur, ic } from './dessin';
/**
 * Efface ce que GSAP a posé, sans toucher aux éléments qu'il n'a jamais animés : chacun lui coûterait un recalcul de
 * toute la page (plusieurs secondes à la construction des écrans).
 */
export function effacer(cibles, clearProps) {
  const t = cibles.filter((e) => e._gsap);
  if (t.length) gsap.set(t, { clearProps });
  if (clearProps === 'all') for (const e of cibles) if (!e._gsap) e.removeAttribute('style');
}

/**
 * Change le texte d'un élément sans remplacer son nœud. Un nœud remplacé oblige le navigateur à réévaluer les règles
 * `:has()` posées sur <html> et <body>, donc à recalculer toute la page : 11 à 14 ms par image pendant que les chiffres
 * défilaient, au moment même où l'accueil change de côté (mesuré le 28/12/2026).
 */
export function ecrireTexte(e, t) {
  const n = e.firstChild;
  if (n && n === e.lastChild && n.nodeType === 3) {
    if (n.data !== t) n.data = t;
  } else e.textContent = t;
}

/** @param {{hote:HTMLElement, calme:boolean, tactile:boolean, occupe:(v:boolean)=>void}} o */
export function creerGestes({ hote, calme, tactile, occupe }) {
  const dire = el('<p class="cache" role="status" aria-live="polite"></p>');
  hote.append(dire);
  let geste = false; // un seul geste suffit : l'indication ne revient plus
  const annoncer = (t) => {
      dire.textContent = t;
    },
    vit = (d) => (calme ? 0.01 : d);
  const compter = (e, v, d = 0, t = 0.7) => {
    const o = { v: +(e.dataset.v ?? v) };
    e.dataset.v = v;
    gsap.killTweensOf(e);
    if (calme || o.v === v) {
      ecrireTexte(e, eur(v, d));
      return;
    }
    gsap.to(o, {
      v,
      duration: t,
      ease: 'power2.out',
      onUpdate: () => {
        ecrireTexte(e, eur(o.v, d));
      },
    });
  };
  // glisser d'un état à l'autre : on note où sont les cartes, on change la page, on rejoue le déplacement
  const flip = (l, changer, o = {}) => {
    const a = new Map(l.map((e) => [e, e.getBoundingClientRect()]));
    changer();
    for (const e of l) {
      if (!e.isConnected) continue;
      const x = a.get(e);
      gsap.killTweensOf(e, 'x,y,rotation,scale');
      gsap.set(e, { x: 0, y: 0, rotation: 0, scale: 1 });
      const b = e.getBoundingClientRect(),
        dx = x.left + x.width / 2 - b.left - b.width / 2,
        dy = x.top + x.height / 2 - b.top - b.height / 2;
      if (Math.abs(dx) + Math.abs(dy) > 0.5)
        gsap.fromTo(e, { x: dx, y: dy }, { x: 0, y: 0, duration: vit(o.d ?? 0.55), ease: o.e ?? 'power3.out', clearProps: 'transform' });
    }
  };
  const billet = (E, texte, bon = true) => {
    const b = E.el.querySelector('.billet');
    b.innerHTML = `${ic(bon ? 'ok' : 'croix')}<span>${texte}</span>`;
    b.classList.toggle('non', !bon);
    gsap.killTweensOf(b);
    gsap
      .timeline()
      .fromTo(b, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: vit(0.4), ease: 'power3.out' })
      .to(b, { opacity: 0, y: -6, duration: vit(0.35) }, 3);
  };
  /**
   * Deux vues dans un même écran (Colonnes et Liste, Semaine et Jour) : la première s'efface, la seconde arrive par morceaux.
   * @param {object} o vues : les deux éléments ; ligne : ce qui arrive un par un ; avant(v) : mettre la vue à jour
   */
  const deuxVues = (E, { vues, ligne, avant, dire }) => {
    let vue = 0,
      tl = null;
    const B = $$(E.el, '[data-vue]'),
      montrer = (v) => {
        vues.forEach((e, i) => (e.hidden = i !== v));
        E.el.classList.toggle('vue-b', v === 1);
        gsap.set(vues, { clearProps: 'opacity,transform' });
      };
    E.vueB = () => vue === 1;
    E.voir = (v, anime = true) => {
      if (v === vue) return;
      const de = vues[vue];
      vue = v;
      for (const b of B) {
        b.classList.toggle('ici', +b.dataset.vue === v);
        b.setAttribute('aria-pressed', String(+b.dataset.vue === v));
      }
      tl?.kill();
      gsap.set($$(E.el, ligne), { clearProps: 'opacity,transform' });
      if (!anime) {
        montrer(v);
        avant?.(v);
        return;
      }
      tl = gsap
        .timeline()
        .to(de, { opacity: 0, y: calme ? 0 : -8, duration: 0.14, ease: 'power1.in' })
        .call(() => {
          montrer(v);
          avant?.(v);
          const l = $$(vues[v], ligne);
          tl = gsap.fromTo(l, { opacity: 0, y: calme ? 0 : 14 }, { opacity: 1, y: 0, duration: calme ? 0.15 : 0.42, stagger: calme ? 0 : 0.035, ease: 'power3.out', clearProps: 'opacity,transform' });
        });
      if (dire) annoncer(dire[v]);
    };
    for (const b of B)
      b.addEventListener('click', () => {
        toucher(E);
        E.voir(+b.dataset.vue);
      });
    vues[1].hidden = true;
  };
  const toucher = (E) => {
    E.main = performance.now();
    if (!geste) {
      geste = true;
      for (const i of $$(hote, '.indice')) gsap.to(i, { opacity: 0, y: 8, duration: 0.4, onComplete: () => i.remove() });
    }
  };

  // Saisir, déplacer, déposer. Au doigt : un mouvement de côté ou un appui prolongé saisit ; un geste vertical fait défiler la page.
  function saisir(e, { debut, bouge, fin }) {
    let d = null,
      long = 0;
    const partir = () => {
      if (!d || d.on) return;
      d.on = true;
      clearTimeout(long);
      try {
        e.setPointerCapture(d.id);
      } catch {}
      occupe(true);
      debut(d);
    };
    e.addEventListener('pointerdown', (v) => {
      if (v.button || d) return;
      d = { id: v.pointerId, x: v.clientX, y: v.clientY, x0: v.clientX, y0: v.clientY, doigt: v.pointerType === 'touch', on: false };
      if (d.doigt) long = setTimeout(partir, 260);
    });
    e.addEventListener('pointermove', (v) => {
      if (!d || v.pointerId !== d.id) return;
      d.x = v.clientX;
      d.y = v.clientY;
      const ax = Math.abs(d.x - d.x0),
        ay = Math.abs(d.y - d.y0);
      if (!d.on) {
        if (d.doigt ? ax > 9 && ax > ay * 1.2 : ax + ay > 5) partir();
        else if (d.doigt && ay > 9) {
          clearTimeout(long);
          d = null;
          return;
        }
      }
      if (d?.on) bouge(d);
    });
    const lacher = (v, ok) => {
      if (!d || v.pointerId !== d.id) return;
      clearTimeout(long);
      const q = d;
      d = null;
      if (q.on) {
        occupe(false);
        fin(q, ok);
      }
    };
    e.addEventListener('pointerup', (v) => lacher(v, true));
    e.addEventListener('pointercancel', (v) => lacher(v, false));
    e.addEventListener(
      'touchmove',
      (v) => {
        if (d?.on && v.cancelable) v.preventDefault();
      },
      { passive: false },
    );
    e.addEventListener('contextmenu', (v) => {
      if (tactile) v.preventDefault();
    });
    e.addEventListener('dragstart', (v) => v.preventDefault());
  }
  return { deuxVues, annoncer, vit, compter, flip, billet, toucher, saisir };
}
