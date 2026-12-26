/**
 * La loggia de Contact et de Démarrer un projet : la pièce reste en place, seul le formulaire défile.
 * L'image (2752 x 1376, et 1600 de large) vient de scripts/rendu/lieux-agence.mjs.
 */
import type { ReactNode } from 'react';
import Revele from '@/components/mouvement/Revele';
import '@/components/agence/lieux/lieux.css';
import './loggia.css';

export default function Loggia({ image, titre, phrase, children }: { image: string; titre: ReactNode; phrase: ReactNode; children: ReactNode }) {
  const src = `/agence/lieux/loggia-${image}.webp`;
  return (
    <div className="li lo">
      <div className="lo-decor" aria-hidden="true">
        <picture>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} srcSet={`${src.replace('.webp', '-1600.webp')} 1600w, ${src} 2752w`} sizes="max(100vw, 197vh)" width={2752} height={1376} alt="" decoding="async" fetchPriority="high" />
        </picture>
      </div>
      <div className="lo-devant li-accueil">
        <Revele className="lo-tete">
          <h1 data-revele="lignes">{titre}</h1>
          <p className="li-texte" data-revele="monte">{phrase}</p>
        </Revele>
        {children}
      </div>
    </div>
  );
}
