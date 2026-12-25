/* Les six dessins au trait viennent de la première version de l'accueil (455165b, EngagementsGrid). */
const ICONES = {
  devis: (
    <>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="9" y1="15" x2="15" y2="15" />
    </>
  ),
  cle: (
    <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4" />
  ),
  lieu: (
    <>
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </>
  ),
  heure: (
    <>
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </>
  ),
  serveur: (
    <>
      <rect x="2" y="3" width="20" height="8" rx="1" />
      <rect x="2" y="13" width="20" height="8" rx="1" />
      <line x1="6" y1="7" x2="6.01" y2="7" />
      <line x1="6" y1="17" x2="6.01" y2="17" />
    </>
  ),
  socle: (
    <>
      <path d="M12 2L2 7l10 5 10-5-10-5z" />
      <path d="M2 17l10 5 10-5" />
      <path d="M2 12l10 5 10-5" />
    </>
  ),
};

const ENGAGEMENTS: [keyof typeof ICONES, string, string][] = [
  ['devis', 'Le prix annoncé est le prix payé', 'Un devis ferme, sans ligne cachée ni surcoût en cours de route. Par défaut, 30\u00a0% à la signature et le solde à la livraison.'],
  ['cle', 'Le code vous appartient', 'Après paiement intégral du prix, les droits sur les livrables, code source compris, vous sont cédés.'],
  ['lieu', 'Vous parlez à ceux qui codent', 'Tout est fait par nous. Aucun développement n’est sous-traité à l’étranger.'],
  ['heure', 'Trente jours à vos côtés', 'Après la mise en ligne, on reste joignables pour les corrections, les ajustements et la formation. C’est inclus.'],
  ['serveur', 'Hébergé en Suisse', 'Les sites sont hébergés par Infomaniak. Pour un outil de gestion, la base de données peut être hébergée ailleurs : on vous le précise.'],
  ['socle', 'Un socle fait pour durer', 'Next.js, TypeScript, Tailwind : des outils modernes et maintenus, que d’autres développeurs sauront reprendre.'],
];

/** 06, pourquoi Elevora : six promesses sur des surfaces nettes, à lire d'un coup d'œil. */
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
      <ul className="ga-suite__corps ga-promesses__liste">
        {ENGAGEMENTS.map(([icone, titre, texte]) => (
          <li key={titre}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              {ICONES[icone]}
            </svg>
            <h3>{titre}</h3>
            <p>{texte}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
