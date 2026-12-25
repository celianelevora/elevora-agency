/**
 * PAGE DE SERVICE, deuxième temps : ce que ça contient.
 * Les modules courants en colonnes, puis celui qui n'existe nulle part ailleurs, en gros plan (`children`).
 * C'est le second et dernier visuel de la page.
 */
import type { ReactNode } from 'react';
import Mots from '@/components/mouvement/Mots';
import Revele from '@/components/mouvement/Revele';

interface Props {
  id: string;
  titre: string;
  modules: readonly { titre: string; texte: string }[];
  /** Le module en gros plan, et la phrase qui dit ce que montre le visuel. */
  gros: { titre: string; texte: string; legende: string };
  children: ReactNode;
}

export default function Modules({ id, titre, modules, gros, children }: Props) {
  return (
    <section className="sv-modules" aria-labelledby={id}>
      <Revele>
        <h2 id={id} data-revele="lignes"><Mots texte={titre} /></h2>
        <ul>
          {modules.map((m) => (
            <li key={m.titre}>
              <div data-revele="monte">
                <h3>{m.titre}</h3>
                <p className="sv-texte">{m.texte}</p>
              </div>
            </li>
          ))}
        </ul>
      </Revele>
      <Revele className="sv-gros">
        <div className="sv-gros__mots" data-revele="monte">
          <h3>{gros.titre}</h3>
          <p className="sv-texte">{gros.texte}</p>
          <p className="sv-gros__legende">{gros.legende}</p>
        </div>
        <div data-revele="monte">{children}</div>
      </Revele>
    </section>
  );
}
