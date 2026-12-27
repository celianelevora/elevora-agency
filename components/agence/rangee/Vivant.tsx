'use client';

/**
 * UNE SCÈNE VIVANTE (B6, essai du 27/12/2026 sur la page Application) : dans le quartier, la camionnette fait sa tournée ; dans la tour, les
 * roues dentées tournent. À poser après l'image de la pièce : ce calque se cale sur elle et ne change rien à la mise en page.
 * Lent, sans fin, sans saut : la camionnette part de sa place, quitte le décor à droite, puis ressort de son dépôt. Tout s'arrête hors de
 * l'écran et onglet caché. « Réduire les animations » : rien n'est chargé, l'image reste fixe. Poses et ombres : geste.ts.
 */
import { useRef } from 'react';
import { gsap, preparerGsap, reduit, useGSAP } from '@/lib/mouvement';
import { charger, zoneDe } from './geste';
import PLANS from './gestes.json';
import './rangee.css';

const RATIO = 1573 / 2752, pc = (x: number) => `${+(x * 100).toFixed(3)}%`;
const C = PLANS['quartier-camion'], VITESSE = 3.6; // poses par seconde : 12 cm du décor, au pas

const boite = ([x, y, l, h]: number[]) => ({ left: pc(x), top: pc(y), width: pc(l), height: pc(h) });

export default function Vivant({ scene }: { scene: 'quartier' | 'tour' }) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP((_, contextSafe) => {
    const cadre = ref.current, piece = cadre?.closest<HTMLElement>('.li-piece'), image = piece?.querySelector<HTMLImageElement>('img.vi-image');
    if (!cadre || !piece || !image || !contextSafe || reduit()) return;
    preparerGsap();
    let large = 0, vivant = true, visible = false, demande = false, jeu: gsap.core.Timeline | null = null, dessiner = () => {};
    const souffler = () => jeu?.paused(!visible || document.hidden);
    // l'image est accrochée par le bas et remplit sa largeur : le calque prend la même place
    const caler = () => { const p = piece.getBoundingClientRect(), r = image.getBoundingClientRect(); large = r.width; Object.assign(cadre.style, { left: `${r.left - p.left}px`, bottom: `${p.bottom - r.bottom}px`, width: `${large}px`, height: `${large * RATIO}px` }); dessiner(); };

    const tourner = async (points: number) => {
      const boite = cadre.querySelector<HTMLElement>('.ra-geste')!, planche = await charger('tour-roues', boite, zoneDe('tour-roues')[2] * points), e = { p: 0 };
      return () => { jeu = gsap.timeline({ repeat: -1, delay: 0.5 }).to(e, { p: 1, duration: 7, ease: 'none', onUpdate: () => planche.avancer(e.p) }); };
    };
    const rouler = async (points: number) => {
      const boite = cadre.querySelector<HTMLElement>('.ra-geste')!, pile = boite.querySelector<HTMLElement>('.ra-pile')!, moyeux = Array.from(boite.querySelectorAll<HTMLImageElement>('.ra-moyeu')), images = Array.from(cadre.querySelectorAll('img'));
      const [planche] = await Promise.all([charger('quartier-camion', pile, C.zone[2] * points), ...images.map((i) => { i.src = i.dataset.src!; return i.decode(); })]), e = { k: C.depart }, fin = C.poses - 1;
      dessiner = () => {
        const i = Math.min(fin - 1, Math.floor(e.k)), f = e.k - i, entre = (a: number, b: number) => a + (b - a) * f, l = C.zone[2] * large, h = C.zone[3] * large * RATIO, tour = ((e.k - C.depart) * C.pas) / C.tour;
        boite.style.transform = `translate3d(${(entre(C.cases[i], C.cases[i + 1]) * large).toFixed(2)}px,0,0)`;
        moyeux.forEach((m, r) => { m.style.transform = `translate3d(${(entre(C.moyeux[i][2 * r], C.moyeux[i + 1][2 * r]) * l).toFixed(2)}px,${(entre(C.moyeux[i][2 * r + 1], C.moyeux[i + 1][2 * r + 1]) * h).toFixed(2)}px,0) translate(-50%,-50%) rotate(${tour.toFixed(3)}rad)`; });
        planche.avancer(e.k / fin);
      };
      dessiner();
      return () => { // elle démarre en douceur, roule, sort du décor ; puis, sans fin, elle ressort de son dépôt
        const onUpdate = () => dessiner(), lance = C.depart + 9;
        jeu = gsap.timeline({ delay: 1.5 }).to(e, { k: lance, duration: (2 * 9) / VITESSE, ease: 'power1.in', onUpdate }).to(e, { k: fin, duration: (fin - lance) / VITESSE, ease: 'none', onUpdate })
          .add(gsap.timeline({ repeat: -1, repeatDelay: 4 }).fromTo(e, { k: 0 }, { k: fin, duration: fin / VITESSE, ease: 'none', immediateRender: false, onUpdate }), '+=4');
      };
    };
    const preparer = contextSafe(async () => {
      if (demande) return; demande = true;
      try {
        await image.decode().catch(() => {}); caler();
        const lancer = await (scene === 'tour' ? tourner : rouler)(large * Math.min(2, window.devicePixelRatio));
        if (!vivant) return;
        cadre.classList.add('ra-anime'); contextSafe(lancer)(); souffler();
      } catch { /* une image manque : la scène reste fixe */ }
    });

    const guet = new IntersectionObserver(([v]) => { visible = v.isIntersecting; souffler(); }), approche = new IntersectionObserver(([v]) => { if (!v.isIntersecting) return; approche.disconnect(); if (document.readyState === 'complete') preparer(); else window.addEventListener('load', preparer, { once: true }); }, { rootMargin: '300px' });
    const taille = new ResizeObserver(caler); taille.observe(image); taille.observe(piece); guet.observe(cadre); approche.observe(piece); document.addEventListener('visibilitychange', souffler); caler();
    return () => { vivant = false; jeu?.kill(); taille.disconnect(); guet.disconnect(); approche.disconnect(); window.removeEventListener('load', preparer); document.removeEventListener('visibilitychange', souffler); cadre.classList.remove('ra-anime'); };
  }, { scope: ref });

  return (
    <div ref={ref} className="ra-vivant" aria-hidden="true">
      {scene === 'tour' ? <div className="ra-geste" style={boite(zoneDe('tour-roues'))} /> : (
        <>
          <picture><img className="ra-place" data-src="/agence/gestes/quartier-sans.webp" alt="" style={boite(C.sans)} /></picture>
          <div className="ra-geste" style={{ ...boite(C.zone), left: 0 }}><div className="ra-pile" />{[0, 1].map((r) => <picture key={r}><img className="ra-moyeu" data-src="/agence/gestes/quartier-moyeu.webp" alt="" style={{ width: pc(2 * C.moyeu) }} /></picture>)}</div>
          <picture><img className="ra-place" data-src="/agence/gestes/quartier-devant.webp" alt="" style={boite(C.devant)} /></picture>
        </>
      )}
    </div>
  );
}
