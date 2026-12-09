'use client';

/**
 * Curseur de volume de documents IA : `<input type="range">` natif qui parcourt les
 * positions publiées par le serveur. La valeur est annoncée (aria-live) et sert
 * d'`aria-valuetext`. Le remplissage de la piste suit la position.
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

  return (
    <div className="ecrm-slider">
      <div className="ecrm-slider__head">
        <label htmlFor="ecrm-volume" className="ecrm-slider__label">
          {OFFERS.sliderLabel}
        </label>
        <output htmlFor="ecrm-volume" className="ecrm-slider__value" aria-live="polite">
          {text}
        </output>
      </div>
      <input
        id="ecrm-volume"
        className="ecrm-slider__input"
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
      <div className="ecrm-slider__ticks" aria-hidden="true">
        {positions.map((p, i) => (
          <span key={p} className={`ecrm-slider__tick${i === index ? ' is-on' : ''}`} style={{ left: `${(i / (positions.length - 1)) * 100}%` }}>
            {p}
          </span>
        ))}
      </div>
      <p id="ecrm-volume-help" className="ecrm-slider__help">
        {OFFERS.sliderHelp}
      </p>
    </div>
  );
}
