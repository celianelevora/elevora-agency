/**
 * SITE VITRINE, la réserve, la nuit : trois œuvres attendent sous leur toile, de plus en plus hautes. Un profil au-dessus de
 * chacune, sur le mur nu. Sous 1180 px : la liste d'abord, le banc dessous.
 */
import Revele from '@/components/mouvement/Revele';
import Fond from '@/components/agence/lieux/Fond';
import Titre from './Titre';

interface Props {
  id: string;
  titre: readonly [string, string];
  texte: string;
  profils: readonly { mot: string; titre: string; texte: string }[];
}

export default function Reserve({ id, titre, texte, profils }: Props) {
  return (
    <section className="li-piece li-sombre vi-piece vi-reserve" aria-labelledby={id}>
      <Fond src="/agence/lieux/vitrine-reserve.webp" largeur={2752} hauteur={1933} bord="bas" tailles={[1600]} className="vi-image" />
      <Revele className="vi-texte" debut="top 98%">
        <Titre id={id} mots={titre} className="vi-grand" />
        <p className="li-texte vi-chapeau" data-revele="monte">{texte}</p>
        <ul className="vi-colonnes">
          {profils.map((p) => (
            <li key={p.titre} data-revele="monte">
              <p className="vi-mot">{p.mot}</p>
              <h3>{p.titre}</h3>
              <p className="li-texte">{p.texte}</p>
            </li>
          ))}
        </ul>
      </Revele>
    </section>
  );
}
