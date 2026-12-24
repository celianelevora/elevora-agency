'use client';

/**
 * Un écran du logiciel, vivant et manipulable, dans un cadre de la page : les mêmes écrans que la scène de l'accueil
 * (components/accueil/moteur/ecrans), dessinés à leur taille exacte. Rien ne se charge avant qu'on approche du cadre.
 */
import { useEffect, useRef } from 'react';
import logoBlanc from '@/components/accueil/donnees/logo-blanc.webp';

export type CleEcran = 'vue' | 'pip' | 'pla' | 'fac';
type Vitrine = { montrer: (cle: CleEcran, anime?: boolean) => void; detruire: () => void };

export default function EcranVivant({ cle, surEchec }: { cle: CleEcran; surEchec?: () => void }) {
  const lieu = useRef<HTMLDivElement>(null);
  const vitrine = useRef<Vitrine | null>(null);
  const voulue = useRef(cle);

  useEffect(() => {
    voulue.current = cle;
    vitrine.current?.montrer(cle);
  }, [cle]);

  useEffect(() => {
    const e = lieu.current!;
    let fini = false;
    const lancer = async () => {
      try {
        const { creerVitrine } = await import('@/components/accueil/moteur/ecrans/vitrine');
        if (fini) return;
        vitrine.current = creerVitrine({
          lieu: e,
          calme: matchMedia('(prefers-reduced-motion: reduce)').matches,
          tactile: matchMedia('(pointer: coarse)').matches,
          logo: logoBlanc.src,
        }) as Vitrine;
        vitrine.current.montrer(voulue.current, false);
      } catch {
        if (!fini) surEchec?.();
      }
    };
    const guet = new IntersectionObserver(
      ([v]) => {
        if (!v.isIntersecting) return;
        guet.disconnect();
        void lancer();
      },
      { rootMargin: '900px 0px' },
    );
    guet.observe(e);
    return () => {
      fini = true;
      guet.disconnect();
      vitrine.current?.detruire();
      vitrine.current = null;
    };
    // une seule fois : l'écran montré suit `cle` par l'effet précédent
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <div ref={lieu} className="acc ecran-vivant" />;
}
