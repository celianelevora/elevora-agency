'use client';

/**
 * Les mondes de la journée : derrière le texte et la fenêtre, une seule toile reste à l'écran et passe d'une heure à
 * l'autre (decors/scenes-heures.js). L'heure est celle du texte arrivé au milieu, comme dans Journee.tsx, mais aussi au
 * téléphone. data-monde porte la clé de l'heure : modules.css y accroche le dégradé d'attente et la couleur du texte ;
 * il suffit sans WebGL et en économie de données. Réduire les animations : image fixe et fondu de 150 ms.
 */
import { useEffect, useRef, type ReactNode } from 'react';
import { econome, rythmer } from '@/components/produit/decors/rythme';

const PASSAGE = 1.3;

export default function MondesJour({ heures, children }: { heures: string[]; children: ReactNode }) {
  const zone = useRef<HTMLDivElement>(null);
  const toile = useRef<HTMLCanvasElement>(null);
  const cle = heures.join(' ');

  useEffect(() => {
    const el = zone.current, cv = toile.current;
    if (!el || !cv) return;
    const noms = cle.split(' ');
    const textes = Array.from(el.querySelectorAll<HTMLElement>('.mj__texte'));
    const temps = noms.map(() => 12);
    let vivant = true, moteur: ReturnType<typeof import('@/components/produit/decors/moteur').creerDecor> = null, rythme: ReturnType<typeof rythmer> | null = null;
    let heure = -1, ici = 0, vers = -1, avance = 1, bx = 0, by = 0, sx = 0, sy = 0, q = 1, attente = 0, demande = 0, fondu = 0;

    const taille = () => {
      const l = cv.clientWidth, h = cv.clientHeight, k = Math.min(Math.min(window.devicePixelRatio || 1, 2) * (0.6 + 0.4 * q), 3440 / Math.max(1, l));
      cv.width = Math.max(1, Math.round(l * k));
      cv.height = Math.max(1, Math.round(h * k));
    };
    const peindre = () => {
      if (!moteur) return;
      const m = (i: number, a: number) => ({ scene: noms[i], x: 0, y: 0, w: cv.width, h: cv.height, avance: a, t: temps[i], voile: cv.clientWidth > 1000 ? 1 : 0.6 });
      moteur.peindre(vers < 0 ? [m(ici, 1)] : [m(ici, 1), m(vers, avance)], 0, sx, sy);
    };
    /** L'heure demandée devient la suivante dès que sa scène est prête ; ses voisines se préparent. */
    const viser = () => {
      if (!moteur || vers >= 0 || heure === ici) return;
      const n = heure;
      void moteur.charger(noms[n]).then((ok: boolean) => {
        if (!vivant || !ok || vers >= 0 || n !== heure || n === ici) return;
        if (!rythme?.fixe) { vers = n; avance = 0; return; }
        el.classList.remove('mj-monde--peint');
        window.clearTimeout(fondu);
        fondu = window.setTimeout(() => { ici = n; peindre(); el.classList.add('mj-monde--peint'); viser(); }, 160);
      });
    };
    const image = (dt: number) => {
      const s = 1 - Math.exp(-dt * 2.4);
      sx += (bx - sx) * s;
      sy += (by - sy) * s;
      temps[ici] += dt;
      if (vers >= 0) {
        temps[vers] += dt;
        avance = Math.min(1, avance + dt / PASSAGE);
        if (avance >= 1) { ici = vers; vers = -1; viser(); }
      }
      peindre();
    };
    const lire = () => {
      demande = 0;
      const seuil = window.innerHeight * 0.58;
      const n = textes.reduce((b, t, i) => (t.getBoundingClientRect().top < seuil ? i : b), 0);
      if (n === heure) return;
      heure = n;
      el.dataset.monde = noms[n];
      if (!moteur) return;
      viser();
      for (const v of [n + 1, n - 1]) if (noms[v]) void moteur.charger(noms[v]);
    };
    const defile = () => { demande ||= requestAnimationFrame(lire); };
    const bouge = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      bx = (e.clientX / window.innerWidth) * 2 - 1;
      by = 1 - (e.clientY / window.innerHeight) * 2;
    };
    const retaille = () => {
      window.clearTimeout(attente);
      attente = window.setTimeout(() => { lire(); if (moteur) { taille(); peindre(); } }, 120);
    };
    const perdu = (e: Event) => { e.preventDefault(); rythme?.arreter(); el.classList.remove('mj-monde--peint'); };

    // Les scènes se préparent quand la journée approche, pas avant.
    const proche = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      proche.disconnect();
      if (econome() || typeof WebGL2RenderingContext === 'undefined') return;
      void Promise.all([import('@/components/produit/decors/moteur'), import('@/components/produit/decors/scenes-heures')]).then(async ([m, s]) => {
        if (!vivant) return;
        moteur = m.creerDecor(cv, s.SCENES_HEURES);
        if (!moteur) return;
        ici = Math.max(0, heure);
        if (!(await moteur.charger(noms[ici])) || !vivant) { moteur = null; return; }
        rythme = rythmer(cv, { image, finesse: (v) => { q = v; taille(); } }, { cadence: 15 });
        peindre();
        el.classList.add('mj-monde--peint');
        viser();
        for (const v of [ici + 1, ici - 1]) if (noms[v]) void moteur.charger(noms[v]);
      });
    }, { rootMargin: '900px 0px' });
    proche.observe(el);
    lire();
    window.addEventListener('scroll', defile, { passive: true });
    window.addEventListener('resize', retaille);
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) window.addEventListener('pointermove', bouge, { passive: true });
    cv.addEventListener('webglcontextlost', perdu);
    return () => {
      vivant = false;
      cancelAnimationFrame(demande);
      window.clearTimeout(attente);
      window.clearTimeout(fondu);
      proche.disconnect();
      rythme?.arreter();
      window.removeEventListener('scroll', defile);
      window.removeEventListener('resize', retaille);
      window.removeEventListener('pointermove', bouge);
      cv.removeEventListener('webglcontextlost', perdu);
      moteur?.detruire();
      el.classList.remove('mj-monde--peint');
    };
  }, [cle]);

  return (
    <div ref={zone} className="mj-monde" data-monde={heures[0]}>
      <div className="mj-monde__fond" aria-hidden="true"><div><canvas ref={toile} /></div></div>
      {children}
    </div>
  );
}
