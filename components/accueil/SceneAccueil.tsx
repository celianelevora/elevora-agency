'use client';

import type { RefObject } from 'react';
import repli from './donnees/repli.webp';
import repliJour from './donnees/repli-jour.webp';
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
 * Le serveur ne rend que l'univers de la page ; l'autre arrive après (`complet`), pour la bascule. Les hôtes
 * `.hote` sont vides pour React : le moteur les remplit et les vide.
 */
export default function SceneAccueil({
  reperes,
  depart,
  monde,
  complet,
  accroche,
  essai,
}: {
  reperes: ReperesScene;
  depart: Monde;
  monde: Monde;
  complet: boolean;
  accroche: string[];
  essai: string;
}) {
  const agence = complet || depart === 'agence',
    logiciel = complet || depart === 'saas';
  return (
    <div className="scene" ref={reperes.scene}>
      {/* Images immobiles, immuables et déjà au bon poids : pas d'optimiseur à la volée pour la première image vue. */}
      {agence && (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="repli" alt="" src={repli.src} width={repli.width} height={repli.height} fetchPriority={depart === 'agence' ? 'high' : 'low'} />
      )}
      {logiciel && (
        <picture>
          <source media="(max-aspect-ratio: 4/5)" srcSet={repliJourPortrait.src} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="repli repli-jour" alt="" src={repliJour.src} width={repliJour.width} height={repliJour.height} fetchPriority={depart === 'saas' ? 'high' : 'low'} />
        </picture>
      )}
      <div className="hote toile" ref={reperes.toile} aria-hidden="true" />
      <div className="voile voile-nuit" aria-hidden="true" />
      <div className="voile voile-jour" aria-hidden="true" />

      {/* Le bord opposé laisse voir l'autre univers (à la souris et au doigt ; au clavier : la perle et les flèches). */}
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
