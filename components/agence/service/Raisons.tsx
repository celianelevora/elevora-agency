/**
 * PAGE DE SERVICE, deuxième temps (fin) : pourquoi.
 * Des raisons qui n'ont pas le même poids : la dernière, celle qui décide, est écrite en grand.
 */
import Mots from '@/components/mouvement/Mots';
import Revele from '@/components/mouvement/Revele';

interface Props {
  id: string;
  titre: string;
  raisons: readonly { titre: string; texte: string }[];
}

export default function Raisons({ id, titre, raisons }: Props) {
  return (
    <section className="sv-raisons" aria-labelledby={id}>
      <Revele>
        <h2 id={id} data-revele="lignes"><Mots texte={titre} /></h2>
        <ul>
          {raisons.map((r) => (
            <li key={r.titre} data-revele="monte">
              <h3>{r.titre}</h3>
              <p className="sv-texte">{r.texte}</p>
            </li>
          ))}
        </ul>
      </Revele>
    </section>
  );
}
