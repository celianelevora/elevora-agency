'use client';

/**
 * MÉTHODE : les pages qui se déroulent. Chaque page tourne autour de son coin en bas à gauche et vient couvrir la
 * précédente, qui reste en place dessous et passe dans l'ombre. La page est tenue en CSS (position: sticky), jamais en
 * « fixed » : pas de décalage de mise en page. Seuls une rotation et une opacité bougent.
 * Sans JavaScript ou avec « Réduire les animations » : les pages se suivent, simplement.
 */
import { Children, useLayoutEffect, useRef, type ReactNode } from 'react';
import { ScrollTrigger, gsap, preparerGsap, reduit, suivreHauteur } from '@/lib/mouvement';

const ANGLE = 16;

export default function Deroule({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const racine = ref.current;
    if (!racine || reduit()) return;
    preparerGsap();
    suivreHauteur();
    const pages = Array.from(racine.children) as HTMLElement[];
    // une page plus haute que l'écran se lit jusqu'en bas avant d'être couverte
    const mesurer = () => pages.forEach((p) => p.style.setProperty('--h', `${p.offsetHeight}px`));
    mesurer();
    racine.dataset.deroule = '';
    const taille = new ResizeObserver(mesurer);
    pages.forEach((p) => taille.observe(p));
    const scene = gsap.context(() => {
      pages.forEach((page, i) => {
        if (!i) return;
        const defile = { trigger: page, start: 'top bottom', scrub: true } as const;
        gsap.fromTo(page.firstElementChild, { rotation: ANGLE }, { rotation: 0, ease: 'none', scrollTrigger: { ...defile, end: 'top 12%' } });
        gsap.fromTo(pages[i - 1].lastElementChild, { opacity: 0 }, { opacity: 1, ease: 'none', scrollTrigger: { ...defile, end: 'top top' } });
      });
    }, racine);
    ScrollTrigger.refresh();
    return () => {
      taille.disconnect();
      scene.revert();
      delete racine.dataset.deroule;
    };
  }, []);

  return (
    <div ref={ref} className="me-pages">
      {Children.toArray(children).map((page, i) => (
        <div key={i} className="me-page" style={{ zIndex: i + 1 }}>
          <div className="me-page__feuille">{page}</div>
          <span className="me-page__ombre" aria-hidden="true" />
        </div>
      ))}
    </div>
  );
}
