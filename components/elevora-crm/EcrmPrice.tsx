'use client';

/**
 * Un prix « TTC en grand, HT en petit à côté ». Quand le montant change, le TTC roule
 * de l'ancienne à la nouvelle valeur (GSAP) ; mouvement réduit : bref fondu, sans roulement.
 * Les lecteurs d'écran lisent toujours la valeur finale (texte masqué à côté).
 */
import { useEffect, useRef, useState } from 'react';
import { formatEuros } from '@/lib/elevora-crm/format';
import { OFFERS } from '@/lib/elevora-crm/copy';
import { MOTION, gsap, prefersReducedMotion, registerGsap } from './motion';

registerGsap();

interface Props {
  ttc: number;
  ht: number;
  /** « par mois », « par an », « par mois pour 3 licences »… */
  unit: string;
  size?: 'lg' | 'md';
}

export default function EcrmPrice({ ttc, ht, unit, size = 'lg' }: Props) {
  const ttcRef = useRef<HTMLSpanElement>(null);
  const htRef = useRef<HTMLSpanElement>(null);
  const shown = useRef(ttc);
  // Texte initial figé : ensuite, seul l'effet ci-dessous écrit le montant (React ne le réécrit pas).
  const [initialTtc] = useState(ttc);

  useEffect(() => {
    const el = ttcRef.current;
    if (!el) return;
    const from = shown.current;
    shown.current = ttc;
    if (from === ttc) {
      el.textContent = formatEuros(ttc);
      return;
    }
    if (prefersReducedMotion()) {
      el.textContent = formatEuros(ttc);
      gsap.fromTo([el, htRef.current], { autoAlpha: 0.35 }, { autoAlpha: 1, duration: MOTION.reduced });
      return;
    }
    const counter = { v: from };
    const tween = gsap.to(counter, {
      v: ttc,
      duration: MOTION.roll,
      ease: 'power2.out',
      onUpdate: () => {
        el.textContent = formatEuros(Math.round(counter.v));
      },
      onComplete: () => {
        el.textContent = formatEuros(ttc);
      },
    });
    gsap.fromTo(htRef.current, { autoAlpha: 0.4 }, { autoAlpha: 1, duration: MOTION.roll });
    return () => {
      tween.kill();
      el.textContent = formatEuros(ttc);
    };
  }, [ttc]);

  return (
    <p className={`ecrm-price ecrm-price--${size}`}>
      <span className="ecrm-sr">{`${formatEuros(ttc)} ${OFFERS.ttc}, soit ${formatEuros(ht)} ${OFFERS.ht}, ${unit}`}</span>
      <span aria-hidden="true" className="ecrm-price__main">
        <span ref={ttcRef} className="ecrm-price__ttc">{formatEuros(initialTtc)}</span>
        <span className="ecrm-price__tax">{OFFERS.ttc}</span>
      </span>
      <span aria-hidden="true" className="ecrm-price__side">
        <span ref={htRef} className="ecrm-price__ht">{`${formatEuros(ht)} ${OFFERS.ht}`}</span>
        <span className="ecrm-price__unit">{unit}</span>
      </span>
    </p>
  );
}
