/**
 * La bascule entre les deux univers : une seule valeur (S.bascule, 0 agence, 1 logiciel) commande le ciel,
 * les textes, les en-têtes et la perle. Elle ne se joue qu'en haut de page ; d'ailleurs, on remonte d'abord.
 * Fonctionne aussi sans la 3D (avant son chargement, ou en repli).
 */
import gsap from 'gsap';
import { tracePerle } from '../../perle-trace';
import { defiler } from './navigation';

/**
 * @param {object} o
 * @param {HTMLElement} o.tete les en-têtes
 * @param {HTMLElement} o.scene
 * @param {ReturnType<import('./etats').creerEtats>} o.etats
 * @param {'agence'|'saas'} o.depart
 * @param {boolean} o.calme mouvement réduit
 * @param {(m: 'agence'|'saas') => void} o.surChoix un univers vient d'être choisi
 * @param {(m: 'agence'|'saas', origine: string) => void} o.surFin la bascule est finie : l'adresse peut suivre
 */
export function creerBascule({ tete, scene, etats, depart, calme, surChoix, surFin }) {
  const S = { bascule: depart === 'saas' ? 1 : 0 },
    souris = { x: 0, y: 0, cx: 0, cy: 0 },
    arret = new AbortController(),
    ecoute = { signal: arret.signal };
  let monde = depart,
    moteur = null,
    saisie = false,
    survol = 0,
    attente = 0,
    retard = null,
    origine = 'adresse';

  const p = () => moteur?.p() ?? 0;
  const enHaut = () => window.scrollY < window.innerHeight * 0.06 && p() < 0.02;
  const inertes = () => {
    for (const racine of [tete, scene]) for (const e of racine.querySelectorAll('[data-de]')) e.inert = e.dataset.de !== monde;
  };
  const limite = tete.querySelector('.acc-perle .perle__limite');
  const perle = () => limite?.setAttribute('d', tracePerle(S.bascule, survol * (monde === 'saas' ? 0.22 : -0.22)));
  const poser = () => {
    etats.variable('--b', S.bascule.toFixed(4));
    etats.variable('--front', (155 - 210 * S.bascule).toFixed(1) + '%');
    etats.classe('passe', S.bascule > 0 && S.bascule < 1 && !calme);
    perle();
    etats.data('monde', S.bascule > 0.6 ? 'saas' : 'agence');
    if (moteur && calme) moteur.dessiner();
  };

  /** Choisit un univers. `d'où` : survol, geste, lien ou adresse (retour du navigateur). `surPlace` : sans remonter. */
  function choisir(m, dou = 'geste', surPlace = false) {
    if (m === monde) return;
    monde = m;
    origine = dou;
    etats.data('choix', m);
    etats.classe('compris', true);
    inertes();
    if (!surPlace && window.scrollY > 2) defiler(0);
    moteur?.surChoix(m);
    surChoix(m);
    gsap.to(S, {
      bascule: m === 'saas' ? 1 : 0,
      duration: calme ? 0.15 : surPlace ? 0.3 : 1.5,
      ease: calme ? 'none' : 'power2.inOut',
      overwrite: 'auto',
      onUpdate: poser,
      onComplete: () => surFin(monde, origine),
    });
  }
  /** D'où que l'on soit : on remonte d'abord, le passage se fait ensuite sous les yeux. */
  const passer = (m, dou = 'lien') => {
    if (m === monde) return;
    retard?.kill();
    if (enHaut() || !moteur || calme) return choisir(m, dou);
    // de très loin (la suite de la page), le voyage serait trop long : on repart du bas de la scène
    const y = Math.min(window.scrollY, moteur.bas());
    if (y < window.scrollY) defiler(y);
    moteur.vers(0, 0.9);
    retard = gsap.delayedCall(0.92, () => choisir(m, dou));
  };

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
  for (const b of scene.querySelectorAll('.bord')) b.addEventListener('click', () => passer(b.dataset.vers, 'geste'), ecoute);

  // du côté du logiciel, le texte et son bouton sont à gauche : tant que la souris est dessus, rien ne bascule
  const surTexte = (e) => {
    if (monde !== 'saas') return false;
    const b = scene.querySelector('.saas-texte')?.getBoundingClientRect();
    return !!b && e.clientX < b.right + 40 && e.clientY > b.top - 30;
  };
  window.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType === 'touch') return;
      souris.x = (e.clientX / window.innerWidth) * 2 - 1;
      souris.y = (e.clientY / window.innerHeight) * 2 - 1;
      const haut = enHaut();
      if (haut) {
        const pres = monde === 'agence' ? souris.x : -souris.x;
        etats.variable('--pres', Math.max(0, Math.min(1, (pres + 0.5) / 0.66)).toFixed(3));
      }
      const but =
        !haut || saisie || !scene.contains(e.target) || surTexte(e)
          ? null
          : souris.x > 0.16
            ? 'saas'
            : souris.x < -0.16
              ? 'agence'
              : null;
      if (!but || but === monde) {
        window.clearTimeout(attente);
        attente = 0;
      } else if (!attente)
        attente = window.setTimeout(() => {
          attente = 0;
          if (enHaut()) choisir(but, 'survol');
        }, 140);
    },
    ecoute,
  );
  window.addEventListener(
    'keydown',
    (e) => {
      if (!enHaut() || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (e.target.closest?.('input,textarea,select,[contenteditable]')) return;
      if (e.key === 'ArrowRight') choisir('saas');
      if (e.key === 'ArrowLeft') choisir('agence');
    },
    ecoute,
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
        y = t.clientY - doigt[1];
      doigt = null;
      if (Math.abs(x) > 60 && Math.abs(y) < 45) choisir(x < 0 ? 'saas' : 'agence');
    },
    { ...ecoute, passive: true },
  );

  inertes();
  poser();
  return {
    S,
    souris,
    monde: () => monde,
    saisie: () => saisie,
    tenir: (v) => {
      saisie = v;
    },
    enHaut,
    choisir,
    passer,
    poser,
    inertes,
    /** La 3D est prête (ou coupée : null) : la bascule s'appuie dessus. */
    brancher: (m) => {
      moteur = m;
    },
    detruire() {
      arret.abort();
      window.clearTimeout(attente);
      retard?.kill();
      gsap.killTweensOf(S);
    },
  };
}
