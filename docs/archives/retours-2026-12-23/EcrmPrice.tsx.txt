/**
 * Un prix « TTC en grand, HT en petit à côté ». Quand le montant change, il réapparaît dans un bref fondu
 * (S15 : plus de chiffres qui défilent). Les lecteurs d'écran lisent la phrase complète (texte masqué).
 */
import { formatEuros } from '@/lib/elevora-crm/format';
import { OFFERS } from '@/lib/elevora-crm/copy';

interface Props {
  ttc: number;
  ht: number;
  /** « par mois », « par an », « par mois pour 3 licences »… */
  unit: string;
  size?: 'lg' | 'md';
}

export default function EcrmPrice({ ttc, ht, unit, size = 'lg' }: Props) {
  return (
    <span className={`tf-prix tf-prix--${size}`}>
      <span className="ecrm-sr">{`${formatEuros(ttc)} ${OFFERS.ttc}, soit ${formatEuros(ht)} ${OFFERS.ht}, ${unit}`}</span>
      <span aria-hidden="true" className="tf-prix__main" key={ttc}>
        <span className="tf-prix__ttc cl-fondu">{formatEuros(ttc)}</span>
        <span className="tf-prix__taxe">{OFFERS.ttc}</span>
      </span>
      <span aria-hidden="true" className="tf-prix__cote">{`${formatEuros(ht)} ${OFFERS.ht} ${unit}`}</span>
    </span>
  );
}
