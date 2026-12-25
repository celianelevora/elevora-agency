'use client';

/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import { useRef } from 'react';
import Chantier from './Chantier';
import { BANC } from './temple-images';

const ETAPES = [
  {
    titre: 'On comprend votre activité',
    texte: 'Audit de votre besoin, objectifs, contraintes techniques. On part de votre métier, pas d’un modèle tout fait. Au bout, un devis ferme.',
    nom: 'Audit et cadrage',
    duree: 'environ une semaine',
  },
  {
    titre: 'On dessine, vous validez',
    texte: 'Des maquettes interactives, des allers-retours, une validation page par page avant la moindre ligne de code.',
    nom: 'Conception',
    duree: 'selon le projet',
  },
  {
    titre: 'On construit, vous suivez',
    texte: 'Un environnement de test partagé vous montre l’avancement en direct. Vous voyez chaque pièce se poser.',
    nom: 'Construction',
    duree: 'selon le projet',
  },
  {
    titre: 'On livre, on reste là',
    texte: 'Mise en ligne, formation à la gestion, puis trente jours de suivi inclus. C’est là que se taillent les derniers détails.',
    nom: 'Mise en route',
    duree: 'puis 30 jours de suivi',
  },
];

/** 05, la méthode : la colonne rompue du temple se rebâtit pendant qu'on lit (Chantier). Le texte défile, à côté. */
export default function Methode() {
  const section = useRef<HTMLElement>(null);
  const liste = useRef<HTMLOListElement>(null);
  return (
    <section ref={section} className="ga-methode ga-sombre" aria-labelledby="ga-methode-titre">
      <Chantier section={section} liste={liste} />
      <img className="ga-methode__seuil" src={BANC.aube.src} srcSet={BANC.aube.srcSet} sizes="140vw" alt="" aria-hidden="true" loading="lazy" decoding="async" draggable={false} />
      <div className="ga-methode__textes">
        <div className="ga-methode__tete">
          <h2 id="ga-methode-titre">
            Un projet se bâtit <br />
            comme une colonne.
          </h2>
          <p className="ga-texte">Quatre étapes, dans l’ordre, et vous validez chacune.<span className="ga-methode__invite"> Descendez : elle se construit sous vos yeux.</span></p>
        </div>
        <ol ref={liste} className="ga-methode__etapes">
          {ETAPES.map((e) => (
            <li key={e.nom}>
              <div>
                <h3>{e.titre}</h3>
                <p className="ga-texte">{e.texte}</p>
                <p className="ga-methode__duree">
                  <strong>{e.nom}</strong>, {e.duree}
                </p>
                {e.nom === 'Mise en route' && (
                  <Link href="/methode" className="ga-lien">
                    Lire la méthode en détail
                  </Link>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
