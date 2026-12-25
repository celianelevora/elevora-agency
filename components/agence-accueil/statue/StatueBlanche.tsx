'use client';

/**
 * La statue blanche des questions, en vrai volume : un maillage tiré d'une carte de profondeur (scripts/statue/relief.mjs),
 * des lumières rose et bleue qui tournent lentement et suivent un peu la souris. Au repos, l'image d'origine.
 * Sans 3D, en économie de données ou en mouvement réduit, l'image fixe reste.
 */
import { useRef } from 'react';
import { calme, sansRelief, useApproche } from '../outils';

const IMAGE = '/agence/statue-blanche.webp';

export default function StatueBlanche() {
  const ref = useRef<HTMLDivElement>(null);

  useApproche(ref, async (cadre) => {
    if (calme() || sansRelief()) return;
    const { creerStatueBlanche } = await import('./scene');
    return creerStatueBlanche(cadre);
  });

  return (
    <div className="ga-statue" ref={ref} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={IMAGE} width={760} height={2000} alt="" loading="lazy" decoding="async" draggable={false} />
    </div>
  );
}
