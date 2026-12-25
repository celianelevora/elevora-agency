'use client';

/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, type RefObject } from 'react';
import pieces from './chantier-pieces.json';
import { base, large, moment, PIED, POULIE, regard, voir, palier, type Moment } from './chantier-plan';
import { borne, devancer } from './outils';
import { CIEL, DOSSIER } from './temple-images';

const D = `${DOSSIER}/chantier`;
const ETATS = [0, 1, 2, 3, 4, 5, 6, 7, 8];
type Rect = [number, number, number, number];
const place = (r: number[]) => ({ left: `${r[0] * 100}%`, top: `${r[1] * 100}%`, width: `${r[2] * 100}%`, height: `${r[3] * 100}%` });

/* L'avancée rejoint le défilement en douceur, jamais plus vite que ces allures (en étapes par seconde) : même un grand
   geste laisse voir chaque étape, et les quatre tambours monter un à un. La page, elle, défile librement. */
const ALLURE = 0.7;
const ALLURE_LEVAGE = 0.4;
const SORTIE = 4;
const SOUPLESSE = 180;

/** Mouvement réduit : l'état achevé de l'étape lue, sans vol ni caméra. */
const fixe = (a: number): Moment => {
  const image = a < 0.3 ? 0 : a < 1.3 ? 1 : a < 2.3 ? 2 : a < 3.2 ? 6 : 8;
  return { image, attente: image === 2 ? 1 : 0, vol: null, crochet: moment(-1).crochet };
};

/**
 * Le chantier derrière la méthode : la colonne se rebâtit à mesure qu’on lit, et rien n’y disparaît. Des images calculées à
 * l'avance (scripts/rendu), la même pierre et les mêmes nuages que le temple ; seules les pièces qui montent bougent.
 */
export default function Chantier({ section, liste }: { section: RefObject<HTMLElement | null>; liste: RefObject<HTMLOListElement | null> }) {
  const scene = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = section.current, sc = scene.current;
    if (!el || !sc) return;
    const eco = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (eco) {
      el.classList.add('est-peinte'); // la colonne achevée, en une image
      return;
    }
    const monde = sc.querySelector<HTMLElement>('.ga-chantier__monde')!;
    const etats = [...sc.querySelectorAll<HTMLImageElement>('[data-etat]')];
    const vols = [...sc.querySelectorAll<HTMLImageElement>('[data-piece]')];
    const attente = sc.querySelector<HTMLImageElement>('[data-attente]')!;
    const corde = sc.querySelector<HTMLElement>('.ga-chantier__corde')!;
    const boucle = sc.querySelector<HTMLElement>('.ga-chantier__crochet')!;
    const grand = window.matchMedia('(min-width: 1024px)');
    const reduit = window.matchMedia('(prefers-reduced-motion: reduce)');
    // le départ vers la partie suivante, comme pour le temple : mêmes écrans que dans la feuille de style
    const depart = window.matchMedia('(min-width: 1024px) and (min-aspect-ratio: 5/4) and (min-height: 660px) and (prefers-reduced-motion: no-preference)');
    const suite = document.querySelector<HTMLElement>('.ga-promesses');
    const repere = el.closest<HTMLElement>('[data-roman-section]');
    let descente = 0;
    const partir = (reste: number) => {
      const dernier = liste.current?.lastElementChild as HTMLElement | null | undefined;
      if (!depart.matches) {
        descente = 0;
        sc.style.removeProperty('--pale');
        suite?.style.removeProperty('--entree');
        if (dernier) dernier.style.opacity = dernier.style.visibility = '';
        repere?.setAttribute('data-roman-tone', 'dark');
        return;
      }
      // la dernière étape s'en va seule, puis la colonne descend et sort, net, pendant que le ciel pâlit
      const mot = borne((reste - 0.9) / 0.3);
      if (dernier) {
        dernier.style.opacity = mot.toFixed(3);
        dernier.style.visibility = mot > 0.003 ? '' : 'hidden';
      }
      descente = borne((1 - reste) / 0.75);
      const pale = borne((1.1 - reste) / 0.85);
      sc.style.setProperty('--pale', pale.toFixed(3));
      suite?.style.setProperty('--entree', borne((0.95 - reste) / 0.3).toFixed(3));
      repere?.setAttribute('data-roman-tone', pale > 0.5 ? '' : 'dark');
    };

    let vivant = true, vue = false, attendu = 0, vu = -1, instant = 0, net = true, chargees = false;
    let L = 0, H0 = 0, W = 0, H = 0, seuil = 0;

    const mesurer = () => {
      L = sc.clientWidth;
      H0 = sc.clientHeight;
      H = Math.max(H0 * (grand.matches ? 1.06 : 0.82), (L * 9) / 16 / (grand.matches ? 1.45 : 1));
      W = (H * 16) / 9;
      seuil = innerHeight * 0.55;
      monde.style.width = `${W}px`;
      monde.style.height = `${H}px`;
    };

    /** Charge les images à l'approche : la petite version au téléphone. */
    const charger = () => {
      if (chargees) return;
      chargees = true;
      const petit = !grand.matches;
      for (const i of [...etats, ...vols, attente]) {
        const src = i.dataset.src!;
        i.src = petit && i.dataset.etat !== undefined ? src.replace('.webp', '-petit.webp') : src;
      }
      void devancer([...etats, ...vols, attente]);
    };

    const voirA = (i: HTMLElement, o: number) => {
      i.style.opacity = o.toFixed(3);
      // mouvement réduit : rien ne se cache d’un coup, pour que le fondu de 150 ms se voie
      i.style.visibility = o > 0.003 || reduit.matches ? 'visible' : 'hidden';
    };
    const masque = (i: HTMLElement, m: string) => {
      i.style.maskImage = m;
      i.style.setProperty('-webkit-mask-image', m);
    };

    const poser = (a: number) => {
      const immobile = reduit.matches;
      const m = immobile ? fixe(a) : moment(a);
      const v = regard(immobile ? 0 : a, grand.matches);
      let tx = v.x * L - v.u * W * v.s;
      let ty = v.y * H0 - v.v * H * v.s;
      // à droite et en bas, l'image ne laisse jamais de vide ; à gauche, c'est le ciel
      if (grand.matches) {
        tx = Math.max(tx, L - W * v.s);
        ty = Math.max(ty, H0 - H * v.s);
      }
      // en partant, elle s'écarte aussi un peu du titre qui arrive à gauche
      tx += Math.min(1, descente * 2.5) * L * 0.3;
      ty += descente * H0;
      monde.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${v.s.toFixed(4)})`;

      // les états : l'un vient par-dessus l'autre ; le tracé se dévoile au compas, la lumière descend
      const k = Math.floor(m.image), f = m.image - k;
      etats.forEach((img, i) => {
        let o = 0, voile = '';
        if (i === k) o = f > 0 && k !== 7 ? 1 - palier(0.75, 1, f) : 1;
        else if (i === k + 1 && f > 0) {
          o = 1;
          if (k === 0) {
            const t = Math.min(1, f / 0.85) * 372;
            voile = `conic-gradient(from 160deg at ${PIED.u * 100}% ${PIED.v * 100}%, #000 ${t - 12}deg, transparent ${t}deg)`;
          } else if (k === 7) {
            const b = f * 128;
            voile = `linear-gradient(#000 ${b - 24}%, transparent ${b}%)`;
          } else o = f;
        }
        voirA(img, o);
        masque(img, voile);
      });
      voirA(attente, m.attente);
      attente.style.transform = `translate3d(0, ${((1 - m.attente) * -0.012 * H).toFixed(1)}px, 0)`;

      // la pièce en l'air : déplacée de sa place finale vers là où elle est, à la bonne grosseur
      vols.forEach((img, j) => {
        const vol = m.vol && m.vol.piece === j ? m.vol : null;
        voirA(img, vol ? vol.opacite : 0);
        if (!vol) return;
        const ici = voir(vol.ou);
        const la = voir(j < 4 ? base(j) : [POULIE[0], 0, POULIE[2]]);
        const [x, y, l, h] = (pieces as unknown as Record<string, Rect>)[`piece-${j}`];
        img.style.transformOrigin = `${((la.u - x) / l) * 100}% ${((la.v - y) / h) * 100}%`;
        img.style.transform = `translate3d(${((ici.u - la.u) * W).toFixed(1)}px, ${((ici.v - la.v) * H).toFixed(1)}px, 0) scale(${(la.profondeur / ici.profondeur).toFixed(4)})`;
      });

      // la corde, de la poulie au crochet
      const p = voir(POULIE), c = voir(m.crochet);
      const dx = (c.u - p.u) * W, dy = (c.v - p.v) * H;
      corde.style.left = `${p.u * 100}%`;
      corde.style.top = `${p.v * 100}%`;
      corde.style.width = `${(large(0.052, p.profondeur) * W).toFixed(2)}px`;
      corde.style.height = `${Math.hypot(dx, dy).toFixed(1)}px`;
      corde.style.transform = `translateX(-50%) rotate(${Math.atan2(-dx, dy).toFixed(4)}rad)`;
      const d = large(0.2, c.profondeur) * W;
      boucle.style.cssText = `left:${c.u * 100}%;top:${c.v * 100}%;width:${d.toFixed(1)}px;height:${d.toFixed(1)}px;border-width:${(d * 0.24).toFixed(1)}px`;
    };

    const peindre = (h = performance.now()) => {
      attendu = 0;
      const pas = liste.current?.firstElementChild?.getBoundingClientRect();
      if (!pas) return;
      const cadre = el.getBoundingClientRect();
      const but = Math.min(4, Math.max(-1, (innerHeight * 0.62 - pas.top) / pas.height));
      const dt = instant ? Math.min(64, Math.max(0, h - instant)) : 16;
      instant = h;
      const sorti = cadre.bottom < innerHeight * 0.6 || cadre.top > innerHeight * 0.4;
      if (net || reduit.matches) vu = but;
      else {
        const max = ((sorti ? SORTIE : vu > 1.9 && vu < 3.9 ? ALLURE_LEVAGE : ALLURE) * dt) / 1000;
        const suivant = vu + Math.min(max, Math.max(-max, (but - vu) * (1 - Math.exp(-dt / SOUPLESSE))));
        vu = Math.abs(but - suivant) < 0.002 ? but : suivant;
      }
      net = false;
      if (vu === but) instant = 0;
      else if (vue) attendu = requestAnimationFrame(peindre);
      // en arrivant de la partie claire, le chantier sort de la brume par un long fondu : ni trait ni bande
      sc.style.setProperty('--joint', `${Math.min(seuil, Math.max(0, cadre.top + seuil)).toFixed(1)}px`);
      partir((cadre.bottom - innerHeight) / innerHeight);
      poser(vu);
    };
    const demander = () => {
      if (vue && !attendu) attendu = requestAnimationFrame(peindre);
    };
    const regler = () => {
      if (!vivant) return;
      cancelAnimationFrame(attendu);
      attendu = 0;
      instant = 0;
      net = true;
      mesurer();
      peindre();
    };

    const proche = new IntersectionObserver(([e]) => { if (e.isIntersecting) { charger(); proche.disconnect(); } }, { rootMargin: '200% 0px' });
    proche.observe(el);
    const vigie = new IntersectionObserver(([e]) => {
      vue = e.isIntersecting;
      if (vue) { demander(); return; }
      // passé d'un bond (ancre, rail) : le titre suivant doit se lire
      suite?.style.removeProperty('--entree');
      cancelAnimationFrame(attendu);
      attendu = 0;
      instant = 0;
    });
    vigie.observe(el);
    const taille = new ResizeObserver(regler);
    taille.observe(sc);
    regler();
    sc.classList.add('est-posee');
    addEventListener('scroll', demander, { passive: true });
    reduit.addEventListener('change', regler);
    return () => {
      vivant = false;
      cancelAnimationFrame(attendu);
      proche.disconnect();
      vigie.disconnect();
      taille.disconnect();
      removeEventListener('scroll', demander);
      reduit.removeEventListener('change', regler);
      sc.classList.remove('est-posee');
      suite?.style.removeProperty('--entree');
    };
  }, [section, liste]);

  return (
    <div className="ga-methode__scene ga-chantier" ref={scene} aria-hidden="true">
      <picture className="ga-chantier__ciel">
        <source media="(max-aspect-ratio: 4/5)" srcSet={CIEL.aubeDebout} />
        <img src={CIEL.aube} alt="" loading="lazy" decoding="async" draggable={false} />
      </picture>
      <span className="ga-chantier__brume" />
      <div className="ga-chantier__monde">
        {ETATS.map((i) => (
          <img key={i} data-etat={i} data-src={`${D}/etat-${i}.webp`} alt="" decoding="async" draggable={false} />
        ))}
        <img data-attente="" data-src={`${D}/attente.webp`} style={place(pieces.attente)} alt="" decoding="async" draggable={false} />
        <span className="ga-chantier__corde" />
        <span className="ga-chantier__crochet" />
        {[0, 1, 2, 3, 4].map((j) => (
          <img key={j} data-piece={j} data-src={`${D}/piece-${j}.webp`} style={place((pieces as unknown as Record<string, Rect>)[`piece-${j}`])} alt="" decoding="async" draggable={false} />
        ))}
      </div>
    </div>
  );
}

