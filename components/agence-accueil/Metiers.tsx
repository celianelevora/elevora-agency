'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import reglages from './images.json';
import { borne, devancer, useApproche } from './outils';
import { BANC, CIEL, TEMPLE } from './temple-images';

const TVA = 1.2;
const euros = (n: number) => new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(n).replace(/\u202f/g, '\u00a0') + '\u00a0€';
type Metier = {
  cle: string;
  nom: string;
  texte: string;
  prix: { avant: string; ht: number } | string;
  liens: { href: string; texte: string; ht?: number }[];
};

const METIERS: Metier[] = [
  {
    cle: 'outils',
    nom: 'Outils de gestion',
    texte: 'CRM, facturation, suivi des clients, équipe, opérations. L’outil qui suit votre façon de travailler, sans fonction inutile.',
    prix: { avant: 'à partir de', ht: 5000 },
    liens: [{ href: '/services/crm-outil-de-gestion', texte: 'CRM/ERP sur mesure' }],
  },
  {
    cle: 'sites',
    nom: 'Sites web',
    texte: 'Ce que vos clients voient de vous avant de vous appeler. Rapide, lisible, et pensé pour qu’ils vous écrivent.',
    prix: { avant: 'dès', ht: 500 },
    liens: [
      { href: '/services/landing-page', texte: 'Page unique', ht: 500 },
      { href: '/services/site-vitrine', texte: 'Site vitrine', ht: 625 },
      { href: '/services/site-ecommerce', texte: 'Boutique en ligne', ht: 1700 },
    ],
  },
  {
    cle: 'applications',
    nom: 'Applications',
    texte: 'Web et mobile, quand aucun logiciel du marché ne fait ce que vous avez en tête.',
    prix: 'prix fixé après étude',
    liens: [{ href: '/services/application-web-mobile', texte: 'Application web et mobile' }],
  },
  {
    cle: 'identite',
    nom: 'Identité visuelle',
    texte: 'Une image pensée pour votre métier, vos clients et votre ton. Elle accompagne l’outil ou le site que nous construisons.',
    prix: 'prix selon le projet',
    liens: [{ href: '/tarifs', texte: 'Tous les tarifs' }],
  },
];

function Prix({ prix }: { prix: Metier['prix'] }) {
  if (typeof prix === 'string') return <p className="ga-metier__prix">{prix}</p>;
  return (
    <p className="ga-metier__prix">
      {prix.avant} {euros(prix.ht)}{'\u00a0'}HT
      <small>{euros(prix.ht * TVA)} TTC</small>
    </p>
  );
}

/* ---------- la caméra ----------
   Une vue : zoom `s`, le point (u, v) de l'image du temple posé au point (x, y) de l'écran, et la nuit du ciel `n`
   (1 la nuit, 0 le lever du jour). Colonnes à u = 0,228 · 0,408 · 0,592 · 0,772 ; leur pied à v = 0,57. Le temple va
   d'un bord à l'autre de son image : devant un métier, son extrémité s'arrête au milieu de l'écran et l'autre moitié
   reste au texte (le x de chaque vue est calculé à la mesure de la scène, voir `cadrer`). */
type Vue = { s: number; u: number; v: number; x: number; y: number; n: number };
const MUR: Vue = { s: 15, u: 0.5, v: 0.149, x: 0.5, y: 0.5, n: 1 };
// temple entier, posé bas : le ciel au-dessus est au titre
const FACE: Vue = { s: 0.85, u: 0.5, v: 0.57, x: 0.5, y: 0.84, n: 1 };
const MOMENTS: Vue[] = [
  { s: 1.1, u: 0.228, v: 0.57, x: 0.7, y: 0.78, n: 0.94 },
  { s: 1.1, u: 0.408, v: 0.57, x: 0.85, y: 0.78, n: 0.8 },
  { s: 1.04, u: 0.592, v: 0.57, x: 0.16, y: 0.78, n: 0.08 },
  { s: 1.04, u: 0.772, v: 0.57, x: 0.31, y: 0.78, n: 0 },
];
// en partant : la caméra prend du champ, le temple passe à droite et laisse la gauche au titre de la partie suivante
const FIN: Vue = { s: 0.55, u: 0.5, v: 0.57, x: 0.82, y: 0.86, n: 0 };
/** De quel côté va le texte de chaque métier (le temple prend l'autre moitié). À droite, il commence plus loin des
    pierres tombées au pied du temple. */
const TEXTE_A_DROITE = [false, false, true, true];
/** Pose chaque vue pour que l'extrémité du temple, côté texte, tombe au milieu de l'écran (un peu avant quand le
    texte est à droite). `part` : W / largeur. */
function cadrer(part: number) {
  MOMENTS.forEach((m, i) => {
    m.x = TEXTE_A_DROITE[i] ? 0.45 - (1 - m.u) * part * m.s : 0.5 + m.u * part * m.s;
  });
}
/** Le défilement épinglé, en centièmes de hauteur d'écran, et le temps minimal que la caméra met à parcourir chaque
    étape (en secondes) : on recule du mur, on regarde le temple, puis chaque colonne se tient assez longtemps pour
    être lue, même en défilant d'un trait. La hauteur de la piste est dans la feuille de style. */
const RECUL = 150;
const PAS: [number, Vue, number][] = [
  [0, MUR, 0], [RECUL, FACE, 1.4], [50, FACE, 0.5],
  [70, MOMENTS[0], 0.65], [130, MOMENTS[0], 1.25], [70, MOMENTS[1], 0.65], [130, MOMENTS[1], 1.25],
  [130, MOMENTS[2], 1.7], [170, MOMENTS[2], 1.6], [70, MOMENTS[3], 0.65], [170, MOMENTS[3], 1.6],
  // le quatrième texte s'en va seul, temple immobile, puis la caméra s'en va
  [40, MOMENTS[3], 0.3], [80, FIN, 0.7], [90, FIN, 0.6],
];
const COURSE = PAS.reduce((somme, [d]) => somme + d, 0);
const CHEMIN: [number, Vue][] = PAS.map(([, vue], i) => [PAS.slice(0, i + 1).reduce((somme, [d]) => somme + d, 0) / COURSE, vue]);
/** L'allure de chaque étape, en part de la course par seconde. */
const ALLURES = PAS.slice(1).map(([d, , t]) => d / COURSE / t);
/** Début et fin du passage vers chaque colonne (étape 3, 5, 7, 9), puis fin de l'arrêt devant elle. */
const ALLERS = [3, 5, 7, 9].map((i) => ({ de: CHEMIN[i - 1][0], a: CHEMIN[i][0], fin: CHEMIN[i + 1][0], apres: CHEMIN[i + 2][0] }));
/** L'aube gagne une colonne au milieu du passage qui y mène. */
const PARTS = ALLERS.map((x) => x.de + 0.45 * (x.a - x.de));
/** Quand les mots d'un métier sont là : quand la caméra arrive sur sa colonne, jusqu'au début du passage suivant. */
/* L'aube se joue pendant le passage vers la troisième colonne : les mots des sites partent avant elle, ceux des
   applications n'arrivent qu'après, et la caméra y met au moins 1,7 s. */
const AUBE = ALLERS[2];
const DUREE_AUBE = 1.7;
const TENUS = ALLERS.map((x, i) => [x.de + (i === 2 ? 0.9 : 0.7) * (x.a - x.de), x.fin + (i === 1 ? 0.04 : 0.25) * (x.apres - x.fin)]);
/* La caméra ne colle pas au défilement : elle le rejoint en douceur, à l’allure de chaque étape. Même un grand geste
   de pavé tactile laisse voir le recul et chaque colonne ; la page, elle, défile librement. Le retard ne s’accumule
   pas sans fin : au-delà de RETARD (part de la course), la caméra presse le pas, sans jamais aller si vite qu’un métier
   resterait écrit moins d’une seconde. Le recul et l’aube gardent leur allure. */
const RETARD = 0.11;
const PLAFOND = Math.min(...TENUS.map(([de, a]) => a - de)) / 1;
/** La caméra est arrivée sur la vue du départ : le titre suivant peut paraître, la gauche est libre. */
const PARTIE = [(CHEMIN[11][0] + CHEMIN[12][0]) / 2, CHEMIN[12][0]];
/** La section quitte l’écran : la caméra se range vite, sans texte. */
const SORTIE = 0.6;
const SOUPLESSE = 180;
/** Au téléphone et dans les fenêtres basses : le recul prend ce nombre d'écrans, et au moins 1,3 s. */
const RECUL_ECRANS = 1.1;
const RECUL_VITESSE = 1 / 1.3;

/** Un pas de `vu` vers `but` après `dt` millisecondes : en douceur, et jamais plus vite que `vitesse` par seconde. */
function rejoindre(vu: number, but: number, dt: number, vitesse: number) {
  const max = (vitesse * dt) / 1000;
  const suivant = vu + borne((but - vu) * (1 - Math.exp(-dt / SOUPLESSE)), -max, max);
  return Math.abs(but - suivant) < 0.0004 ? but : suivant;
}
/** À quelle allure la caméra part de `vu` pour aller vers `but`. */
function allure(vu: number, but: number) {
  if (vu > AUBE.de - 0.005 && vu < AUBE.a + 0.005) return (AUBE.a - AUBE.de) / DUREE_AUBE;
  let i = 0;
  while (i < CHEMIN.length - 2 && vu >= CHEMIN[i + 1][0]) i++;
  const naturelle = ALLURES[i];
  if (but < vu) return naturelle * 1.5;
  if (vu < CHEMIN[2][0]) return naturelle;
  return naturelle + borne((but - vu - RETARD) * 4, 0, Math.max(0, PLAFOND - naturelle));
}
const doux = (x: number) => x * x * (3 - 2 * x);
const entre = (a: number, b: number, t: number) => a + (b - a) * t;

function surLeChemin(p: number): Vue {
  let i = 0;
  while (i < CHEMIN.length - 2 && p > CHEMIN[i + 1][0]) i++;
  const [pa, a] = CHEMIN[i];
  const [pb, b] = CHEMIN[i + 1];
  return versVue(a, b, doux(borne((p - pa) / (pb - pa))));
}

function versVue(a: Vue, b: Vue, t: number): Vue {
  // le zoom avance par rapports égaux, et le point visé suit sans à-coup
  const s = Math.exp(entre(Math.log(a.s), Math.log(b.s), t));
  const k = a.s === b.s ? t : (1 / s - 1 / a.s) / (1 / b.s - 1 / a.s);
  return { s, u: entre(a.u, b.u, k), v: entre(a.v, b.v, k), x: entre(a.x, b.x, k), y: entre(a.y, b.y, k), n: entre(a.n, b.n, t) };
}

type Mer = NonNullable<ReturnType<typeof import('@/components/produit/final/mer').creerMer>>;
const TEINTES = { page: [0.8, 0.78, 0.8], bas: [0.05, 0.075, 0.17] };

/**
 * 03, nos métiers : un temple en ruine au-dessus d'une mer de nuages, une colonne par métier.
 * Grand écran : le mur de la partie précédente devient l'architrave ; on recule, puis la caméra va d'une colonne à
 * l'autre pendant que l'aube les gagne. Ailleurs (téléphone, mouvement réduit) : le même lieu, derrière les métiers,
 * et la lumière avance d'un métier au suivant. Le ciel est la mer de nuages du logiciel (mer.js) ; la pierre et le
 * banc de nuages à son pied sont calculés à l'avance (scripts/rendu).
 */
export default function Metiers() {
  const piste = useRef<HTMLDivElement>(null);
  // les grandes images du temple (1,6 Mo sur un grand écran) ne partent qu'à deux écrans de lui
  const [proche, setProche] = useState(false);
  useApproche(piste, () => setProche(true), '200% 0px', true);
  useEffect(() => {
    if (proche) void devancer(piste.current!.querySelectorAll('img'));
  }, [proche]);
  const quandProche = <T,>(valeur: T) => (proche ? valeur : undefined);

  useEffect(() => {
    const el = piste.current;
    if (!el) return;
    const scene = el.querySelector<HTMLElement>('.ga-temple__scene')!;
    const monde = el.querySelector<HTMLElement>('.ga-temple__monde')!;
    const titre = el.querySelector<HTMLElement>('.ga-temple__titre')!;
    const toile = el.querySelector<HTMLCanvasElement>('.ga-temple__mer')!;
    const fiches = [...el.querySelectorAll<HTMLElement>('.ga-metier')];
    // le titre de la partie suivante entre dans notre ciel pendant que le temple s'en va
    const suite = document.querySelector<HTMLElement>('.ga-qui');
    const grand = window.matchMedia('(min-width: 1024px) and (min-aspect-ratio: 5/4) and (min-height: 660px)');
    const calme = window.matchMedia('(prefers-reduced-motion: reduce)');
    const eco = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    const epingle = () => grand.matches && !calme.matches;

    let vivant = true, vue = false, attente = 0;
    let moment = -2, nuit = 1, cible = 1, horizon = 0.5, visee = 0.5;
    let largeur = 0, hauteur = 0, W = 0, H = 0, sommet = 0, titreBas = 0, descente = 0;
    // la caméra : où elle en est sur le chemin, et depuis quand. `net` : se poser sans glisser (arrivée, clavier)
    let vu = 0, instant = 0, net = true;
    const ouverture = performance.now();
    /** Millisecondes depuis l'image précédente de la caméra (16 quand elle repart). */
    // jusqu’à 100 ms comptées : sur une machine qui peine, la caméra garde son allure au lieu de prendre du retard
    const ecoule = (h: number) => { const dt = instant ? borne(h - instant, 0, 100) : 16; instant = h; return dt; };

    const mesurer = () => {
      largeur = scene.clientWidth;
      // à la suite, la section est haute de plusieurs écrans : on cadre sur le fond, qui en fait un seul
      hauteur = epingle() ? scene.clientHeight : el.querySelector<HTMLElement>('.ga-temple__fond')!.clientHeight;
      // calé sur la hauteur : sur un écran très large, le ciel et le banc de nuages débordent le temple
      if (grand.matches) { H = hauteur; W = (H * 16) / 9; }
      else { H = Math.max(hauteur * 0.56, (largeur * 9) / 16); W = (H * 16) / 9; }
      if (grand.matches) cadrer(W / largeur);
      monde.style.width = `${W}px`;
      monde.style.height = `${H}px`;
      // le titre vit dans le ciel : il ne se montre que si la pierre est passée dessous
      titreBas = titre.offsetTop + titre.offsetHeight;
    };

    /** Pose la caméra sur une vue. */
    const poser = (v: Vue) => {
      const tx = v.x * largeur - v.u * W * v.s;
      const ty = v.y * hauteur - v.v * H * v.s + descente * hauteur;
      monde.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${v.s.toFixed(4)})`;
      sommet = ty + 0.03 * H * v.s;
      scene.style.setProperty('--pres', borne((v.s - 1.8) / 1.2).toFixed(3));
      scene.style.setProperty('--mur', borne((v.s - 4) / 3).toFixed(3));
      cible = v.n;
      visee = borne((ty + 0.48 * H * v.s) / hauteur, 0.42, 0.6);
      scene.style.setProperty('--nuit', v.n.toFixed(3));
      // entre la nuit des sites et le jour des applications, le rose et l'orange montent puis se retirent
      const jour = borne((MOMENTS[1].n - v.n) / (MOMENTS[1].n - MOMENTS[2].n));
      scene.style.setProperty('--aurore', Math.sin(Math.PI * jour).toFixed(3));
      mouvement = (v.u - 0.5) * -0.7;
    };

    const eclairer = (m: number, allumees: number) => {
      scene.dataset.moment = String(m);
      scene.dataset.aube = String(allumees);
      if (m !== moment) {
        moment = m;
        fiches.forEach((f, i) => f.toggleAttribute('data-actif', i === m));
      }
    };

    /* épinglé : le défilement demande, la caméra rejoint */
    const peindre = (h = performance.now()) => {
      attente = 0;
      if (!epingle()) return;
      const course = el.offsetHeight - scene.offsetHeight;
      const cadre = el.getBoundingClientRect();
      const but = borne(-cadre.top / Math.max(1, course));
      const dt = ecoule(h);
      const sorti = cadre.bottom < innerHeight * 0.65 || cadre.top > innerHeight * 0.1;
      // ce qui reste de défilement avant que la scène se décroche, en hauteurs d'écran
      const reste = (cadre.bottom - innerHeight) / innerHeight;
      // à l'ouverture de la page (le navigateur rend la hauteur quittée), on est déjà arrivé
      vu = net || h - ouverture < 1200 ? but : rejoindre(vu, but, dt, sorti ? SORTIE : allure(vu, but));
      net = false;
      if (vu === but) instant = 0;
      else if (vue) attente = requestAnimationFrame(peindre);
      const p = vu;
      // le départ suit le défilement, sans retard : le temple descend et sort par le bas, le ciel pâlit jusqu'à la
      // teinte de la page, et le titre suivant paraît à gauche
      descente = borne(1.2 - reste) * 0.46;
      scene.style.setProperty('--pale', borne((1.3 - reste) / 1.1).toFixed(3));
      const entree = reste < 0.3 ? 1 : Math.min(borne((1 - reste) / 0.3), borne((p - PARTIE[0]) / (PARTIE[1] - PARTIE[0])));
      suite?.style.setProperty('--entree', entree.toFixed(3));
      poser(surLeChemin(p));
      eclairer(sorti || reste < 1.3 ? -1 : TENUS.findIndex(([a, b]) => p >= a && p < b), PARTS.filter((x) => p >= x).length);
      scene.toggleAttribute('data-titre', p < CHEMIN[3][0] && sommet > titreBas + 12);
      // à l'entrée, la pierre a la clarté du mur d'où l'on vient (un voile posé dessus, voir la feuille de style)
      const clair = borne(1 - p / (0.85 * CHEMIN[1][0]));
      scene.style.setProperty('--clair', clair.toFixed(3));
      // le fondu finit exactement au bas de la partie précédente : jamais de fond nu entre les deux pierres
      const joint = hauteur * 0.36;
      scene.style.setProperty('--joint', `${borne(el.getBoundingClientRect().top + joint, 0, joint).toFixed(1)}px`);
    };
    const demander = () => {
      if (vue && !attente) attente = requestAnimationFrame(epingle() ? peindre : reculer);
      reveiller();
    };

    /* à la suite : chaque métier amène sa vue ; avec mouvement, on commence là aussi le nez sur le mur */
    let recul = 1;
    const vueTitre = (): Vue => ({ s: borne(largeur / (0.7 * W), 0.3, 1), u: 0.5, v: 0.57, x: 0.5, y: 0.57, n: 1 });
    const DEBOUT: Vue[] = [0.228, 0.408, 0.592, 0.772].map((u, i) => ({ s: 1, u, v: 0.57, x: 0.5, y: i === 1 ? 0.35 : 0.42, n: MOMENTS[i].n }));
    const allerA = (m: number) => {
      if (epingle() || recul < 1) return;
      // à la suite : l'aube se joue quand on passe des deux métiers de nuit aux deux métiers de jour
      const avant = Number(scene.dataset.moment);
      if (!calme.matches && m >= 0 && avant >= 0 && m > 1 !== avant > 1) {
        scene.removeAttribute('data-aurore');
        void scene.offsetWidth;
        scene.setAttribute('data-aurore', '');
      }
      // sans mouvement, le titre descend sous le fondu : le temple se pose plus bas pour ne pas le croiser
      if (grand.matches) poser(m < 0 ? { ...FACE, y: 0.99 } : MOMENTS[m]);
      else poser(m < 0 ? (calme.matches ? { ...vueTitre(), y: 0.82 } : vueTitre()) : m === 1 && hauteur < 700 ? { ...DEBOUT[m], y: 0.28 } : DEBOUT[m]);
      eclairer(m, m + 1);
    };
    let ici = -1;
    // écran étroit : on recule depuis un chapiteau, pour qu'une colonne reste au milieu tout du long
    const CHAPITEAU: Vue = { s: 6, u: 0.408, v: 0.149, x: 0.5, y: 0.2, n: 1 };
    /** Le titre recule du mur jusqu'au temple entier : le doigt demande, la caméra rejoint. */
    const reculer = (h = performance.now()) => {
      attente = 0;
      if (epingle() || calme.matches) return;
      const haut = el.getBoundingClientRect().top;
      const but = borne(-haut / (hauteur * RECUL_ECRANS));
      const joint = hauteur * 0.36;
      scene.style.setProperty('--joint', `${borne(haut + joint, 0, joint).toFixed(1)}px`);
      const dt = ecoule(h);
      const q = net || h - ouverture < 1200 ? but : rejoindre(recul, but, dt, RECUL_VITESSE);
      net = false;
      if (q === but) instant = 0;
      else if (vue) attente = requestAnimationFrame(reculer);
      scene.style.setProperty('--clair', (1 - q).toFixed(3));
      scene.toggleAttribute('data-titre', q > 0.82);
      if (q === 1 && recul === 1) return;
      recul = q;
      scene.toggleAttribute('data-recul', q < 1);
      if (q < 1) { poser(versVue(grand.matches ? MUR : CHAPITEAU, vueTitre(), doux(q))); eclairer(-1, 0); }
      else allerA(ici);
    };
    const lecteur = new IntersectionObserver(
      (entrees) => {
        for (const e of entrees) if (e.isIntersecting) { ici = Number((e.target as HTMLElement).dataset.i); allerA(ici); reveiller(); }
      },
      { rootMargin: '-55% 0px -40% 0px' },
    );
    el.querySelectorAll<HTMLElement>('[data-i]').forEach((x) => lecteur.observe(x));

    /* ---------- la mer de nuages vivante (grands écrans) ---------- */
    let mer: Mer | null = null, prete = false, boucle = 0, mouvement = 0;
    let t = 24, avant = 0, somme = 0, nb = 0, qualite = 0.5, lentes = 0, dernier = 0;
    const dessiner = (dt: number) => {
      const k = calme.matches ? 1 : 1 - Math.exp(-dt * 0.004);
      nuit += (cible - nuit) * k;
      horizon += (visee - horizon) * k;
      t += dt / 1000;
      mer!.image({ t, p: 1, n: nuit, x: mouvement, y: 0, arrive: 1, titre: 0, haut: 0, texte: [9, 9, 0.01, 0.01], site: Math.atan(-(1 - 2 * horizon) * 0.46), voie: 1 });
    };
    const tourner = (h: number) => {
      boucle = 0;
      if (!vivant || !prete || !vue || document.hidden) return;
      boucle = requestAnimationFrame(tourner);
      const dt = avant ? Math.min(100, h - avant) : 16;
      // au repos, les nuages dérivent à 15 images par seconde : la machine respire
      const calmee = h - dernier > 1500 && Math.abs(cible - nuit) < 0.01;
      if (avant && dt < (calmee ? 62 : 15)) return;
      if (avant && !calmee) {
        somme += dt;
        if (++nb === 30) {
          const moy = somme / nb;
          lentes = moy > 24 ? lentes + 1 : 0;
          if (lentes >= 2 && qualite > 0) { qualite = Math.max(0, qualite - 0.25); mer!.finesse(qualite); lentes = 0; }
          nb = 0; somme = 0;
        }
      }
      avant = h;
      dessiner(dt);
    };
    const lancer = () => {
      if (!prete || !vue || !vivant) return;
      if (calme.matches) { let reste = 16; const pas = () => { dessiner(16); if (--reste > 0 && vivant) requestAnimationFrame(pas); }; pas(); return; }
      if (!boucle) { avant = 0; boucle = requestAnimationFrame(tourner); }
    };
    function reveiller() {
      dernier = performance.now();
      if (prete && vue && !boucle) lancer();
    }
    let demandee = false;
    const preparer = () => {
      if (demandee || !reglages.cielVivant || !grand.matches || eco || typeof WebGL2RenderingContext === 'undefined') return;
      demandee = true;
      void import('@/components/produit/final/mer').then(async ({ creerMer }) => {
        if (!vivant) return;
        mer = creerMer(toile, TEINTES);
        if (!mer) return;
        mer.finesse(qualite);
        if (!(await mer.preparer(() => vivant)) || !vivant || !mer) return;
        prete = true;
        nuit = cible;
        horizon = visee;
        dessiner(16);
        scene.classList.add('a-la-mer');
        lancer();
      });
    };
    const perdu = (e: Event) => { e.preventDefault(); prete = false; mer = null; scene.classList.remove('a-la-mer'); };
    toile.addEventListener('webglcontextlost', perdu);

    // Le ciel vivant ne se prépare qu'à l'approche, après un premier défilement : au chargement, la page est encore courte
    // (la scène du haut n'a pas sa hauteur) et un observateur le croyait déjà proche.
    const approcher = () => {
      if (scrollY <= 0 || el.getBoundingClientRect().top > innerHeight * 2.5) return;
      removeEventListener('scroll', approcher);
      preparer();
    };
    addEventListener('scroll', approcher, { passive: true });
    approcher();
    const vigie = new IntersectionObserver(([e]) => {
      vue = e.isIntersecting;
      if (vue) { demander(); lancer(); return; }
      // hors de l'écran : la caméra attend au bout d'où l'on reviendra
      const bout = e.boundingClientRect.top > 0 ? 0 : 1;
      cancelAnimationFrame(attente);
      attente = 0; instant = 0;
      if (epingle()) vu = bout;
      // passé par-dessus d'un bond (ancre, rail) : le titre suivant doit se lire
      if (bout) suite?.style.removeProperty('--entree');
      // sans mouvement il n’y a pas de recul : le remettre à zéro figerait le temple sur le titre
      else if (!calme.matches) { recul = bout; if (bout) { scene.removeAttribute('data-recul'); } }
    });
    vigie.observe(el);

    const regler = () => {
      cancelAnimationFrame(attente);
      attente = 0; instant = 0; net = true;
      mesurer();
      scene.classList.add('est-pose');
      if (epingle()) peindre();
      else {
        scene.removeAttribute('data-recul');
        scene.setAttribute('data-titre', '');
        scene.style.setProperty('--pale', '0');
        descente = 0;
        suite?.style.removeProperty('--entree');
        scene.style.setProperty('--clair', '0');
        scene.style.setProperty('--joint', '0px');
        recul = 1;
        if (calme.matches) allerA(ici);
        else { recul = 0; reculer(); }
      }
      if (prete) { mer!.taille(); reveiller(); }
    };
    regler();
    const taille = new ResizeObserver(() => regler());
    taille.observe(scene);
    grand.addEventListener('change', regler);
    calme.addEventListener('change', regler);
    window.addEventListener('scroll', demander, { passive: true });
    document.addEventListener('visibilitychange', lancer);

    /* au clavier, le métier qui reçoit le focus vient se montrer */
    const clavier = (e: FocusEvent) => {
      const fiche = (e.target as HTMLElement).closest<HTMLElement>('.ga-metier');
      if (!fiche || !epingle() || !(e.target as HTMLElement).matches(':focus-visible')) return;
      const i = fiches.indexOf(fiche);
      if (i === moment) return;
      const p = (TENUS[i][0] + TENUS[i][1]) / 2;
      net = true;
      window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().top + p * (el.offsetHeight - scene.offsetHeight), behavior: 'instant' });
    };
    el.addEventListener('focusin', clavier);

    return () => {
      vivant = false;
      cancelAnimationFrame(attente);
      cancelAnimationFrame(boucle);
      lecteur.disconnect();
      removeEventListener('scroll', approcher);
      vigie.disconnect();
      taille.disconnect();
      grand.removeEventListener('change', regler);
      calme.removeEventListener('change', regler);
      window.removeEventListener('scroll', demander);
      document.removeEventListener('visibilitychange', lancer);
      el.removeEventListener('focusin', clavier);
      toile.removeEventListener('webglcontextlost', perdu);
      mer?.detruire();
      scene.classList.remove('a-la-mer', 'est-pose');
      suite?.style.removeProperty('--entree');
    };
  }, []);

  return (
    <section className="ga-temple ga-sombre" aria-labelledby="ga-metiers-titre">
      <div className="ga-temple__piste" ref={piste}>
        <div className="ga-temple__scene">
          <div className="ga-temple__fond" aria-hidden="true">
            <div className="ga-temple__cadre">
              <picture className="ga-temple__ciel">
                <source media="(max-aspect-ratio: 1/1)" srcSet={quandProche(CIEL.nuitDebout)} />
                <img src={quandProche(CIEL.nuit)} alt="" loading="lazy" decoding="async" fetchPriority="low" />
              </picture>
              <picture className="ga-temple__ciel ga-temple__ciel--aube">
                <source media="(max-aspect-ratio: 1/1)" srcSet={quandProche(CIEL.aubeDebout)} />
                <img src={quandProche(CIEL.aube)} alt="" loading="lazy" decoding="async" fetchPriority="low" />
              </picture>
              <canvas className="ga-temple__mer" />
              <span className="ga-temple__aurore" />
              <span className="ga-temple__etoile" />
              <span className="ga-temple__brume" />
              <div className="ga-temple__monde">
                {/* eslint-disable @next/next/no-img-element */}
                <img className="ga-temple__pierre" src={quandProche(TEMPLE.nuit.src)} srcSet={quandProche(TEMPLE.nuit.srcSet)} sizes="(min-aspect-ratio: 5/4) 160vw, 100vh" alt="" loading="lazy" decoding="async" fetchPriority="low" draggable={false} />
                {TEMPLE.aube.map((t, i) => (
                  <img key={t.src} className="ga-temple__aube" data-colonne={i} style={{ left: t.gauche, width: t.largeur }} src={quandProche(t.src)} srcSet={quandProche(t.srcSet)} sizes="(min-aspect-ratio: 5/4) 56vw, 34vh" alt="" loading="lazy" decoding="async" fetchPriority="low" draggable={false} />
                ))}
                <img className="ga-temple__gros ga-temple__gros--pres" src={quandProche(TEMPLE.pres)} alt="" loading="lazy" decoding="async" fetchPriority="low" draggable={false} />
                <img className="ga-temple__gros ga-temple__gros--mur" src={quandProche(TEMPLE.mur)} alt="" loading="lazy" decoding="async" fetchPriority="low" draggable={false} />
                <img className="ga-temple__banc ga-temple__banc--nuit" src={quandProche(BANC.nuit.src)} srcSet={quandProche(BANC.nuit.srcSet)} sizes="(min-aspect-ratio: 5/4) 320vw, 100vh" alt="" loading="lazy" decoding="async" fetchPriority="low" draggable={false} />
                <img className="ga-temple__banc ga-temple__banc--aube" src={quandProche(BANC.aube.src)} srcSet={quandProche(BANC.aube.srcSet)} sizes="(min-aspect-ratio: 5/4) 320vw, 100vh" alt="" loading="lazy" decoding="async" fetchPriority="low" draggable={false} />
                {/* eslint-enable @next/next/no-img-element */}
              </div>
              <span className="ga-temple__aurore ga-temple__aurore--devant" />
            </div>
          </div>
          <div className="ga-temple__titre" data-i="-1">
            <h2 id="ga-metiers-titre">
              Quatre métiers, <br />
              une même main.
            </h2>
          </div>
          <ul className="ga-temple__liste">
            {METIERS.map((m, i) => (
              <li key={m.cle} className={`ga-metier ga-metier--${m.cle}`} data-i={i} style={{ '--i': i } as CSSProperties}>
                <div className="ga-metier__corps">
                  <h3>{m.nom}</h3>
                  <Prix prix={m.prix} />
                  <p className="ga-metier__texte">{m.texte}</p>
                  <ul className="ga-metier__liens">
                    {m.liens.map((l) => (
                      <li key={l.href}>
                        <Link href={l.href} className="ga-lien">
                          {l.texte}
                        </Link>
                        {l.ht && (
                          <span>
                            dès {euros(l.ht)} HT
                            <small>dès {euros(l.ht * TVA)} TTC</small>
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
