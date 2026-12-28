/**
 * Les écrans du logiciel dans le ciel : chaque point est projeté par la même caméra que les nuages. À l'arrêt,
 * l'échelle vaut 1 et rien n'est incliné : le texte est net.
 *
 * NETTETÉ (retour de Célian du 24/12/2026 : « tous les CRM sont un peu flous »). Le navigateur dessine chaque écran une
 * fois, puis déplace et redimensionne ce dessin. Posé entre deux points de l'écran, ou dessiné en grand puis réduit
 * (écran scindé), le petit texte bavait. Un écran qui ne bouge plus est donc calé sur les points réels de l'écran et
 * redessiné à sa taille exacte (classe « calee », ecrans.css) ; ses cartes flottantes aussi, dès que la souris se calme.
 */
import * as THREE from 'three';
import { REPOS, SCENES } from './partitions';
import { ajustement, garderDansLeCadre, tenirSous } from './tenir';

/** Ce que les plans d'un écran bougent sous la souris, en pixels par unité de profondeur : presque rien (retour du 23/12/2026). */
const PROFONDEUR = { x: 0.034, y: 0.02 };
/** Dans l'écran scindé, le logiciel tient dans sa moitié : où son centre se pose, place qu'il peut prendre (parts de l'écran). */
const MOITIE = { paysage: { x: 0.77, y: 0.325, l: 0.41, h: 0.355 }, portrait: { x: 0.79, y: 0.618, l: 0.38, h: 0.22 } };

/** Depuis combien de temps (ms) un écran doit être immobile pour être redessiné à sa taille exacte. */
const POSE = 140;
/** À partir de cette largeur, en hauteur, c'est une tablette : ses écrans en vol restent dans le cadre. */
const TABLETTE = 600;

const doux = (a, b, v) => {
  const x = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return x * x * (3 - 2 * x);
};

export function creerPlacement({ ecrans, cam, calme }) {
  const pt = new THREE.Vector3(),
    L = ecrans.L;
  let grain = 1; // points réels par pixel de page
  let tenues = [], // par écran : l'ajustement à chacun de ses arrêts (portrait, tenir.js)
    sousEntete = 0; // le bas de l'en-tête
  return {
    /**
     * Portrait : chaque écran se tient au-dessus de son texte (après `mesurer`, et quand la mise en page change).
     * @param {{ p: number, cy: number, s: number, texte: number }[][]} repos par écran, ses arrêts ; vide en paysage
     * @param {number} tete le bas de l'en-tête
     */
    tenir(repos, tete) {
      sousEntete = tete;
      tenues = repos.map((arrets, i) => arrets.map((a) => ({ p: a.p, ...tenirSous({ ...a, haut: L[i].haut, bas: L[i].bas, tete }) })));
      for (const o of L) o.vu = '';
    },
    /** Les tailles ont changé : on les relit une fois, jamais pendant le mouvement. */
    mesurer() {
      grain = window.devicePixelRatio || 1;
      for (const o of L) {
        const st = getComputedStyle(o.el);
        o.l = parseFloat(st.width) || o.el.offsetWidth;
        o.h = parseFloat(st.height) || o.el.offsetHeight;
        o.q = +st.zoom || 1;
        o.vu = '';
        // ce que l'écran montre au-dessus et au-dessous de son centre, cartes qui débordent comprises
        let haut = o.h / 2,
          bas = o.h / 2;
        for (const c of o.el.querySelectorAll(':scope > :not(.nuage)')) {
          if (!c.offsetHeight) continue;
          haut = Math.max(haut, o.h / 2 - c.offsetTop);
          bas = Math.max(bas, c.offsetTop + c.offsetHeight - o.h / 2);
        }
        o.haut = haut * o.q;
        o.bas = bas * o.q;
      }
    },
    /**
     * @param {object} o
     * @param {boolean} o.jour le ciel du logiciel est visible
     * @param {boolean} o.vivant la scène montrée peut s'animer (jamais pendant la préparation)
     */
    placer({ jour, agence, vivant, p, bascule, points, arrets, w, h, portrait, souris, t, coupe = false, moitie = 0, decale = 0 }) {
      const q = p * 114,
        ici = performance.now(),
        // la souris s'est calmée : les cartes flottantes se calent à leur tour
        calmee = Math.abs(souris.x - souris.cx) + Math.abs(souris.y - souris.cy) < 0.012;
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
            if (Math.abs(s - 1) < 0.003) s = 1;
            const penche = Math.log(s); // le volume suit la distance, pas la place prise à l'écran
            // portrait : jamais sur le texte (tenir.js) ; sur tablette, l'écran qui arrive ou s'en va se voit encore
            if (portrait && !coupe) {
              const a = ajustement(tenues[i], p);
              s *= a.k;
              y += a.dy;
              if (w >= TABLETTE && moitie === 0) ({ x, y, s } = garderDansLeCadre({ x, y, s, haut: o.haut, w, tete: sousEntete }));
            }
            const suite = Math.abs(x - (o.x ?? 1e9)) + Math.abs(y - (o.y ?? 1e9)) + Math.abs(s - (o.s ?? 9)) * 400 > 0.02;
            o.x = x;
            o.y = y;
            o.s = s;
            if (suite) o.arret = ici;
            const pose = calme || ici - o.arret > POSE;
            if (pose !== o.pose) {
              o.pose = pose;
              o.mx = 9;
              // pas la classe « pose » : ce nom est celui des colonnes et des jours dans les écrans, qui les met dans le flux
              o.el.classList.toggle('calee', pose);
            }
            if (pose) {
              // le coin haut gauche tombe sur un point entier
              const gx = x - (o.l * o.q * s) / 2,
                gy = y - (o.h * o.q * s) / 2;
              x += Math.round(gx * grain) / grain - gx;
              y += Math.round(gy * grain) / grain - gy;
            }
            const e = i === 3 || calme ? 0 : Math.max(-1, Math.min(1, penche * 1.5)) * (i % 2 ? 1 : -1) * 13 * (p < 0.02 ? 0 : 1);
            const tr = `translate3d(${(x / o.q - o.l / 2).toFixed(4)}px,${(y / o.q - o.h / 2).toFixed(4)}px,0) scale(${s.toFixed(4)})${Math.abs(e) > 0.08 ? ` perspective(1800px) rotateY(${e.toFixed(2)}deg)` : ''}`;
            if (tr !== o.vu) {
              o.el.style.transform = tr;
              o.vu = tr;
            }
            o.el.style.opacity = k > 0.996 ? '' : k.toFixed(3);
            if (!portrait) {
              const mx = -souris.cx * PROFONDEUR.x,
                my = -souris.cy * PROFONDEUR.y;
              const net = pose && calmee;
              if (Math.abs(mx - (o.mx ?? 9)) + Math.abs(my - (o.my ?? 9)) > 0.0006 || net !== o.net) {
                o.mx = mx;
                o.my = my;
                o.net = net;
                const pas = o.q * s * grain,
                  cran = (v) => (net ? Math.round(v * pas) / pas : v).toFixed(4) + 'px';
                for (const [c, z] of o.couches) {
                  c.style.setProperty('--mx', cran(mx * z));
                  c.style.setProperty('--my', cran(my * z));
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
