/**
 * CRM/ERP, dehors, la nuit : une façade de marbre dont une seule arche est allumée, celle que l'on construit pour vous.
 * Le texte tient à gauche, dans la nuit ; la lumière occupe la droite.
 * `composition` (essais du 26/12/2026, en attente de l'avis de Célian ; sans rien : la version en place) :
 * - « a » : un très grand titre dans l'ombre du mur, les trois arguments en rangée sur le sol, avant le rai de lumière ;
 * - « b » : la façade reste à l'écran, les arguments passent l'un après l'autre en pleine lumière (Defile.tsx).
 */
import type { CSSProperties } from 'react';
import Mots from '@/components/mouvement/Mots';
import Revele from '@/components/mouvement/Revele';
import Fond from '@/components/agence/lieux/Fond';
import Defile from './Defile';

interface Props {
  id: string;
  /** Le début du titre, puis les mots en italique. */
  titre: readonly [string, string];
  texte: string;
  points: readonly { titre: string; texte: string }[];
  composition?: 'a' | 'b';
}

export default function Facade({ id, titre, texte, points, composition }: Props) {
  const contenu = (
    <>
      <Fond src="/agence/lieux/crm-arches.webp" largeur={2752} hauteur={1640} bord="bas" tailles={[1600]} />
      <Revele className="cr-facade__texte" debut={composition === 'a' ? 'top 98%' : undefined}>
        <h2 id={id} data-revele="lignes"><Mots texte={titre[0]} /> <span className="li-accent"><Mots texte={titre[1]} /></span></h2>
        <p className="li-texte" data-revele="monte">{texte}</p>
        <ul>
          {points.map((p, i) => (
            <li key={p.titre} data-revele="monte" style={composition === 'b' ? ({ '--i': i } as CSSProperties) : undefined}>
              <h3>{p.titre}</h3>
              <p className="li-texte">{p.texte}</p>
            </li>
          ))}
        </ul>
      </Revele>
    </>
  );
  return (
    <section className={`li-piece li-sombre cr-facade${composition ? ` cr-facade--${composition}` : ''}`} aria-labelledby={id}>
      {composition === 'b' ? <Defile className="cr-facade__scene">{contenu}</Defile> : contenu}
    </section>
  );
}
