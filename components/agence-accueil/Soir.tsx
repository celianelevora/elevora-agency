'use client';

import { useEffect, useRef } from 'react';
import { calme } from './outils';
import { BANC, LOIN } from './temple-images';

/**
 * Le décor de la dernière partie : on a reculé, le temple entier est au loin sur la mer de nuages, sa colonne
 * rebâtie debout ; le soir tombe puis c'est la nuit. Des images (scripts/rendu), et deux nombres posés au
 * défilement sur la section : `--pres` (1 de près, 0 au loin) et `--nuit` (0 le soir, 1 la nuit). Sans script,
 * c'est la nuit et le temple est au loin.
 */
export default function Soir() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const decor = ref.current;
    const section = decor?.parentElement;
    if (!decor || !section) return;
    const fixe = calme();
    let image = 0;
    const doux = (de: number, a: number, x: number) => {
      const t = Math.min(1, Math.max(0, (x - de) / (a - de)));
      return t * t * (3 - 2 * t);
    };
    const poser = () => {
      image = 0;
      const r = section.getBoundingClientRect();
      // 0 quand la section entre par le bas de l'écran, 1 quand son bas y arrive
      const p = (window.innerHeight - r.top) / Math.max(1, r.height);
      section.style.setProperty('--nuit', (fixe ? (p > 0.76 ? 1 : 0) : doux(0.54, 0.97, p)).toFixed(3));
      section.style.setProperty('--pres', fixe ? '0' : (1 - doux(0.12, 0.92, p)).toFixed(3));
    };
    const demander = () => {
      if (!image) image = requestAnimationFrame(poser);
    };
    const vigie = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        window.addEventListener('scroll', demander, { passive: true });
        window.addEventListener('resize', demander);
      } else {
        window.removeEventListener('scroll', demander);
        window.removeEventListener('resize', demander);
      }
      demander();
    }, { rootMargin: '20% 0px' });
    vigie.observe(section);
    return () => {
      vigie.disconnect();
      window.removeEventListener('scroll', demander);
      window.removeEventListener('resize', demander);
      cancelAnimationFrame(image);
    };
  }, []);
  const mer = '(max-width: 767px) 260vw, 104vw';
  const temple = '(max-width: 767px) 120vw, 42vw';
  return (
    <div className="ga-soir" ref={ref} aria-hidden="true">
      <div className="ga-soir__vue">
        {/* eslint-disable @next/next/no-img-element */}
        <img className="ga-soir__mer" src={LOIN.merSoir.src} srcSet={LOIN.merSoir.srcSet} sizes={mer} alt="" loading="lazy" decoding="async" />
        <img className="ga-soir__mer ga-soir__nuit" src={LOIN.merNuit.src} srcSet={LOIN.merNuit.srcSet} sizes={mer} alt="" loading="lazy" decoding="async" />
        <div className="ga-soir__temple">
          <img className="ga-soir__pierre" src={LOIN.soir.src} srcSet={LOIN.soir.srcSet} sizes={temple} alt="" loading="lazy" decoding="async" />
          <img className="ga-soir__pierre ga-soir__nuit" src={LOIN.nuit.src} srcSet={LOIN.nuit.srcSet} sizes={temple} alt="" loading="lazy" decoding="async" />
          <img className="ga-soir__banc" src={BANC.aube.src} srcSet={BANC.aube.srcSet} sizes={temple} alt="" loading="lazy" decoding="async" />
          <img className="ga-soir__banc ga-soir__nuit" src={BANC.nuit.src} srcSet={BANC.nuit.srcSet} sizes={temple} alt="" loading="lazy" decoding="async" />
        </div>
        {/* eslint-enable @next/next/no-img-element */}
      </div>
    </div>
  );
}
