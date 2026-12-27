/**
 * SITE VITRINE, trois métiers, la nuit : le tour du potier, le bureau et ses livres, la petite boutique allumée. Un profil au-dessus de
 * chacun, sur le mur nu. Sur un téléphone, chaque profil porte son propre morceau de l'image ; au-dessus, chaque scène
 * s'agrandit au survol (rangee/Rangee.tsx).
 */
import Revele from '@/components/mouvement/Revele';
import Rangee from '@/components/agence/rangee/Rangee';
import Titre from './Titre';

interface Props {
  id: string;
  titre: readonly [string, string];
  texte: string;
  profils: readonly { mot: string; titre: string; texte: string }[];
}

export default function Metiers({ id, titre, texte, profils }: Props) {
  return (
    <section className="li-piece li-sombre vi-piece vi-metiers" aria-labelledby={id}>
      <Revele className="vi-texte" debut="top 98%">
        <Titre id={id} mots={titre} className="vi-moyen" />
        <p className="li-texte vi-chapeau" data-revele="monte">{texte}</p>
        <ul className="vi-colonnes">
          {profils.map((p) => (
            <li key={p.titre} data-revele="monte">
              <p className="vi-mot">{p.mot}</p>
              <h3>{p.titre}</h3>
              <p className="li-texte">{p.texte}</p>
              <span className="vi-vignette" aria-hidden="true" />
            </li>
          ))}
        </ul>
      </Revele>
      <Rangee nom="vitrine-metiers" blocs={profils.map((p) => p.titre)} />
    </section>
  );
}
