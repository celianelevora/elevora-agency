'use client';

import type { RefObject } from 'react';
import repli from './donnees/repli.webp';
import repliJour from './donnees/repli-jour.webp';
import repliCoupe from './donnees/repli-jour-coupe.webp';
import repliCoupePortrait from './donnees/repli-jour-coupe-portrait.webp';
import repliJourPortrait from './donnees/repli-jour-portrait.webp';
import { EtapesAgence, OuvertureAgence } from './MondeAgence';
import { EtapesLogiciel, OuvertureLogiciel } from './MondeLogiciel';
import './scene.css';
import './ecrans.css';

export type Monde = 'agence' | 'saas';

export interface ReperesScene {
  scene: RefObject<HTMLDivElement | null>;
  toile: RefObject<HTMLDivElement | null>;
  ecrans: RefObject<HTMLDivElement | null>;
}

/**
 * La scène de l'accueil : une image immobile tout de suite, puis la 3D par-dessus (moteur/vue.js).
 * L'écran scindé de l'arrivée (`scinde`) rend les deux univers dès le serveur ; sinon le serveur ne rend que celui
 * de la page, l'autre arrive après (`complet`), pour la bascule. Les hôtes
 * `.hote` sont vides pour React : le moteur les remplit et les vide.
 */
export default function SceneAccueil({
  reperes,
  depart,
  monde,
  complet,
  scinde,
  accroche,
  essai,
}: {
  reperes: ReperesScene;
  depart: Monde;
  monde: Monde;
  complet: boolean;
  scinde: boolean;
  accroche: string[];
  essai: string;
}) {
  const agence = complet || scinde || depart === 'agence',
    logiciel = complet || scinde || depart === 'saas';
  return (
    <div className="scene" ref={reperes.scene}>
      {/* Images immobiles, immuables et déjà au bon poids : pas d'optimiseur à la volée pour la première image vue. */}
      {agence && (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="repli repli-nuit" alt="" src={repli.src} width={repli.width} height={repli.height} fetchPriority={depart === 'agence' ? 'high' : 'low'} />
      )}
      {logiciel && (
        <picture>
          <source media="(max-aspect-ratio: 4/5)" srcSet={repliJourPortrait.src} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="repli repli-jour" alt="" src={repliJour.src} width={repliJour.width} height={repliJour.height} fetchPriority={depart === 'saas' ? 'high' : 'low'} loading={scinde ? 'lazy' : undefined} />
        </picture>
      )}
      {scinde && (
        <picture>
          <source media="(max-aspect-ratio: 4/5)" srcSet={repliCoupePortrait.src} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="repli repli-jour repli-coupe" alt="" src={repliCoupe.src} width={repliCoupe.width} height={repliCoupe.height} fetchPriority="high" />
        </picture>
      )}
      <div className="hote toile" ref={reperes.toile} aria-hidden="true" />
      <div className="voile voile-nuit" aria-hidden="true" />
      <div className="voile voile-jour" aria-hidden="true" />
      {scinde && (
        <div className="lame-trait" aria-hidden="true">
          <i />
        </div>
      )}

      {/* Le bord opposé laisse voir l'autre univers (il faut aller jusqu'au bord, ou cliquer ; au clavier : la perle et les flèches). */}
      <button type="button" className="bord bord-droit" data-de="agence" data-vers="saas" tabIndex={-1} aria-hidden="true">
        <span>
          <b>Le logiciel</b>
          <small>Glissez</small>
        </span>
        <i />
      </button>
      <button type="button" className="bord bord-gauche" data-de="saas" data-vers="agence" tabIndex={-1} aria-hidden="true">
        <i />
        <span>
          <b>L’agence</b>
          <small>Glissez</small>
        </span>
      </button>

      <div className="hote" ref={reperes.ecrans} />
      {agence && <OuvertureAgence titre={monde === 'agence' ? 'h1' : 'p'} />}
      {logiciel && <OuvertureLogiciel titre={monde === 'saas' ? 'h1' : 'p'} accroche={accroche} />}
      <div className="etapes">
        {agence && <EtapesAgence />}
        {logiciel && <EtapesLogiciel essai={essai} />}
      </div>
      <i className="trait" aria-hidden="true" />
    </div>
  );
}
