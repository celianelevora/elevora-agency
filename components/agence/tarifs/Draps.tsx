/** TARIFS, entre deux grands draps clairs : ce que tout projet comprend. */
import type { ReactNode } from 'react';
import Mots from '@/components/mouvement/Mots';
import Revele from '@/components/mouvement/Revele';
import Fond from '@/components/agence/lieux/Fond';

export default function Draps({ compris }: { compris: readonly { title: string; desc: ReactNode }[] }) {
  return (
    <section className="li-piece ta-draps" aria-labelledby="ta-draps-titre">
      <Fond src="/agence/lieux/tarifs-draps.webp" largeur={2752} hauteur={1988} bord="bas" tailles={[1600]} />
      <Revele className="ta-draps__dedans">
        <h2 id="ta-draps-titre" data-revele="lignes">
          <Mots texte="Quel que soit votre projet," /> <span className="ta-ligne"><Mots texte="vous" /> <span className="li-accent"><Mots texte="repartez avec." /></span></span>
        </h2>
        <ul>
          {compris.map(({ title, desc }) => (
            <li key={title} data-revele="monte">
              <h3>{title}</h3>
              <p className="li-texte">{desc}</p>
            </li>
          ))}
        </ul>
      </Revele>
    </section>
  );
}
