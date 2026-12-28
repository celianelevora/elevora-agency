'use client';

import type { RefObject } from 'react';
import repli from './donnees/repli.webp';
import ciel from './donnees/attente-ciel.webp';
import cielPortrait from './donnees/attente-ciel-portrait.webp';
import crm from './donnees/attente-crm.webp';
import crmPortrait from './donnees/attente-crm-portrait.webp';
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
 * Côté logiciel, l'attente est en deux images : le ciel (cadré comme la 3D) et l'écran du CRM, posé par le CSS à la
 * place et à la taille exactes de l'écran vivant (scene.css, `.repli-crm` ; moteur/ecrans-places.js). Sans cela, sur un
 * écran très large, le CRM changeait de taille et de place quand la 3D arrivait (retour de Célian du 24/12/2026).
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
          <source media="(max-aspect-ratio: 4/5)" srcSet={cielPortrait.src} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="repli repli-jour" alt="" src={ciel.src} width={ciel.width} height={ciel.height} fetchPriority={scinde || depart === 'saas' ? 'high' : 'low'} />
        </picture>
      )}
      <div className="hote toile" ref={reperes.toile} aria-hidden="true" />
      <div className="voile voile-nuit" aria-hidden="true" />
      <div className="voile voile-jour" aria-hidden="true" />
      {logiciel && (
        <div className="repli-crm" aria-hidden="true">
          <picture>
            <source media="(max-aspect-ratio: 4/5)" srcSet={crmPortrait.src} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img alt="" src={crm.src} width={crm.width} height={crm.height} fetchPriority={scinde || depart === 'saas' ? 'high' : 'low'} />
          </picture>
        </div>
      )}
      {scinde && (
        <div className="lame-trait" aria-hidden="true">
          <i />
          {/* Le rond à tirer : au clavier, les flèches et la perle font la même chose. */}
          <span className="lame-poignee">
            <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="m16.5 15.5-4.5 4.5 4.5 4.5M23.5 15.5l4.5 4.5-4.5 4.5" />
            </svg>
          </span>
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
      {agence && <OuvertureAgence titre={monde === 'agence' ? 'h1' : 'p'} scinde={scinde} />}
      {logiciel && <OuvertureLogiciel titre={monde === 'saas' ? 'h1' : 'p'} accroche={accroche} scinde={scinde} />}
      <div className="etapes">
        {agence && <EtapesAgence />}
        {logiciel && <EtapesLogiciel essai={essai} />}
      </div>
      <i className="trait" aria-hidden="true" />
    </div>
  );
}
