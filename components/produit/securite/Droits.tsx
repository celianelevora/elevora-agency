'use client';

/** Les droits d'un employé, à régler soi-même : ce qu'il voit change aussitôt. Démonstration, rien n'est enregistré. */
import { useState } from 'react';
import Icone from '@/components/produit/ciel/icones';
import { PAGE_SECURITE } from '@/lib/produit-securite';

const T = PAGE_SECURITE.acces;

export default function Droits() {
  const [d, setD] = useState(() => T.lignes.map((l) => ({ voir: l.voir as boolean, modifier: l.modifier as boolean })));
  const regler = (i: number, quoi: 'voir' | 'modifier', v: boolean) =>
    setD((a) => a.map((x, k) => (k !== i ? x : quoi === 'voir' ? { voir: v, modifier: v && x.modifier } : { voir: v || x.voir, modifier: v })));
  return (
    <div className="cl-fen dr">
      <div className="cl-carte dr__regle">
        <p className="dr__qui"><i className="cl-av cl-av--vert">SB</i><span><b>{T.employe}</b><small>{T.role}</small></span></p>
        <table>
          <thead><tr><td /><th scope="col">{T.voir}</th><th scope="col">{T.modifier}</th></tr></thead>
          <tbody>
            {T.lignes.map((l, i) => (
              <tr key={l.cle}>
                <th scope="row">{l.nom}</th>
                {(['voir', 'modifier'] as const).map((q) => (
                  <td key={q}>
                    <label className="dr__c"><input type="checkbox" checked={d[i][q]} onChange={(e) => regler(i, q, e.target.checked)} aria-label={`${l.nom}, ${T[q].toLowerCase()}`} /><i><Icone nom="ok" /></i></label>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="dr__ecran" aria-live="polite">
        {T.lignes.map((l, i) => (
          <li key={l.cle} className={d[i].voir ? undefined : 'est-ferme'}>
            <Icone nom={d[i].voir ? l.icone : 'cadenas'} />
            <b>{l.nom}</b>
            <span>{d[i].modifier ? T.peutModifier : d[i].voir ? T.peutVoir : T.refus}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
