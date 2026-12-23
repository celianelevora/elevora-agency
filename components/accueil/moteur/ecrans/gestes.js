/** Ce que tous les écrans partagent : compter, déplacer en douceur, saisir et déposer, annoncer aux lecteurs d'écran. */
import gsap from 'gsap';
import { $$, el, eur, ic } from './dessin';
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
      e.textContent = eur(v, d);
      return;
    }
    gsap.to(o, {
      v,
      duration: t,
      ease: 'power2.out',
      onUpdate: () => {
        e.textContent = eur(o.v, d);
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
  return { annoncer, vit, compter, flip, billet, toucher, saisir };
}
