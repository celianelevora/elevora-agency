'use client';

/**
 * UNE RANGÉE DE BLOCS QUI S'AGRANDISSENT (Célian, 27/12/2026 : « pour lire ce qui est écrit sur le téléphone »). Remplace <Fond> dans une pièce
 * en colonnes : la console vide, et chaque bloc par-dessus, avec son ombre, dans une image calculée à la finesse de sa taille agrandie
 * (scripts/rendu/pieces-mobiles.mjs). Au repos, l'ensemble est l'image d'avant, au même endroit.
 * Souris sur une colonne ou sur son bloc, focus au clavier, ou un toucher : le bloc grandit, les autres diminuent et se décalent.
 * Dès que la rangée est à l'écran, ses objets bougent (geste.ts, jeux.ts), en petit comme en grand (Célian, 27/12/2026 au soir : « même en
 * miniature, ça devrait bouger ») : la grue tourne, la maquette pivote… Tout s'arrête hors de l'écran et onglet caché.
 * Échap, un toucher ailleurs ou la souris qui sort : tout revient. Seulement transform et opacity ; la page ne bouge pas.
 * « Réduire les animations » : un court fondu, sans déplacement. Sous 700 px, chaque colonne a déjà son grand morceau d'image : rien ici.
 */
import { useRef, useState, type CSSProperties } from 'react';
import { DUREE, gsap, preparerGsap, reduit, useGSAP } from '@/lib/mouvement';
import { planifier, type Boite } from './plan';
import { charger, zoneDe, type NomGeste, type Planche } from './geste';
import { JEUX } from './jeux';
import { annoncer, ecouter, enPause } from './etat-pause';
import PLACES from './places.json';
import './rangee.css';

type Place = { zone: number[]; objet: number[]; taille: number[] };
interface Props { nom: keyof typeof PLACES; /** le nom de chaque bloc, dit au lecteur d'écran */ blocs: readonly string[] }

/** l'objet qui bouge dans chaque bloc (B4, puis K3 et K6), ou rien */
const GESTES: Partial<Record<Props['nom'], (NomGeste | null)[]>> = {
  'application-chantiers': ['chantiers-rouleau', 'chantiers-maquette', 'chantiers-grue', 'chantiers-fenetres'],
  'vitrine-metiers': [null, 'metiers-lampe', null],
  'landing-moments': ['moments-lampe', null, 'moments-ballons', 'moments-drapeau'],
};
/** seule la lumière change : l'objet fixe reste dessous */
const LUMIERES: readonly string[] = ['chantiers-fenetres', 'metiers-lampe', 'moments-lampe'];

const L = 2752, H = 1573, pc = (x: number) => `${+(x * 100).toFixed(3)}%`;

export default function Rangee({ nom, blocs }: Props) {
  const ref = useRef<HTMLDivElement>(null), [choisi, setChoisi] = useState(-1), places = PLACES[nom] as Place[];

  useGSAP((_, contextSafe) => {
    const racine = ref.current, piece = racine?.closest<HTMLElement>('.li-piece'), scene = racine?.querySelector<HTMLElement>('.ra-scene');
    if (!racine || !piece || !scene || !contextSafe) return;
    preparerGsap();
    const images = Array.from(racine.querySelectorAll<HTMLElement>('.ra-bloc')), colonnes = Array.from(piece.querySelectorAll<HTMLElement>('.vi-texte li'));
    let actif = -1, boites: Boite[] = [], bords: number[] = [], attente: gsap.core.Tween | null = null, fondu: gsap.core.Timeline | null = null, souris = false;

    // l'objet du bloc agrandi. Ses poses se chargent la première fois ; elles prennent alors la place de l'objet fixe, au même endroit
    const gestes = GESTES[nom], planches = new Map<number, Planche>(), pages = new Map<number, Promise<Planche | null>>(); const jeux = new Map<number, gsap.core.Animation>(); let vivant = true, visible = false, lance = false;
    const etats = places.map(() => ({ p: 0 })), souffler = () => { jeux.forEach((j) => j.paused(!visible || document.hidden || enPause())); annoncer(racine, visible && (jeux.size > 0 || (enPause() && !reduit() && !!gestes?.some(Boolean) && scene.offsetWidth >= 690))); }, sourd = ecouter(() => { if (visible) reveiller(); jeux.forEach((j) => j.paused(!visible || document.hidden || enPause())); });
    const animer = contextSafe(async (i: number) => {
      const g = gestes?.[i], lancer = g && JEUX[g]; if (!g || !lancer || reduit() || scene.offsetWidth < 690) return;
      const bloc = images[i], cadre = bloc.querySelector<HTMLElement>('.ra-geste'), fond = bloc.querySelector<HTMLImageElement>('.ra-fond'); if (!cadre) return;
      if (!pages.has(i)) pages.set(i, (async () => { try { if (fond?.dataset.src) { fond.srcset = fond.dataset.srcset!; fond.src = fond.dataset.src; delete fond.dataset.src; await fond.decode(); } return await charger(g, cadre, zoneDe(g)[2] * scene.offsetWidth * 2 * Math.min(2, window.devicePixelRatio)); } catch { return null; } })()); // une image manque : l'objet reste fixe
      const planche = await pages.get(i)!; if (!planche || !vivant) return;
      planches.set(i, planche); bloc.classList.add('ra-anime'); gsap.killTweensOf(etats[i]);
      jeux.set(i, lancer(etats[i], () => planche.avancer(etats[i].p))); souffler();
    });
    // les objets se chargent l'un après l'autre, la première fois qu'on voit la rangée
    const reveiller = async () => { if (lance || enPause() || reduit() || scene.offsetWidth < 690) return; lance = true; for (let i = 0; i < places.length && vivant; i++) await animer(i); };
    const guet = new IntersectionObserver(([e]) => { visible = e.isIntersecting; souffler(); if (visible) reveiller(); }, { threshold: 0.15 }); guet.observe(racine); document.addEventListener('visibilitychange', souffler);

    // au premier geste vers la rangée, les images passent à la finesse de leur taille agrandie
    const affiner = () => { racine.querySelectorAll<HTMLImageElement>('img[data-grand]').forEach((i) => { i.sizes = i.dataset.grand!; delete i.dataset.grand; }); };
    const mesurer = () => {
      const l = scene.offsetWidth, h = (l * H) / L, s = scene.getBoundingClientRect();
      boites = places.map(({ objet: [x0, y0, x1, y1] }) => ({ x0: x0 * l, y0: y0 * h, x1: x1 * l, y1: y1 * h }));
      return { l, plafond: Math.max(...colonnes.map((c) => c.getBoundingClientRect().bottom)) - s.top + Math.max(12, l * 0.008) };
    };
    const poser = contextSafe((i: number) => {
      affiner();
      attente?.kill(); attente = null;
      if (i === actif) return;
      actif = i; setChoisi(i);
      piece.classList.toggle('ra-ouverte', i >= 0); colonnes.forEach((c, k) => c.classList.toggle('ra-choisie', k % images.length === i));
      const { l, plafond } = mesurer(), poses = planifier(boites, i, l, plafond);
      bords = poses.slice(1).map((p, k) => { const a = boites[k], b = boites[k + 1], q = poses[k]; return ((a.x0 + a.x1) / 2 + q.x + ((a.x1 - a.x0) * q.echelle) / 2 + (b.x0 + b.x1) / 2 + p.x - ((b.x1 - b.x0) * p.echelle) / 2) / 2; });
      if (reduit()) { // un fondu court : rien ne se déplace sous les yeux
        fondu?.kill(); // pas d'« overwrite » : il effacerait aussi le changement de taille, au milieu
        fondu = gsap.timeline({ defaults: { duration: DUREE.reduit, ease: 'none' } }).to(images, { opacity: 0 }).set(images, { x: (k) => poses[k].x, scale: (k) => poses[k].echelle }).to(images, { opacity: 1 });
        return;
      }
      gsap.to(images, { x: (k) => poses[k].x, scale: (k) => poses[k].echelle, duration: i < 0 ? 0.6 : 0.65, ease: 'power3.out', overwrite: 'auto' });
    });
    // une courte attente : traverser la rangée ne déclenche pas tous les blocs
    const viser = contextSafe((i: number) => { if (i === actif) { attente?.kill(); attente = null; return; } if (attente?.vars.data === i) return; attente?.kill(); attente = gsap.delayedCall(i < 0 ? 0.12 : 0.07, poser, [i]); attente.vars.data = i; });

    const bouger = (e: PointerEvent) => {
      souris = e.pointerType === 'mouse'; if (!souris || !scene.offsetWidth) return;
      const s = scene.getBoundingClientRect(), x = e.clientX - s.left, y = e.clientY, rects = colonnes.map((c) => c.getBoundingClientRect()), haut = Math.min(...rects.map((r) => r.top)), bas = Math.max(...rects.map((r) => r.bottom));
      if (!boites.length) mesurer();
      const pied = s.top + Math.max(...boites.map((b) => b.y1)) + s.width * 0.03;
      if (y < haut || y > pied || x < s.width * 0.02 || x > s.width * 0.98) return viser(-1);
      if (y <= bas) { const n = images.length; let k = 0; rects.forEach((r, i) => { if (i < n && e.clientX >= r.left - 12) k = i; }); return viser(k); } // sur un texte : son bloc
      if (actif >= 0) return viser(bords.filter((b) => x > b).length); // sur les objets : celui qui est là maintenant
      viser(boites.slice(1).filter((b, k) => x > (b.x0 + boites[k].x1) / 2).length);
    };
    const sortir = () => souris && viser(-1);
    const bouton = (e: Event) => (e.target as Element).closest?.<HTMLElement>('.ra-voir');
    const focus = (e: FocusEvent) => { const b = bouton(e); if (b?.matches(':focus-visible')) poser(Number(b.dataset.bloc)); };
    const perdre = (e: FocusEvent) => { if (bouton(e) && !(e.relatedTarget as Element | null)?.closest?.('.ra-voir') && !souris) poser(-1); };
    const cliquer = (e: MouseEvent) => { const b = bouton(e); if (b && !(souris && e.detail)) { const i = Number(b.dataset.bloc); poser(i === actif ? -1 : i); } };
    const ailleurs = (e: PointerEvent) => { souris = e.pointerType === 'mouse'; if (!souris && actif >= 0 && !(racine.contains(e.target as Node) && bouton(e))) poser(-1); };
    const echap = (e: KeyboardEvent) => { if (e.key === 'Escape' && actif >= 0) poser(-1); };
    // la fenêtre change de taille : retour au repos, sans animation
    let large = window.innerWidth; const redimensionner = contextSafe(() => { boites = []; if (window.innerWidth === large) return; large = window.innerWidth; poser(-1); fondu?.kill(); gsap.killTweensOf(images); gsap.set(images, { clearProps: 'transform,opacity' }); });

    piece.addEventListener('pointerenter', affiner, { once: true }); piece.addEventListener('pointermove', bouger); piece.addEventListener('pointerleave', sortir); racine.addEventListener('focusin', focus); racine.addEventListener('focusout', perdre); racine.addEventListener('click', cliquer);
    document.addEventListener('pointerdown', ailleurs); document.addEventListener('keydown', echap); window.addEventListener('resize', redimensionner);
    return () => {
      vivant = false; sourd(); annoncer(racine, false); jeux.forEach((j) => j.kill()); guet.disconnect(); document.removeEventListener('visibilitychange', souffler); etats.forEach((e) => gsap.killTweensOf(e)); planches.forEach((p) => p.retirer()); images.forEach((b) => b.classList.remove('ra-anime'));
      piece.removeEventListener('pointerenter', affiner); piece.removeEventListener('pointermove', bouger); piece.removeEventListener('pointerleave', sortir); racine.removeEventListener('focusin', focus); racine.removeEventListener('focusout', perdre); racine.removeEventListener('click', cliquer);
      document.removeEventListener('pointerdown', ailleurs); document.removeEventListener('keydown', echap); window.removeEventListener('resize', redimensionner);
      piece.classList.remove('ra-ouverte'); colonnes.forEach((c) => c.classList.remove('ra-choisie'));
    };
  }, { scope: ref });

  return (
    <div ref={ref} className="ra vi-image">
      <div className="ra-mur" aria-hidden="true">
        <picture><img src={`/agence/lieux/${nom}-nu.webp`} srcSet={`/agence/lieux/${nom}-nu-1600.webp 1600w, /agence/lieux/${nom}-nu.webp 2752w`} sizes="100vw" width={L} height={H} alt="" loading="lazy" decoding="async" /></picture>
      </div>
      <div className="ra-scene">
        {places.map(({ zone: [x, y, l, h], objet: [x0, y0, x1, y1], taille }, i) => (
          <div key={blocs[i]} className="ra-bloc" style={{ left: pc(x), top: pc(y), width: pc(l), aspectRatio: `${taille[0]} / ${taille[1]}`, transformOrigin: `${pc(((x0 + x1) / 2 - x) / l)} ${pc((y1 - y) / h)}` } as CSSProperties}>
            <picture><img src={`/agence/rangees/${nom}-${i + 1}.webp`} srcSet={`/agence/rangees/${nom}-${i + 1}-moyen.webp ${Math.round(taille[0] / 2)}w, /agence/rangees/${nom}-${i + 1}.webp ${taille[0]}w`} sizes={`${Math.round(l * 100)}vw`} data-grand={`${Math.round(l * 200)}vw`} width={taille[0]} height={taille[1]} alt="" aria-hidden="true" loading="lazy" decoding="async" /></picture>
            {GESTES[nom]?.[i] && <Geste bloc={i} nom={nom} zone={[x, y, l, h]} geste={GESTES[nom][i]} taille={taille} />}
            <button type="button" className="ra-voir" data-bloc={i} aria-pressed={choisi === i} aria-label={`Agrandir l'image : ${blocs[i]}`} style={{ left: pc((x0 - x) / l), top: pc((y0 - y) / h), width: pc((x1 - x0) / l), height: pc((y1 - y0) / h) }} />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Sous l'objet qui bouge, le même bloc sans lui (sauf quand seule la lumière change), puis la place de ses poses. Vide tant que rien ne bouge. */
function Geste({ nom, bloc, geste, zone: [x, y, l, h], taille }: { nom: Props['nom']; bloc: number; geste: NomGeste; zone: number[]; taille: number[] }) {
  const [gx, gy, gl, gh] = zoneDe(geste), base = `/agence/rangees/${nom}-${bloc + 1}-fond`;
  return (
    <>
      {!LUMIERES.includes(geste) && <picture><img className="ra-fond" alt="" aria-hidden="true" width={taille[0]} height={taille[1]} sizes={`${Math.round(l * 200)}vw`} data-src={`${base}.webp`} data-srcset={`${base}-moyen.webp ${Math.round(taille[0] / 2)}w, ${base}.webp ${taille[0]}w`} /></picture>}
      <div className="ra-geste" aria-hidden="true" style={{ left: pc((gx - x) / l), top: pc((gy - y) / h), width: pc(gl / l), height: pc(gh / h) }} />
    </>
  );
}
