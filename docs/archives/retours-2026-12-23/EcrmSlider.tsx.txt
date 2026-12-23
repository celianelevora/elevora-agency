'use client';

/**
 * Curseur de volume de documents IA : `<input type="range">` natif qui parcourt les positions publiées par
 * le serveur. La valeur est annoncée (aria-live) et sert d'`aria-valuetext`. Les petites feuilles dessous
 * ne font que montrer la quantité (une feuille pour 5 documents).
 */
import { OFFERS, fill } from '@/lib/elevora-crm/copy';

interface Props {
  positions: number[];
  index: number;
  onChange: (index: number) => void;
}

export default function EcrmSlider({ positions, index, onChange }: Props) {
  const volume = positions[index];
  const text = fill(OFFERS.sliderValue, { volume });
  const fillPct = positions.length > 1 ? (index / (positions.length - 1)) * 100 : 0;
  const max = positions[positions.length - 1];

  return (
    <div className="tf-volume">
      <div className="tf-volume__tete">
        <label htmlFor="ecrm-volume">{OFFERS.sliderLabel}</label>
        <output htmlFor="ecrm-volume" aria-live="polite">{text}</output>
      </div>
      <input
        id="ecrm-volume"
        type="range"
        min={0}
        max={positions.length - 1}
        step={1}
        value={index}
        aria-valuetext={text}
        aria-describedby="ecrm-volume-help"
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ ['--fill' as string]: `${fillPct}%` }}
      />
      <div className="tf-volume__reperes" aria-hidden="true">
        {positions.map((p, i) => (
          <span key={p} className={i === index ? 'est-la' : i === 0 || i === positions.length - 1 || p % 50 === 0 ? 'est-repere' : ''} style={{ left: `${(i / (positions.length - 1)) * 100}%` }} onClick={() => onChange(i)}>
            {p}
          </span>
        ))}
      </div>
      <div className="tf-feuilles" aria-hidden="true">
        {Array.from({ length: Math.ceil(max / 5) }, (_, i) => (
          <i key={i} className={i * 5 < volume ? 'est-pleine' : ''} style={{ transitionDelay: `${(i % 8) * 18}ms` }} />
        ))}
      </div>
      <p id="ecrm-volume-help" className="tf-volume__aide">{OFFERS.sliderHelp}</p>
    </div>
  );
}
