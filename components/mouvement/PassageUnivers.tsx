'use client';

/**
 * LE PASSAGE d'un univers à l'autre : un balayage vers le haut (retour de Célian du 23/12/2026).
 *
 * Un grand pan aux bords obliques monte du bas de l'écran, couvre tout, la page change et revient en haut
 * dessous, puis il s'en va par le haut et découvre l'autre site. Une seule direction, 900 ms au plus hors
 * chargement, jamais de remontée visible du défilement. Même geste dans les deux sens.
 *
 * Déclenchement : tout lien `a[data-passage="agence|produit"]` (commutateur, portes du seuil), au clic
 * simple ; Ctrl, Maj, clic milieu, nouvel onglet gardent le comportement normal du navigateur. L'accueil à deux
 * univers l'emprunte aussi quand on n'est pas en haut de page (passage-registre.ts, `obtenirBalayage`).
 * Retour et avance du navigateur entre les deux univers : même balayage, la hauteur de lecture est rendue dessous.
 *
 * Sûreté (jamais d'écran bloqué) : limite de 4 s entre le changement de page demandé et l'ouverture,
 * remise à zéro au retour depuis le cache du navigateur, aucun blocage des clics hors transition.
 * « Réduire les animations » : fondu de 150 ms, sans déplacement. Sans JavaScript : liens ordinaires.
 */
import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { NOM_PRODUIT } from '@/lib/produit';
import { STATUE_SEUIL } from '@/lib/fonds';
import { DUREE, gsap, preparerGsap, reduit, ScrollTrigger } from '@/lib/mouvement';
import { couvert, definirBalayage, estAccueil, figerDefilement, marquerArrivee, memoriserUnivers, obtenirPrelude, universDe, type Univers } from './passage-registre';
import './mouvement.css';
import './passage.css';

/** Durées du balayage, en secondes : couvrir, laisser la page se poser, découvrir (total : 0,68 s, plus le temps de poser la page dessous). */
const COUVRIR = 0.33;
const POSER = 0;
const DECOUVRIR = 0.35;
const LIMITE_MS = 4000;

type Phase = 'repos' | 'couverture' | 'attente' | 'revelation';

/** Une page remontée ou rendue à sa hauteur, d'un coup (elle est couverte). */
function allerA(y: number) {
  window.scrollTo({ top: y, behavior: 'instant' });
}
/** Le défilement rendu par le navigateur au retour : le sien, ou le nôtre (`manual`) quand le balayage doit d'abord couvrir. */
function defilement(mode: ScrollRestoration) {
  try {
    window.history.scrollRestoration = mode;
    ScrollTrigger.clearScrollMemory(mode); // sinon ScrollTrigger remet l'ancien réglage à son prochain calcul
  } catch {
    /* navigateur sans ce réglage : le sien reste */
  }
}

export default function PassageUnivers() {
  const pathname = usePathname();
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement>(null);
  const etat = useRef<{ phase: Phase; vers: Univers; cible: string; retour: false | 'passage' | 'navigateur'; limite: number; tl: gsap.core.Timeline | null }>({
    phase: 'repos', vers: 'produit', cible: '', retour: false, limite: 0, tl: null,
  });
  const cheminPrecedent = useRef<string | null>(null);
  /** Hauteur de lecture de chaque page quittée par un passage. */
  const hauteurs = useRef(new Map<string, number>());

  const pieces = useCallback(() => {
    const root = rootRef.current!;
    return { root, pans: Array.from(root.querySelectorAll<HTMLElement>('.passage__pan')), titre: root.querySelector<HTMLElement>('.passage__titre')! };
  }, []);

  /** Remet le rideau au repos : invisible, sans effet sur les clics. */
  const repos = useCallback(() => {
    const e = etat.current;
    e.tl?.kill();
    e.tl = null;
    e.phase = 'repos';
    e.retour = false;
    window.clearTimeout(e.limite);
    document.documentElement.removeAttribute('data-passage');
    const root = rootRef.current;
    if (!root) return;
    root.dataset.etat = 'repos';
    const { pans, titre } = pieces();
    gsap.set([...pans, titre], { clearProps: 'transform' });
    gsap.set(root, { clearProps: 'opacity,visibility' });
  }, [pieces]);

  const preparer = useCallback((vers: Univers) => {
    const p = pieces();
    p.root.dataset.vers = vers;
    p.root.dataset.etat = 'actif';
    document.documentElement.setAttribute('data-passage', vers);
    return p;
  }, [pieces]);

  /** Pose le pan fermé, sans mouvement (après le prélude du seuil, ou quand le navigateur a déjà bougé la page). */
  const fermerInstantane = useCallback((vers: Univers) => {
    const { pans, titre } = preparer(vers);
    gsap.set(pans, { yPercent: 0 });
    gsap.set(titre, { yPercent: 0 });
  }, [preparer]);

  /** Le pan monte et couvre l'écran. */
  const fermer = useCallback((vers: Univers) => new Promise<void>((resolve) => {
    const { root, pans, titre } = preparer(vers);
    const tl = gsap.timeline({ onComplete: resolve });
    etat.current.tl = tl;
    if (reduit()) {
      gsap.set([...pans, titre], { yPercent: 0 });
      tl.fromTo(root, { autoAlpha: 0 }, { autoAlpha: 1, duration: DUREE.reduit, ease: 'none' });
      return;
    }
    tl.fromTo(pans, { yPercent: 101 }, { yPercent: 0, duration: COUVRIR - 0.06, ease: 'power2.inOut', stagger: 0.06 })
      .fromTo(titre, { yPercent: 118 }, { yPercent: 0, duration: COUVRIR, ease: 'power3.out' }, 0.16);
  }), [preparer]);

  /** Le pan repart vers le haut et découvre la page, puis se range. */
  const ouvrir = useCallback(() => {
    const e = etat.current;
    e.phase = 'revelation';
    window.clearTimeout(e.limite);
    const { root, pans, titre } = pieces();
    e.tl?.kill();
    const tl = gsap.timeline({ onComplete: repos });
    e.tl = tl;
    if (reduit()) {
      tl.to(root, { autoAlpha: 0, duration: DUREE.reduit, ease: 'none' });
      return;
    }
    // le second pan mène : sa lisière claire suit et ferme la marche
    tl.to(titre, { yPercent: -118, duration: DECOUVRIR * 0.7, ease: 'power2.in' }, 0)
      .to([...pans].reverse(), { yPercent: -101, duration: DECOUVRIR - 0.06, ease: 'power2.inOut', stagger: 0.06 }, 0);
  }, [pieces, repos]);

  /** Découvre après deux images : la nouvelle page est peinte sous le pan. */
  const ouvrirBientot = useCallback(() => {
    requestAnimationFrame(() => requestAnimationFrame(() => {
      window.setTimeout(() => {
        if (etat.current.phase === 'attente') ouvrir();
      }, POSER * 1000);
    }));
  }, [ouvrir]);

  /** La page quittée : on retient où en était la lecture, le retour du navigateur la rendra sous le pan. */
  const quitter = useCallback(() => {
    hauteurs.current.set(window.location.pathname, window.scrollY);
    defilement('manual');
  }, []);

  const attendre = useCallback(() => {
    const e = etat.current;
    e.phase = 'attente';
    e.limite = window.setTimeout(() => {
      if (etat.current.phase === 'attente') ouvrir();
    }, LIMITE_MS);
  }, [ouvrir]);

  /* ---------- lancement depuis un lien ---------- */
  const lancer = useCallback(async (vers: Univers, url: URL) => {
    const e = etat.current;
    e.phase = 'couverture';
    e.vers = vers;
    e.cible = url.pathname;
    figerDefilement();
    // La page d'arrivée se charge pendant que le pan monte : l'attente dessous reste courte.
    try { router.prefetch(url.pathname); } catch { /* préchargement facultatif */ }
    memoriserUnivers(vers);
    const prelude = obtenirPrelude();
    try {
      if (prelude) {
        await prelude(vers);
        fermerInstantane(vers);
      } else {
        await fermer(vers);
      }
    } catch {
      fermerInstantane(vers);
    }
    if (etat.current.phase !== 'couverture') return; // annulé entre-temps (retour navigateur)
    quitter();
    marquerArrivee(true);
    attendre();
    router.push(url.pathname + url.search + url.hash);
  }, [attendre, fermer, fermerInstantane, quitter, router]);

  /** Entre les deux accueils, plus bas que le premier écran : la scène change sous le pan, page en haut. */
  const balayer = useCallback(async (vers: Univers, chemin: string, changer: () => void) => {
    const e = etat.current;
    if (e.phase !== 'repos') return;
    e.phase = 'couverture';
    e.vers = vers;
    e.cible = chemin;
    await fermer(vers);
    if (etat.current.phase !== 'couverture') return;
    quitter();
    allerA(0);
    changer();
    attendre();
    ouvrirBientot();
  }, [attendre, fermer, ouvrirBientot, quitter]);
  useEffect(() => definirBalayage(balayer), [balayer]);

  useEffect(() => {
    preparerGsap();
    const onClick = (ev: MouseEvent) => {
      if (ev.defaultPrevented || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
      const lien = (ev.target as Element | null)?.closest?.('a[data-passage]') as HTMLAnchorElement | null;
      if (!lien) return;
      const vers = lien.dataset.passage;
      if (vers !== 'agence' && vers !== 'produit') return;
      if (lien.target && lien.target !== '_self') return;
      if (lien.hasAttribute('download')) return;
      const url = new URL(lien.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      // Même page (porte « agence » du seuil sur l'accueil) : le seuil s'en charge lui-même.
      if (url.pathname === window.location.pathname) return;
      // Entre les deux accueils, components/accueil/CoquilleAccueil.tsx s'en charge.
      if (estAccueil(url.pathname) && estAccueil(window.location.pathname)) return;
      ev.preventDefault(); // le lien de Next voit l'évènement déjà traité et ne navigue pas lui-même
      if (etat.current.phase !== 'repos') return; // double clic pendant un passage : ignoré
      lancer(vers, url);
    };
    // Retour depuis le cache du navigateur (page figée en plein passage) : rideau levé.
    const onPageShow = (ev: PageTransitionEvent) => { if (ev.persisted) repos(); };

    // Retour et avance du navigateur d'un univers à l'autre : on couvre d'abord, Next change la page ensuite.
    let rejeu = false;
    const onPop = async (ev: PopStateEvent) => {
      if (rejeu) return;
      const e = etat.current;
      const ancien = cheminPrecedent.current;
      const nouveau = window.location.pathname;
      if (!ancien || ancien === nouveau || e.phase !== 'repos') return;
      const vers = universDe(nouveau);
      if (vers === 'seuil' || universDe(ancien) === 'seuil' || universDe(ancien) === vers) return;
      const bas = window.innerHeight * 0.06;
      if (estAccueil(ancien) && estAccueil(nouveau) && window.scrollY < bas && (hauteurs.current.get(nouveau) ?? 0) < bas) return; // la scène bascule
      ev.stopImmediatePropagation();
      e.phase = 'couverture';
      e.vers = vers;
      e.cible = nouveau;
      // Page quittée par un lien ordinaire : le navigateur rend lui-même sa hauteur, on n'y touche pas.
      e.retour = window.history.scrollRestoration === 'manual' ? 'passage' : 'navigateur';
      hauteurs.current.set(ancien, window.scrollY);
      memoriserUnivers(vers);
      if (e.retour === 'passage') await fermer(vers);
      else fermerInstantane(vers); // le navigateur a déjà bougé la page : on la couvre tout de suite
      if (etat.current.phase !== 'couverture') return;
      marquerArrivee(true);
      attendre();
      rejeu = true;
      window.dispatchEvent(new PopStateEvent('popstate', { state: window.history.state }));
      rejeu = false;
    };
    document.addEventListener('click', onClick, true);
    window.addEventListener('pageshow', onPageShow);
    window.addEventListener('popstate', onPop, true);

    // La statue du pan de nuit : chargée quand le navigateur est libre (jamais avant l'essentiel),
    // ou dès qu'un lien de passage est survolé, touché ou atteint au clavier.
    let charge = false;
    const charger = () => {
      if (charge) return;
      charge = true;
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => rootRef.current?.style.setProperty('--passage-statue', `url('${STATUE_SEUIL.src}')`);
      img.src = STATUE_SEUIL.src;
    };
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
    const idle = w.requestIdleCallback ? w.requestIdleCallback(charger, { timeout: 2500 }) : window.setTimeout(charger, 2000);
    const intention = (ev: Event) => {
      const lien = (ev.target as Element | null)?.closest?.('a[data-passage]') as HTMLAnchorElement | null;
      if (!lien) return;
      charger();
      try {
        const u = new URL(lien.href, window.location.href);
        if (u.origin === window.location.origin && u.pathname !== window.location.pathname) router.prefetch(u.pathname);
      } catch { /* préchargement facultatif */ }
    };
    document.addEventListener('pointerover', intention, { passive: true });
    document.addEventListener('touchstart', intention, { passive: true });
    document.addEventListener('focusin', intention);

    return () => {
      document.removeEventListener('click', onClick, true);
      window.removeEventListener('pageshow', onPageShow);
      window.removeEventListener('popstate', onPop, true);
      if (!w.requestIdleCallback) window.clearTimeout(idle);
      document.removeEventListener('pointerover', intention);
      document.removeEventListener('touchstart', intention);
      document.removeEventListener('focusin', intention);
    };
  }, [attendre, fermer, fermerInstantane, lancer, repos, router]);

  /* ---------- arrivée sur la nouvelle page ---------- */
  useLayoutEffect(() => {
    const precedent = cheminPrecedent.current;
    cheminPrecedent.current = pathname;
    if (precedent === null || precedent === pathname) return;
    const e = etat.current;
    const nouvel = universDe(pathname);
    // Le dernier univers visité est celui qu'on propose en premier au retour (hors accueil, qui contient les deux).
    if (nouvel !== 'seuil' && (nouvel === 'produit' || pathname !== '/')) memoriserUnivers(nouvel);
    // La nouvelle entrée d'historique reprend le défilement ordinaire du navigateur.
    defilement('auto');
    if (e.phase === 'repos') return;
    if (pathname !== e.cible) {
      if (e.phase !== 'revelation') ouvrir(); // autre lien en plein passage : on lève le rideau proprement
      return;
    }
    if (e.phase !== 'attente') return;
    if (!e.retour && !window.location.hash) allerA(0); // Next ne remonte pas si le début du contenu est déjà à l'écran
    if (e.retour === 'passage') {
      const y = hauteurs.current.get(pathname) ?? 0;
      allerA(y);
      requestAnimationFrame(() => {
        if (couvert()) allerA(y);
      });
    }
    ouvrirBientot();
  }, [pathname, ouvrir, ouvrirBientot]);

  return (
    <div ref={rootRef} className="passage" data-etat="repos" data-vers="produit" aria-hidden="true">
      <span className="passage__pan passage__pan--lisiere" />
      <span className="passage__pan passage__pan--fond">
        <span className="passage__statue" />
        <span className="passage__masque">
          <span className="passage__titre">
            <span className="passage__nom passage__nom--produit">{NOM_PRODUIT}</span>
            <span className="passage__nom passage__nom--agence">L’agence</span>
          </span>
        </span>
      </span>
    </div>
  );
}
