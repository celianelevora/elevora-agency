/**
 * SITE E-COMMERCE, la balance, à midi : le colis pèse plus que les poids. C'est la partie sur la conversion : trois points, l'un sous
 * l'autre, sur le mur nu à gauche. Au sol, autour de la balance, tout ce que la boutique vend et expédie.
 */
import Revele from '@/components/mouvement/Revele';
import Fond from '@/components/agence/lieux/Fond';
import Vivant from '@/components/agence/rangee/Vivant';
import Titre from '@/components/agence/vitrine/Titre';

interface Props { id: string; titre: readonly [string, string]; points: readonly { titre: string; texte: string }[] }

export default function Balance({ id, titre, points }: Props) {
  return (
    <section className="li-piece vi-piece bo-balance" aria-labelledby={id}>
      <Fond src="/agence/lieux/boutique-balance.webp" largeur={2752} hauteur={1573} bord="bas" tailles={[1600]} className="vi-image" />
      <Vivant scene="boutique-balance" />
      <Revele className="vi-texte" debut="top 98%">
        <Titre id={id} mots={titre} className="vi-moyen" />
        <ul>
          {points.map((p) => (
            <li key={p.titre} data-revele="monte"><h3 className="cr-sous">{p.titre}</h3><p className="li-texte">{p.texte}</p></li>
          ))}
        </ul>
      </Revele>
    </section>
  );
}
