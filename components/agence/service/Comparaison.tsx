/**
 * PAGE DE SERVICE, deuxième temps : l'autre solution et la nôtre, face à face.
 * Un vrai tableau. Le titre est coupé en deux : chaque moitié se pose au-dessus de sa colonne.
 */
import Mots from '@/components/mouvement/Mots';
import Revele from '@/components/mouvement/Revele';

interface Props {
  id: string;
  titre: readonly [string, string];
  /** Les deux colonnes, nommées pour les lecteurs d'écran et sur téléphone. */
  colonnes: readonly [string, string];
  lignes: readonly { critere: string; autre: string; nous: string }[];
}

export default function Comparaison({ id, titre, colonnes, lignes }: Props) {
  return (
    <section className="sv-face" aria-labelledby={id}>
      <Revele>
        <h2 id={id} data-revele="lignes">
          <span><Mots texte={titre[0]} /></span>{' '}
          <span className="sv-face__nous"><Mots texte={titre[1]} /></span>
        </h2>
        <table data-revele="monte" aria-labelledby={id}>
          <thead className="sv-cache">
            <tr><td /><th scope="col">{colonnes[0]}</th><th scope="col">{colonnes[1]}</th></tr>
          </thead>
          <tbody>
            {lignes.map((l) => (
              <tr key={l.critere}>
                <th scope="row">{l.critere}</th>
                <td data-colonne={colonnes[0]}>{l.autre}</td>
                <td data-colonne={colonnes[1]}>{l.nous}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Revele>
    </section>
  );
}
