'use client';

/**
 * Tableau comparatif de l'onglet Indépendant (livret 1.5). En-tête collé en haut, la colonne de l'offre
 * choisie est éclairée, et l'on peut ne garder que les lignes qui diffèrent. Sur un petit écran, le tableau
 * défile dans son cadre. La ligne « Devis par IA » lit les volumes de départ publiés par le serveur.
 */
import { useState } from 'react';
import { TABLE, fill } from '@/lib/elevora-crm/copy';
import { TARIFS_PAGE } from '@/lib/produit-demo';
import type { CatalogOffer } from '@/lib/elevora-crm/types';

const CODES = ['essentiel', 'croissance', 'pilotage'] as const;

export default function EcrmTable({ offers, chosen, onChoose }: { offers: CatalogOffer[]; chosen: string; onChoose: (offer: string) => void }) {
  const [diff, setDiff] = useState(false);
  const col = (i: number) => (CODES[i] === chosen ? 'est-choisie' : '');
  return (
    <>
      <label className="tf-diff">
        <input type="checkbox" role="switch" checked={diff} onChange={(e) => setDiff(e.target.checked)} />
        <i aria-hidden="true" />
        {TARIFS_PAGE.differences}
      </label>
      <div className="tf-table" role="region" aria-label={TABLE.regionLabel} tabIndex={0}>
        <table>
          <thead>
            <tr>
              <th scope="col">{TABLE.head[0]}</th>
              {TABLE.head.slice(1).map((h, i) => (
                <th key={h} scope="col" className={col(i)}>
                  <button type="button" aria-pressed={CODES[i] === chosen} onClick={() => onChoose(CODES[i])} title={fill(TARIFS_PAGE.choisirColonne, { offre: h })}>{h}</button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {TABLE.rows.map((row) => {
              const isAi = row[0] === '{aiRow}';
              const cells = isAi
                ? [TABLE.aiRowLabel, ...CODES.map((code) => {
                    const start = offers.find((o) => o.offer === code)?.ai_volume;
                    return start === null || start === undefined ? '' : fill(TABLE.aiRowCell, { n: start });
                  })]
                : row;
              const same = new Set(cells.slice(1)).size === 1;
              return (
                <tr key={cells[0]} hidden={diff && same}>
                  <th scope="row">{cells[0]}</th>
                  {cells.slice(1).map((c, i) => (
                    <td key={i} className={`${col(i)} ${c === 'Oui' ? 'est-oui' : c === 'Non' ? 'est-non' : ''}`.trim()}>
                      {c === 'Oui' || c === 'Non' ? (
                        <>
                          <svg viewBox="0 0 24 24" aria-hidden="true"><path d={c === 'Oui' ? 'M20 6 9 17l-5-5' : 'M7 12h10'} /></svg>
                          <span className="ecrm-sr">{c}</span>
                        </>
                      ) : (
                        c
                      )}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
