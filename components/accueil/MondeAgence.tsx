import Link from 'next/link';
import Fleche from './Fleche';

/** Côté agence : le titre de l'ouverture, ses deux boutons et la petite phrase. `titre` : h1 si c'est l'univers de la page. */
export function OuvertureAgence({ titre: Titre, scinde }: { titre: 'h1' | 'p'; scinde: boolean }) {
  return (
    <section className="monde agence" data-etape="agence" data-de="agence" aria-label="Elevora, l’agence">
      <div className="monde__texte">
        <div className="monde__interieur">
        <div className="monde__titre">
        <Titre className="grand-titre">
          {scinde && (
            <span className="titre-clair">
              Votre site web
              <br />
              ou votre CRM,
              <br />
              créé <em>sur mesure</em>.
            </span>
          )}
          <span className="titre-marque">
            Le digital qui donne
            <br />
            de la <em>puissance</em>
            <br />à votre marque.
          </span>
        </Titre>
        </div>
        <div className="monde__bas">
        {/* l'écran scindé de l'arrivée : la promesse et une seule porte ; les deux boutons reviennent une fois l'univers ouvert */}
        <div className="entree">
          <p>CRM/ERP et outils sur mesure, sites web et identité visuelle, conçus à&nbsp;Nantes.</p>
          <a className="porte" href="#suite-accueil" data-ouvre="agence">
            Découvrir l’agence
            <Fleche />
          </a>
        </div>
        <div className="ctas">
          <Link className="cta" href="/contact" prefetch={false}>
            Parler de votre projet
            <Fleche />
          </Link>
          <a className="fantome" href="/portfolio">
            Voir notre portfolio
          </a>
        </div>
        </div>
        </div>
      </div>
      <p className="ligne">
        <span>
          CRM/ERP et outils sur mesure.
          <br />
          Sites web et identité visuelle. Nantes.
        </span>
      </p>
    </section>
  );
}

/** La descente de l'agence : la promesse (le titre est écrit dans l'espace, autour de la statue), puis ses deux preuves. */
export function EtapesAgence() {
  return (
    <>
      <section className="etape droite-haut" data-etape="a1" data-de="agence" aria-label="La promesse">
        <h2 className="etape__titre cache">
          Ce qu’on dit, <em>on le tient.</em>
        </h2>
      </section>
      <section className="etape a-droite" data-etape="a2" data-de="agence">
        <p className="numero">N°1</p>
        <h3 className="etape__titre">
          Un interlocuteur <em>dédié</em>
        </h3>
        <p>Un interlocuteur dédié du devis à la mise en ligne.</p>
      </section>
      <section className="etape a-gauche" data-etape="a3" data-de="agence">
        <p className="numero">N°2</p>
        <h3 className="etape__titre">
          Des délais <em>tenus</em>
        </h3>
        <p>
          Le planning est posé dès le premier <span className="lie">rendez-vous</span>, et vous savez toujours où en est votre projet.
        </p>
      </section>
    </>
  );
}
