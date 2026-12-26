/**
 * SITE VITRINE, le voile glisse : la lyre apparaît, la toile encore accrochée à une volute. Les quatre exigences sont à droite,
 * sur le mur nu : une ligne fine par exigence, jamais une carte.
 */
import Revele from '@/components/mouvement/Revele';
import Fond from '@/components/agence/lieux/Fond';
import Titre from './Titre';

interface Props {
  id: string;
  titre: readonly [string, string, string];
  texte: string;
  piliers: readonly { mot: string; titre: string; texte: string }[];
}

export default function Exigences({ id, titre, texte, piliers }: Props) {
  return (
    <section className="li-piece vi-piece vi-glisse" aria-labelledby={id}>
      <Fond src="/agence/lieux/vitrine-glisse.webp" largeur={2752} hauteur={1801} bord="bas" tailles={[1600]} className="vi-image" />
      <Revele className="vi-texte">
        <Titre id={id} mots={titre} className="vi-moyen" />
        <p className="li-texte vi-suite" data-revele="monte">{texte}</p>
        <ul>
          {piliers.map((p) => (
            <li key={p.titre} data-revele="monte">
              <h3 className="cr-sous">{p.titre}</h3>
              <p className="vi-mot">{p.mot}</p>
              <p className="li-texte">{p.texte}</p>
            </li>
          ))}
        </ul>
      </Revele>
    </section>
  );
}
