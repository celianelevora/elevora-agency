'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import Paroi from './Paroi';
import reglages from './images.json';
import { useMouvementReduit } from '@/lib/use-mouvement-reduit';

const LECTURE = 5500;
const REPOS = 5000;

/**
 * 04, pour qui : la statue vivante (elle cligne des yeux) écoute ce qui est écrit sur le muret.
 * La vidéo joue 5,5 s puis se repose 5 s, seulement à l'écran ; ni chargée ni jouée en mouvement réduit ou en
 * économie de données : l'image fixe reste. Le muret cache le bas gauche du buste, absent de l'image d'origine.
 */
export default function PourQui() {
  const video = useRef<HTMLVideoElement>(null);
  const reduit = useMouvementReduit();

  useEffect(() => {
    const v = video.current;
    const reseau = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (!v || reduit || reseau?.saveData) return;
    let minuteur = 0;
    let vue = false;
    const jouer = () => {
      if (!vue) return;
      v.currentTime = 0;
      v.play().catch(() => {});
      minuteur = window.setTimeout(() => {
        v.pause();
        minuteur = window.setTimeout(jouer, REPOS);
      }, LECTURE);
    };
    const vigie = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting === vue) return;
        vue = e.isIntersecting;
        window.clearTimeout(minuteur);
        if (vue) jouer();
        else v.pause();
      },
      { threshold: 0.25 },
    );
    const approche = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        approche.disconnect();
        v.preload = 'auto';
        if (v.readyState === 0) v.load();
      },
      { rootMargin: '100% 0px' },
    );
    vigie.observe(v);
    approche.observe(v);
    return () => {
      vigie.disconnect();
      approche.disconnect();
      window.clearTimeout(minuteur);
      v.pause();
    };
  }, [reduit]);

  return (
    <section className="ga-qui" aria-labelledby="ga-qui-titre">
      <div className="ga-qui__scene" aria-hidden="true">
        <video ref={video} muted playsInline preload="none" poster="/agence/statue-vivante.webp" width={1624} height={1540} tabIndex={-1}>
          {reglages.statueAnimee && <source src="/agence/statue-vivante.mp4" type="video/mp4" />}
        </video>
      </div>
      <h2 id="ga-qui-titre">
        Nous ne travaillons pas <br />
        avec tout le monde.
      </h2>
      <Paroi balise="div" className="ga-qui__muret">
        <div className="ga-qui__texte">
          <p>
            Si vous cherchez le prix le plus bas, ou un site livré en trois jours, nous ne serons pas le bon partenaire.
          </p>
          <p>
            Nous travaillons avec des artisans, des commerçants, des indépendants et des PME qui ont un vrai métier, et
            qui veulent un outil à sa hauteur. Avec ceux-là, nous prenons le temps de comprendre avant de construire.
          </p>
        </div>
        <div className="ga-qui__signature" id="manifeste">
          <p className="ga-qui__nom" data-grave="">Célian Soulet Lapetina</p>
          <p>Fondateur d’Elevora. Votre interlocuteur, du devis à la mise en ligne.</p>
          <Link href="/agence" className="ga-lien">
            Rencontrer l’agence
          </Link>
        </div>
      </Paroi>
    </section>
  );
}
