'use client';

/** « Le même logiciel, avec vos mots » : un métier choisi, l'écran change de vocabulaire. Sans script : le premier métier. */
import { useState } from 'react';
import EcranMetier from './EcranMetier';
import { PAGE_METIERS as T, type EcranDuMetier } from '@/lib/produit-metiers';

export default function MemeLogiciel({ metiers }: { metiers: { slug: string; nom: string; ecran: EcranDuMetier }[] }) {
  const [choix, setChoix] = useState(0);
  return (
    <div className="ml">
      <fieldset className="ml__choix">
        <legend className="cl-sr">{T.memeChoix}</legend>
        {metiers.map((m, i) => (
          <label key={m.slug} className={i === choix ? 'est-choisi' : undefined}>
            <input type="radio" name="metier-ecran" checked={i === choix} onChange={() => setChoix(i)} />
            {m.nom}
          </label>
        ))}
      </fieldset>
      <EcranMetier ecran={metiers[choix].ecran} cle={metiers[choix].slug} />
    </div>
  );
}
