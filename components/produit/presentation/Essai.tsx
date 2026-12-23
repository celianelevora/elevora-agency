'use client';

/**
 * Votre essai, jour par jour (S15) : on fait glisser le jour, on voit ce que le compte permet. Faits de la
 * FAQ « Que se passe-t-il à la fin de l'essai » : essai sans carte, puis abonnement si une offre est
 * confirmée, sinon lecture seule et export, puis effacement après un e-mail de rappel.
 */
import { useState } from 'react';
import { DUREE_ESSAI_JOURS, JOURS_EFFACEMENT_APRES_ESSAI } from '@/lib/produit';
import { fill } from '@/lib/elevora-crm/copy';
import { ESSAI } from '@/lib/produit-demo';
import Icone from '@/components/produit/ciel/icones';

const FIN = DUREE_ESSAI_JOURS + JOURS_EFFACEMENT_APRES_ESSAI;
const MAX = FIN + 15;

export default function Essai() {
  const [jour, setJour] = useState(1);
  const [confirme, setConfirme] = useState(false);
  const phase = jour <= DUREE_ESSAI_JOURS ? 'essai' : confirme ? 'abonne' : jour <= FIN ? 'lecture' : 'efface';
  const d = ESSAI.phases[phase];
  const droits: [string, boolean][] = [
    [ESSAI.droits.creer, phase === 'essai' || phase === 'abonne'],
    [ESSAI.droits.consulter, phase !== 'efface'],
    [ESSAI.droits.exporter, phase !== 'efface'],
  ];
  const pc = (j: number) => `${((j - 1) / (MAX - 1)) * 100}%`;

  return (
    <div className={`es es--${phase}`}>
      <p className="es__titre">{ESSAI.titre}</p>
      <div className="es__reglette">
        <label className="cl-sr" htmlFor="es-jour">{ESSAI.curseur}</label>
        <div className="es__piste" aria-hidden="true">
          <i style={{ left: 0, width: pc(DUREE_ESSAI_JOURS) }} className="es__a" />
          <i style={{ left: pc(DUREE_ESSAI_JOURS), right: confirme ? 0 : `calc(100% - ${pc(FIN)})` }} className={confirme ? 'es__a es__a--abonne' : 'es__b'} />
          {!confirme && <i style={{ left: pc(FIN), right: 0 }} className="es__c" />}
        </div>
        <input id="es-jour" type="range" min={1} max={MAX} value={jour} onChange={(e) => setJour(Number(e.target.value))} aria-valuetext={`${fill(ESSAI.jour, { n: jour })} : ${d.etat}`} />
        <div className="es__reperes">
          {[1, DUREE_ESSAI_JOURS, FIN].map((j) => (
            <button key={j} type="button" style={{ left: pc(j) }} onClick={() => setJour(j)}>{fill(ESSAI.jour, { n: j })}</button>
          ))}
        </div>
      </div>
      <div className="es__compte" aria-live="polite">
        <p className="es__jour">{fill(ESSAI.jour, { n: jour })}</p>
        <p className="es__etat cl-fondu" key={phase}>{d.etat}</p>
        <p className="es__detail">{d.detail}</p>
        <ul>
          {droits.map(([t, oui]) => (
            <li key={t} className={oui ? 'est-oui' : 'est-non'}><Icone nom={oui ? 'ok' : 'croix'} />{t}<span className="cl-sr"> : {oui ? 'oui' : 'non'}</span></li>
          ))}
        </ul>
      </div>
      <label className="es__confirme">
        <input type="checkbox" checked={confirme} onChange={(e) => setConfirme(e.target.checked)} />
        <span>{ESSAI.confirme}</span>
      </label>
    </div>
  );
}
