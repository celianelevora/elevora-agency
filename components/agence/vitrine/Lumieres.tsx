/**
 * SITE VITRINE, les quatre lumières, la nuit : la même petite lyre, quatre fois, de la pénombre à la pleine lumière. Une étape
 * au-dessus de chacune. Sous la tablette, le même mur porte la partie suivante, les technos (deux titres, deux sections, une image).
 */
import Revele from '@/components/mouvement/Revele';
import Fond from '@/components/agence/lieux/Fond';
import Titre from './Titre';

interface Props {
  id: string;
  titre: readonly [string, string, string];
  etapes: readonly { mot: string; titre: string; texte: string }[];
  technos: { id: string; titre: readonly [string, string, string]; texte: string; chiffres: readonly { valeur: string; legende: string }[] };
}

export default function Lumieres({ id, titre, etapes, technos }: Props) {
  return (
    <div className="li-sombre vi-piece vi-lumieres">
      <Fond src="/agence/lieux/vitrine-lumieres.webp" largeur={2752} hauteur={2532} bord="bas" tailles={[1600]} className="vi-image" />
      <section className="vi-texte" aria-labelledby={id}>
        <Revele debut="top 98%">
          <Titre id={id} mots={titre} className="vi-grand" />
          <ol className="vi-colonnes">
            {etapes.map((e) => (
              <li key={e.titre} data-revele="monte">
                <p className="vi-mot">{e.mot}</p>
                <h3>{e.titre}</h3>
                <p className="li-texte">{e.texte}</p>
              </li>
            ))}
          </ol>
        </Revele>
      </section>
      <section className="vi-technos" aria-labelledby={technos.id}>
        <Revele>
          <div>
            <Titre id={technos.id} mots={technos.titre} className="vi-moyen" />
            <p className="li-texte vi-suite" data-revele="monte">{technos.texte}</p>
          </div>
          <dl>
            {technos.chiffres.map((c) => (
              <div key={c.legende} data-revele="monte"><dt className="li-texte">{c.legende}</dt><dd>{c.valeur}</dd></div>
            ))}
          </dl>
        </Revele>
      </section>
    </div>
  );
}
