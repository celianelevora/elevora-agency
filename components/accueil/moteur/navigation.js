/**
 * Un geste = une scène. La page défile pour de vrai : barre de défilement, clavier, remontée et suite de la
 * page restent libres. Le filtre distingue un nouveau geste de la traîne du pavé tactile.
 */
import gsap from 'gsap';
import { CustomEase } from 'gsap/CustomEase';

/** Défilement immédiat : le site a un défilement doux par défaut (globals.css), qui se battrait avec le nôtre. */
export const defiler = (y) => window.scrollTo({ top: y, behavior: 'instant' });

function creerFiltre() {
  let dernier = -1e9,
    pic = 0,
    sens = 0,
    ecart = 300,
    doute = -1e9;
  return {
    silence(t) {
      dernier = t;
    },
    nouveau(t, d) {
      const m = Math.abs(d);
      if (m < 2) return null;
      const s = Math.sign(d),
        pause = t - dernier;
      dernier = t;
      let n,
        trou = false;
      if (s !== sens || pause > 600) n = true;
      else if (pause > 170) {
        trou = ecart < 60;
        n = !trou || m > pic * (pause / Math.max(12, ecart)) * 1.3 + 20;
        doute = t;
      } else n = m > pic * 1.7 && m > 28 && (pause > 40 || t - doute < 300);
      pic = n ? m : trou ? pic * 0.93 : Math.max(m, pic * 0.93);
      if (n) doute = -1e9;
      ecart = n ? (pause < 600 ? ecart : 300) : pause < 170 ? ecart + (Math.max(4, pause) - ecart) * (ecart > 100 ? 1 : 0.2) : ecart;
      sens = s;
      return { n, s, pause };
    },
  };
}

/**
 * @param {object} o
 * @param {() => number[]} o.arrets positions des scènes, de 0 à 1
 * @param {() => number} o.course hauteur défilée par la descente
 * @param {() => number} o.fin où se pose le dernier geste, dans la suite de la page
 * @param {() => boolean} o.actif
 * @param {() => boolean} o.occupe une carte est tenue : la page ne bouge pas
 */
export function creerNavigation({ arrets, course, fin, actif, occupe }) {
  gsap.registerPlugin(CustomEase);
  if (!CustomEase.get('voyage')) CustomEase.create('voyage', 'M0,0 C0.10,0.035 0.22,0.13 0.40,0.42 0.58,0.76 0.70,1 1,1');
  const arret = new AbortController(),
    ecouter = (nom, f, o = {}) => window.addEventListener(nom, f, { ...o, signal: arret.signal });
  const f = creerFiltre();
  let tr = null,
    finA = -1e9;
  const S = { y: 0 },
    now = () => performance.now(),
    ys = () => {
      const c = course();
      return arrets().map((a, i, l) => (i === l.length - 1 ? fin() : a * c));
    };
  const stop = () => {
    if (tr) {
      tr.tw.kill();
      tr = null;
    }
  };
  function vers(y, duree) {
    stop();
    const d = window.scrollY;
    if (Math.abs(y - d) < 1) return;
    S.y = d;
    tr = {
      de: d,
      y,
      s: Math.sign(y - d),
      t: now(),
      tw: gsap.to(S, {
        y,
        duration: duree,
        ease: 'voyage',
        onUpdate() {
          if (tr && tr.pose !== undefined && Math.abs(window.scrollY - tr.pose) > 4) {
            stop();
            return;
          }
          defiler(S.y);
          if (tr) tr.pose = window.scrollY;
        },
        onComplete() {
          tr = null;
          finA = now();
        },
      }),
    };
  }
  const suivant = (s) => {
    const l = ys(),
      y = tr ? tr.y : window.scrollY;
    return s > 0 ? l.find((v) => v > y + 6) : [...l].reverse().find((v) => v < y - 6);
  };
  const pas = (s) => {
    const y = suivant(s);
    if (y === undefined) return false;
    const l = ys(),
      i = l.indexOf(y);
    vers(y, i === l.length - 1 || (s < 0 && window.scrollY > l.at(-2) + 6) ? 1.7 : i === 0 ? 1.6 : 2);
    return true;
  };
  // la page reprend la main au-delà de la dernière scène, et au-dessus de la première
  const libre = (s) => {
    const l = ys(),
      y = window.scrollY;
    return !actif() || ((s > 0 ? y >= l.at(-1) - 2 : y <= 1 || y > l.at(-1) + 2) && !tr);
  };
  const demander = (s) => {
    if (tr && (s === tr.s || now() - tr.t < 350)) return;
    pas(s);
  };
  ecouter(
    'wheel',
    (e) => {
      if (e.ctrlKey || e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      const d = e.deltaY * (e.deltaMode === 1 ? 34 : e.deltaMode === 2 ? window.innerHeight : 1),
        s = Math.sign(d);
      if (!s) return;
      if (libre(s)) {
        f.silence(now());
        return;
      }
      e.preventDefault();
      if (occupe()) return;
      const r = f.nouveau(now(), d);
      if (!r?.n || (now() - finA < 180 && r.pause < 260)) return;
      demander(s);
    },
    { passive: false },
  );
  // au doigt : un glissement vertical = une scène ; de côté, on laisse passer (bascule, cartes)
  let d = null;
  ecouter(
    'touchstart',
    (e) => {
      d = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY, s: 0, fait: false } : null;
    },
    { passive: true },
  );
  ecouter(
    'touchmove',
    (e) => {
      if (!d || e.touches.length > 1 || occupe()) {
        d = null;
        return;
      }
      const t = e.touches[0],
        x = t.clientX - d.x,
        y = d.y - t.clientY;
      if (!d.s) {
        if (Math.abs(x) + Math.abs(y) < 5) {
          if (e.cancelable && !libre(Math.sign(y) || 1)) e.preventDefault();
          return;
        }
        if (Math.abs(x) > Math.abs(y) * 1.1) {
          d = null;
          return;
        }
        d.s = Math.sign(y);
        if (libre(d.s)) {
          d = null;
          return;
        }
      }
      if (e.cancelable) e.preventDefault();
      if (!d.fait && Math.abs(y) > 26) {
        d.fait = true;
        demander(Math.sign(y));
      }
    },
    { passive: false },
  );
  // un élan venu du bas de la page peut s'arrêter entre deux scènes : on finit le chemin vers la plus proche
  let att = 0;
  const pose = () => {
    window.clearTimeout(att);
    att = window.setTimeout(() => {
      if (tr || d || !actif()) return;
      const l = ys(),
        y = window.scrollY;
      if (y >= l.at(-1) - 2) return;
      const n = l.reduce((a, b) => (Math.abs(b - y) < Math.abs(a - y) ? b : a));
      if (Math.abs(n - y) > 6) vers(n, 0.9);
    }, 220);
  };
  for (const n of ['touchend', 'touchcancel'])
    ecouter(
      n,
      () => {
        d = null;
        pose();
      },
      { passive: true },
    );
  if (window.matchMedia('(hover: none)').matches)
    ecouter(
      'scroll',
      () => {
        if (!tr) pose();
      },
      { passive: true },
    );
  ecouter('keydown', (e) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || occupe()) return;
    if (e.target.closest?.('input,textarea,select,[contenteditable]')) return;
    if (e.key === 'Home' || e.key === 'End') {
      stop();
      return;
    }
    const s =
      ['ArrowDown', 'PageDown'].includes(e.key) || (e.key === ' ' && !e.shiftKey)
        ? 1
        : ['ArrowUp', 'PageUp'].includes(e.key) || e.key === ' '
          ? -1
          : 0;
    if (!s || (e.key === ' ' && e.target.closest?.('a,button,summary,[tabindex]')) || libre(s)) return;
    e.preventDefault();
    if (!e.repeat) demander(s);
  });
  // la barre de défilement saisie à la souris arrête le voyage en cours
  ecouter('pointerdown', (e) => {
    if (e.pointerType !== 'touch' && e.clientX >= document.documentElement.clientWidth) stop();
  });
  return {
    vers,
    stop,
    position: () => (tr ? S.y : null),
    enRoute: () => !!tr,
    detruire() {
      stop();
      window.clearTimeout(att);
      arret.abort();
    },
  };
}
