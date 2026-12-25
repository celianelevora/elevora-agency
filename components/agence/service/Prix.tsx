/**
 * PAGE DE SERVICE, troisième temps : combien ça coûte.
 * Le prix hors taxes prend toute la largeur, le prix toutes taxes comprises est en petit dessous (règle de Célian du
 * 24/12/2026). Mêmes montants que la page Tarifs et que l'accueil. `children` : le bouton et le lien.
 */
import type { ReactNode } from 'react';
import Mots from '@/components/mouvement/Mots';
import Revele from '@/components/mouvement/Revele';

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

export default function Prix({ id, titre, ht: [bas, haut], notes, compris, children }: Props) {
  return (
    <section className="sv-prix" aria-labelledby={id}>
      <Revele>
        <h2 id={id} data-revele="lignes"><Mots texte={titre} /></h2>
        <p className="sv-prix__ht" data-revele="monte">
          <span>de {nombre(bas)}</span> <span>à {nombre(haut)}&nbsp;€&nbsp;HT</span>
          <small>de {nombre(bas * TVA)} à {nombre(haut * TVA)}&nbsp;€ TTC</small>
        </p>
        <div className="sv-prix__suite">
          <div data-revele="monte">
            {notes.map((n) => <p key={n} className="sv-texte">{n}</p>)}
            <p className="sv-actions">{children}</p>
          </div>
          <div data-revele="monte">
            <h3>{compris.titre}</h3>
            <ul>{compris.points.map((p) => <li key={p} className="sv-texte">{p}</li>)}</ul>
          </div>
        </div>
      </Revele>
    </section>
  );
}
