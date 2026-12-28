/**
 * SITE VITRINE, les quatre exigences, un matin rose : à gauche, un meuble de pierre à quatre cases, une par exigence (le compas, la
 * loupe, la clé, le chronomètre). À droite, sur le mur nu, une ligne fine par exigence, jamais une carte.
 */
import Revele from '@/components/mouvement/Revele';
import Fond from '@/components/agence/lieux/Fond';
import Vivant from '@/components/agence/rangee/Vivant';
import Titre from './Titre';

interface Props {
  id: string;
  titre: readonly [string, string, string];
  texte: string;
  piliers: readonly { mot: string; titre: string; texte: string }[];
}

export default function Exigences({ id, titre, texte, piliers }: Props) {
  return (
    <section className="li-piece vi-piece vi-outils" aria-labelledby={id}>
      <Fond src="/agence/lieux/vitrine-outils.webp" largeur={2752} hauteur={1573} bord="bas" tailles={[1600]} className="vi-image" />
      <Vivant scene="vitrine-outils" />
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
