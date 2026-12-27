'use client';

/**
 * « On a une réponse à chacune » (retours 8, A2) : six grands titres en liste, la réponse choisie à côté, seule sur le mur.
 * Les six réponses sont dans la page servie ; sans JavaScript elles s'affichent toutes. Une seule ouverte à la fois, jamais zéro.
 * Ordre du document : titre puis sa réponse, donc un dépliant ordinaire au téléphone et au lecteur d'écran.
 */
import { useId, useState } from 'react';

type Reponse = { title: string; desc: string; dedans: string };

export default function Reponses({ liste }: { liste: Reponse[] }) {
  const [ouverte, setOuverte] = useState(0);
  const id = useId();
  return (
    <ul className="eq-six" data-revele="monte">
      {liste.map((c, i) => {
        const [sujet, dedans] = c.dedans.split(' : ');
        return (
          <li key={c.title}>
            <h3>
              <button type="button" aria-expanded={i === ouverte} aria-controls={`${id}-${i}`} onClick={() => setOuverte(i)}>{c.title}</button>
            </h3>
            <div id={`${id}-${i}`} className="eq-reponse" hidden={i !== ouverte}>
              <p className="li-texte">{c.desc.replace(/ ([:;?!])/g, "\u00a0$1")}</p>
              <p className="eq-dedans"><strong>{sujet}</strong> {dedans}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
