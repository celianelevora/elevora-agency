'use client';

/**
 * Le ciel de la dernière scène : une toile WebGL chargée à l'approche, posée sur le ciel dessiné en CSS (qui
 * reste seul sans WebGL, sans JavaScript ou en économie de données). La section dure plus d'un écran : le
 * défilement fait traverser la brume. « Réduire les animations » : une seule image, au-dessus des nuages.
 * Variable posée sur la section : --p (0 dans la brume, 1 au-dessus).
 */
import { useEffect, useRef } from 'react';

type Mer = NonNullable<ReturnType<typeof import('./mer').creerMer>>;

export default function CielFinal() {
  const toile = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = toile.current;
    const section = cv?.closest<HTMLElement>('.fin');
    if (!cv || !section) return;
    const calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const eco = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    let mer: Mer | null = null, vivant = true, vue = false, demande = 0, p = calme ? 1 : 0, x = 0, y = 0, sx = 0, sy = 0;
    let avant = 0, somme = 0, nb = 0, k = 0.8;
    const t0 = performance.now();
    if (!calme) section.classList.add('fin--vive');

    const cible = () => {
      if (calme) return 1;
      const b = section.getBoundingClientRect();
      const course = Math.max(1, b.height - window.innerHeight);
      // commence un demi-écran avant l'arrivée en haut, finit un peu avant la fin de la course
      return Math.min(1, Math.max(0, (window.innerHeight * 0.55 - b.top) / (window.innerHeight * 0.55 + course * 0.82)));
    };
    const peindre = (t: number) => {
      section.style.setProperty('--p', p.toFixed(4));
      mer?.image({ t: calme ? 14 : 8 + (t - t0) / 1000, p, x, y });
    };
    const boucle = (t: number) => {
      demande = 0;
      if (!vivant || !vue) return;
      demande = requestAnimationFrame(boucle);
      const dt = avant ? Math.min(100, t - avant) : 16;
      if (avant && mer) {
        somme += t - avant;
        if (++nb === 60) {
          if (somme / nb > 20.5 && k > 0.3) { k = Math.max(0.3, k * 0.78); mer.finesse(k); }
          nb = 0; somme = 0;
        }
      }
      avant = t;
      p += (cible() - p) * (1 - Math.exp(-dt * 0.0075));
      x += (sx - x) * (1 - Math.exp(-dt * 0.0022));
      y += (sy - y) * (1 - Math.exp(-dt * 0.0022));
      peindre(t);
    };
    const lancer = () => {
      if (demande || !vue || !vivant || document.hidden) return;
      avant = 0; nb = 0; somme = 0;
      if (calme) { peindre(performance.now()); return; }
      demande = requestAnimationFrame(boucle);
    };
    const souris = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      sx = (e.clientX / window.innerWidth) * 2 - 1;
      sy = 1 - (e.clientY / window.innerHeight) * 2;
    };
    const mesure = () => { mer?.taille(); if (calme && vue) peindre(performance.now()); };
    const perdu = (e: Event) => { e.preventDefault(); mer = null; section.classList.remove('fin--toile'); };

    const proche = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      proche.disconnect();
      if (eco || typeof WebGL2RenderingContext === 'undefined') return;
      void import('./mer').then(({ creerMer }) => {
        if (!vivant) return;
        mer = creerMer(cv);
        if (!mer) return;
        peindre(performance.now());
        section.classList.add('fin--toile');
        lancer();
      });
    }, { rootMargin: '120% 0px' });
    proche.observe(section);
    const ecran = new IntersectionObserver(([e]) => { vue = e.isIntersecting; lancer(); });
    ecran.observe(section);
    window.addEventListener('pointermove', souris, { passive: true });
    window.addEventListener('resize', mesure);
    document.addEventListener('visibilitychange', lancer);
    cv.addEventListener('webglcontextlost', perdu);
    return () => {
      vivant = false;
      cancelAnimationFrame(demande);
      proche.disconnect();
      ecran.disconnect();
      window.removeEventListener('pointermove', souris);
      window.removeEventListener('resize', mesure);
      document.removeEventListener('visibilitychange', lancer);
      cv.removeEventListener('webglcontextlost', perdu);
      mer?.detruire();
      section.classList.remove('fin--vive', 'fin--toile');
    };
  }, []);

  // clé : une toile dont le contexte a été rendu ne se réutilise pas (double montage de React en développement)
  return <canvas ref={toile} className="fin__toile" aria-hidden="true" />;
}
