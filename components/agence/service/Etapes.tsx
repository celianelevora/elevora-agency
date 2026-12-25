/**
 * PAGE DE SERVICE, deuxième temps : comment ça se passe.
 * Des étapes dans l'ordre, posées sur des marches qui montent jusqu'à la livraison. Le trait est dessiné par la feuille
 * de style, sans image ; sur petit écran, les marches deviennent une simple liste.
 */
import Link from 'next/link';
import type { CSSProperties } from 'react';
import Mots from '@/components/mouvement/Mots';
import Revele from '@/components/mouvement/Revele';

interface Props {
  id: string;
  titre: string;
  etapes: readonly { titre: string; texte: string }[];
  lien?: { href: string; texte: string };
}

export default function Etapes({ id, titre, etapes, lien }: Props) {
  return (
    <section className="sv-etapes" aria-labelledby={id}>
      <Revele>
        <h2 id={id} data-revele="lignes"><Mots texte={titre} /></h2>
        <ol style={{ '--n': etapes.length } as CSSProperties}>
          {etapes.map((e, i) => (
            <li key={e.titre} style={{ '--i': i } as CSSProperties}>
              <div data-revele="monte">
                <h3>{e.titre}</h3>
                <p className="sv-texte">{e.texte}</p>
              </div>
            </li>
          ))}
        </ol>
        {lien && <p data-revele="monte"><Link href={lien.href} className="sv-lien">{lien.texte}</Link></p>}
      </Revele>
    </section>
  );
}
