/**
 * Un prix « hors taxes en grand, TTC en petit dessous » (retour du 24/12/2026). Les chiffres du HT roulent quand il change (Chiffres).
 * Les lecteurs d'écran lisent la phrase complète (texte masqué), toujours à la valeur finale.
 */
import { formatEuros } from '@/lib/elevora-crm/format';
import { OFFERS } from '@/lib/elevora-crm/copy';
import Chiffres from './Chiffres';

interface Props {
  ttc: number;
  ht: number;
  /** « par mois », « par an », « par mois pour 3 licences »… */
  unit: string;
}

export default function EcrmPrice({ ttc, ht, unit }: Props) {
  return (
    <p className="tf-prix">
      <span className="ecrm-sr">{`${formatEuros(ht)} ${OFFERS.ht} ${unit}, soit ${formatEuros(ttc)} ${OFFERS.ttc}`}</span>
      <span aria-hidden="true" className="tf-prix__grand"><Chiffres cents={ht} muet /></span>
      <span aria-hidden="true" className="tf-prix__cote"><b>{`${OFFERS.ht} ${unit}`}</b><small>{`soit ${formatEuros(ttc)} ${OFFERS.ttc}`}</small></span>
    </p>
  );
}
