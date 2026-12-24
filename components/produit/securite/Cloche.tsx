'use client';

/**
 * La fiche sous sa cloche de verre : deux images calculées à l'avance (scripts/rendu), la fiche sur son socle puis le
 * verre seul. Un seul geste, à l'arrivée : la cloche se soulève et se repose ; au survol elle se soulève un peu. Aucune
 * 3D en direct. Sans script ou en mouvement réduit : les deux images, immobiles.
 */
import { useEffect, useRef } from 'react';
import { apresPreloader, apresRideau, reduit } from '@/lib/mouvement';
import fiche from './cloche-fiche.webp';
import fichePetite from './cloche-fiche-petite.webp';
import verre from './cloche-verre.webp';
import verrePetit from './cloche-verre-petit.webp';

const TAILLES = '(max-width: 1000px) 560px, 46vw';

export default function Cloche() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || reduit() || window.scrollY > 80) return;
    let vivant = true;
    void Promise.all([apresPreloader(), apresRideau()]).then(() => {
      if (vivant) el.classList.add('cv--leve');
    });
    return () => {
      vivant = false;
    };
  }, []);
  return (
    <div className="cv" ref={ref} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={fiche.src} srcSet={`${fichePetite.src} 750w, ${fiche.src} 1500w`} sizes={TAILLES} width={1500} height={1500} alt="" fetchPriority="high" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="cv__verre" src={verre.src} srcSet={`${verrePetit.src} 750w, ${verre.src} 1500w`} sizes={TAILLES} width={1500} height={1500} alt="" />
    </div>
  );
}
