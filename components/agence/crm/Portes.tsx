/**
 * CRM/ERP, le matin : deux portes côte à côte, l'abonnement et le sur-mesure. Le soleil ne touche que la seconde.
 * Un vrai tableau : chaque ligne est un panneau des deux portes, le critère se lit entre elles. `children` : le chemin
 * vers le logiciel en abonnement, posé sur le sol. Les rôles sont écrits : la grille CSS les ferait perdre.
 */
import type { ReactNode } from 'react';
import Mots from '@/components/mouvement/Mots';
import Revele from '@/components/mouvement/Revele';
import Fond from '@/components/agence/lieux/Fond';

interface Props {
  id: string;
  titre: readonly [string, string];
  /** Les deux colonnes, nommées pour les lecteurs d'écran et sur téléphone. */
  colonnes: readonly [string, string];
  lignes: readonly { critere: string; autre: string; nous: string }[];
  children: ReactNode;
}

export default function Portes({ id, titre, colonnes, lignes, children }: Props) {
  return (
    <section className="li-piece cr-portes" aria-labelledby={id}>
      <Fond src="/agence/lieux/crm-portes.webp" largeur={2752} hauteur={1796} bord="bas" tailles={[1600]} className="cr-portes__image" />
      <Revele className="cr-portes__texte">
        <h2 id={id} data-revele="lignes">
          <span><Mots texte={titre[0]} /></span>{' '}
          <span className="li-accent"><Mots texte={titre[1]} /></span>
        </h2>
        <table role="table" aria-labelledby={id} data-revele="monte">
          <thead role="rowgroup" className="cr-cache">
            <tr role="row"><td role="cell" /><th role="columnheader" scope="col">{colonnes[0]}</th><th role="columnheader" scope="col">{colonnes[1]}</th></tr>
          </thead>
          <tbody role="rowgroup">
            {lignes.map((l) => (
              <tr role="row" key={l.critere}>
                <th role="rowheader" scope="row">{l.critere}</th>
                <td role="cell" data-colonne={colonnes[0]}>{l.autre}</td>
                <td role="cell" data-colonne={colonnes[1]}>{l.nous}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Revele>
      {children}
    </section>
  );
}
