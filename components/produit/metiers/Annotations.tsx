'use client';

/**
 * Le papier d'un métier et ses repères : au défilement, au survol ou au clavier, le repère lu surligne sa ligne sur le
 * papier. Sans script, les numéros suffisent. Seule une classe change : le surligneur est une transition CSS.
 */
import { useEffect, useRef, type ReactNode } from 'react';

export default function Annotations({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const zone = ref.current;
    if (!zone) return;
    const reperes = Array.from(zone.querySelectorAll<HTMLElement>('[data-repere]'));
    const lignes = Array.from(zone.querySelectorAll<HTMLElement>('.pa-z'));
    const lire = (n: string | undefined) => {
      reperes.forEach((r) => r.classList.toggle('est-lu', r.dataset.repere === n));
      lignes.forEach((l) => l.classList.toggle('est-lu', l.dataset.z === n));
    };
    const vue = new IntersectionObserver((l) => l.forEach((e) => { if (e.isIntersecting) lire((e.target as HTMLElement).dataset.repere); }), { rootMargin: '-46% 0px -46% 0px' });
    const entre = (e: Event) => lire((e.currentTarget as HTMLElement).dataset.repere);
    reperes.forEach((r) => { vue.observe(r); r.addEventListener('pointerenter', entre); r.addEventListener('focusin', entre); });
    return () => { vue.disconnect(); reperes.forEach((r) => { r.removeEventListener('pointerenter', entre); r.removeEventListener('focusin', entre); }); };
  }, []);
  return <div className="pm" ref={ref}>{children}</div>;
}
