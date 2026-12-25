import Paroi from './Paroi';

const ENGAGEMENTS = [
  ['Le prix annoncé est le prix payé', 'Un devis ferme, sans ligne cachée ni surcoût en cours de route. Par défaut, 30 % à la signature et le solde à la livraison.'],
  ['Le code vous appartient', 'Après paiement intégral du prix, les droits sur les livrables, code source compris, vous sont cédés.'],
  ['Vous parlez à ceux qui codent', 'Tout est fait par nous. Aucun développement n’est sous-traité à l’étranger.'],
  ['Trente jours à vos côtés', 'Après la mise en ligne, on reste joignables pour les corrections, les ajustements et la formation. C’est inclus.'],
  ['Hébergé en Suisse', 'Les sites sont hébergés par Infomaniak. Pour un outil de gestion, la base de données peut être hébergée ailleurs : on vous le précise.'],
  ['Un socle fait pour durer', 'Next.js, TypeScript, Tailwind : des outils modernes et maintenus, que d’autres développeurs sauront reprendre.'],
];

/** 06, pourquoi Elevora : une stèle, six lignes, rien qui bouge que la lumière. */
export default function Engagements() {
  return (
    <Paroi ton="dore" className="ga-stele" id="engagements" titre="ga-stele-titre">
      <h2 id="ga-stele-titre" data-grave="">
        Ce que nous promettons <br />
        est gravé.
      </h2>
      <ul className="ga-stele__liste">
        {ENGAGEMENTS.map(([titre, texte], i) => (
          <li key={titre} data-joint={i % 2 === 0 ? '' : undefined}>
            <h3>{titre}</h3>
            <p className="ga-texte">{texte}</p>
          </li>
        ))}
      </ul>
    </Paroi>
  );
}
