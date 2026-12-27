/**
 * SITE VITRINE, les quatre étapes, la nuit : le même site à quatre moments, sur une longue console. Le croquis, la maquette, le code,
 * le site fini. Une étape au-dessus de chacun. Sur un téléphone, chaque étape porte son propre morceau de l'image ;
 * au-dessus, chaque écran s'agrandit au survol (rangee/Rangee.tsx).
 */
import Revele from '@/components/mouvement/Revele';
import Rangee from '@/components/agence/rangee/Rangee';
import Titre from './Titre';

interface Props {
  id: string;
  titre: readonly [string, string, string];
  etapes: readonly { mot: string; titre: string; texte: string }[];
}

export default function Etapes({ id, titre, etapes }: Props) {
  return (
    <section className="li-piece li-sombre vi-piece vi-etapes" aria-labelledby={id}>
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
      <Rangee nom="vitrine-panneaux" blocs={etapes.map((e) => e.titre)} />
    </section>
  );
}
