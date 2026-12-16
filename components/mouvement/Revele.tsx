'use client';

/**
 * APPARITION AU DÉFILEMENT, réutilisable (système de mouvement, docs/motion.md).
 *
 *   <Revele>
 *     <p data-revele="monte">…</p>
 *     <h2 className="m-ligne" data-revele="masque"><span>Un titre</span></h2>
 *     <hr data-revele="trait" />
 *     <figure data-revele="image"><img … /></figure>
 *   </Revele>
 *
 * Variantes (attribut data-revele sur un descendant) :
 * - monte  : monte de 24 px en apparaissant (paragraphes, cartes, boutons) ;
 * - masque : le texte monte derrière le bord de sa ligne (titres ; enfant direct = la ligne) ;
 * - trait  : un filet se trace de gauche à droite ;
 * - image  : l'image se découvre de bas en haut et se pose (léger zoom arrière) ;
 * - fondu  : opacité seule (grands fonds).
 * Les éléments qui entrent ensemble se suivent de 80 ms. Une seule fois par page.
 * Sans JavaScript : tout est visible. « Réduire les animations » : fondu de 150 ms, sans déplacement.
 */
import { useLayoutEffect, useRef, type ElementType, type ReactNode } from 'react';
import { COURBE, DECALAGE, DUREE, MONTEE, ScrollTrigger, gsap, preparerGsap, reduit } from '@/lib/mouvement';

type Props = { children: ReactNode; as?: ElementType; className?: string; debut?: string };

export default function Revele({ children, as: Balise = 'div', className, debut = 'top 86%' }: Props) {
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const racine = ref.current;
    if (!racine) return;
    preparerGsap();
    const ctx = gsap.context(() => {
      const cibles = Array.from(racine.querySelectorAll<HTMLElement>('[data-revele]'));
      if (!cibles.length) return;
      const doux = reduit();
      const depart = (el: HTMLElement) => {
        if (doux) return gsap.set(el, { autoAlpha: 0 });
        switch (el.dataset.revele) {
          case 'masque': return gsap.set(el.firstElementChild, { yPercent: 105 });
          case 'trait': return gsap.set(el, { scaleX: 0, transformOrigin: '0% 50%' });
          case 'image':
            gsap.set(el, { clipPath: 'inset(100% 0% 0% 0%)' });
            return gsap.set(el.querySelector('img, video, picture') ?? el, { scale: 1.08 });
          case 'fondu': return gsap.set(el, { autoAlpha: 0 });
          default: return gsap.set(el, { autoAlpha: 0, y: MONTEE });
        }
      };
      cibles.forEach(depart);
      ScrollTrigger.batch(cibles, {
        start: debut,
        once: true,
        onEnter: (lot) => {
          const els = lot as HTMLElement[];
          if (doux) return gsap.to(els, { autoAlpha: 1, duration: DUREE.reduit, ease: 'none' });
          els.forEach((el, i) => {
            const d = i * DECALAGE.standard;
            switch (el.dataset.revele) {
              case 'masque':
                gsap.to(el.firstElementChild, { yPercent: 0, duration: 1.1, ease: COURBE.entree, delay: d });
                break;
              case 'trait':
                gsap.to(el, { scaleX: 1, duration: 1.2, ease: COURBE.entree, delay: d });
                break;
              case 'image':
                gsap.to(el, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: COURBE.geste, delay: d });
                gsap.to(el.querySelector('img, video, picture') ?? el, { scale: 1, duration: 1.6, ease: COURBE.entree, delay: d });
                break;
              case 'fondu':
                gsap.to(el, { autoAlpha: 1, duration: DUREE.ample, ease: COURBE.souffle, delay: d });
                break;
              default:
                gsap.to(el, { autoAlpha: 1, y: 0, duration: 0.9, ease: COURBE.entree, delay: d });
            }
          });
        },
      });
    }, racine);
    return () => ctx.revert();
  }, [debut]);

  return (
    <Balise ref={ref} className={className}>
      {children}
    </Balise>
  );
}
