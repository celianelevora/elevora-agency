/**
 * CRM/ERP, le matin : une seule grande niche au bord d'un bassin, et le prix dedans. Hors taxes en grand, toutes taxes
 * comprises en petit dessous (règle de Célian du 24/12/2026). Mêmes montants que la page Tarifs et que l'accueil.
 * `children` : le bouton et le lien.
 */
import type { ReactNode } from 'react';
import Mots from '@/components/mouvement/Mots';
import Revele from '@/components/mouvement/Revele';
import Fond from '@/components/agence/lieux/Fond';

const TVA = 1.2;
const nombre = (n: number) => new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(n).replace(/\s/g, '\u00a0');

interface Props {
  id: string;
  titre: string;
  /** Hors taxes, en euros : du plus petit au plus grand projet. */
  ht: readonly [number, number];
  notes: readonly string[];
  compris: { titre: string; points: readonly string[] };
  children: ReactNode;
}

export default function NichePrix({ id, titre, ht: [bas, haut], notes, compris, children }: Props) {
  return (
    <section className="li-piece cr-prix" aria-labelledby={id}>
      <Fond src="/agence/lieux/crm-bassin.webp" largeur={2752} hauteur={1968} bord="bas" tailles={[1600]} />
      <Revele className="cr-prix__texte">
        <div className="cr-prix__gauche">
          <h2 id={id} data-revele="lignes"><Mots texte={titre} /></h2>
          <div data-revele="monte">{notes.map((n) => <p key={n} className="li-texte">{n}</p>)}</div>
        </div>
        <div className="cr-prix__niche" data-revele="monte">
          <p className="cr-prix__ht">
            <span>de {nombre(bas)}</span> <span>à {nombre(haut)}&nbsp;€&nbsp;HT</span>
            <small>de {nombre(bas * TVA)} à {nombre(haut * TVA)}&nbsp;€ TTC</small>
          </p>
          <p className="cr-prix__gestes">{children}</p>
        </div>
        <div className="cr-prix__droite" data-revele="monte">
          <h3>{compris.titre}</h3>
          <ul>{compris.points.map((p) => <li key={p} className="li-texte">{p}</li>)}</ul>
        </div>
      </Revele>
    </section>
  );
}
