'use client';

/**
 * Première image de la page Modules : la fenêtre du logiciel vue de biais, ses emplacements vides, et cinq vrais écrans
 * qui flottent au-dessus de leur place. Le défilement referme l'ensemble : --o va de 0 (démonté) à 1 (assemblé), le CSS
 * en tire toutes les positions (transform seulement). Sans script : l'image reste démontée. « Réduire les animations » :
 * elle ne bouge pas. Chaque pièce mène au moment de la journée où elle sert.
 */
import { useEffect, useRef, type ReactNode } from 'react';
import CielSommet from './CielSommet';
import { COURBE, ScrollTrigger, apresPreloader, apresRideau, gsap, preparerGsap, reduit } from '@/lib/mouvement';

export default function VueEclatee({ children, texte }: { children: ReactNode; texte: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const piste = ref.current;
    const plan = piste?.querySelector<HTMLElement>('.mv__plan');
    if (!piste || !plan || reduit()) return;
    preparerGsap();
    let vivant = true;
    const ctx = gsap.context(() => {
      const large = window.matchMedia('(min-width: 1001px)').matches;
      const etat = { o: 0 };
      gsap.to(etat, {
        o: 1, ease: 'none',
        onUpdate: () => plan.style.setProperty('--o', etat.o.toFixed(4)),
        scrollTrigger: large
          ? { trigger: piste, start: 'top top', end: 'bottom bottom-=10%', scrub: 0.9 }
          : { trigger: plan.parentElement, start: 'top 45%', end: 'bottom 45%', scrub: 0.6 },
      });
    }, piste);
    // L'arrivée : les pièces descendent jusqu'à leur hauteur de départ, une seule fois.
    if (window.scrollY < 80) {
      const pieces = piste.querySelectorAll('.mv__pose');
      gsap.set(pieces, { opacity: 0, z: 220 });
      void Promise.all([apresPreloader(), apresRideau()]).then(() => {
        if (!vivant) return void gsap.set(pieces, { clearProps: 'opacity,transform' });
        gsap.to(pieces, { opacity: 1, z: 0, duration: 1.7, ease: COURBE.entree, stagger: 0.13, clearProps: 'opacity,transform' });
      });
    }
    return () => { vivant = false; ctx.revert(); gsap.killTweensOf(piste.querySelectorAll('.mv__pose')); ScrollTrigger.refresh(); };
  }, []);

  return (
    <div className="mv" ref={ref}>
      <div className="mv__fixe">
        <CielSommet />
        <div className="container mv__grille">
          {texte}
          <div className="mv__scene">{children}</div>
        </div>
      </div>
    </div>
  );
}
