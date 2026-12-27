'use client';

/**
 * Pilote de la dernière scène (mer.js) : chargée à l'approche, peinte seulement à l'écran. Le défilement donne deux
 * avancées : --p (0 dans la brume, 1 au-dessus des nuages) puis --n (0 lever du jour, 1 nuit, la couleur du pied de page).
 * Le titre est dessiné dans la scène, à l'endroit exact du vrai titre, qui reste dans la page (lecteurs d'écran, sélection).
 * La finesse baisse seule quand la machine ne suit pas. Sans WebGL, sans JavaScript ou en économie de données : l'image
 * fixe de final.css. « Réduire les animations » : une seule vue, au-dessus des nuages, avec un fondu court.
 */
import { useEffect, useRef } from 'react';

type Mer = NonNullable<ReturnType<typeof import('./mer').creerMer>>;

/** Couleur du bas des pages du logiciel, et haut du pied de page (final.css). */
const TEINTES = { page: [228 / 255, 229 / 255, 246 / 255], bas: [5 / 255, 7 / 255, 15 / 255] };
/** Avancée quand la scène entre à l'écran : déjà sortie de la brume pleine, sinon le bas de la page était suivi d'un demi-écran pâle et vide. */
const ENTREE = 0.34;
const borne = (v: number) => Math.min(1, Math.max(0, v));

/** Copie le titre, lettre par lettre, là où le navigateur l'a posé. */
function calquer(titre: HTMLElement, toile: HTMLCanvasElement) {
  const cadre = toile.getBoundingClientRect();
  const echelle = Math.min(2, Math.max(1, toile.width / Math.max(1, cadre.width)));
  const c = document.createElement('canvas');
  c.width = Math.round(cadre.width * echelle);
  c.height = Math.round(cadre.height * echelle);
  const x = c.getContext('2d');
  if (!x) return null;
  x.scale(echelle, echelle);
  x.fillStyle = '#fff';
  const suite = document.createTreeWalker(titre, NodeFilter.SHOW_TEXT);
  const zone = document.createRange();
  for (let n = suite.nextNode(); n; n = suite.nextNode()) {
    const s = getComputedStyle(n.parentElement!);
    x.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
    const texte = n.textContent ?? '';
    for (let i = 0; i < texte.length; i++) {
      if (!texte[i].trim()) continue;
      zone.setStart(n, i);
      zone.setEnd(n, i + 1);
      const b = zone.getBoundingClientRect();
      const m = x.measureText(texte[i]);
      const montee = m.fontBoundingBoxAscent, corps = montee + m.fontBoundingBoxDescent;
      x.fillText(texte[i], b.left - cadre.left, b.top - cadre.top + (b.height - corps) / 2 + montee);
    }
  }
  return c;
}

interface Props {
  /** Un temple debout dans la mer (pied de page de l'agence) : adresses des deux images détourées, petites puis grandes. */
  temple?: { soir: [string, string]; nuit: [string, string] };
  /** Couleur de la page au-dessus, de 0 à 1 ; celle des pages du logiciel par défaut. */
  page?: [number, number, number];
}

export default function CielFinal({ temple, page }: Props) {
  const toile = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = toile.current;
    const section = cv?.closest<HTMLElement>('.fin');
    const titre = section?.querySelector<HTMLElement>('.fin__titre');
    const phrase = section?.querySelector<HTMLElement>('.fin__phrase');
    if (!cv || !section || !titre || !phrase) return;
    const calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const eco = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    let mer: Mer | null = null, prete = false, vivant = true, vue = false, demande = 0, suite = 0;
    let p = calme ? 1 : ENTREE, n = calme ? 0.24 : 0, brume = 1, x = 0, y = 0, sx = 0, sy = 0, t = 24;
    let avant = 0, somme = 0, nb = 0, qualite = 1, lentes = 0, fluides = 0, patience = 4, texte = [0.5, 0.5, 0.3, 0.12];
    if (window.matchMedia('(pointer: coarse)').matches) qualite = 0.45;
    else if ((navigator.hardwareConcurrency || 8) <= 4) qualite = 0.5;
    const visee = qualite;
    if (!calme) section.classList.add('fin--vive');

    /** Écrans parcourus depuis que la scène occupe un peu moins de la moitié de la fenêtre. */
    const parcouru = () => (window.innerHeight * 0.6 - section.getBoundingClientRect().top) / window.innerHeight;
    const course = () => section.offsetHeight / window.innerHeight - 1 + 0.6;
    const cibles = () => {
      if (calme) return [1, 0.24, 1];
      const q = parcouru(), c = course();
      return [ENTREE + (1 - ENTREE) * borne((q + 0.4) / (c * 0.5 + 0.4)), borne((q - c * 0.62) / (c * 0.36)), 1];
    };
    const peindre = () => {
      section.style.setProperty('--p', p.toFixed(4));
      section.style.setProperty('--n', n.toFixed(4));
      if (prete) mer!.image({ t, p, n, x, y, arrive: brume, titre: calme ? 0 : 0.17 * (1 - p) ** 1.6, lisiere: calme ? -9 : Math.min(0, section.getBoundingClientRect().top / window.innerHeight), texte });
    };
    const boucle = (h: number) => {
      demande = 0;
      if (!vivant || !vue || document.hidden) return;
      demande = requestAnimationFrame(boucle);
      // Les écrans très rapides n'en ont pas besoin : au-delà de 80 images par seconde, on laisse la machine respirer.
      const dt = avant ? Math.min(100, h - avant) : 16;
      if (avant && dt < 11.5) return;
      if (avant && prete) {
        somme += h - avant;
        if (++nb === 45) {
          // Un ralentissement passager ne rend plus la scène floue pour de bon : deux séries lentes pour baisser, puis on remonte dès que c'est fluide.
          const moy = somme / nb;
          lentes = moy > 18.4 ? lentes + 1 : 0;
          fluides = moy < 15.5 ? fluides + 1 : 0;
          if (lentes >= 2 && qualite > 0) { qualite = Math.max(0, qualite - (moy > 26 ? 0.5 : 0.25)); lentes = 0; patience = Math.min(64, patience * 2); mer!.finesse(qualite); }
          else if (fluides >= patience && qualite < visee) { qualite = Math.min(visee, qualite + 0.25); fluides = 0; mer!.finesse(qualite); }
          nb = 0; somme = 0;
        }
      }
      avant = h;
      t += dt / 1000;
      const [cp, cn, cb] = cibles();
      const suivre = 1 - Math.exp(-dt * 0.0068), souple = 1 - Math.exp(-dt * 0.0021);
      p += (cp - p) * suivre;
      n += (cn - n) * suivre;
      brume += (cb - brume) * suivre;
      x += (sx - x) * souple;
      y += (sy - y) * souple;
      peindre();
    };
    const lancer = () => {
      if (demande || !vue || !vivant || document.hidden) return;
      avant = 0; nb = 0; somme = 0;
      if (calme) { figer(); return; }
      demande = requestAnimationFrame(boucle);
    };
    /** Mouvement réduit : quelques images au même endroit pour lisser le grain, puis plus rien. */
    const figer = () => {
      cancelAnimationFrame(suite);
      let reste = 24;
      const pas = () => { peindre(); if (--reste > 0 && prete && vivant) suite = requestAnimationFrame(pas); };
      pas();
    };
    const poserTitre = () => {
      if (!prete) return;
      const a = cv.getBoundingClientRect(), b = phrase.getBoundingClientRect();
      const decale = parseFloat(getComputedStyle(phrase).translate.split(' ')[1] ?? '0') || 0;
      texte = [(b.left + b.width / 2 - a.left) / a.width, 1 - (b.top - decale + b.height / 2 - a.top) / a.height, (b.width / a.width) * (a.width < 760 ? 0.95 : 0.72), (b.height / a.height) * 1.5];
      const c = calquer(titre, cv);
      if (c) { mer!.titre(c); section.classList.add('fin--titre'); }
    };
    const souris = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      sx = (e.clientX / window.innerWidth) * 2 - 1;
      sy = 1 - (e.clientY / window.innerHeight) * 2;
    };
    let attente = 0;
    const mesure = () => {
      window.clearTimeout(attente);
      attente = window.setTimeout(() => { if (!prete) return; mer!.taille(); poserTitre(); if (calme) figer(); else if (!demande) peindre(); }, 120);
    };
    const perdu = (e: Event) => { e.preventDefault(); prete = false; mer = null; section.classList.remove('fin--toile', 'fin--titre'); };
    // Au clavier, le bouton n'attend pas le défilement : on va directement au-dessus des nuages.
    const clavier = (e: FocusEvent) => {
      if (calme || !(e.target as HTMLElement).matches(':focus-visible')) return;
      window.scrollTo({ top: window.scrollY + section.getBoundingClientRect().top + window.innerHeight * (course() * 0.54 - 0.6), behavior: 'smooth' });
    };

    // La préparation occupe la carte graphique par à-coups : elle se fait pendant une pause du défilement, et n'attend plus
    // quand la scène va entrer à l'écran.
    let defile = performance.now(), veille = 0;
    const loin = () => section.getBoundingClientRect().top > window.innerHeight * 1.1;
    const immobile = async () => { while (vivant && loin() && performance.now() - defile < 200) await new Promise((r) => window.setTimeout(r, 80)); };
    const bouge = () => {
      defile = performance.now();
      window.clearTimeout(veille);
      if (!lancee && window.scrollY > window.innerHeight * 0.4) veille = window.setTimeout(charger, 350);
    };
    let lancee = false;
    const charger = () => {
      if (lancee || !vivant) return;
      lancee = true;
      proche.disconnect();
      if (eco || typeof WebGL2RenderingContext === 'undefined') return;
      void import('./mer').then(async ({ creerMer }) => {
        if (!vivant) return;
        mer = creerMer(cv, page ? { page, bas: TEINTES.bas } : TEINTES);
        if (!mer) return;
        mer.finesse(qualite);
        if (!(await mer.preparer(() => vivant, immobile)) || !vivant || !mer) return;
        if (temple) {
          const grand = window.innerWidth * Math.min(2, window.devicePixelRatio || 1) * 0.3 > 1100 ? 1 : 0;
          // décodées hors du fil principal, puis envoyées une par une
          const images = await Promise.all([temple.soir[grand], temple.nuit[grand]].map(async (src) => {
            const reponse = await fetch(src);
            if (!reponse.ok) throw new Error(src);
            return createImageBitmap(await reponse.blob(), { premultiplyAlpha: 'premultiply' });
          })).catch(() => null);
          for (const [i, image] of (images ?? []).entries()) {
            await immobile();
            await new Promise((r) => requestAnimationFrame(r));
            if (vivant && mer) mer.temple(i, image);
            image.close();
          }
          if (!vivant || !mer) return;
        }
        await document.fonts?.ready;
        await immobile();
        if (!vivant || !mer) return;
        prete = true;
        peindre();
        section.classList.add('fin--toile');
        poserTitre();
        lancer();
      });
    };
    const proche = new IntersectionObserver(([e]) => { if (e.isIntersecting) charger(); }, { rootMargin: '200% 0px' });
    proche.observe(section);
    window.addEventListener('scroll', bouge, { passive: true });
    const ecran = new IntersectionObserver(([e]) => { vue = e.isIntersecting; lancer(); });
    ecran.observe(section);
    window.addEventListener('pointermove', souris, { passive: true });
    window.addEventListener('resize', mesure);
    document.addEventListener('visibilitychange', lancer);
    section.addEventListener('focusin', clavier);
    cv.addEventListener('webglcontextlost', perdu);
    return () => {
      vivant = false;
      cancelAnimationFrame(demande);
      cancelAnimationFrame(suite);
      window.clearTimeout(attente);
      window.clearTimeout(veille);
      window.removeEventListener('scroll', bouge);
      proche.disconnect();
      ecran.disconnect();
      window.removeEventListener('pointermove', souris);
      window.removeEventListener('resize', mesure);
      document.removeEventListener('visibilitychange', lancer);
      section.removeEventListener('focusin', clavier);
      cv.removeEventListener('webglcontextlost', perdu);
      mer?.detruire();
      section.classList.remove('fin--vive', 'fin--toile', 'fin--titre');
    };
  }, [temple, page]);

  // clé : une toile dont le contexte a été rendu ne se réutilise pas (double montage de React en développement)
  return <canvas ref={toile} className="fin__toile" aria-hidden="true" />;
}
