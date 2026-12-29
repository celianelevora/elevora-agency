/**
 * La bascule entre les deux univers : une seule valeur (S.bascule, 0 agence, 1 logiciel) commande le ciel,
 * les textes, les en-têtes et la perle. Fonctionne aussi sans la 3D (avant son chargement, ou en repli).
 *
 * Une seule règle pour la souris (retours de Célian des 23 et 24/12/2026) : au milieu, rien ne bouge ; il faut aller
 * tout au bord (BORDS) et y rester (MAINTIEN).
 * 1. À L'ARRIVÉE, l'écran est SCINDÉ (S.lame) : la nuit à gauche, le jour à droite, une lame en biais au milieu. Le bord
 *    gauche ouvre l'agence, le bord droit le logiciel ; dès le tiers de l'écran, la lame suit la souris (APPROCHE), ou le
 *    rond posé dessus quand on le tire. Un clic ou un
 *    toucher dans une moitié, ou les flèches du clavier, l'ouvrent aussi. La molette ne choisit pas du premier coup :
 *    le premier geste montre les deux bords, le suivant ouvre la moitié sous la souris.
 * 2. UNE FOIS OUVERT, le bord opposé change d'univers.
 *    La souris posée sur un bouton, un lien ou le sommaire ne fait jamais basculer.
 */
import gsap from 'gsap';
import { tracePerle } from '../../perle-trace';

/** Où commencent les deux bords qui font changer d'univers, en part de la largeur de l'écran. */
export const BORDS = { gauche: 0.07, droite: 0.94 };
/** Combien de temps la souris doit y rester, en millisecondes. */
export const MAINTIEN = 260;

/** L'écran scindé : vu au moins `vu` ms et un vrai mouvement (`course` px) avant de pouvoir s'ouvrir ; `penche` : ce que la lame glisse à l'approche d'un bord (0,069 = 14,5 % de la largeur, demande de Célian du 27/12/2026). */
const SCISSION = { vu: 1000, course: 36, duree: 1.35, penche: 0.069 };
/** L'écran scindé : où la souris commence à entraîner la lame, et où la lame est au bout de sa course. */
const APPROCHE = { gauche: [0.3, 0.11], droite: [0.73, 0.91] };
/** Le rond de la lame : tiré au-delà de `ouvre` (part de l'écran depuis le milieu), il ouvre ; `clic` : en deçà, c'est un clic. */
const POIGNEE = { ouvre: 0.12, clic: 6 };
/** Où le bord commence à s'éveiller, bien avant de basculer. */
const EVEIL = { gauche: 0.28, droite: 0.72 };
/** La molette sur l'écran scindé : un nouveau geste après `pause` ms d'arrêt, ou une insistance (`course` px), ouvre une moitié. */
const MOLETTE = { pause: 240, course: 900 };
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
    ouverture = null,
    tiree = null; // le rond de la lame est tenu

  const p = () => moteur?.p() ?? 0;
  const enHaut = () => window.scrollY < window.innerHeight * 0.06 && p() < 0.02;
  // La largeur de la scène est gardée tant que la fenêtre ne change pas : la relire au milieu des écritures d'une image
  // obligeait le navigateur à recalculer la page sur-le-champ (mesuré le 29/12/2026).
  let largeurScene = 0;
  const oublierLargeur = () => {
    largeurScene = 0;
  };
  window.addEventListener('resize', oublierLargeur, ecoute); // inscrit avant les autres lecteurs de la largeur
  const guetteur = new ResizeObserver(oublierLargeur);
  guetteur.observe(scene);
  const portrait = () => (largeurScene ||= scene.clientWidth) / window.innerHeight < 0.8;
  const enCours = () => !!ouverture?.isActive();
  const inertes = () => {
    for (const racine of [tete, scene])
      for (const e of racine.querySelectorAll('[data-de]')) e.inert = e.dataset.de !== monde && !(coupe && e.matches('.monde, .bord'));
  };
  const limite = tete.querySelector('.acc-perle .perle__limite'),
    boule = tete.querySelector('.acc-perle .perle');
  const perle = () => limite?.setAttribute('d', tracePerle(S.bascule, S.lame ? 0 : survol * (monde === 'saas' ? 0.22 : -0.22)));

  /** La lame passe par la perle : on mesure son chemin, de sa place dans la barre jusqu'à la lame. */
  let chemin = 0,
    large = 0;
  const porter = () => etats.variable('--perle', (chemin - (coupe ? (S.bascule - 0.5) * 2.1 * large : 0)).toFixed(1) + 'px');
  const mesurer = () => {
    if (!S.lame || !boule) return;
    const b = boule.getBoundingClientRect(),
      t = new DOMMatrix(getComputedStyle(boule.parentElement).transform).m41,
      w = document.documentElement.clientWidth,
      y = (b.top + b.height / 2) / window.innerHeight;
    large = portrait() ? 0 : w;
    chemin = portrait() ? 0 : w * (0.5 + (0.5 - y) * 2 * BIAIS.paysage) - (b.left + b.width / 2 - t);
    porter();
  };

  /**
   * Écrit la bascule dans la page. Pendant un mouvement, c'est la boucle de la 3D qui appelle (`image`), juste avant de
   * dessiner : le trait, les textes et l'image changent dans la même image. Avant, chacun suivait son horloge et un liseré
   * apparaissait entre le trait et la page (retour de Célian du 27/12/2026).
   */
  let aEcrire = false;
  const ecrire = () => {
    aEcrire = false;
    etats.variable('--b', S.bascule.toFixed(4));
    etats.variable('--front', (155 - 210 * S.bascule).toFixed(2) + '%');
    etats.classe('passe', !S.lame && S.bascule > 0 && S.bascule < 1 && !calme);
    etats.classe('lame', S.lame);
    if (S.lame) {
      // la perle voyage avec la lame : ses deux mots gardent leur couleur tant que rien n'est ouvert
      etats.variable('--bp', (0.5 + (S.bascule - 0.5) * Math.min(1, (1 - S.np) * 4)).toFixed(4));
      etats.variable('--na', S.na.toFixed(4));
      etats.variable('--ns', S.ns.toFixed(4));
      etats.variable('--np', S.np.toFixed(4));
      // la moitié qui recule emmène ses textes avec la lame : ils ne sont jamais coupés au milieu d'un mot
      const d = portrait() ? 0 : 1.05 - 2.1 * S.bascule;
      etats.variable('--recul-n', Math.max(0, -d).toFixed(4));
      etats.variable('--recul-j', Math.max(0, d).toFixed(4));
    }
    perle();
    etats.data('monde', S.lame ? monde : S.bascule > 0.6 ? 'saas' : 'agence');
    if (coupe) porter();
  };
  const poser = () => {
    ecrire();
    if (moteur && calme) moteur.dessiner();
  };
  /** Un pas du mouvement : écrit par la prochaine image de la 3D, ou tout de suite si elle ne tourne pas. */
  const avancer = () => {
    if (moteur?.enMarche()) aEcrire = true;
    else poser();
  };

  /** La souris entraîne la lame vers l'autre côté : elle la rejoint comme un ressort sans rebond, sans à-coup quand la souris change d'avis. */
  let cap = 0,
    vitesse = 0;
  const pencher = (v) => {
    etats.variable('--pg', Math.max(0, -v).toFixed(3));
    etats.variable('--pd', Math.max(0, v).toFixed(3));
    cap = calme ? 0 : v;
  };
  const suivre = (_, ms) => {
    if (!coupe || tiree) return;
    const w = 8,
      dt = Math.min(0.034, ms / 1000),
      ecart = 0.5 + cap * SCISSION.penche - S.bascule;
    if (Math.abs(ecart) < 2e-5 && Math.abs(vitesse) < 2e-4) return;
    vitesse += (w * w * ecart - 2 * w * vitesse) * dt;
    S.bascule += vitesse * dt;
    avancer();
  };
  /** Un geste qui ne choisit pas encore : les deux bords se montrent. */
  let signal = 0;
  const signaler = () => {
    etats.classe('signale', true);
    window.clearTimeout(signal);
    signal = window.setTimeout(() => etats.classe('signale', false), 1500);
  };

  /* Sans la 3D, les écrans du logiciel sont posés à plat sous la scène. Les afficher au moment du choix obligeait le
     navigateur à les mettre en page pendant le mouvement (plusieurs centaines d'éléments, mesuré le 29/12/2026) : ils
     attendent la fin, puis reviennent un à un quand le navigateur souffle. Un visiteur qui descend les reçoit aussitôt. */
  const plusTard = window.requestIdleCallback ?? ((f) => window.setTimeout(f, 60));
  const poses = () => [...scene.querySelectorAll('.ecrans.fixe[data-differe]')];
  const differer = () => {
    if (!etats.a('sans3d') || window.scrollY > window.innerHeight * 0.5) return;
    for (const e of scene.querySelectorAll('.ecrans.fixe')) e.dataset.differe = '';
  };
  const rendre = () => {
    const [e, ...reste] = poses();
    if (!e) return;
    delete e.dataset.differe;
    if (reste.length) plusTard(rendre, { timeout: 500 });
  };
  /** Après le mouvement : la page a d'abord changé d'adresse et posé sa suite. */
  const rendreBientot = () => window.setTimeout(() => plusTard(rendre, { timeout: 500 }), 700);
  window.addEventListener(
    'scroll',
    () => {
      if (window.scrollY > window.innerHeight * 0.5) for (const e of poses()) delete e.dataset.differe;
    },
    { ...ecoute, passive: true },
  );

  /** L'écran scindé s'ouvre : la lame balaie l'autre moitié et les textes prennent leur place. `vite` : sans la lame. */
  function ouvrir(m, dou = 'geste', vite = false) {
    if (!coupe) return;
    if (m === 'saas' && !calme && !vite) differer(); // avant toute écriture : la lecture du défilement mettrait la page en page
    coupe = false;
    gsap.killTweensOf(S);
    etats.classe('signale', false);
    window.clearTimeout(attente);
    attente = 0;
    visee = null;
    monde = m;
    origine = dou;
    etats.data('choix', m);
    etats.data('vise', '');
    etats.data('survole', '');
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
      rendreBientot();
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
      .timeline({ onUpdate: avancer, onComplete: fini })
      // au-delà de 0,79 (ou en deçà de 0,21), la lame est hors de l'écran
      .to(S, { bascule: m === 'saas' ? 0.79 : 0.21, duration: d, ease: 'power3.inOut' }, 0)
      .to(S, { [m === 'saas' ? 'ns' : 'na']: 0, duration: d, ease: 'power3.inOut' }, 0.04)
      .to(S, { np: 0, duration: d, ease: 'power3.inOut' }, 0);
  }

  /** Choisit un univers. `d'où` : survol, geste, lien ou adresse (retour du navigateur). `surPlace` : d'un coup, sous le balayage. */
  function choisir(m, dou = 'geste', surPlace = false) {
    if (coupe) return ouvrir(m, dou);
    if (m === monde || enCours()) return;
    if (m === 'saas' && !calme && !surPlace) differer();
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
      onUpdate: avancer,
      onComplete: () => {
        surFin(monde, origine);
        rendreBientot();
      },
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
  const lacher = () => {
    etats.data('survole', '');
    viser(null);
    if (coupe) pencher(0);
  };
  /** Combien la souris est proche d'un bord : 0 loin, 1 dans la zone qui bascule. */
  const eveil = (u, cote) => Math.max(0, Math.min(1, (u - EVEIL[cote]) / (BORDS[cote] - EVEIL[cote])));
  /** L'écran scindé : combien la souris entraîne la lame, 0 au milieu, 1 au bout de la course. */
  const entraine = (u, cote) => Math.max(0, Math.min(1, (u - APPROCHE[cote][0]) / (APPROCHE[cote][1] - APPROCHE[cote][0])));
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
      if (tiree) return;
      if (coupe) {
        // le navigateur annonce la souris au chargement sans qu'elle ait bougé : seul un vrai trajet compte
        if (ici) parcouru += Math.hypot(e.clientX - ici[0], e.clientY - ici[1]);
        ici = [e.clientX, e.clientY];
        const u = e.clientX / document.documentElement.clientWidth,
          pret = visible && parcouru > SCISSION.course && enHaut() && !portrait(), // en hauteur, les moitiés sont l'une sur l'autre : on touche
          v = !pret ? 0 : entraine(u, 'droite') - entraine(u, 'gauche'),
          bord = u <= BORDS.gauche ? 'agence' : u >= BORDS.droite && u < 1 ? 'saas' : null;
        pencher(v);
        etats.data('vise', v > 0.3 ? 'saas' : v < -0.3 ? 'agence' : '');
        // le titre de la marque apparaît dès que la souris est d'un côté (scene.css, « titre-clair »)
        if (pret && Math.abs(u - 0.5) > 0.02) etats.data('survole', u > 0.5 ? 'saas' : 'agence');
        viser(
          pret && bord && !e.buttons && (!bouton || bouton.dataset.ouvre === bord) && scene.contains(e.target) ? bord : null,
          Math.max(MAINTIEN, visible + SCISSION.vu - performance.now()),
          (m) => {
            if (enHaut()) ouvrir(m, 'survol');
          },
          e.clientX,
          e.clientY,
        );
        return;
      }
      const u = e.clientX / document.documentElement.clientWidth,
        haut = enHaut();
      if (haut) {
        // le bord opposé s'éveille à mesure qu'on s'en approche, bien avant de basculer
        etats.variable('--pres', eveil(u, monde === 'agence' ? 'droite' : 'gauche').toFixed(3));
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

  // ---------- le rond de la lame : on le tire, la lame suit ----------
  const poignee = scene.querySelector('.lame-poignee');
  poignee?.addEventListener(
    'pointerdown',
    (e) => {
      if (!coupe || e.button) return;
      e.preventDefault();
      viser(null);
      poignee.setPointerCapture(e.pointerId);
      gsap.killTweensOf(S);
      tiree = { x: e.clientX, y: e.clientY, de: S.bascule, bouge: 0 };
      etats.classe('tire', true);
    },
    ecoute,
  );
  poignee?.addEventListener(
    'pointermove',
    (e) => {
      if (!tiree) return;
      const part = portrait() ? (e.clientY - tiree.y) / window.innerHeight : (e.clientX - tiree.x) / document.documentElement.clientWidth;
      tiree.bouge = Math.max(tiree.bouge, Math.hypot(e.clientX - tiree.x, e.clientY - tiree.y));
      S.bascule = Math.max(0.27, Math.min(0.73, tiree.de - part / 2.1));
      avancer();
    },
    ecoute,
  );
  const relacher = (e) => {
    if (!tiree) return;
    const ecart = (0.5 - S.bascule) * 2.1,
      clic = tiree.bouge < POIGNEE.clic;
    tiree = null;
    etats.classe('tire', false);
    if (e.type === 'pointerup' && !clic && Math.abs(ecart) > POIGNEE.ouvre) return ouvrir(ecart > 0 ? 'agence' : 'saas');
    if (clic) signaler();
    vitesse = 0;
    pencher(0);
  };
  poignee?.addEventListener('pointerup', relacher, ecoute);
  poignee?.addEventListener('pointercancel', relacher, ecoute);

  // ---------- écran scindé : clic, doigt, molette et clavier ----------
  scene.addEventListener(
    'click',
    (e) => {
      if (e.target.closest('.lame-poignee')) return; // lâcher le rond n'est pas un clic dans une moitié
      const b = e.target.closest('[data-ouvre]');
      if (b) e.preventDefault();
      if (!coupe || (!b && e.target.closest('a, button'))) return;
      ouvrir(b?.dataset.ouvre ?? moitie(e.clientX, e.clientY));
    },
    ecoute,
  );
  // La molette n'est pas un choix : beaucoup la font tourner par réflexe, souris n'importe où. Le premier geste montre les
  // bords ; recommencer, ou insister, ouvre la moitié où l'on se trouve ; le geste d'après descend dans la page.
  let geste = -1e9,
    insiste = 0;
  window.addEventListener(
    'wheel',
    (e) => {
      if (e.ctrlKey || (!coupe && !enCours() && performance.now() - geste > 160)) return;
      if (!scene.contains(e.target)) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      const t = performance.now(),
        nouveau = t - geste > MOLETTE.pause;
      geste = t;
      if (!coupe || !visible || e.deltaY < 3) return;
      const deja = insiste > 0;
      insiste += e.deltaY * (e.deltaMode === 1 ? 34 : e.deltaMode === 2 ? window.innerHeight : 1);
      if ((deja && nouveau) || insiste > MOLETTE.course) ouvrir(moitie(e.clientX, e.clientY));
      else if (!deja) signaler();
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
  let doigt = null,
    glisse = false; // même règle qu'à la molette : un premier glissement vertical montre, le second ouvre
  scene.addEventListener(
    'touchstart',
    (e) => {
      doigt = e.touches.length === 1 && !e.target.closest?.('.lame-poignee') ? [e.touches[0].clientX, e.touches[0].clientY] : null;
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
        else if (Math.abs(y) > 24) {
          if (glisse) ouvrir(moitie(...d));
          else signaler();
          glisse = true;
        }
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
  gsap.ticker.add(suivre);
  return {
    S,
    /** Appelée par la boucle de la 3D avant chaque image. */
    image: () => {
      if (aEcrire) ecrire();
    },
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
      guetteur.disconnect();
      gsap.ticker.remove(suivre);
      window.clearTimeout(attente);
      window.clearTimeout(signal);
      ouverture?.kill();
      gsap.killTweensOf(S);
      gsap.set(scene, { clearProps: 'opacity' });
    },
  };
}
