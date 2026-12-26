/**
 * SITE E-COMMERCE, le comptoir, à midi : une grande balance de laiton où le colis pèse plus que les poids. C'est la partie sur la
 * conversion : trois points, l'un sous l'autre, sur le mur nu à gauche.
 */
import Revele from '@/components/mouvement/Revele';
import Fond from '@/components/agence/lieux/Fond';
import Titre from '@/components/agence/vitrine/Titre';

interface Props { id: string; titre: readonly [string, string]; points: readonly { titre: string; texte: string }[] }

export default function Comptoir({ id, titre, points }: Props) {
  return (
    <section className="li-piece bo-piece bo-comptoir" aria-labelledby={id}>
      <Fond src="/agence/lieux/boutique-comptoir.webp" largeur={2752} hauteur={1580} bord="bas" tailles={[1600]} className="bo-image" />
      <Revele className="bo-texte" debut="top 98%">
        <Titre id={id} mots={titre} className="bo-grand" />
        <ul>
          {points.map((p) => (
            <li key={p.titre} data-revele="monte"><h3 className="cr-sous">{p.titre}</h3><p className="li-texte">{p.texte}</p></li>
          ))}
        </ul>
      </Revele>
    </section>
  );
}
