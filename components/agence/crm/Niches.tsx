/**
 * CRM/ERP, la première salle : cinq niches taillées dans le mur, un module dans chacune. Dessous, sur le sol poli, le
 * module qui n'existe nulle part ailleurs, en vrai (`children`). Sous 1180 px, les niches laissent place à une liste.
 */
import type { ReactNode } from 'react';
import Mots from '@/components/mouvement/Mots';
import Revele from '@/components/mouvement/Revele';
import Fond from '@/components/agence/lieux/Fond';

interface Props {
  id: string;
  titre: readonly [string, string];
  modules: readonly { titre: string; texte: string }[];
  gros: { titre: string; texte: string; legende: string };
  children: ReactNode;
}

export default function Niches({ id, titre, modules, gros, children }: Props) {
  return (
    <section className="li-piece cr-niches" aria-labelledby={id}>
      <Fond src="/agence/lieux/crm-modules.webp" largeur={2752} hauteur={1983} bord="bas" tailles={[1600]} className="cr-niches__mur" />
      <Fond src="/agence/lieux/tarifs-sol-des-prix.webp" largeur={2752} hauteur={1309} bord="bas" tailles={[1600]} className="cr-niches__sol" />
      <Revele className="cr-niches__haut">
        <h2 id={id} data-revele="lignes"><Mots texte={titre[0]} /> <span className="li-accent"><Mots texte={titre[1]} /></span></h2>
        <ul>
          {modules.map((m) => (
            <li key={m.titre} data-revele="monte">
              <h3>{m.titre}</h3>
              <p className="li-texte">{m.texte}</p>
            </li>
          ))}
        </ul>
      </Revele>
      <Revele className="cr-niches__bas">
        <div className="cr-niches__mots" data-revele="monte">
          <h3>{gros.titre}</h3>
          <p className="li-texte">{gros.texte}</p>
          <p className="cr-niches__legende">{gros.legende}</p>
        </div>
        <div className="cr-niches__ecran" data-revele="monte">{children}</div>
      </Revele>
    </section>
  );
}
