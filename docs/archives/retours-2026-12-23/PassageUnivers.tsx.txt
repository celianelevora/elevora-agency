'use client';

/**
 * LE PASSAGE d'un monde à l'autre (transition signature, 16/12/2026).
 *
 * - Vers le PRODUIT, l'interface tranche la matière : huit colonnes gris perle, tracées comme une
 *   grille d'interface, montent l'une après l'autre, puis repartent vers le haut sur la nouvelle page.
 * - Vers l'AGENCE, la matière revient : trois dalles de nuit portant chacune un morceau de la statue
 *   descendent et se rejoignent (la statue se recompose), puis s'ouvrent vers le bas.
 *
 * Déclenchement : tout lien `a[data-passage="agence|produit"]` (commutateur, portes du seuil), au clic
 * simple ; Ctrl, Maj, clic milieu, nouvel onglet gardent le comportement normal du navigateur.
 * Retour et avance du navigateur entre les deux mondes : le rideau se pose et s'ouvre aussitôt.
 *
 * Sûreté (jamais d'écran bloqué) : limite de 4 s entre le changement de page demandé et l'ouverture,
 * remise à zéro au retour depuis le cache du navigateur, aucun blocage des clics hors transition.
 * « Réduire les animations » : fondu de 150 ms, sans déplacement. Sans JavaScript : liens ordinaires.
 */
import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { NOM_PRODUIT } from '@/lib/produit';
import { STATUE_SEUIL } from '@/lib/fonds';
import { COURBE, DECALAGE, DUREE, gsap, preparerGsap, reduit } from '@/lib/mouvement';
import { estAccueil, memoriserUnivers, obtenirPrelude, universDe, type Univers } from './passage-registre';
import './mouvement.css';
import './passage.css';

const COLONNES = 8;
const DALLES = 3;
const LIMITE_MS = 4000;

type Phase = 'repos' | 'couverture' | 'attente' | 'revelation';

export default function PassageUnivers() {
  const pathname = usePathname();
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement>(null);
  const etat = useRef<{ phase: Phase; vers: Univers; cible: string; limite: number; tl: gsap.core.Timeline | null; finCouverture: number }>({
    phase: 'repos', vers: 'produit', cible: '', limite: 0, tl: null, finCouverture: 0,
  });
  const cheminPrecedent = useRef<string | null>(null);

  /* ---------- éléments ---------- */
  const elements = useCallback(() => {
    const root = rootRef.current!;
    return {
      root,
      // Seulement les pièces affichées (le téléphone en replie une partie) : le rythme reste juste.
      colonnes: Array.from(root.querySelectorAll<HTMLElement>('.passage__colonne')).filter((n) => n.offsetParent !== null),
      dalles: Array.from(root.querySelectorAll<HTMLElement>('.passage__dalle')).filter((n) => n.offsetParent !== null),
      titreProduit: root.querySelector<HTMLElement>('.passage__titre--produit')!,
      titreAgence: root.querySelector<HTMLElement>('.passage__titre--agence')!,
      traits: Array.from(root.querySelectorAll<HTMLElement>('.passage__trait')),
    };
  }, []);

  /** Remet le rideau au repos : invisible, sans effet sur les clics. */
  const repos = useCallback(() => {
    const e = etat.current;
    e.tl?.kill();
    e.tl = null;
    e.phase = 'repos';
    window.clearTimeout(e.limite);
    const root = rootRef.current;
    if (!root) return;
    root.dataset.etat = 'repos';
    document.documentElement.removeAttribute('data-passage');
    const el = elements();
    // Seulement ce que GSAP a posé : les dalles gardent leur variable --i (position de leur morceau de statue).
    gsap.set([...el.colonnes, ...el.dalles, el.titreProduit, el.titreAgence, ...el.traits], { clearProps: 'transform,opacity,visibility' });
    // Le rideau lui-même : seulement l'opacité (son style porte aussi --passage-statue, à garder).
    gsap.set(root, { clearProps: 'opacity,visibility' });
  }, [elements]);

  /** Pose le rideau fermé, sans mouvement (après le prélude du seuil, ou au retour navigateur). */
  const fermerInstantane = useCallback((vers: Univers) => {
    const el = elements();
    el.root.dataset.vers = vers;
    el.root.dataset.etat = 'actif';
    document.documentElement.setAttribute('data-passage', vers);
    gsap.set(vers === 'produit' ? el.colonnes : el.dalles, { yPercent: 0 });
    // Le rideau est posé d'un coup (il prend le relais d'un geste déjà joué) ; seul le titre entre.
    const titre = vers === 'produit' ? el.titreProduit : el.titreAgence;
    if (reduit()) {
      gsap.set(titre, { autoAlpha: 1, y: 0 });
      gsap.set(el.traits, { scaleX: 1 });
    } else {
      gsap.fromTo(titre, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: COURBE.entree });
      gsap.fromTo(el.traits, { scaleX: 0 }, { scaleX: 1, duration: 0.8, ease: COURBE.entree });
    }
  }, [elements]);

  /** Ferme le rideau en mouvement. Résout quand l'écran est couvert. */
  const fermer = useCallback((vers: Univers) => new Promise<void>((resolve) => {
    const el = elements();
    el.root.dataset.vers = vers;
    el.root.dataset.etat = 'actif';
    document.documentElement.setAttribute('data-passage', vers);
    const titre = vers === 'produit' ? el.titreProduit : el.titreAgence;
    const tl = gsap.timeline({ onComplete: resolve });
    etat.current.tl = tl;
    if (reduit()) {
      gsap.set(vers === 'produit' ? el.colonnes : el.dalles, { yPercent: 0 });
      gsap.set(titre, { autoAlpha: 1, y: 0 });
      gsap.set(el.traits, { scaleX: 1 });
      tl.fromTo(el.root, { autoAlpha: 0 }, { autoAlpha: 1, duration: DUREE.reduit, ease: 'none' });
      return;
    }
    if (vers === 'produit') {
      tl.fromTo(el.colonnes, { yPercent: 101 }, { yPercent: 0, duration: 0.78, ease: COURBE.geste, stagger: DECALAGE.serre });
    } else {
      tl.fromTo(el.dalles, { yPercent: -101 }, { yPercent: 0, duration: 0.86, ease: COURBE.geste, stagger: DECALAGE.standard });
    }
    tl.fromTo(titre, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: DUREE.standard, ease: COURBE.entree }, '-=0.28')
      .fromTo(el.traits, { scaleX: 0 }, { scaleX: 1, duration: 0.9, ease: COURBE.entree }, '<');
  }), [elements]);

  /** Ouvre le rideau sur la nouvelle page, puis le remet au repos. */
  const ouvrir = useCallback((vers: Univers) => {
    const e = etat.current;
    e.phase = 'revelation';
    window.clearTimeout(e.limite);
    const el = elements();
    const titre = vers === 'produit' ? el.titreProduit : el.titreAgence;
    e.tl?.kill();
    const tl = gsap.timeline({ onComplete: repos });
    e.tl = tl;
    if (reduit()) {
      tl.to(el.root, { autoAlpha: 0, duration: DUREE.reduit, ease: 'none' });
      return;
    }
    tl.to(titre, { autoAlpha: 0, y: -10, duration: DUREE.court, ease: COURBE.sortie });
    if (vers === 'produit') {
      tl.to(el.colonnes, { yPercent: -101, duration: 0.82, ease: COURBE.geste, stagger: DECALAGE.serre }, '-=0.12');
    } else {
      tl.to(el.dalles, { yPercent: 101, duration: 0.9, ease: COURBE.geste, stagger: { each: DECALAGE.standard, from: 'center' } }, '-=0.12');
    }
  }, [elements, repos]);

  /** Arrivée sur l'accueil par le passage « agence » : on saute le seuil, droit sur l'ouverture de l'agence. */
  const passerLeSeuil = useCallback(() => {
    const seuil = document.getElementById('seuil');
    if (!seuil || !seuil.classList.contains('seuil--accueil')) return;
    const y = seuil.getBoundingClientRect().bottom + window.scrollY;
    const html = document.documentElement;
    const avant = html.style.scrollBehavior;
    html.style.scrollBehavior = 'auto';
    window.scrollTo(0, y);
    html.style.scrollBehavior = avant;
  }, []);

  /** Ouvre après au moins deux images (la nouvelle page est peinte sous le rideau) et un temps de lecture du titre. */
  const ouvrirBientot = useCallback((vers: Univers) => {
    const e = etat.current;
    const attente = Math.max(0, e.finCouverture + 260 - performance.now());
    requestAnimationFrame(() => requestAnimationFrame(() => {
      window.setTimeout(() => {
        if (etat.current.phase !== 'attente') return;
        // Si le routeur a remis la page en haut entre-temps, on repasse le seuil avant d'ouvrir.
        if (vers === 'agence' && window.location.pathname === '/' && etat.current.cible === '/') passerLeSeuil();
        ouvrir(vers);
      }, attente);
    }));
  }, [ouvrir, passerLeSeuil]);

  /* ---------- lancement depuis un lien ---------- */
  const lancer = useCallback(async (vers: Univers, url: URL) => {
    const e = etat.current;
    e.phase = 'couverture';
    e.vers = vers;
    e.cible = url.pathname;
    // La page d'arrivée se charge pendant que le rideau se ferme : l'attente sous le rideau reste courte.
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
    e.phase = 'attente';
    e.finCouverture = performance.now();
    e.limite = window.setTimeout(() => {
      if (etat.current.phase === 'attente') ouvrir(vers);
    }, LIMITE_MS);
    router.push(url.pathname + url.search + url.hash);
  }, [fermer, fermerInstantane, ouvrir, router]);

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
      // Entre les deux accueils, la scène bascule sous les yeux : components/accueil/CoquilleAccueil.tsx s'en charge.
      if (estAccueil(url.pathname) && estAccueil(window.location.pathname)) return;
      ev.preventDefault(); // le lien de Next voit l'évènement déjà traité et ne navigue pas lui-même
      if (etat.current.phase !== 'repos') return; // double clic pendant un passage : ignoré
      lancer(vers, url);
    };
    // Retour depuis le cache du navigateur (page figée en plein passage) : rideau levé.
    const onPageShow = (ev: PageTransitionEvent) => { if (ev.persisted) repos(); };
    document.addEventListener('click', onClick, true);
    window.addEventListener('pageshow', onPageShow);

    // La statue du rideau « matière » : chargée quand le navigateur est libre (jamais avant l'essentiel),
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
      if (!w.requestIdleCallback) window.clearTimeout(idle);
      document.removeEventListener('pointerover', intention);
      document.removeEventListener('touchstart', intention);
      document.removeEventListener('focusin', intention);
    };
  }, [lancer, repos, router]);

  /* ---------- arrivée sur la nouvelle page (ou retour navigateur) ---------- */
  useLayoutEffect(() => {
    const precedent = cheminPrecedent.current;
    cheminPrecedent.current = pathname;
    if (precedent === null || precedent === pathname) return;
    const e = etat.current;
    const nouvel = universDe(pathname);
    if (nouvel !== 'seuil') {
      // Le dernier monde visité est celui qu'on propose en premier au retour (hors accueil, qui contient les deux).
      if (nouvel === 'produit' || pathname !== '/') memoriserUnivers(nouvel);
    }

    if (e.phase === 'attente' && pathname === e.cible) {
      if (e.vers === 'agence' && pathname === '/') passerLeSeuil();
      ouvrirBientot(e.vers);
      return;
    }
    if (e.phase !== 'repos') {
      // Navigation imprévue en plein passage (retour navigateur, autre lien) : on lève le rideau proprement.
      ouvrir(e.vers);
      return;
    }
    // Retour / avance du navigateur d'un monde à l'autre : le rideau se pose avant la peinture, puis s'ouvre.
    const ancien = universDe(precedent);
    if (ancien === 'seuil' || nouvel === 'seuil' || ancien === nouvel) return;
    if (estAccueil(precedent) && estAccueil(pathname)) return;
    e.phase = 'attente';
    e.vers = nouvel;
    e.cible = ''; // retour navigateur : la position de défilement rendue par le navigateur est gardée
    e.finCouverture = performance.now() - 120;
    fermerInstantane(nouvel);
    e.limite = window.setTimeout(() => { if (etat.current.phase === 'attente') ouvrir(nouvel); }, LIMITE_MS);
    ouvrirBientot(nouvel);
  }, [pathname, fermerInstantane, ouvrir, ouvrirBientot, passerLeSeuil]);

  return (
    <div ref={rootRef} className="passage" data-etat="repos" data-vers="produit" aria-hidden="true">
      <div className="passage__colonnes">
        {Array.from({ length: COLONNES }, (_, i) => (
          <span key={i} className="passage__colonne" />
        ))}
      </div>
      <div className="passage__dalles">
        {Array.from({ length: DALLES }, (_, i) => (
          <span key={i} className="passage__dalle" style={{ '--i': i } as React.CSSProperties}>
            <span className="passage__statue" />
          </span>
        ))}
      </div>
      <p className="passage__titre passage__titre--produit">
        <span>{NOM_PRODUIT}</span>
        <span className="passage__trait" />
      </p>
      <p className="passage__titre passage__titre--agence">
        <span>L’agence</span>
        <span className="passage__trait" />
      </p>
    </div>
  );
}
