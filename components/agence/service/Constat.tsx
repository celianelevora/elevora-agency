/**
 * PAGE DE SERVICE, premier temps (suite) : pour qui.
 * Une grande phrase à gauche, ce à quoi l'agence s'engage à droite. Que du texte : c'est lui qui porte la partie.
 */
import Mots from '@/components/mouvement/Mots';
import Revele from '@/components/mouvement/Revele';

interface Props {
  id: string;
  titre: string;
  texte: string;
  points: readonly { titre: string; texte: string }[];
}

export default function Constat({ id, titre, texte, points }: Props) {
  return (
    <section className="sv-constat" aria-labelledby={id}>
      <Revele className="sv-constat__grille">
        <div>
          <h2 id={id} data-revele="lignes"><Mots texte={titre} /></h2>
          <p className="sv-texte" data-revele="monte">{texte}</p>
        </div>
        <ul>
          {points.map((p) => (
            <li key={p.titre} data-revele="monte">
              <h3>{p.titre}</h3>
              <p className="sv-texte">{p.texte}</p>
            </li>
          ))}
        </ul>
      </Revele>
    </section>
  );
}
