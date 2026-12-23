'use client';

/**
 * Charge un morceau d'interface quand sa section approche de l'écran (et pas avant). Rend aussi le drapeau
 * « sortie » : la section a quitté l'écran, la démonstration peut se remettre à zéro, comme dans la scène.
 */
import { useEffect, useRef, useState, type ComponentType, type RefObject } from 'react';

export function useApproche<P>(cible: RefObject<HTMLElement | null>, charger: () => Promise<{ default: ComponentType<P> }>) {
  const [Composant, setComposant] = useState<ComponentType<P> | null>(null);
  const charge = useRef(charger);
  useEffect(() => {
    const el = cible.current;
    if (!el) return;
    let vivant = true;
    const poser = () => void charge.current().then((m) => vivant && setComposant(() => m.default));
    if (!('IntersectionObserver' in window)) {
      poser();
      return () => { vivant = false; };
    }
    const obs = new IntersectionObserver(
      (e) => {
        if (e.some((x) => x.isIntersecting)) {
          obs.disconnect();
          poser();
        }
      },
      { rootMargin: '700px 0px' },
    );
    obs.observe(el);
    return () => { vivant = false; obs.disconnect(); };
  }, [cible]);
  return Composant;
}

/** Appelle `remettre` chaque fois que la section quitte complètement l'écran après y avoir été. */
export function useRemiseAZero(cible: RefObject<HTMLElement | null>, remettre: () => void) {
  const f = useRef(remettre);
  useEffect(() => { f.current = remettre; });
  useEffect(() => {
    const el = cible.current;
    if (!el || !('IntersectionObserver' in window)) return;
    let vue = false;
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) vue = true;
      else if (vue && !el.contains(document.activeElement)) {
        vue = false;
        f.current();
      }
    });
    obs.observe(el);
    return () => obs.disconnect();
  }, [cible]);
}
