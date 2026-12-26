/**
 * MÉTHODE, une étape = une page = un endroit : la montée, la rive de nuit, le chantier, l'amphore.
 * Le décor est à droite, le texte à gauche, sur le mur nu et sur trois colonnes : ce que l'on fait (deux colonnes), puis ce
 * avec quoi le client repart, toujours à la même place et dessiné pareil (retour de Célian du 26/12/2026 : plus rien d'écrit
 * sur les marches, les socles ou les autels).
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
        <div className="me-etape__intro">
          <p className="me-etape__mention">{mention}</p>
          <p className="li-texte">{texte}</p>
        </div>
        <div className="me-etape__fait">
          <h3>Ce que l’on fait</h3>
          <ul>{points.map((p) => <li key={p} className="li-texte">{p}</li>)}</ul>
        </div>
        <div className="me-etape__emporte">
          <h3>{emporte.titre}</h3>
          <ul>{emporte.quoi.map((q) => <li key={q} className="li-texte">{q}</li>)}</ul>
        </div>
      </div>
    </section>
  );
}
