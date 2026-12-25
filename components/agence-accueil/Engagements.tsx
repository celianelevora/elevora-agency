const ENGAGEMENTS: [string, string][] = [
  ['Le prix annoncé est le prix payé', 'Un devis ferme, sans ligne cachée ni surcoût en cours de route. Par défaut, 30\u00a0% à la signature et le solde à la livraison.'],
  ['Le code vous appartient', 'Après paiement intégral du prix, les droits sur les livrables, code source compris, vous sont cédés.'],
  ['Vous parlez à ceux qui codent', 'Tout est fait par nous. Aucun développement n’est sous-traité à l’étranger.'],
  ['Trente jours à vos côtés', 'Après la mise en ligne, on reste joignables pour les corrections, les ajustements et la formation. C’est inclus.'],
  ['Hébergé en Suisse', 'Les sites sont hébergés par Infomaniak. Pour un outil de gestion, la base de données peut être hébergée ailleurs : on vous le précise.'],
  ['Un socle fait pour durer', 'Next.js, TypeScript, Tailwind : des outils modernes et maintenus, que d’autres développeurs sauront reprendre.'],
];

/** 06, pourquoi Elevora : six promesses gravées dans une stèle de pierre claire, qu'une lumière rasante révèle. */
export default function Engagements() {
  return (
    <section className="ga-suite ga-promesses" id="engagements" aria-labelledby="ga-promesses-titre">
      {/* où le rail de navigation vient se poser (le titre, collé pendant le départ de la colonne, ne peut pas servir) */}
      <span className="ga-suite__cible" data-rail-cible="" aria-hidden="true" />
      <div className="ga-suite__tete">
        <h2 id="ga-promesses-titre">
          Ce que nous promettons <br />
          est gravé.
        </h2>
      </div>
      <div className="ga-suite__corps ga-tablette">
        <ul className="ga-tablette__inscriptions">
          {ENGAGEMENTS.map(([titre, texte], i) => (
            <li key={titre} style={{ '--i': i % 3 } as React.CSSProperties}>
              <h3>{titre}</h3>
              <p>{texte}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
