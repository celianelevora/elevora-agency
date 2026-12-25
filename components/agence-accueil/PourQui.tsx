import Link from 'next/link';

/**
 * 04, pour qui : une page claire et calme entre le temple et le chantier. Le temple s'efface dans la même teinte, le
 * chantier en sort : le ciel n'est jamais coupé, et rien n'est posé par-dessus le texte.
 */
export default function PourQui() {
  return (
    <section className="ga-suite ga-qui" aria-labelledby="ga-qui-titre">
      {/* où le rail de navigation vient se poser (le titre, collé pendant le départ du temple, ne peut pas servir) */}
      <span className="ga-suite__cible" data-rail-cible="" aria-hidden="true" />
      <div className="ga-suite__tete">
        <h2 id="ga-qui-titre">
          Nous ne travaillons pas <br />
          avec tout le monde.
        </h2>
      </div>
      <div className="ga-suite__corps ga-qui__corps">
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
