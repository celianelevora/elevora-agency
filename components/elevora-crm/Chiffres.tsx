/**
 * Un montant dont chaque chiffre roule jusqu'à sa nouvelle valeur (retour du 23/12/2026) : de 0,9 à 1,1 s, unités
 * d'abord. Chaque chiffre a sa colonne à largeur fixe, rien ne tremble autour. Le vrai montant est dans le texte masqué,
 * juste dès le premier instant : c'est lui que lisent les lecteurs d'écran et les moteurs. Les bandes de chiffres
 * viennent du CSS (`.ch__col`), elles n'existent pas dans le texte. Mouvement réduit : la valeur change d'un coup.
 */
import { Fragment, type CSSProperties } from 'react';
import { formatEuros } from '@/lib/elevora-crm/format';

const RANGS = [4, 3, 2, 1, 0];

export default function Chiffres({ cents, muet = false }: { cents: number; muet?: boolean }) {
  const euros = String(Math.floor(cents / 100));
  const reste = cents % 100;
  const colonne = (cle: string, chiffre: string | undefined, rang: number) => (
    <i key={cle} className={`ch__col${chiffre === undefined ? ' est-vide' : ''}`} style={{ '--n': chiffre ?? 0, '--r': rang } as CSSProperties} />
  );
  return (
    <span className="ch">
      {!muet && <span className="ecrm-sr">{formatEuros(cents)}</span>}
      <span className="ch__vue" aria-hidden="true">
        {RANGS.map((r) => (
          <Fragment key={r}>
            {colonne(`e${r}`, euros[euros.length - 1 - r], r + (reste ? 2 : 0))}
            {r === 3 && <i className={`ch__sep${euros.length > 3 ? '' : ' est-vide'}`} />}
          </Fragment>
        ))}
        <i className={`ch__virgule${reste ? '' : ' est-vide'}`} />
        {colonne('d1', reste ? String(Math.floor(reste / 10)) : undefined, 1)}
        {colonne('d0', reste ? String(reste % 10) : undefined, 0)}
        <i className="ch__euro" />
      </span>
    </span>
  );
}
