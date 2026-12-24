'use client';

/**
 * « Les autres métiers » : une mosaïque de carrés, chacun dans la matière de son métier. Une seule toile les peint tous ;
 * au survol la matière s'approche, au clic elle remplit l'écran (PassageMetier). Sans WebGL : les dégradés de decors.css.
 */
import { useEffect, useRef } from 'react';
import Link from 'next/link';
import Icone from '@/components/produit/ciel/icones';
import { econome, rythmer } from '@/components/produit/decors/rythme';
import { SOMBRES } from './tons';
import '@/components/produit/decors/decors.css';

type Moteur = NonNullable<ReturnType<typeof import('@/components/produit/decors/moteur').creerDecor>>;
type Metier = { slug: string; nom: string; accroche: string; href: string };

export default function AutresMetiers({ titre, tous, metiers }: { titre: string; tous: { texte: string; href: string }; metiers: Metier[] }) {
  const grille = useRef<HTMLDivElement>(null);
  const toile = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = grille.current, cv = toile.current;
    if (!el || !cv || econome() || typeof WebGL2RenderingContext === 'undefined') return;
    const cases = Array.from(el.querySelectorAll<HTMLElement>('.au__case'));
    const etat = cases.map((c, i) => ({ scene: c.dataset.metier!, x: 0, y: 0, w: 0, h: 0, zoom: 1, but: 1, voile: 0, t: 20 + i * 7 }));
    let vivant = true, moteur: Moteur | null = null, rythme: ReturnType<typeof rythmer> | null = null, q = 1, attente = 0;
    const taille = () => {
      const g = el.getBoundingClientRect(), k = Math.min(window.devicePixelRatio || 1, 2) * (0.6 + 0.4 * q);
      cv.width = Math.max(1, Math.round(g.width * k));
      cv.height = Math.max(1, Math.round(g.height * k));
      cases.forEach((c, i) => { const b = c.getBoundingClientRect(); Object.assign(etat[i], { x: (b.left - g.left) * k, y: (b.top - g.top) * k, w: b.width * k, h: b.height * k }); });
    };
    const image = (dt: number, t: number) => {
      for (const c of etat) c.zoom += (c.but - c.zoom) * (1 - Math.exp(-dt * 5));
      moteur?.peindre(etat.map((c) => ({ ...c, t: t + c.t })), t);
    };
    const survol = (e: Event) => { const i = cases.indexOf(e.currentTarget as HTMLElement); if (i >= 0 && !rythme?.fixe) etat[i].but = e.type === 'pointerenter' || e.type === 'focus' ? 1.14 : 1; };
    const retaille = () => { window.clearTimeout(attente); attente = window.setTimeout(() => { taille(); image(0, 0); }, 120); };
    // la mosaïque est en bas de page : on ne prépare rien avant qu'elle approche
    const proche = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      proche.disconnect();
      void Promise.all([import('@/components/produit/decors/moteur'), import('@/components/produit/decors/scenes-metiers')]).then(async ([m, s]) => {
        if (!vivant) return;
        moteur = m.creerDecor(cv, s.SCENES_METIERS);
        if (!moteur) return;
        for (const c of etat) if (!(await moteur.charger(c.scene)) || !vivant) return;
        rythme = rythmer(el, { image, finesse: (v) => { q = v; taille(); } }, { cadence: 15 });
        image(0, 0);
        el.classList.add('au--peint');
      });
    }, { rootMargin: '900px 0px' });
    proche.observe(el);
    const evenements = ['pointerenter', 'pointerleave', 'focus', 'blur'] as const;
    cases.forEach((c) => evenements.forEach((n) => c.addEventListener(n, survol)));
    const perdu = (e: Event) => { e.preventDefault(); rythme?.arreter(); el.classList.remove('au--peint'); };
    cv.addEventListener('webglcontextlost', perdu);
    window.addEventListener('resize', retaille);
    return () => {
      vivant = false;
      window.clearTimeout(attente);
      proche.disconnect();
      rythme?.arreter();
      cases.forEach((c) => evenements.forEach((n) => c.removeEventListener(n, survol)));
      cv.removeEventListener('webglcontextlost', perdu);
      window.removeEventListener('resize', retaille);
      moteur?.detruire();
      el.classList.remove('au--peint');
    };
  }, []);

  return (
    <nav className="au" aria-labelledby="pdt-autres-metiers-titre">
      <div ref={grille} className="au__grille">
        <canvas ref={toile} aria-hidden="true" />
        <div className="au__tete">
          <h2 id="pdt-autres-metiers-titre">{titre}</h2>
          <Link href={tous.href} data-metier="table" className="cl-lien">{tous.texte}</Link>
        </div>
        <ul>{metiers.map((m) => (
          <li key={m.slug}>
            <Link href={m.href} data-metier={m.slug} className={`au__case decor--${m.slug}${SOMBRES.has(m.slug) ? ' au__case--sombre' : ''}`}>
              <span className="au__nom">{m.nom}<Icone nom="fleche" /></span>
              <span className="au__texte">{m.accroche}</span>
            </Link>
          </li>
        ))}</ul>
      </div>
    </nav>
  );
}
