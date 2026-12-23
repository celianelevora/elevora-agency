/**
 * Les écrans du logiciel dans le ciel : chaque point est projeté par la même caméra que les nuages. À l'arrêt,
 * l'échelle vaut 1 et rien n'est incliné : le texte est net.
 */
import * as THREE from 'three';
import { REPOS, SCENES } from './partitions';

/** Ce que les plans d'un écran bougent sous la souris, en pixels par unité de profondeur : presque rien (retour du 23/12/2026). */
const PROFONDEUR = { x: 0.034, y: 0.02 };
/** Dans l'écran scindé, le logiciel tient dans sa moitié : où son centre se pose, place qu'il peut prendre (parts de l'écran). */
const MOITIE = { paysage: { x: 0.77, y: 0.325, l: 0.41, h: 0.355 }, portrait: { x: 0.79, y: 0.618, l: 0.38, h: 0.22 } };

const doux = (a, b, v) => {
  const x = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return x * x * (3 - 2 * x);
};

export function creerPlacement({ ecrans, cam, calme }) {
  const pt = new THREE.Vector3(),
    L = ecrans.L;
  return {
    /** Les tailles ont changé : on les relit une fois, jamais pendant le mouvement. */
    mesurer() {
      for (const o of L) {
        o.l = o.el.offsetWidth;
        o.h = o.el.offsetHeight;
        o.q = +getComputedStyle(o.el).zoom || 1;
        o.vu = '';
      }
    },
    /**
     * @param {object} o
     * @param {boolean} o.jour le ciel du logiciel est visible
     * @param {boolean} o.vivant la scène montrée peut s'animer (jamais pendant la préparation)
     */
    placer({ jour, agence, vivant, p, bascule, points, arrets, w, h, portrait, souris, t, coupe = false, moitie = 0, decale = 0 }) {
      const q = p * 114;
      ecrans.hote.style.visibility = jour ? '' : 'hidden';
      let act = -1;
      if (!agence && vivant && !coupe && bascule > 0.55) act = SCENES.findIndex(([a, b]) => q >= a && q < b);
      cam.updateMatrixWorld();
      let route = 0;
      for (let i = 0; i < arrets.length - 1; i++)
        if (p > arrets[i] && p < arrets[i + 1]) route = Math.sin((Math.PI * (p - arrets[i])) / (arrets[i + 1] - arrets[i]));
      L.forEach((o, i) => {
        let k = 0,
          s = 1;
        if (jour && !(agence && i)) {
          pt.copy(points[i]).applyMatrix4(cam.matrixWorldInverse);
          const d = -pt.z;
          s = REPOS / Math.max(d, 0.05);
          k = doux(1.42 + 0.5 * route, 0.92 + 0.35 * route, d) * doux(0.17, 0.33, d);
          if (k > 0.004) {
            pt.applyMatrix4(cam.projectionMatrix);
            let x = ((pt.x + 1) / 2) * w + decale,
              y = ((1 - pt.y) / 2) * h + (i || coupe ? 0 : (1 - doux(0.5, 1, bascule)) * 46);
            if (moitie > 0 && !i) {
              const m = MOITIE[portrait ? 'portrait' : 'paysage'],
                e2 = Math.min((m.l * w) / (o.l * o.q), (m.h * h) / (o.h * o.q), 1);
              x += (m.x * w - x) * moitie;
              y += (m.y * h - y) * moitie;
              s *= 1 + (e2 - 1) * moitie;
            }
            const e = i === 3 || calme ? 0 : Math.max(-1, Math.min(1, Math.log(s) * 1.5)) * (i % 2 ? 1 : -1) * 13 * (p < 0.02 ? 0 : 1);
            const tr = `translate3d(${(x / o.q - o.l / 2).toFixed(2)}px,${(y / o.q - o.h / 2).toFixed(2)}px,0) scale(${s.toFixed(4)})${Math.abs(e) > 0.08 ? ` perspective(1800px) rotateY(${e.toFixed(2)}deg)` : ''}`;
            if (tr !== o.vu) {
              o.el.style.transform = tr;
              o.vu = tr;
            }
            o.el.style.opacity = k > 0.996 ? '' : k.toFixed(3);
            if (!portrait) {
              const mx = -souris.cx * PROFONDEUR.x,
                my = -souris.cy * PROFONDEUR.y;
              if (Math.abs(mx - (o.mx ?? 9)) + Math.abs(my - (o.my ?? 9)) > 0.0006) {
                o.mx = mx;
                o.my = my;
                for (const [c, z] of o.couches) {
                  c.style.setProperty('--mx', (mx * z).toFixed(2) + 'px');
                  c.style.setProperty('--my', (my * z).toFixed(2) + 'px');
                }
              }
            }
          }
        }
        const v = k > 0.004;
        if (v !== o.visible) {
          o.visible = v;
          o.el.style.visibility = v ? 'visible' : 'hidden';
          if (!v) ecrans.partie(o);
        }
        const inerte = i !== act;
        if (inerte !== o.inerte) {
          o.inerte = inerte;
          o.el.inert = inerte;
        }
      });
      // les tâches à cocher, à côté de la vue d'ensemble, ne répondent que lorsqu'on les voit
      const taches = act === 0 && q > 13;
      if (taches !== this.taches) ecrans.E.vue.presence?.((this.taches = taches));
      ecrans.activer(act < 0 ? null : L[act]);
      if (vivant && t !== null) ecrans.tic(t);
    },
  };
}
