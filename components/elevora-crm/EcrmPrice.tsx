/**
 * Un prix « TTC en grand, HT en petit dessous ». Les chiffres du TTC roulent quand il change (Chiffres).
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
      <span className="ecrm-sr">{`${formatEuros(ttc)} ${OFFERS.ttc}, soit ${formatEuros(ht)} ${OFFERS.ht}, ${unit}`}</span>
      <span aria-hidden="true" className="tf-prix__ttc"><Chiffres cents={ttc} muet /></span>
      <span aria-hidden="true" className="tf-prix__cote"><b>{`${OFFERS.ttc} ${unit}`}</b>{`${formatEuros(ht)} ${OFFERS.ht}`}</span>
    </p>
  );
}
