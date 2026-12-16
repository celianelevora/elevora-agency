'use client';

/**
 * Le mouvement du seuil (components/seuil/Seuil.tsx). Ne rend rien : il anime le seuil déjà présent
 * dans le HTML. Les états de départ sont posés ici, jamais dans le CSS : sans JavaScript tout est visible.
 *
 * 1. Entrée de scène (après le préchargeur) : la lumière monte sur la statue, la coupe se trace du haut
 *    vers le bas, l'interface s'ouvre depuis la coupe, ses tracés et ses deux fragments se posent, puis
 *    les deux portes. Version courte si le seuil a déjà été vu pendant la visite.
 * 2. Respiration : le survol (souris) ou le focus clavier d'une porte fait gagner un peu de place à sa
 *    moitié, l'autre se retire. Au toucher, la moitié touchée respire avant le départ.
 * 3. Départ : la moitié choisie gagne tout l'écran, puis le passage enchaîne vers l'autre monde (ou,
 *    sur l'accueil, la page descend vers l'ouverture de l'agence).
 * 4. Fond vivant : un halo qui respire sur la matière, un balayage lent sur l'interface ; à l'arrêt
 *    dès que le seuil sort de l'écran.
 */
import { useLayoutEffect, useRef } from 'react';
import { COURBE, DECALAGE, DUREE, apresPreloader, gsap, pointeurPrecis, preparerGsap, reduit } from '@/lib/mouvement';
import { definirPrelude, lireUnivers, memoriserUnivers, type Univers } from '@/components/mouvement/passage-registre';

const VU = 'elevora-seuil-vu';
/** Position de la coupe (en % de la largeur) : au repos, et quand une moitié respire. */
const COUPE = { repos: 50, dernier: 4, respire: 7 } as const;

export default function SeuilMouvement({ accueil }: { accueil: boolean }) {
  const ancre = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const seuil = ancre.current?.closest<HTMLElement>('.seuil');
    if (!seuil) return;
    preparerGsap();
    const q = <T extends Element = HTMLElement>(s: string) => Array.from(seuil.querySelectorAll<T>(s));
    const un = <T extends Element = HTMLElement>(s: string) => seuil.querySelector<T>(s)!;
    const scene = un('.seuil__scene');
    const matiere = un('.seuil__matiere');
    const interf = un('.seuil__interface');
    const statueM = un('.seuil__matiere .seuil__cadre');
    const statueI = un('.seuil__interface .seuil__cadre');
    const coupe = un('.seuil__coupe'); // porte la position (translation)
    const trait = un('.seuil__coupe-trait'); // le trait lui-même (se trace, s'efface)
    const halo = un('.seuil__halo');
    const voile = un('.seuil__voile');
    const balayage = un('.seuil__balayage');
    const traces = q<SVGGeometryElement>('.seuil__trace');
    const cartes = q('.seuil__carte');
    const compteur = seuil.querySelector<HTMLElement>('[data-compte]');
    const tete = q('.seuil__tete > *');
    const portes = { agence: un('[data-porte="agence"]'), produit: un('[data-porte="produit"]') };
    const lienDe = (u: Univers) => portes[u].querySelector<HTMLAnchorElement>('a')!;
    const piecesDe = (u: Univers) => [
      portes[u].querySelector('.seuil__entete'),
      portes[u].querySelector('.seuil__ligne > span'),
      portes[u].querySelector('.seuil__phrase'),
      portes[u].querySelector('.seuil__bouton'),
    ].filter(Boolean) as HTMLElement[];
    const pile = () => window.matchMedia('(max-width: 767px)').matches; // téléphone : portes empilées
    const doux = reduit();
    // Dernier monde choisi : déjà posé sur <html> au premier affichage (app/layout.tsx) ; relu ici pour
    // un retour sur l'accueil sans rechargement (navigation interne).
    const dernier = lireUnivers();
    const coupeRepos = COUPE.repos + (dernier === 'agence' ? COUPE.dernier : dernier === 'produit' ? -COUPE.dernier : 0);

    let vivant = true; // faux après démontage : une promesse en retard ne relance rien
    let occupe = false; // un départ est en cours : plus de respiration
    let entreeEnCours = false; // l'entrée de scène se joue : la respiration attend
    let entree: gsap.core.Timeline | null = null;
    const ctx = gsap.context(() => {
      /* ---------- la coupe : une seule valeur pilote la découpe, le trait et la parallaxe ---------- */
      // v : position de la coupe (%) ; ouv : ouverture de l'interface depuis la coupe (0 fermée, 1 ouverte).
      const coupeObj = { v: coupeRepos, ouv: 1 };
      const poserCoupe = () => {
        const { v, ouv } = coupeObj;
        interf.style.clipPath = `inset(0 ${((100 - v) * (1 - ouv)).toFixed(3)}% 0 ${v.toFixed(3)}%)`;
        coupe.style.transform = `translate3d(${v.toFixed(3)}%, 0, 0)`;
      };
      poserCoupe();
      const versCoupe = (v: number, duree: number = DUREE.ample, ease: string = COURBE.entree) =>
        gsap.to(coupeObj, { v, duration: duree, ease, overwrite: 'auto', onUpdate: poserCoupe });

      /* ---------- fond vivant (arrêté hors écran et en mode réduit) ---------- */
      const ambiance = gsap.timeline({ paused: true, repeat: -1 });
      if (!doux) {
        ambiance
          .to(halo, { opacity: 1, duration: 4.5, ease: COURBE.souffle, yoyo: true, repeat: 1 }, 0)
          .fromTo(balayage, { yPercent: -100 }, { yPercent: 900, duration: 6, ease: 'none' }, 1.5);
      }
      const html = document.documentElement;
      const io = new IntersectionObserver(([e]) => {
        if (e.isIntersecting && !entreeEnCours) ambiance.play(); else ambiance.pause();
        // Tant que le seuil occupe l'écran, les repères de l'accueil (fil des chiffres romains) s'effacent.
        if (accueil) { if (e.intersectionRatio > 0.4) html.dataset.seuil = 'visible'; else delete html.dataset.seuil; }
      }, { threshold: [0, 0.4, 0.41] });

      /* ---------- 1. entrée de scène ---------- */
      const dejaVu = (() => { try { return sessionStorage.getItem(VU) === '1'; } catch { return false; } })();
      const visible = seuil.getBoundingClientRect().bottom > 0 && seuil.getBoundingClientRect().top < window.innerHeight;
      const toutesPieces = [...tete, ...piecesDe('agence'), ...piecesDe('produit')];

      if (visible && doux) {
        gsap.set([scene, ...toutesPieces], { autoAlpha: 0 });
        const fondu = gsap.to([scene, ...toutesPieces], { autoAlpha: 1, duration: DUREE.reduit, ease: 'none', paused: true });
        apresPreloader().then(() => { if (vivant) fondu.play(); });
      } else if (visible) {
        const longs = traces.map((t) => (typeof t.getTotalLength === 'function' ? t.getTotalLength() : 0));
        gsap.set(statueM, { autoAlpha: 0, scale: 1.08 });
        gsap.set(trait, { scaleY: 0 });
        coupeObj.v = coupeRepos;
        coupeObj.ouv = 0;
        poserCoupe();
        entreeEnCours = true;
        gsap.set(statueI, { x: -28 });
        traces.forEach((t, i) => gsap.set(t, { strokeDasharray: longs[i] + 1, strokeDashoffset: longs[i] + 1 }));
        gsap.set(cartes, { autoAlpha: 0, y: 16 });
        gsap.set(tete, { autoAlpha: 0, y: 12 });
        gsap.set(piecesDe('agence').concat(piecesDe('produit')), { autoAlpha: 0, y: 18 });
        gsap.set(seuil.querySelectorAll('.seuil__ligne > span'), { autoAlpha: 1, yPercent: 105, y: 0 });

        const k = dejaVu ? 0.55 : 1; // version courte : même écriture, plus serrée
        const tl = gsap.timeline({ paused: true, defaults: { ease: COURBE.entree } });
        entree = tl;
        // Réglage image par image (?mouvement-debug, voir lib/mouvement.ts) : l'entrée est exposée.
        if ('gsap' in window) (window as unknown as Record<string, unknown>).__seuilEntree = tl;
        tl.addLabel('lumiere', 0)
          .to(statueM, { autoAlpha: 1, duration: DUREE.scene * k, ease: 'power2.out' }, 'lumiere')
          .to(statueM, { scale: 1, duration: 2.4 * k }, 'lumiere')
          .to(trait, { scaleY: 1, duration: 1.1 * k, ease: COURBE.geste }, 0.35 * k)
          .addLabel('interface', 0.95 * k)
          .to(coupeObj, { ouv: 1, duration: 1.15 * k, ease: COURBE.geste, onUpdate: poserCoupe }, 'interface')
          .to(statueI, { x: 0, duration: 1.4 * k }, 'interface')
          .to(traces, { strokeDashoffset: 0, duration: 1.3 * k, ease: 'power2.inOut', stagger: 0.04 * k }, `interface+=${0.45 * k}`)
          .to(cartes, { autoAlpha: 1, y: 0, duration: DUREE.standard, stagger: DECALAGE.large }, `interface+=${0.7 * k}`)
          .addLabel('portes', 1.25 * k)
          .to(tete, { autoAlpha: 1, y: 0, duration: DUREE.standard }, 'portes')
          .to(piecesDe('agence'), { autoAlpha: 1, y: 0, duration: 0.9, stagger: DECALAGE.standard }, `portes+=${0.1 * k}`)
          .to(portes.agence.querySelector('.seuil__ligne > span'), { yPercent: 0, duration: 1.1 }, '<')
          .to(piecesDe('produit'), { autoAlpha: 1, y: 0, duration: 0.9, stagger: DECALAGE.standard }, `portes+=${0.24 * k}`)
          .to(portes.produit.querySelector('.seuil__ligne > span'), { yPercent: 0, duration: 1.1 }, '<');
        if (compteur) {
          const cible = Number(compteur.dataset.compte) || 0;
          const c = { n: 0 };
          compteur.textContent = '0';
          tl.to(c, { n: cible, duration: 1.2, ease: 'power2.out', onUpdate: () => { compteur.textContent = String(Math.round(c.n)); } }, `interface+=${0.8 * k}`);
        }
        tl.eventCallback('onComplete', () => {
          entreeEnCours = false;
          coupeObj.ouv = 1;
          poserCoupe();
          gsap.set([...traces], { clearProps: 'strokeDasharray,strokeDashoffset' });
          try { sessionStorage.setItem(VU, '1'); } catch { /* rien */ }
          ambiance.play();
        });
        // Le préchargeur s'efface en 0,76 s : la lumière monte quand il est à moitié parti.
        const attente = document.querySelector('.elv-preloader') ? 0.3 : 0;
        apresPreloader().then(() => window.setTimeout(() => { if (vivant) tl.play(); }, attente * 1000));
      }
      io.observe(seuil);

      /* ---------- 2. respiration (survol, focus, toucher) ---------- */
      let actif: Univers | null = null;
      const respirer = (u: Univers | null) => {
        if (occupe || entreeEnCours || u === actif) return;
        actif = u;
        seuil.dataset.respire = u ?? '';
        if (doux) return; // mode réduit : seul le contraste des portes change (CSS, 150 ms)
        const cible = u === 'agence' ? coupeRepos + COUPE.respire : u === 'produit' ? coupeRepos - COUPE.respire : coupeRepos;
        versCoupe(cible, u ? DUREE.ample : 0.8);
        gsap.to(statueM, { scale: u === 'agence' ? 1.03 : 1, duration: 1.4, ease: COURBE.entree, overwrite: 'auto' });
        gsap.to(statueI, { scale: u === 'produit' ? 1.03 : 1, duration: 1.4, ease: COURBE.entree, overwrite: 'auto' });
        gsap.to(cartes, { y: u === 'produit' ? -6 : 0, duration: 1, ease: COURBE.entree, stagger: 0.05, overwrite: 'auto' });
      };
      const moitieSous = (x: number): Univers => (x / seuil.clientWidth * 100 < coupeObj.v ? 'agence' : 'produit');

      const onMove = (e: PointerEvent) => {
        if (e.pointerType !== 'mouse' || !pointeurPrecis() || pile()) return;
        respirer(moitieSous(e.clientX - seuil.getBoundingClientRect().left));
      };
      const onLeave = (e: PointerEvent) => { if (e.pointerType === 'mouse') respirer(null); };
      const onDown = (e: PointerEvent) => {
        if (e.pointerType === 'mouse') return;
        const porte = (e.target as Element).closest<HTMLElement>('[data-porte]');
        if (porte) respirer(porte.dataset.porte as Univers);
      };
      const onFocusIn = (e: FocusEvent) => {
        const porte = (e.target as Element).closest<HTMLElement>('[data-porte]');
        if (porte && (e.target as Element).matches(':focus-visible')) respirer(porte.dataset.porte as Univers);
      };
      const onFocusOut = (e: FocusEvent) => { if (!seuil.contains(e.relatedTarget as Node)) respirer(null); };
      // Cliquer dans une porte, ou (bureau) dans une moitié de la statue = choisir cette porte.
      const onSceneClick = (e: MouseEvent) => {
        const cible = e.target as Element;
        if (cible.closest('a') || e.button !== 0) return;
        const porte = cible.closest<HTMLElement>('[data-porte]');
        if (porte) return void lienDe(porte.dataset.porte as Univers).click();
        if (pile() || !cible.closest('.seuil__scene, .seuil__premier-plan')) return;
        lienDe(moitieSous(e.clientX - seuil.getBoundingClientRect().left)).click();
      };
      seuil.addEventListener('pointermove', onMove);
      seuil.addEventListener('pointerleave', onLeave);
      seuil.addEventListener('pointerdown', onDown);
      seuil.addEventListener('focusin', onFocusIn);
      seuil.addEventListener('focusout', onFocusOut);
      seuil.addEventListener('click', onSceneClick);

      /* ---------- 3. départ ---------- */
      const remplir = (u: Univers) => new Promise<void>((resolve) => {
        if (entree && entree.progress() < 1) entree.progress(1); // choix pendant l'entrée : la scène se pose d'abord
        occupe = true;
        seuil.dataset.respire = u;
        seuil.dataset.depart = u;
        if (doux) return resolve();
        const autres = piecesDe(u === 'agence' ? 'produit' : 'agence');
        const tl = gsap.timeline({ onComplete: resolve });
        tl.to([...autres, ...tete], { autoAlpha: 0, y: -8, duration: DUREE.court, ease: COURBE.sortie, stagger: 0.03 }, 0)
          .add(versCoupe(u === 'agence' ? 100 : 0, 0.95, COURBE.geste), 0.05)
          .to(u === 'agence' ? statueM : statueI, { scale: 1, duration: 0.95, ease: COURBE.geste, overwrite: 'auto' }, 0.05)
          .to(trait, { autoAlpha: 0, duration: DUREE.court }, 0.7)
          .to(piecesDe(u), { autoAlpha: 0, y: -10, duration: DUREE.court, ease: COURBE.sortie, stagger: 0.03 }, 0.55);
        // Vers le produit, le voile de l'interface finit en gris perle plein : le rideau du passage prend le relais sans raccord.
        if (u === 'produit') {
          tl.to([...cartes, seuil.querySelector('.seuil__traces'), seuil.querySelector('.seuil__grille')], { autoAlpha: 0, duration: DUREE.court, ease: COURBE.sortie }, 0.5)
            .to(voile, { opacity: 1, duration: 0.4, ease: 'power1.in' }, 0.6);
        }
      });
      const remettre = () => {
        occupe = false;
        actif = null;
        seuil.dataset.respire = '';
        delete seuil.dataset.depart;
        gsap.killTweensOf([coupeObj, voile, trait, statueM, statueI, ...toutesPieces]);
        coupeObj.v = coupeRepos;
        coupeObj.ouv = 1;
        poserCoupe();
        gsap.set([voile, trait, statueM, statueI, ...cartes, ...toutesPieces, seuil.querySelector('.seuil__traces'), seuil.querySelector('.seuil__grille')], { clearProps: 'opacity,visibility,transform' });
      };

      // Prélude du passage (navigation vers l'autre page) : la moitié choisie gagne l'écran.
      const retirerPrelude = definirPrelude((vers) => remplir(vers));

      // Accueil : la porte « agence » ne change pas de page, elle descend vers l'ouverture de l'agence.
      const lienAgence = lienDe('agence');
      const onAgence = (e: MouseEvent) => {
        if (!accueil || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        if (occupe) return;
        memoriserUnivers('agence');
        const intro = document.getElementById('intro');
        const y = intro ? intro.getBoundingClientRect().top + window.scrollY : seuil.getBoundingClientRect().bottom + window.scrollY;
        const html = document.documentElement;
        const descendre = () => {
          const avant = html.style.scrollBehavior;
          html.style.scrollBehavior = 'auto';
          gsap.to(window, {
            scrollTo: { y, autoKill: true }, duration: doux ? 0 : 1.15, ease: COURBE.geste,
            onComplete: () => { html.style.scrollBehavior = avant; remettre(); intro?.querySelector<HTMLElement>('a[href]')?.focus({ preventScroll: true }); },
            onInterrupt: () => { html.style.scrollBehavior = avant; remettre(); },
          });
        };
        remplir('agence').then(descendre);
      };
      lienAgence.addEventListener('click', onAgence);

      // Retour par le cache du navigateur : seuil remis au repos.
      const onPageShow = (e: PageTransitionEvent) => { if (e.persisted) remettre(); };
      window.addEventListener('pageshow', onPageShow);

      return () => {
        retirerPrelude();
        io.disconnect();
        delete html.dataset.seuil;
        seuil.removeEventListener('pointermove', onMove);
        seuil.removeEventListener('pointerleave', onLeave);
        seuil.removeEventListener('pointerdown', onDown);
        seuil.removeEventListener('focusin', onFocusIn);
        seuil.removeEventListener('focusout', onFocusOut);
        seuil.removeEventListener('click', onSceneClick);
        lienAgence.removeEventListener('click', onAgence);
        window.removeEventListener('pageshow', onPageShow);
      };
    }, seuil);

    return () => {
      vivant = false;
      ctx.revert();
      const interfEl = seuil.querySelector<HTMLElement>('.seuil__interface');
      const coupeEl = seuil.querySelector<HTMLElement>('.seuil__coupe');
      if (interfEl) interfEl.style.clipPath = '';
      if (coupeEl) coupeEl.style.transform = '';
    };
  }, [accueil]);

  return <span ref={ancre} hidden />;
}
