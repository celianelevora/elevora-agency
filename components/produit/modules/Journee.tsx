'use client';

/**
 * La journée : le texte défile, la fenêtre reste, son écran change avec l'heure. Le composant ne fait que dire quel
 * moment est à l'écran (data-actif sur la liste, est-la sur le moment) et jouer une fois l'écran qui arrive. Sans script,
 * chaque moment garde son écran à côté de lui (voir la page). « Réduire les animations » : fondus courts.
 */
import { useEffect, useRef, type ReactNode } from 'react';
import { COURBE, ScrollTrigger, gsap, preparerGsap, reduit, suivreHauteur } from '@/lib/mouvement';

export default function Journee({ children, minutes }: { children: ReactNode; minutes: number[] }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const zone = ref.current;
    if (!zone) return;
    preparerGsap();
    suivreHauteur();
    const doux = reduit();
    const moments = Array.from(zone.querySelectorAll<HTMLElement>('.mj__moment'));
    const cadre = zone.querySelector<HTMLElement>('.mj-cadre');
    const liens = Array.from(zone.querySelectorAll<HTMLElement>('.mj-cadre [data-menu]'));
    const heure = zone.querySelector<HTMLElement>('.mj-heure b');
    const aiguilles = { g: zone.querySelector<SVGElement>('.mj-heure .g'), p: zone.querySelector<SVGElement>('.mj-heure .p') };
    const joues = new Set<number>();
    const horloge = { m: minutes[0] ?? 480 };
    zone.classList.add('mj--vive');

    const tourner = () => {
      if (aiguilles.g) aiguilles.g.style.transform = `rotate(${(horloge.m % 60) * 6}deg)`;
      if (aiguilles.p) aiguilles.p.style.transform = `rotate(${(horloge.m / 720) * 360}deg)`;
    };
    tourner();

    const pieces = (i: number, q: string) => gsap.utils.toArray<HTMLElement>(moments[i].querySelectorAll(q));
    const ctx = gsap.context(() => {
      if (doux) return;
      moments.forEach((_, i) => {
        pieces(i, '[data-a]').forEach((el) => gsap.set(el, { opacity: 0, y: 14 }));
        pieces(i, '[data-b]').forEach((el) => gsap.set(el, { scaleY: 0, transformOrigin: '50% 100%' }));
        pieces(i, '[data-c]').forEach((el) => gsap.set(el, { clipPath: 'inset(-10% 100% -10% 0%)' }));
      });
    }, zone);
    const jouer = (i: number) => {
      if (doux || joues.has(i)) return;
      joues.add(i);
      ctx.add(() => {
        for (const el of pieces(i, '[data-a]')) gsap.to(el, { opacity: 1, y: 0, duration: 0.8, ease: COURBE.entree, delay: 0.15 + Number(el.dataset.a), clearProps: 'opacity,transform' });
        for (const el of pieces(i, '[data-b]')) gsap.to(el, { scaleY: 1, duration: 1, ease: COURBE.entree, delay: 0.15 + Number(el.dataset.b), clearProps: 'transform' });
        for (const el of pieces(i, '[data-c]')) gsap.to(el, { clipPath: 'inset(-10% 0% -10% 0%)', duration: 1.1, ease: 'power2.inOut', delay: 0.15 + Number(el.dataset.c), clearProps: 'clipPath' });
      });
    };

    let actif = -1;
    const montrer = (i: number) => {
      if (i === actif) return;
      actif = i;
      moments.forEach((m, k) => m.classList.toggle('est-la', k === i));
      const menu = moments[i].dataset.menu;
      liens.forEach((l) => l.classList.toggle('est-ici', l.dataset.menu === menu));
      if (heure) heure.textContent = moments[i].dataset.heure ?? '';
      gsap.to(horloge, { m: minutes[i], duration: doux ? 0 : 1.2, ease: 'power2.inOut', onUpdate: tourner, overwrite: true });
    };
    montrer(0);

    const large = window.matchMedia('(min-width: 1001px)');
    const declencheurs = moments.map((m, i) =>
      ScrollTrigger.create({ trigger: m.querySelector('.mj__texte'), start: 'top 58%', end: 'bottom 42%', onToggle: (s) => { if (s.isActive && large.matches) { montrer(i); jouer(i); } } }),
    );
    // Au téléphone chaque écran est sous son texte ; au bureau, le premier se joue dès que la fenêtre se montre.
    const vues = new IntersectionObserver((l) => l.forEach((e) => {
      if (!e.isIntersecting) return;
      if (e.target === cadre) return jouer(Math.max(0, actif));
      if (!large.matches) jouer(moments.findIndex((m) => m.contains(e.target)));
    }), { threshold: 0.3 });
    moments.forEach((m) => { const e = m.querySelector('.mj__ecran'); if (e) vues.observe(e); });
    if (cadre) vues.observe(cadre);
    // Un moment sauté (défilement rapide, lien interne) se trouve aussi au recalage.
    const place = () => {
      if (!large.matches) return;
      const milieu = window.innerHeight / 2;
      const i = moments.reduce((b, m, k) => (m.querySelector('.mj__texte')!.getBoundingClientRect().top < milieu ? k : b), 0);
      montrer(i);
      if (moments[i].getBoundingClientRect().top < window.innerHeight) jouer(i);
    };
    ScrollTrigger.addEventListener('scrollEnd', place);
    ScrollTrigger.addEventListener('refresh', place);

    return () => {
      ScrollTrigger.removeEventListener('scrollEnd', place);
      ScrollTrigger.removeEventListener('refresh', place);
      declencheurs.forEach((d) => d.kill());
      vues.disconnect();
      gsap.killTweensOf(horloge);
      ctx.revert();
      zone.classList.remove('mj--vive');
    };
  }, [minutes]);

  return <div className="mj" ref={ref}>{children}</div>;
}
