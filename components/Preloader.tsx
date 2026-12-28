"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

/* ============================================================
   Écran d'ouverture Elevora — le nom « Elevora Agency » s'écrit à l'encre.

   « Elevora » est révélé de gauche à droite (clip-path) avec un trait
   d'encre dégradé Klein → framboise qui se dessine sous le mot, comme
   une plume ; « Agency » apparaît ensuite. Fond nuit + halos de charte.

   Depuis le 22/12/2026 (accord de Célian) : première visite seulement,
   environ 1 s ; depuis le 28/12/2026 (demande de Célian), de nouveau
   3 s, au rythme d'origine. Tout est en CSS (app/globals.css), départ compris : un
   script lent ne retient plus la page, déjà affichée dessous. Ce
   composant retient que l'écran a été vu et prévient les entrées de scène.
   Aucune dépendance. Respecte prefers-reduced-motion.
   ============================================================ */

/** Clé du stockage local (page Cookies, point 2.1), relue avant l'affichage par le script de app/layout.tsx. */
const OUVERTURE = "elevora-ouverture";
/** Début et durée du départ, en ms : mêmes valeurs que `elvSort` dans app/globals.css. */
const SORTIE = { debut: 3000, duree: 720 } as const;
/** Mouvement réduit : le nom est posé d'emblée, l'écran part plus tôt. */
const SORTIE_REDUITE = { debut: 1100, duree: 150 } as const;

export default function Preloader() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(false);

  // Premier changement de page : la suite n'est plus un chargement direct (voir dejaALEcran, lib/mouvement.ts).
  const chemin = usePathname();
  const depart = useRef(chemin);
  useLayoutEffect(() => {
    if (chemin !== depart.current) delete document.documentElement.dataset.chargement;
  }, [chemin]);

  useEffect(() => {
    const html = document.documentElement;
    const root = rootRef.current;
    if (!root) return;

    // Signal pour les entrées de scène (lib/mouvement.ts, apresPreloader) : elles démarrent
    // pendant que l'écran s'efface, jamais derrière lui.
    const prevenir = () => {
      html.dataset.preloader = "sortie";
      window.dispatchEvent(new Event("elevora:preloader-sortie"));
    };
    try { localStorage.setItem(OUVERTURE, "1"); } catch { /* stockage refusé : l'écran reviendra */ }

    const { debut: tDebut, duree } = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? SORTIE_REDUITE : SORTIE;
    // Temps déjà écoulé dans l'animation CSS, commencée avant ce script ; écran déjà vu : rien à attendre.
    const sortie = root.getAnimations?.().find((a) => (a as CSSAnimation).animationName === "elvSort");
    const ecoule = html.dataset.ouverture === "vue" ? Infinity : Number(sortie?.currentTime ?? 0);
    const debut = window.setTimeout(prevenir, Math.max(0, tDebut - ecoule));
    const fin = window.setTimeout(() => setDone(true), Math.max(0, tDebut + duree - ecoule));

    return () => {
      window.clearTimeout(debut);
      window.clearTimeout(fin);
    };
  }, []);

  if (done) return null;

  return (
    <div className="elv-preloader" ref={rootRef} aria-hidden="true">
      <div className="elv-glow elv-glow-klein" />
      <div className="elv-glow elv-glow-razz" />

      <div className="elv-stack">
        <div className="elv-write">
          <span className="elv-name">Elevora</span>
          <span className="elv-ink" aria-hidden="true" />
        </div>
        <div className="elv-sub">Agency</div>
      </div>
    </div>
  );
}
