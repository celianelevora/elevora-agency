'use client';

/**
 * Le passage d'un métier à l'autre : la matière du métier choisi part de sa case, grandit jusqu'à remplir l'écran, la page
 * change dessous, et le décor de la nouvelle page prend la suite au même instant (decors/temps.ts). Posé dans la mise en
 * page des Métiers, il survit au changement de page. Tout lien `a[data-metier]`, au clic simple.
 * Jamais d'écran bloqué : quatre secondes au plus. Réduire les animations : fondu de 150 ms. Sans script : liens ordinaires.
 */
import { useEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { gsap, preparerGsap, reduit } from '@/lib/mouvement';
import { figerDefilement } from '@/components/mouvement/passage-registre';
import { econome } from '@/components/produit/decors/rythme';
import { commencer } from '@/components/produit/decors/temps';
import '@/components/produit/decors/decors.css';

type Moteur = NonNullable<ReturnType<typeof import('@/components/produit/decors/moteur').creerDecor>>;

export default function PassageMetier() {
  const zone = useRef<HTMLDivElement>(null);
  const toile = useRef<HTMLCanvasElement>(null);
  const chemin = usePathname();
  const router = useRouter();
  const suite = useRef<{ cible: string; finir: () => void } | null>(null);

  useEffect(() => {
    const el = zone.current!, cv = toile.current!;
    let moteur: Moteur | null = null, demande: Promise<Moteur | null> | null = null, occupe = false, boucle = 0, limite = 0, vivant = true;
    preparerGsap();
    const ouvrir = () => (demande ??= econome() || typeof WebGL2RenderingContext === 'undefined' ? Promise.resolve(null)
      : Promise.all([import('@/components/produit/decors/moteur'), import('@/components/produit/decors/scenes-metiers')]).then(([m, s]) => (vivant ? (moteur = m.creerDecor(cv, s.SCENES_METIERS)) : null)));
    const lienDe = (e: Event) => (e.target as Element | null)?.closest?.<HTMLAnchorElement>('a[data-metier]') ?? null;

    const repos = () => {
      cancelAnimationFrame(boucle);
      window.clearTimeout(limite);
      gsap.killTweensOf(el);
      el.className = 'pmt';
      el.removeAttribute('style');
      suite.current = null;
      occupe = false;
    };
    const partir = (lien: HTMLAnchorElement) => {
      occupe = true;
      figerDefilement(); // la case mesurée ci-dessous ne bouge plus
      const scene = lien.dataset.metier!, url = new URL(lien.href), calme = reduit();
      const haut = Math.max(0, document.querySelector('header')?.getBoundingClientRect().bottom ?? 0), L = window.innerWidth, H = window.innerHeight - haut;
      const b = lien.getBoundingClientRect(), r = { x: b.left, y: b.top - haut, w: b.width, h: b.height, voile: 0 }, plein = { x: 0, y: 0, w: L, h: H, voile: 1 };
      if (calme) Object.assign(r, plein);
      const temps = commencer(scene), k = Math.min(window.devicePixelRatio || 1, 2, 2752 / L);
      cv.width = Math.round(L * k);
      cv.height = Math.round(H * k);
      el.className = `pmt decor--${scene}`;
      el.style.top = `${haut}px`;
      const poser = () => {
        el.style.clipPath = `inset(${Math.max(0, r.y)}px ${Math.max(0, L - r.x - r.w)}px ${Math.max(0, H - r.y - r.h)}px ${Math.max(0, r.x)}px)`;
        if (moteur?.pret(scene)) { moteur.peindre([{ scene, x: r.x * k, y: r.y * k, w: r.w * k, h: r.h * k, voile: r.voile }], calme ? 30 : temps()); el.classList.add('pmt--peint'); }
      };
      const tourner = () => { poser(); boucle = requestAnimationFrame(tourner); };
      void ouvrir().then((m) => m?.charger(scene));
      tourner();
      el.classList.add('est-la');
      const finir = () => {
        // la page est là : on attend que son propre décor soit peint, puis on s'efface
        let fait = false;
        const partirDessous = () => { if (fait) return; fait = true; window.removeEventListener('decor-pret', pret); gsap.to(el, { opacity: 0, duration: calme ? 0.15 : 0.4, ease: 'power1.inOut', onComplete: repos }); };
        const pret = (e: Event) => { if ((e as CustomEvent).detail === scene) requestAnimationFrame(() => requestAnimationFrame(partirDessous)); };
        window.addEventListener('decor-pret', pret);
        window.setTimeout(partirDessous, 1100);
      };
      suite.current = { cible: url.pathname, finir };
      const aller = () => { router.push(url.pathname + url.search + url.hash); limite = window.setTimeout(repos, 4000); };
      if (calme) gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.15, ease: 'none', onComplete: aller });
      else gsap.to(r, { ...plein, duration: 0.85, ease: 'power3.inOut', onComplete: aller });
    };
    const clic = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const lien = lienDe(e);
      if (!lien || (lien.target && lien.target !== '_self') || new URL(lien.href).pathname === window.location.pathname) return;
      e.preventDefault();
      if (!occupe) partir(lien);
    };
    const intention = (e: Event) => {
      const lien = lienDe(e);
      if (!lien) return;
      try { router.prefetch(new URL(lien.href).pathname); } catch { /* préchargement facultatif */ }
      void ouvrir().then((m) => m?.charger(lien.dataset.metier!));
    };
    const cache = (e: PageTransitionEvent) => { if (e.persisted) repos(); };
    document.addEventListener('click', clic, true);
    document.addEventListener('pointerover', intention, { passive: true });
    document.addEventListener('focusin', intention);
    window.addEventListener('pageshow', cache);
    return () => {
      vivant = false;
      repos();
      document.removeEventListener('click', clic, true);
      document.removeEventListener('pointerover', intention);
      document.removeEventListener('focusin', intention);
      window.removeEventListener('pageshow', cache);
      moteur?.detruire();
    };
  }, [router]);

  useEffect(() => {
    const s = suite.current;
    if (s && s.cible === chemin) s.finir();
  }, [chemin]);

  return <div ref={zone} className="pmt" aria-hidden="true"><canvas ref={toile} /></div>;
}
