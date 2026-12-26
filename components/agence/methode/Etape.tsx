/**
 * MÉTHODE, une étape = une page = un endroit : la montée, la rive de nuit, le chantier, l'amphore.
 * Le texte tient à gauche, dans le calme de l'image ; ce que le client emporte est posé dans l'architecture, à droite.
 */
import type { ReactNode } from 'react';
import Fond from '@/components/agence/lieux/Fond';

export interface EtapeMethode {
  lieu: 'montee' | 'rive' | 'chantier' | 'amphore';
  sombre?: boolean;
  numero: string;
  titre: ReactNode;
  mention: string;
  texte: string;
  points: readonly string[];
  emporte: { titre: string; quoi: readonly string[] };
}

const HAUTEURS = { montee: 1835, rive: 1835, chantier: 1835, amphore: 1835 } as const;

export default function Etape({ lieu, sombre, numero, titre, mention, texte, points, emporte }: EtapeMethode) {
  const id = `etape-${numero}`;
  return (
    <section className={`li-piece me-etape me-etape--${lieu}${sombre ? ' li-sombre' : ''}`} aria-labelledby={id}>
      <Fond src={`/agence/lieux/methode-${lieu}.webp`} largeur={2752} hauteur={HAUTEURS[lieu]} bord="bas" tailles={[1600]} />
      <div className="me-etape__texte">
        <div className="me-etape__tete">
          <span className="me-etape__numero" aria-hidden="true">{numero}</span>
          <h2 id={id}>{titre}</h2>
        </div>
        <p className="me-etape__mention">{mention}</p>
        <p className="li-texte">{texte}</p>
        <ul className="me-etape__points">
          {points.map((p) => <li key={p} className="li-texte">{p}</li>)}
        </ul>
      </div>
      <div className="me-emporte">
        <h3>{emporte.titre}</h3>
        <ul>
          {emporte.quoi.map((q) => <li key={q}>{q}</li>)}
        </ul>
      </div>
    </section>
  );
}
