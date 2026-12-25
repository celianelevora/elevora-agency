/**
 * CRM/ERP, la première salle : cinq niches dans le mur, un objet de marbre par module (amphore, pièces, laurier, sablier,
 * clé), et le texte gravé sur le piédestal. Devant, debout sur le sol poli, le module qui n'existe nulle part ailleurs, en
 * vrai (`children`). Sous 1180 px, chaque niche est une image à côté de son texte.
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
      <Fond src="/agence/lieux/crm-modules.webp" largeur={2752} hauteur={2257} bord="bas" tailles={[1600]} className="cr-niches__mur" />
      <Fond src="/agence/lieux/tarifs-sol-des-prix.webp" largeur={2752} hauteur={1309} bord="bas" tailles={[1600]} className="cr-niches__sol" />
      <Revele className="cr-niches__haut">
        <h2 id={id} data-revele="lignes"><Mots texte={titre[0]} /> <span className="li-accent"><Mots texte={titre[1]} /></span></h2>
        <ul>
          {modules.map((m, i) => (
            <li key={m.titre} data-revele="monte">
              <img className="cr-niches__objet" src={`/agence/lieux/crm-module-${i + 1}.webp`} alt="" aria-hidden="true" width={428} height={545} loading="lazy" decoding="async" />
              <div>
                <h3>{m.titre}</h3>
                <p className="li-texte">{m.texte}</p>
              </div>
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
