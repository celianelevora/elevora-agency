import Link from 'next/link';
import Paroi from './Paroi';

/** 02, la preuve : juste après la scène, un titre gravé que la lumière du visiteur éclaire. */
export default function Preuve() {
  return (
    <Paroi className="ga-preuve" titre="ga-preuve-titre">
      <h2 id="ga-preuve-titre" data-grave="">
        Vous visitez déjà
        <br />
        <span data-accent="">notre travail.</span>
      </h2>
      <div className="ga-preuve__suite">
        <div>
          <p className="ga-texte">
            Cette page a été dessinée et codée à Nantes, par ceux qui s’occuperont de votre projet. La pierre, la lumière
            qui glisse dessus, la colonne que vous verrez se bâtir plus bas : ce que vous regardez, nous savons le
            construire pour vous.
          </p>
          <Link id="realisations" className="ga-lien" href="/portfolio">
            Entrer dans le portfolio
          </Link>
        </div>
      </div>
    </Paroi>
  );
}
