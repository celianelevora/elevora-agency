'use client';

/**
 * LE BOUTON PAUSE des décors qui bougent, un seul par page (27/12/2026) : discret, en bas à gauche (à droite sur écran étroit), montré seulement quand quelque chose bouge à
 * l'écran. Souris, toucher et clavier ; le choix vaut pour toute la visite (etat-pause.ts). « Réduire les animations » : rien ne bouge, donc pas de bouton.
 */
import { useSyncExternalStore } from 'react';
import { aVoir, basculer, ecouter, enPause } from './etat-pause';
import './rangee.css';

export default function Pause() {
  const etat = useSyncExternalStore(ecouter, () => (enPause() ? 2 : 0) + (aVoir() ? 1 : 0), () => 0), arret = etat > 1, vu = etat % 2 === 1;
  return (
    <button type="button" className={`ra-pause${vu ? ' ra-pause--vue' : ''}`} onClick={basculer} aria-label={arret ? 'Relancer les animations du décor' : 'Mettre en pause les animations du décor'} title={arret ? 'Relancer les animations' : 'Mettre en pause les animations'}>
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">{arret ? <path d="M8.5 5.6v12.8L18.6 12z" /> : <path d="M7.4 5.5h3v13h-3zM13.6 5.5h3v13h-3z" />}</svg>
    </button>
  );
}
