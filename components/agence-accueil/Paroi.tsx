'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { calme, sansRelief, useApproche } from './outils';
import { reveillerCarte } from '../accueil/moteur/reveil';

/** Une paroi de marbre (24/12/2026) : les titres `data-grave` de `children` y sont creusés (moteur/gravure.js). */
export default function Paroi({ children, className = '', id, titre, balise: Balise = 'section', inscription, ton }: { children: ReactNode; className?: string; id?: string; titre?: string; balise?: 'section' | 'div'; inscription?: string; ton?: 'dore' }) {
  const section = useRef<HTMLElement & HTMLDivElement>(null);
  const hote = useRef<HTMLDivElement>(null);
  // un texte gravé qui change (le socle) se regrave sans refaire la pierre
  const paroi = useRef<{ detruire: () => void; graver: () => Promise<void> } | null>(null);
  useEffect(() => {
    void paroi.current?.graver();
  }, [inscription]);
  useApproche(section, async (el) => {
    if (sansRelief()) return;
    const { poserParoi } = await import('./moteur/gravure');
    await reveillerCarte();
    if (!hote.current) return;
    const p = (paroi.current = await poserParoi({
      section: el,
      hote: hote.current,
      suivre: !calme(),
      dore: ton === 'dore',
      joints: () => {
        const o = el.getBoundingClientRect().top;
        return [...el.querySelectorAll<HTMLElement>('[data-joint]')].map((e) => Math.round(e.getBoundingClientRect().top - o));
      },
      surPret: () => el.classList.add('est-gravee'),
      surPerte: () => el.classList.remove('est-gravee'),
    }));
    return () => {
      el.classList.remove('est-gravee');
      paroi.current = null;
      p?.detruire();
    };
  });
  return (
    <Balise ref={section} id={id} className={`ga-paroi ${className}`} aria-labelledby={titre}>
      <div className="ga-paroi__pierre" ref={hote} aria-hidden="true" />
      {children}
    </Balise>
  );
}
