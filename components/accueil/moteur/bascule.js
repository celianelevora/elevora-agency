/**
 * La bascule entre les deux univers : une seule valeur (S.bascule, 0 agence, 1 logiciel) commande le ciel,
 * les textes, les en-têtes et la perle. Fonctionne aussi sans la 3D (avant son chargement, ou en repli).
 *
 * Deux temps (retours de Célian du 23/12/2026) :
 * 1. À L'ARRIVÉE, l'écran est SCINDÉ (S.lame) : la nuit à gauche, le jour à droite, une lame en biais au milieu.
 *    Poser la souris dans une moitié, la toucher ou choisir au clavier l'ouvre en entier.
 * 2. UNE FOIS OUVERT, rien ne bascule au milieu : il faut atteindre le bord opposé (BORDS) et y rester (MAINTIEN).
 *    La souris posée sur un bouton, un lien ou le sommaire ne fait jamais basculer.
 */
import gsap from 'gsap';
import { tracePerle } from '../../perle-trace';

/** Où commencent les deux bords qui font changer d'univers, en part de la largeur de l'écran. */
export const BORDS = { gauche: 0.07, droite: 0.94 };
/** Combien de temps la souris doit y rester, en millisecondes. */
export const MAINTIEN = 260;

/** L'écran scindé : vu au moins `vu` ms, puis un vrai mouvement (`course` px) et une courte pause (`maintien` ms) l'ouvrent. */
const SCISSION = { vu: 1000, course: 36, maintien: 280, duree: 1.35 };
/** Rayon (px) dans lequel la souris compte comme posée. */
const POSE = 70;
/** L'inclinaison de la lame, en part de l'écran, de part et d'autre de son milieu (même valeur dans fond.js). */
const BIAIS = { paysage: 0.065, portrait: 0.03 };
const INTERACTIF = 'a, button, input, select, textarea, label, summary, [role="button"], [role="tab"], .roman-rail, .acc-perle';

/**
 * @param {object} o
 * @param {HTMLElement} o.tete les en-têtes
 * @param {HTMLElement} o.scene
 * @param {ReturnType<import('./etats').creerEtats>} o.etats
 * @param {'agence'|'saas'} o.depart
 * @param {boolean} o.scinde l'écran arrive coupé en deux
 * @param {boolean} o.calme mouvement réduit
 * @param {(m: 'agence'|'saas') => void} o.surChoix un univers vient d'être choisi
 * @param {(m: 'agence'|'saas', origine: string) => void} o.surFin la bascule est finie : l'adresse peut suivre
 * @param {() => void} o.surOuverture l'écran n'est plus scindé
 */
export function creerBascule({ tete, scene, etats, depart, scinde, calme, surChoix, surFin, surOuverture }) {
  // na, ns : place des textes de chaque univers (1 dans sa moitié, 0 à sa place d'écran plein) ; np : place de la perle
  const S = { bascule: scinde ? 0.5 : depart === 'saas' ? 1 : 0, lame: scinde, na: scinde ? 1 : 0, ns: scinde ? 1 : 0, np: scinde ? 1 : 0 },
    souris = { x: 0, y: 0, cx: 0, cy: 0 },
    arret = new AbortController(),
    ecoute = { signal: arret.signal };
  let monde = depart,
    moteur = null,
    saisie = false,
    survol = 0,
    attente = 0,
    visee = null,
    origine = 'adresse',
    coupe = scinde, // rien n'est encore choisi
    ouverture = null;

  const p = () => moteur?.p() ?? 0;
  const enHaut = () => window.scrollY < window.innerHeight * 0.06 && p() < 0.02;
  const portrait = () => scene.clientWidth / window.innerHeight < 0.8;
  const enCours = () => !!ouverture?.isActive();
  const inertes = () => {
    for (const racine of [tete, scene])
      for (const e of racine.querySelectorAll('[data-de]')) e.inert = e.dataset.de !== monde && !(coupe && e.classList.contains('monde'));
  };
  const limite = tete.querySelector('.acc-perle .perle__limite'),
    boule = tete.querySelector('.acc-perle .perle');
  const perle = () => limite?.setAttribute('d', tracePerle(S.bascule, S.lame ? 0 : survol * (monde === 'saas' ? 0.22 : -0.22)));

  /** La lame passe par la perle : on mesure son chemin, de sa place dans la barre jusqu'à la lame. */
  const mesurer = () => {
    if (!S.lame || !boule) return;
    const b = boule.getBoundingClientRect(),
      t = new DOMMatrix(getComputedStyle(boule.parentElement).transform).m41,
      w = document.documentElement.clientWidth,
      y = (b.top + b.height / 2) / window.innerHeight,
      chemin = portrait() ? 0 : w * (0.5 + (0.5 - y) * 2 * BIAIS.paysage) - (b.left + b.width / 2 - t);
    etats.variable('--perle', chemin.toFixed(1) + 'px');
  };

  const poser = () => {
    etats.variable('--b', S.bascule.toFixed(4));
    etats.variable('--front', (155 - 210 * S.bascule).toFixed(2) + '%');
    etats.classe('passe', !S.lame && S.bascule > 0 && S.bascule < 1 && !calme);
    etats.classe('lame', S.lame);
    if (S.lame) {
      etats.variable('--na', S.na.toFixed(4));
      etats.variable('--ns', S.ns.toFixed(4));
      etats.variable('--np', S.np.toFixed(4));
    }
    perle();
    etats.data('monde', S.lame ? monde : S.bascule > 0.6 ? 'saas' : 'agence');
    if (moteur && calme) moteur.dessiner();
  };

  /** L'écran scindé s'ouvre : la lame balaie l'autre moitié et les textes prennent leur place. `vite` : sans la lame. */
  function ouvrir(m, dou = 'geste', vite = false) {
    if (!coupe) return;
    coupe = false;
    window.clearTimeout(attente);
    attente = 0;
    visee = null;
    monde = m;
    origine = dou;
    etats.data('choix', m);
    etats.data('vise', '');
    etats.classe('scinde', false);
    etats.classe('ouvre', true);
    inertes();
    moteur?.surChoix(m, true);
    const fini = () => {
      Object.assign(S, { bascule: m === 'saas' ? 1 : 0, lame: false, na: 0, ns: 0, np: 0 });
      for (const v of ['--na', '--ns', '--np']) etats.variable(v, '0');
      poser();
      etats.classe('ouvre', false);
      surOuverture();
      surChoix(m); // la page se met à jour une fois l'image posée : aucun à-coup pendant l'ouverture
      surFin(monde, origine);
    };
    if (calme || vite) {
      // sans déplacement : la scène s'efface un instant et revient ouverte
      ouverture = gsap
        .timeline()
        .to(scene, { opacity: 0, duration: 0.12, ease: 'none' })
        .call(fini)
        .to(scene, { opacity: 1, duration: 0.15, ease: 'none', clearProps: 'opacity' });
      return;
    }
    const d = SCISSION.duree;
    ouverture = gsap
      .timeline({ onUpdate: poser, onComplete: fini })
      // au-delà de 0,79 (ou en deçà de 0,21), la lame est hors de l'écran
      .to(S, { bascule: m === 'saas' ? 0.79 : 0.21, duration: d, ease: 'power3.inOut' }, 0)
      .to(S, { [m === 'saas' ? 'ns' : 'na']: 0, duration: d, ease: 'power3.inOut' }, 0.04)
      .to(S, { np: 0, duration: d, ease: 'power3.inOut' }, 0);
  }

  /** Choisit un univers. `d'où` : survol, geste, lien ou adresse (retour du navigateur). `surPlace` : d'un coup, sous le balayage. */
  function choisir(m, dou = 'geste', surPlace = false) {
    if (coupe) return ouvrir(m, dou);
    if (m === monde || enCours()) return;
    monde = m;
    origine = dou;
    etats.data('choix', m);
    etats.classe('compris', true);
    inertes();
    moteur?.surChoix(m);
    surChoix(m);
    if (surPlace) {
      gsap.killTweensOf(S);
      S.bascule = m === 'saas' ? 1 : 0;
      poser();
      surFin(monde, origine);
      return;
    }
    gsap.to(S, {
      bascule: m === 'saas' ? 1 : 0,
      duration: calme ? 0.15 : 1.5,
      ease: calme ? 'none' : 'power2.inOut',
      overwrite: 'auto',
      onUpdate: poser,
      onComplete: () => surFin(monde, origine),
    });
  }

  const passage = tete.querySelector('.acc-perle');
  const tourner = (v) => {
    const o = { v: survol };
    gsap.to(o, {
      v,
      duration: calme ? 0.01 : 0.5,
      ease: 'power2.out',
      onUpdate: () => {
        survol = o.v;
        perle();
      },
    });
  };
  passage?.addEventListener('pointerenter', () => tourner(1), ecoute);
  passage?.addEventListener('pointerleave', () => tourner(0), ecoute);
  for (const b of scene.querySelectorAll('.bord')) b.addEventListener('click', () => choisir(b.dataset.vers), ecoute);

  // ---------- la souris ----------
  /** Dans quelle moitié de l'écran scindé tombe ce point ? */
  const moitie = (x, y) => {
    const u = x / document.documentElement.clientWidth,
      v = y / window.innerHeight;
    return (portrait() ? v > 0.5 + (0.5 - u) * 2 * BIAIS.portrait : u > 0.5 + (0.5 - v) * 2 * BIAIS.paysage) ? 'saas' : 'agence';
  };
  let visible = 0, // moment où l'écran scindé est vraiment vu (l'écran d'ouverture du site s'est effacé)
    parcouru = 0,
    ici = null;
  const voir = () => {
    visible ||= performance.now();
  };
  if (scinde) {
    const html = document.documentElement;
    if (document.querySelector('.elv-preloader') && html.dataset.ouverture !== 'vue' && html.dataset.preloader !== 'sortie') {
      window.addEventListener('elevora:preloader-sortie', () => window.setTimeout(voir, 260), { ...ecoute, once: true });
      window.setTimeout(voir, 2200);
    } else voir();
  }
  let ancre = [0, 0];
  /** Vise un univers : il s'ouvre si la souris s'y pose pendant `delai`. Un long trajet dans la zone remet le compte à zéro. */
  const viser = (m, delai, agir, x = 0, y = 0) => {
    if (m === visee && Math.hypot(x - ancre[0], y - ancre[1]) < POSE) return;
    window.clearTimeout(attente);
    attente = 0;
    visee = m;
    ancre = [x, y];
    if (m)
      attente = window.setTimeout(() => {
        attente = 0;
        visee = null;
        agir(m);
      }, delai);
  };
  const lacher = () => viser(null);
  /** La souris va vers les boutons de l'univers ouvert (ils touchent le bord gauche) : ce n'est pas un départ. */
  const versBoutons = (x, y) => {
    const b = scene.querySelector(`.monde[data-de='${monde}'] .ctas`)?.getBoundingClientRect();
    return !!b && x > 14 && x > b.left - 90 && x < b.right + 90 && y > b.top - 150 && y < b.bottom + 90;
  };
  window.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType === 'touch') return;
      souris.x = (e.clientX / window.innerWidth) * 2 - 1;
      souris.y = (e.clientY / window.innerHeight) * 2 - 1;
      const bouton = e.target.closest?.(INTERACTIF);
      if (coupe) {
        // le navigateur annonce la souris au chargement sans qu'elle ait bougé : seul un vrai trajet compte
        if (ici) parcouru += Math.hypot(e.clientX - ici[0], e.clientY - ici[1]);
        ici = [e.clientX, e.clientY];
        const m = moitie(e.clientX, e.clientY),
          pret = visible && parcouru > SCISSION.course && enHaut();
        etats.data('vise', pret ? m : '');
        if (!pret || bouton) return lacher();
        viser(m, Math.max(SCISSION.maintien, visible + SCISSION.vu - performance.now()), (v) => ouvrir(v, 'survol'), e.clientX, e.clientY);
        return;
      }
      const u = e.clientX / document.documentElement.clientWidth,
        haut = enHaut();
      if (haut) {
        // le bord opposé s'éveille à mesure qu'on s'en approche, bien avant de basculer
        const pres = monde === 'agence' ? (u - 0.72) / (BORDS.droite - 0.72) : (0.28 - u) / (0.28 - BORDS.gauche);
        etats.variable('--pres', Math.max(0, Math.min(1, pres)).toFixed(3));
      }
      const autre = monde === 'agence' ? (u >= BORDS.droite && u < 1 ? 'saas' : null) : u <= BORDS.gauche ? 'agence' : null;
      const libre = haut && !saisie && !e.buttons && (!bouton || bouton.classList.contains('bord')) && scene.contains(e.target) && !enCours() && !versBoutons(e.clientX, e.clientY);
      viser(
        autre && libre ? autre : null,
        MAINTIEN,
        (v) => {
          if (enHaut() && !saisie) choisir(v, 'survol');
        },
        e.clientX,
        e.clientY,
      );
    },
    ecoute,
  );
  document.documentElement.addEventListener('pointerleave', lacher, ecoute);
  window.addEventListener('blur', lacher, ecoute);

  // ---------- écran scindé : clic, doigt, molette et clavier ----------
  scene.addEventListener(
    'click',
    (e) => {
      const b = e.target.closest('[data-ouvre]');
      if (b) e.preventDefault();
      if (!coupe || (!b && e.target.closest('a, button'))) return;
      ouvrir(b?.dataset.ouvre ?? moitie(e.clientX, e.clientY));
    },
    ecoute,
  );
  // le premier geste de défilement ouvre la moitié où l'on se trouve ; le suivant descend
  let geste = -1e9;
  window.addEventListener(
    'wheel',
    (e) => {
      if (e.ctrlKey || (!coupe && !enCours() && performance.now() - geste > 160)) return;
      if (!scene.contains(e.target)) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      geste = performance.now();
      if (coupe && visible && Math.abs(e.deltaY) > 3) ouvrir(moitie(e.clientX, e.clientY));
    },
    { ...ecoute, passive: false, capture: true },
  );
  // une page rendue plus bas par le navigateur, ou défilée à la barre : l'écran scindé n'a plus lieu d'être
  window.addEventListener(
    'scroll',
    () => {
      if (coupe && window.scrollY > window.innerHeight * 0.12) ouvrir(monde, 'geste', true);
    },
    { ...ecoute, passive: true },
  );
  window.addEventListener(
    'keydown',
    (e) => {
      if (!enHaut() || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (e.target.closest?.('input,textarea,select,[contenteditable]')) return;
      if (e.key === 'ArrowRight') choisir('saas');
      if (e.key === 'ArrowLeft') choisir('agence');
      if (coupe && ['ArrowDown', 'PageDown'].includes(e.key)) {
        e.preventDefault();
        e.stopImmediatePropagation();
        ouvrir(monde);
      }
    },
    { ...ecoute, capture: true },
  );
  let doigt = null;
  scene.addEventListener(
    'touchstart',
    (e) => {
      doigt = e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null;
    },
    { ...ecoute, passive: true },
  );
  scene.addEventListener(
    'touchend',
    (e) => {
      if (!doigt || !enHaut()) return;
      const t = e.changedTouches[0],
        x = t.clientX - doigt[0],
        y = t.clientY - doigt[1],
        d = doigt;
      doigt = null;
      if (coupe) {
        if (Math.abs(x) > 40 && Math.abs(x) > Math.abs(y)) ouvrir(x < 0 ? 'saas' : 'agence');
        else if (Math.abs(y) > 24) ouvrir(moitie(...d));
        return; // un simple toucher devient un clic, traité plus haut
      }
      if (Math.abs(x) > 60 && Math.abs(y) < 45) choisir(x < 0 ? 'saas' : 'agence');
    },
    { ...ecoute, passive: true },
  );
  if (scinde) window.addEventListener('resize', mesurer, ecoute);

  inertes();
  mesurer();
  poser();
  if (scinde) document.fonts?.ready.then(mesurer);
  return {
    S,
    souris,
    monde: () => monde,
    scinde: () => coupe,
    occupe: () => coupe || enCours(),
    saisie: () => saisie,
    tenir: (v) => {
      saisie = v;
    },
    enHaut,
    choisir,
    ouvrir,
    poser,
    inertes,
    /** La 3D est prête (ou coupée : null) : la bascule s'appuie dessus. */
    brancher: (m) => {
      moteur = m;
    },
    detruire() {
      arret.abort();
      window.clearTimeout(attente);
      ouverture?.kill();
      gsap.killTweensOf(S);
      gsap.set(scene, { clearProps: 'opacity' });
    },
  };
}
