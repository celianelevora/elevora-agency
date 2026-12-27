/**
 * CRM/ERP, la première salle : cinq niches dans le mur, un objet de marbre par module (amphore, pièces, laurier, sablier,
 * clé). Le titre est sur le mur nu au-dessus, les cinq textes sur le mur nu au-dessous, chacun aligné sur sa niche (retour de
 * Célian du 26/12/2026 : plus rien d'écrit sur les piédestaux). Plus bas, debout sur le sol poli, le module qui n'existe nulle
 * part ailleurs, en vrai (`children`), et son texte à côté. Sous 1180 px, chaque niche est une image à côté de son texte.
 */
import type { ReactNode } from 'react';
import Mots from '@/components/mouvement/Mots';
import Revele from '@/components/mouvement/Revele';
import Fond from '@/components/agence/lieux/Fond';
import Vivant from '@/components/agence/rangee/Vivant';

interface Props {
  id: string;
  titre: readonly [string, string];
  modules: readonly { titre: string; texte: string }[];
  gros: { titre: string; texte: string; legende: string };
  children: ReactNode;
}

/** la niche du sablier dans l'image entière (scripts/rendu/lieux-taches.mjs, crm-module-4) : en dessous de 1180 px, elle est montrée seule */
const SABLIER = [0.5 + (1.51 - 0.588) / 8.496, (4.65 - 2.788) / 4.8, 1.176 / 8.496, 1.588 / 4.8] as const;

export default function Niches({ id, titre, modules, gros, children }: Props) {
  return (
    <section className="li-piece cr-niches" aria-labelledby={id}>
      <Fond src="/agence/lieux/crm-modules.webp" largeur={2752} hauteur={1555} tailles={[1600]} className="cr-niches__mur" />
      <Vivant scene="crm-modules" />
      {/* les textes sont au bas de l'écran quand la salle arrive : ils entrent dès qu'ils sont visibles */}
      <Revele className="cr-niches__haut" debut="top 98%">
        <h2 id={id} className="cr-titre" data-revele="lignes"><Mots texte={titre[0]} /> <span className="li-accent"><Mots texte={titre[1]} /></span></h2>
        <ul>
          {modules.map((m, i) => (
            <li key={m.titre} data-revele="monte">
              <img className="cr-niches__objet" src={`/agence/lieux/crm-module-${i + 1}.webp`} alt="" aria-hidden="true" width={428} height={578} loading="lazy" decoding="async" />
              {i === 3 && <Vivant scene="crm-modules" coupe={SABLIER} />}
              <div>
                <h3 className="cr-sous">{m.titre}</h3>
                <p className="li-texte">{m.texte}</p>
              </div>
            </li>
          ))}
        </ul>
      </Revele>
      <div className="cr-etabli">
        <Fond src="/agence/lieux/crm-etabli.webp" largeur={2752} hauteur={1327} bord="bas" tailles={[1600]} />
        <Revele className="cr-etabli__texte">
          <div className="cr-etabli__mots" data-revele="monte">
            <h3>{gros.titre}</h3>
            <p className="li-texte">{gros.texte}</p>
            <p className="cr-etabli__legende">{gros.legende}</p>
          </div>
          <div className="cr-etabli__ecran" data-revele="monte">{children}</div>
        </Revele>
      </div>
    </section>
  );
}
