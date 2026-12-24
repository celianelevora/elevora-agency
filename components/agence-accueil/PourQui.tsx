import Link from 'next/link';
import { BANC, CIEL, VICTOIRE } from './temple-images';

/**
 * 04, pour qui : le même lieu que le temple, au matin. La statue ailée se tient sur un piédestal au-dessus de la
 * mer de nuages ; le texte est posé sur un bloc de la même pierre, couché au premier plan.
 */
export default function PourQui() {
  return (
    <section className="ga-qui" aria-labelledby="ga-qui-titre">
      <div className="ga-qui__ciel" aria-hidden="true">
        <picture>
          <source media="(max-aspect-ratio: 4/5)" srcSet={CIEL.aubeDebout} />
          <img src={CIEL.aube} alt="" loading="lazy" decoding="async" draggable={false} />
        </picture>
      </div>
      <div className="ga-qui__scene" aria-hidden="true">
        <img src={VICTOIRE.src} srcSet={VICTOIRE.srcSet} sizes="(max-width: 1180px) 100vw, 64vw" alt="" width={1800} height={2000} loading="lazy" decoding="async" draggable={false} />
      </div>
      <img className="ga-qui__banc" src={BANC.aube.src} srcSet={BANC.aube.srcSet} sizes="140vw" alt="" aria-hidden="true" loading="lazy" decoding="async" draggable={false} />
      <h2 id="ga-qui-titre">
        Nous ne travaillons pas <br />
        avec tout le monde.
      </h2>
      <div className="ga-qui__muret">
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
          <p className="ga-qui__nom">Célian Soulet Lapetina</p>
          <p>Fondateur d’Elevora. Votre interlocuteur, du devis à la mise en ligne.</p>
          <Link href="/agence" className="ga-lien">
            Rencontrer l’agence
          </Link>
        </div>
      </div>
    </section>
  );
}
