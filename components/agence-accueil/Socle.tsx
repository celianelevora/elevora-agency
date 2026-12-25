'use client';

import Link from 'next/link';
import { useState, type ChangeEvent, type CSSProperties } from 'react';
import Paroi from './Paroi';
import Soir from './Soir';

/** « Votre entreprise », en cadratins. */
const LARGEUR_DEPART = 7.4;

/**
 * 08, l'invitation : la place est prête, il ne manque qu'un nom. Le visiteur l'écrit, la pierre le grave.
 * Le nom reste dans cette page : ni enregistré, ni envoyé, ni mis dans l'adresse du bouton.
 */
export default function Socle() {
  const [nom, setNom] = useState('');
  const [largeur, setLargeur] = useState(LARGEUR_DEPART);
  const grave = nom.trim() ? nom : 'Votre entreprise';
  // la vraie largeur du nom, en cadratins : « ATELIER » tient plus de place que « atelier »
  const ecrire = (e: ChangeEvent<HTMLInputElement>) => {
    const { value } = e.target;
    const crayon = document.createElement('canvas').getContext('2d');
    if (crayon) crayon.font = `300 100px ${getComputedStyle(e.target).fontFamily}`;
    setLargeur(!value.trim() ? LARGEUR_DEPART : crayon ? crayon.measureText(value).width / 100 : value.length);
    setNom(value);
  };
  return (
    <section className="ga-place ga-sombre" id="projet" aria-labelledby="ga-place-titre">
      <Soir />
      {/* le bas du mur d’où l’on vient : la corniche se découpe sur le ciel, on passe derrière */}
      <div className="ga-corniche" aria-hidden="true">
        <span />
        <i />
      </div>
      <div className="ga-place__tete">
        <h2 id="ga-place-titre">La place est prête.</h2>
        <p className="ga-texte">Il ne manque que votre nom sur la pierre.</p>
      </div>
      <div className="ga-socle" style={{ '--n': Math.max(5, largeur) } as CSSProperties}>
        <span className="ga-socle__dessus" aria-hidden="true" />
        <Paroi ton="dore" balise="div" className="ga-socle__face" inscription={grave}>
          <p className="ga-socle__nom" data-grave="" aria-hidden="true">
            {grave}
          </p>
          <input
            id="ga-socle-nom"
            type="text"
            value={nom}
            maxLength={26}
            autoComplete="off"
            spellCheck={false}
            aria-describedby="ga-socle-note"
            onChange={ecrire}
          />
        </Paroi>
      </div>
      <div className="ga-place__pied">
        <p className="ga-place__note">
          <label htmlFor="ga-socle-nom">Écrivez le nom de votre entreprise</label>
          <span id="ga-socle-note">Il reste sur votre écran : rien n’est enregistré ni envoyé.</span>
        </p>
        <Link href="/demarrer-un-projet" className="ga-bouton">
          Démarrer un projet
        </Link>
        <p className="ga-place__faits">
          Premier échange gratuit et sans engagement. Pour un site, devis ferme sous 5 jours ; pour un CRM/ERP, un premier
          chiffrage puis un audit.
        </p>
      </div>
    </section>
  );
}
