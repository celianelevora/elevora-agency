'use client';

/**
 * La vidéo d'un module du configurateur, dans une fenêtre (28/12/2026). Le lecteur est celui de la page Modules
 * (VideoModule) : rien n'est chargé tant que la fenêtre n'est pas ouverte, la vidéo s'arrête à la fermeture.
 *
 * `<dialog>` modal : le navigateur garde le clavier à l'intérieur ; Échap, le bouton « Fermer » et un clic à côté la
 * ferment, puis le focus revient au bouton d'ouverture.
 */
import { useEffect, useRef } from 'react';
import VideoModule from '@/components/produit/VideoModule';
import { COMPOSER } from '@/lib/elevora-crm/copy';

interface Props {
  src: string;
  titre: string;
  /** Le bouton qui a ouvert la fenêtre : il reprend le focus (Safari ne le fait pas seul après un clic). */
  retour: HTMLElement | null;
  onFermee: () => void;
}

export default function EcrmFenetreVideo({ src, titre, retour, onFermee }: Props) {
  const boite = useRef<HTMLDialogElement>(null);
  // Un clic ne ferme que s'il a commencé à côté : un glissement parti de la barre de lecture et fini dehors, jamais.
  const dehors = useRef(false);

  useEffect(() => {
    const d = boite.current;
    if (d && !d.open) d.showModal();
  }, []);

  const fermer = () => boite.current?.close();
  const fermee = () => {
    // arrêt net : lecture coupée et téléchargement abandonné
    const v = boite.current?.querySelector('video');
    if (v) {
      v.pause();
      v.removeAttribute('src');
      v.load();
    }
    retour?.focus();
    onFermee();
  };

  return (
    <dialog
      ref={boite}
      className="tf-video"
      aria-labelledby="tf-video-titre"
      onClose={fermee}
      onPointerDown={(e) => { dehors.current = e.target === e.currentTarget; }}
      onClick={(e) => { if (dehors.current && e.target === e.currentTarget) fermer(); }}
    >
      <div className="tf-video__corps">
        <div className="tf-video__tete">
          <h3 id="tf-video-titre">{titre}</h3>
          <button type="button" className="cl-btn cl-btn--verre cl-btn--petit" onClick={fermer}>{COMPOSER.videoClose}</button>
        </div>
        <VideoModule src={src} titre={titre} />
      </div>
    </dialog>
  );
}
