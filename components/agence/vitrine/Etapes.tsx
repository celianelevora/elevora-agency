/**
 * SITE VITRINE, les quatre étapes, la nuit : le même site à quatre moments, sur une longue console. Le croquis, la maquette, le code,
 * le site fini. Une étape au-dessus de chacun. Sur un téléphone, chaque étape porte son propre morceau de l'image.
 */
import Revele from '@/components/mouvement/Revele';
import Fond from '@/components/agence/lieux/Fond';
import Titre from './Titre';

interface Props {
  id: string;
  titre: readonly [string, string, string];
  etapes: readonly { mot: string; titre: string; texte: string }[];
}

export default function Etapes({ id, titre, etapes }: Props) {
  return (
    <section className="li-piece li-sombre vi-piece vi-etapes" aria-labelledby={id}>
      <Fond src="/agence/lieux/vitrine-panneaux.webp" largeur={2752} hauteur={1573} bord="bas" tailles={[1600]} className="vi-image" />
      <Revele className="vi-texte" debut="top 98%">
        <Titre id={id} mots={titre} className="vi-moyen" />
        <ol className="vi-colonnes">
          {etapes.map((e) => (
            <li key={e.titre} data-revele="monte">
              <p className="vi-mot">{e.mot}</p>
              <h3>{e.titre}</h3>
              <p className="li-texte">{e.texte}</p>
              <span className="vi-vignette" aria-hidden="true" />
            </li>
          ))}
        </ol>
      </Revele>
    </section>
  );
}
