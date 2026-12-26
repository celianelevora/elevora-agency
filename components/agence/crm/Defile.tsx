'use client';

/**
 * CRM/ERP, façade « b » : la scène reste à l'écran (position: sticky, en CSS) et les arguments d'une liste passent l'un
 * après l'autre en pleine lumière. Ici on dit seulement lequel (`--actif`, `data-actif`) ; le mouvement est en CSS.
 * Sans JavaScript, sous 1180 px ou avec « Réduire les animations » : la liste entière, sans rien retenir.
 */
import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { ScrollTrigger, preparerGsap, reduit, suivreHauteur } from '@/lib/mouvement';

export default function Defile({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const scene = ref.current;
    const section = scene?.parentElement;
    if (!scene || !section || reduit()) return;
    preparerGsap();
    suivreHauteur();
    const points = Array.from(scene.querySelectorAll<HTMLElement>('ul > li'));
    let actif = -1;
    const montrer = (n: number) => {
      if (n === actif) return;
      actif = n;
      scene.style.setProperty('--actif', String(n));
      points.forEach((p, i) => p.toggleAttribute('data-actif', i === n));
    };
    montrer(0);
    section.dataset.defile = '';
    const suivi = ScrollTrigger.create({
      trigger: section, start: 'top top', end: () => `+=${Math.max(1, section.offsetHeight - scene.offsetHeight)}`,
      onUpdate: (s) => montrer(Math.min(points.length - 1, Math.floor(s.progress * points.length))),
    });
    ScrollTrigger.refresh();
    return () => {
      suivi.kill();
      delete section.dataset.defile;
      scene.style.removeProperty('--actif');
      points.forEach((p) => p.removeAttribute('data-actif'));
    };
  }, []);

  return <div ref={ref} className={className}>{children}</div>;
}
