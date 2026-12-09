/**
 * Tableau comparatif de l'onglet Indépendant (livret 1.5). Le tableau défile dans son
 * propre cadre sur un petit écran. La ligne « Devis par IA » lit les volumes de départ
 * publiés par le serveur.
 */
import { TABLE, fill } from '@/lib/elevora-crm/copy';
import type { CatalogOffer } from '@/lib/elevora-crm/types';

export default function EcrmTable({ offers }: { offers: CatalogOffer[] }) {
  return (
    <div className="ecrm-table-wrap" role="region" aria-label={TABLE.regionLabel} tabIndex={0}>
      <table className="ecrm-table">
        <thead>
          <tr>
            {TABLE.head.map((h, i) => (
              <th key={h} scope="col" className={i === 0 ? 'ecrm-table__fn' : undefined}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {TABLE.rows.map((row) => {
            const isAi = row[0] === '{aiRow}';
            const cells = isAi
              ? [TABLE.aiRowLabel, ...['essentiel', 'croissance', 'pilotage'].map((code) => {
                  const start = offers.find((o) => o.offer === code)?.ai_volume;
                  return start === null || start === undefined ? '' : fill(TABLE.aiRowCell, { n: start });
                })]
              : row;
            return (
              <tr key={cells[0]}>
                <th scope="row" className="ecrm-table__fn">
                  {cells[0]}
                </th>
                {cells.slice(1).map((c, i) => (
                  <td key={i} className={c === 'Oui' ? 'is-yes' : c === 'Non' ? 'is-no' : undefined}>
                    {c === 'Oui' || c === 'Non' ? (
                      <>
                        <span aria-hidden="true" className="ecrm-table__mark">
                          {c === 'Oui' ? '✓' : '—'}
                        </span>
                        <span className="ecrm-table__word">{c}</span>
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
  );
}
