/**
 * SITE E-COMMERCE, le départ, le soir : six colis prêts sur un long banc, entre deux lanternes ; six fonctions au-dessus, sur le
 * mur nu, en trois colonnes.
 */
import Revele from '@/components/mouvement/Revele';
import Fond from '@/components/agence/lieux/Fond';
import Titre from '@/components/agence/vitrine/Titre';

interface Props { id: string; titre: readonly [string, string]; fonctions: readonly { titre: string; texte: string }[] }

export default function Depart({ id, titre, fonctions }: Props) {
  return (
    <section className="li-piece li-sombre bo-piece bo-depart" aria-labelledby={id}>
      <Fond src="/agence/lieux/boutique-depart.webp" largeur={2752} hauteur={1673} bord="bas" tailles={[1600]} className="bo-image" />
      <Revele className="bo-texte" debut="top 98%">
        <Titre id={id} mots={titre} className="bo-grand" />
        <ul>
          {fonctions.map((f) => (
            <li key={f.titre} data-revele="monte"><h3 className="cr-sous">{f.titre}</h3><p className="li-texte">{f.texte}</p></li>
          ))}
        </ul>
      </Revele>
    </section>
  );
}
