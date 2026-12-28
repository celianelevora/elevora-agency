'use client';

/**
 * UNE SCÈNE VIVANTE (B6, puis K2 à K6, 27/12/2026) : dans le quartier, la camionnette fait sa tournée ; ailleurs, les objets de scenes.ts vivent
 * (sabliers, flammes, balance, roues dentées…). À poser juste après l'image de la pièce : ce calque se cale sur elle, quelle que soit sa
 * taille ou son recadrage, et ne change rien à la mise en page.
 * Rien n'est chargé avant que la pièce soit à l'écran ; tout s'arrête hors de l'écran, onglet caché et en pause (etat-pause.ts). « Réduire les
 * animations » : rien n'est chargé, l'image reste fixe. Poses et ombres : geste.ts.
 */
import { useRef } from 'react';
import { gsap, preparerGsap, reduit, useGSAP } from '@/lib/mouvement';
import { charger, zoneDe, type Planche } from './geste';
import { annoncer, ecouter, enPause } from './etat-pause';
import { SCENES, type Acte, type NomScene } from './scenes';
import PLANS from './gestes.json';
import BILLES from './billes.json';
import './rangee.css';

const pc = (x: number) => `${+(x * 100).toFixed(3)}%`, boite = ([x, y, l, h]: number[]) => ({ left: pc(x), top: pc(y), width: pc(l), height: pc(h) });
const C = PLANS['quartier-camion'], VITESSE = 3.6; // poses par seconde : 12 cm du décor, au pas

/** `scene` : le nom de l'image ; une image où rien ne bouge ne pose rien. `coupe` : l'image d'à côté n'en montre qu'un morceau (gauche, haut, largeur, hauteur, de 0 à 1). */
export default function Vivant({ scene, coupe }: { scene: string; coupe?: readonly number[] }) {
  if (scene !== 'application-quartier' && scene !== 'landing-entonnoir' && !(scene in SCENES)) return null;
  return <Calque key={scene} scene={scene as Scene} coupe={coupe} />;
}

type Scene = NomScene | 'application-quartier' | 'landing-entonnoir';

function Calque({ scene, coupe }: { scene: Scene; coupe?: readonly number[] }) {
  const ref = useRef<HTMLDivElement>(null), actes: Acte[] = scene in SCENES ? SCENES[scene as NomScene] : [];

  useGSAP((_, contextSafe) => {
    const cadre = ref.current, toile = cadre?.firstElementChild as HTMLElement | null, voisine = cadre?.previousElementSibling, image = voisine instanceof HTMLImageElement ? voisine : voisine?.querySelector('img');
    if (!cadre || !toile || !image || !contextSafe || reduit()) return;
    preparerGsap();
    const ratio = Number(image.getAttribute('height')) / Number(image.getAttribute('width')), boites = Array.from(toile.querySelectorAll<HTMLElement>('.ra-geste')), vus = new Set<Element>();
    let large = 0, vivant = true, proche = false, demande = false, dessiner = () => {}, sortir = () => {}, retirer = () => {}; const jeux: [Element, gsap.core.Animation][] = []; // la boîte de chaque geste, et le geste : chacun s'arrête dès que sa boîte sort de l'écran
    const souffler = () => { jeux.forEach(([b, j]) => j.paused(!vus.has(b) || document.hidden || enPause())); };
    // en pause, une scène pas encore chargée garde le bouton : on peut toujours relancer
    const dire = () => { souffler(); annoncer(cadre, jeux.length ? jeux.some(([b]) => vus.has(b)) : enPause() && boites.some((b) => vus.has(b))); };
    // le calque prend la place de l'image ; dedans, la toile celle de l'image entière, même là où l'écran la recadre
    const caler = () => {
      const p = (cadre.offsetParent ?? document.body).getBoundingClientRect(), r = image.getBoundingClientRect(); if (!r.width) { cadre.style.width = '0'; return; }
      Object.assign(cadre.style, { left: `${r.left - p.left}px`, top: `${r.top - p.top}px`, width: `${r.width}px`, height: `${r.height}px` });
      if (coupe) { const [x, y, l, h] = coupe; large = r.width / l; Object.assign(toile.style, { left: `${-x * large}px`, top: `${(-y / h) * r.height}px`, width: `${large}px`, height: `${r.height / h}px` }); return; }
      const [px, py] = getComputedStyle(image).objectPosition.split(' ').map((v) => parseFloat(v) / 100); large = Math.max(r.width, r.height / ratio); const haut = large * ratio;
      Object.assign(toile.style, { left: `${(r.width - large) * (px || 0)}px`, top: `${(r.height - haut) * (Number.isFinite(py) ? py : 0.5)}px`, width: `${large}px`, height: `${haut}px` }); dessiner();
    };

    const jouer = async (points: number) => {
      let i = 0; const prets: (() => void)[] = [];
      for (const a of actes) { const b = boites[i], p: Planche[] = []; for (const g of a.gestes) p.push(await charger(g, boites[i++], zoneDe(g)[2] * points)); if (!vivant) return () => {}; prets.push(() => jeux.push([b, a.jeu(p)])); }
      return () => prets.forEach((f) => f());
    };
    const rouler = async (points: number) => {
      const boite = toile.querySelector<HTMLElement>('.ra-geste')!, pile = boite.querySelector<HTMLElement>('.ra-pile')!, moyeux = Array.from(boite.querySelectorAll<HTMLImageElement>('.ra-moyeu')), images = Array.from(toile.querySelectorAll('img'));
      const [planche] = await Promise.all([charger('quartier-camion', pile, C.zone[2] * points), ...images.map((i) => { i.src = i.dataset.src!; return i.decode(); })]), e = { k: C.depart }, fin = C.poses - 1;
      dessiner = () => {
        const i = Math.min(fin - 1, Math.floor(e.k)), f = e.k - i, entre = (a: number, b: number) => a + (b - a) * f, l = C.zone[2] * large, h = C.zone[3] * large * ratio, tour = ((e.k - C.depart) * C.pas) / C.tour;
        boite.style.transform = `translate3d(${(entre(C.cases[i], C.cases[i + 1]) * large).toFixed(2)}px,0,0)`;
        moyeux.forEach((m, r) => { m.style.transform = `translate3d(${(entre(C.moyeux[i][2 * r], C.moyeux[i + 1][2 * r]) * l).toFixed(2)}px,${(entre(C.moyeux[i][2 * r + 1], C.moyeux[i + 1][2 * r + 1]) * h).toFixed(2)}px,0) translate(-50%,-50%) rotate(${tour.toFixed(3)}rad)`; });
        planche.avancer(e.k / fin);
      };
      dessiner();
      return () => { // elle démarre en douceur, roule, sort du décor ; puis, sans fin, elle ressort de son dépôt
        const onUpdate = () => dessiner(), lance = C.depart + 9;
        jeux.push([cadre, gsap.timeline({ delay: 1.5 }).to(e, { k: lance, duration: (2 * 9) / VITESSE, ease: 'power1.in', onUpdate }).to(e, { k: fin, duration: (fin - lance) / VITESSE, ease: 'none', onUpdate })
          .add(gsap.timeline({ repeat: -1, repeatDelay: 4 }).fromTo(e, { k: 0 }, { k: fin, duration: fin / VITESSE, ease: 'none', immediateRender: false, onUpdate }), '+=4')]);
      };
    };
    // les billes de l'entonnoir : la chute se calcule dans la page ; dès que la scène sort de l'écran, elle revient au tout début
    const tomber = async (points: number) => {
      const { billes, ZONE } = await import('./billes-rendu'), b = await billes(boites[0], ZONE[2] * points); if (!vivant) { b.retirer(); return () => {}; }
      retirer = b.retirer; sortir = () => { if (!vus.has(boites[0])) b.recommencer(); };
      return () => { const e = { t: 0 }; let avant = 0; jeux.push([boites[0], gsap.to(e, { t: 3600, duration: 3600, ease: 'none', repeat: -1, delay: 0.5, onUpdate: () => { b.avancer(Math.max(0, e.t - avant)); avant = e.t; } })]); };
    };
    // écran étroit : le cadrage laisse parfois l'objet hors de l'image ; rien à voir bouger, donc rien à charger (la camionnette, elle, traverse tout le décor)
    const cadree = () => { caler(); return scene === 'application-quartier' || boites.some((b) => { const r = b.getBoundingClientRect(); return r.right > 0 && r.left < document.documentElement.clientWidth; }); };
    const preparer = contextSafe(async () => {
      if (demande || !proche || enPause() || !image.getBoundingClientRect().width || !cadree()) return; demande = true;
      try {
        await image.decode().catch(() => {}); caler();
        const lancer = await (scene === 'application-quartier' ? rouler : scene === 'landing-entonnoir' ? tomber : jouer)(large * Math.min(2, window.devicePixelRatio));
        if (!vivant) return;
        cadre.classList.add('ra-anime'); contextSafe(lancer)(); caler(); dire();
      } catch { /* une image manque : la scène reste fixe */ }
    });

    const guet = new IntersectionObserver((e) => { e.forEach((v) => (v.isIntersecting ? vus.add(v.target) : vus.delete(v.target))); dire(); sortir(); }), approche = new IntersectionObserver(([v]) => { if (!v.isIntersecting) return; approche.disconnect(); proche = true; if (document.readyState === 'complete') preparer(); else window.addEventListener('load', preparer, { once: true }); });
    const taille = new ResizeObserver(() => { caler(); preparer(); }), piece = cadre.closest<HTMLElement>('.li-piece') ?? cadre.parentElement!, sourd = ecouter(() => { preparer(); souffler(); });
    taille.observe(image); taille.observe(piece); guet.observe(cadre); boites.forEach((b) => guet.observe(b)); approche.observe(piece); document.addEventListener('visibilitychange', souffler); caler();
    return () => { vivant = false; retirer(); sourd(); annoncer(cadre, false); jeux.forEach(([, j]) => j.kill()); taille.disconnect(); guet.disconnect(); approche.disconnect(); window.removeEventListener('load', preparer); document.removeEventListener('visibilitychange', souffler); cadre.classList.remove('ra-anime'); };
  }, { scope: ref });

  return (
    <div ref={ref} className={`ra-vivant${coupe ? ' ra-vivant--coupe' : ''}`} aria-hidden="true">
      <div className="ra-toile">
        {scene === 'application-quartier' ? (
          <>
            <picture><img className="ra-place" data-src="/agence/gestes/quartier-sans.webp" alt="" style={boite(C.sans)} /></picture>
            <div className="ra-geste" style={{ ...boite(C.zone), left: 0 }}><div className="ra-pile" />{[0, 1].map((r) => <picture key={r}><img className="ra-moyeu" data-src="/agence/gestes/quartier-moyeu.webp" alt="" style={{ width: pc(2 * C.moyeu) }} /></picture>)}</div>
            <picture><img className="ra-place" data-src="/agence/gestes/quartier-devant.webp" alt="" style={boite(C.devant)} /></picture>
          </>
        ) : scene === 'landing-entonnoir' ? <div className="ra-geste" style={boite(BILLES.zone)} /> : actes.flatMap((a) => a.gestes).map((g) => <div key={g} className="ra-geste" style={boite(zoneDe(g))} />)}
      </div>
    </div>
  );
}
