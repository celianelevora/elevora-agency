'use client';

/**
 * APPARITION AU DÉFILEMENT, réutilisable (système de mouvement, docs/motion.md).
 *
 *   <Revele>
 *     <h2 data-revele="lignes"><Mots texte="Un titre" /></h2>
 *     <p data-revele="monte">…</p>
 *     <hr data-revele="trait" />
 *     <figure data-revele="image"><img … /></figure>
 *     <span data-revele="compte">83</span>
 *   </Revele>
 *
 * Variantes (attribut data-revele sur un descendant) :
 * - monte  : monte de 24 px en apparaissant (paragraphes, cartes, boutons) ;
 * - lignes : titre écrit avec <Mots> : chaque ligne monte à son tour derrière son bord ;
 * - masque : le texte monte derrière le bord de sa ligne (enfant direct = la ligne) ;
 * - trait  : un filet se trace de gauche à droite ;
 * - image  : l'image se découvre de bas en haut et se pose (léger zoom arrière) ;
 * - compte : un nombre entier monte de zéro à sa valeur (le parent, lui, peut « monter ») ;
 * - fondu  : opacité seule (grands fonds).
 * Les éléments qui entrent ensemble se suivent de 80 ms (0,4 s au plus pour le dernier). Une seule fois.
 * L'entrée attend la fin de l'écran de chargement et du rideau de passage. Une fois jouée, plus aucun
 * style en ligne ne reste : les survols CSS reprennent la main. Un élément atteint au clavier avant son
 * tour s'affiche aussitôt (on cache avec l'opacité seule).
 * Sans JavaScript : tout est visible. « Réduire les animations » : fondu de 150 ms, sans déplacement.
 */
import { useLayoutEffect, useRef, type ElementType, type ReactNode } from 'react';
import { COURBE, DECALAGE, DUREE, MONTEE, ScrollTrigger, apresPreloader, apresRideau, dansLEcran, dejaALEcran, gsap, preparerGsap, reduit, suivreHauteur } from '@/lib/mouvement';

type Props = { children: ReactNode; as?: ElementType; className?: string; debut?: string };

/** Ce que GSAP a posé et qu'on retire après coup (jamais « all » : le style écrit par React reste). */
const POSE = 'opacity,transform,transition,clipPath';
/** Marge du masque d'un mot : accents, jambages et italiques ne sont jamais rognés. */
const MASQUE = 'inset(-0.14em -0.18em -0.14em -0.18em)';

export default function Revele({ children, as: Balise = 'div', className, debut = 'top 86%' }: Props) {
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const racine = ref.current;
    if (!racine) return;
    // Page déjà visible : ce qui est à l'écran y reste, seule la suite apparaît au défilement.
    const dejaVu = dejaALEcran();
    const cibles = Array.from(racine.querySelectorAll<HTMLElement>('[data-revele]')).filter((el) => !(dejaVu && dansLEcran(el)));
    if (!cibles.length) return;
    preparerGsap();
    suivreHauteur();
    const doux = reduit();
    let vivant = true;
    const enAttente = new Set(cibles);
    const nombres = new Map<HTMLElement, string>(); // texte d'origine des compteurs
    const pieces: Element[] = []; // tout ce qui est animé, pour l'arrêter au démontage

    const mots = (el: HTMLElement) => Array.from(el.querySelectorAll<HTMLElement>('.m-mot'));
    const media = (el: HTMLElement) => el.querySelector<HTMLElement>('img, video, picture') ?? el;
    const nettoyer = (el: Element) => gsap.set(el, { clearProps: POSE });
    const ecrire = (el: HTMLElement, texte: string) => { if (el.firstChild) el.firstChild.nodeValue = texte; };

    const ctx = gsap.context(() => {
      cibles.forEach((el) => {
        pieces.push(el);
        const type = el.dataset.revele;
        if (type === 'compte') {
          const texte = el.textContent ?? '';
          if (!doux && /^\d+$/.test(texte)) { nombres.set(el, texte); ecrire(el, '0'); }
          return;
        }
        if (doux) return void gsap.set(el, { opacity: 0, transition: 'none' });
        switch (type) {
          case 'lignes':
            mots(el).forEach((mot) => {
              pieces.push(mot.firstElementChild!);
              gsap.set(mot, { clipPath: MASQUE });
              gsap.set(mot.firstElementChild, { yPercent: 125 });
            });
            break;
          case 'masque': gsap.set(el.firstElementChild, { yPercent: 105 }); pieces.push(el.firstElementChild!); break;
          case 'trait': gsap.set(el, { scaleX: 0, transformOrigin: '0% 50%', transition: 'none' }); break;
          case 'image':
            pieces.push(media(el));
            gsap.set(el, { clipPath: 'inset(100% 0% 0% 0%)', transition: 'none' });
            gsap.set(media(el), { scale: 1.08, transition: 'none' });
            break;
          case 'fondu': gsap.set(el, { opacity: 0, transition: 'none' }); break;
          default: gsap.set(el, { opacity: 0, y: MONTEE, transition: 'none' });
        }
      });
    }, racine);

    const jouer = (el: HTMLElement, delay: number) => {
      const type = el.dataset.revele;
      const fini = () => { nettoyer(el); };
      if (type === 'compte') {
        const texte = nombres.get(el);
        if (texte === undefined) return;
        const c = { v: 0 };
        gsap.to(c, {
          v: Number(texte), duration: 1.4, delay, ease: 'power2.out',
          onUpdate: () => ecrire(el, String(Math.round(c.v))),
          onComplete: () => ecrire(el, texte),
        });
        return;
      }
      if (doux) return void gsap.to(el, { opacity: 1, duration: DUREE.reduit, ease: 'none', onComplete: fini });
      switch (type) {
        case 'lignes': {
          let ligne = -1;
          let haut = Number.NEGATIVE_INFINITY;
          mots(el).forEach((mot) => {
            if (mot.offsetTop - haut > mot.offsetHeight / 2) { ligne += 1; haut = mot.offsetTop; }
            const lettres = mot.firstElementChild!;
            gsap.to(lettres, {
              yPercent: 0, duration: 1.1, ease: COURBE.entree, delay: delay + ligne * 0.1,
              onComplete: () => { nettoyer(lettres); nettoyer(mot); },
            });
          });
          break;
        }
        case 'masque':
          gsap.to(el.firstElementChild, { yPercent: 0, duration: 1.1, ease: COURBE.entree, delay });
          break;
        case 'trait':
          gsap.to(el, { scaleX: 1, duration: 1.2, ease: COURBE.entree, delay, onComplete: fini });
          break;
        case 'image':
          gsap.to(el, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: COURBE.geste, delay, onComplete: fini });
          gsap.to(media(el), { scale: 1, duration: 1.6, ease: COURBE.entree, delay, onComplete: () => void nettoyer(media(el)) });
          break;
        case 'fondu':
          gsap.to(el, { opacity: 1, duration: DUREE.ample, ease: COURBE.souffle, delay, onComplete: fini });
          break;
        default:
          gsap.to(el, { opacity: 1, y: 0, duration: 0.9, ease: COURBE.entree, delay, onComplete: fini });
      }
    };

    const lancer = (lot: Element[]) => {
      void Promise.all([apresPreloader(), apresRideau()]).then(() => {
        if (!vivant) return;
        (lot as HTMLElement[]).filter((el) => enAttente.delete(el)).forEach((el, i) => jouer(el, Math.min(i * DECALAGE.standard, 0.4)));
      });
    };
    const declencheurs = ScrollTrigger.batch(cibles, { start: debut, once: true, onEnter: lancer });

    const auClavier = (ev: FocusEvent) => {
      const t = ev.target as Node;
      enAttente.forEach((el) => {
        if (!el.contains(t)) return;
        enAttente.delete(el);
        nettoyer(el);
      });
    };
    racine.addEventListener('focusin', auClavier);

    return () => {
      vivant = false;
      racine.removeEventListener('focusin', auClavier);
      declencheurs.forEach((d) => d.kill());
      gsap.killTweensOf(pieces);
      nombres.forEach((texte, el) => ecrire(el, texte));
      ctx.revert();
    };
  }, [debut]);

  return (
    <Balise ref={ref} className={className}>
      {children}
    </Balise>
  );
}
