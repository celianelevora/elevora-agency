'use client';

/**
 * LE PASSAGE COMMUN, d'une page à l'autre (24/12/2026) : la page s'efface en 140 ms, la suivante monte de quelques pixels
 * en 320 ms, l'en-tête reste en place. Tout lien interne du site, agence et logiciel, au clic simple ; au retour du navigateur, l'entrée seule.
 *
 * Laissés à leur propre geste : la bascule et le balayage entre les deux univers (PassageUnivers, CoquilleAccueil), le passage
 * des métiers (PassageMetier), les ancres d'une même page, les fichiers, les autres sites, le nouvel onglet.
 *
 * Aucune attente ajoutée : la page change dès qu'elle est prête, l'effacement se joue sur une image de l'ancienne
 * (View Transitions du navigateur) pendant que la nouvelle est déjà là et répond aux clics. Pas prête en ATTENTE ms :
 * l'ancienne page reste vivante, et la nouvelle apparaît en fondu à son arrivée. Navigateur sans View Transitions : ce même fondu.
 * « Réduire les animations » : court fondu, sans déplacement. Sans JavaScript : liens ordinaires.
 *
 * Après un lien, le focus passe au contenu de la nouvelle page (ou à l'ancre visée) ; le titre est annoncé par Next.
 */
import { useEffect, useLayoutEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { reduit } from '@/lib/mouvement';
import { couvert, estAccueil, figerDefilement, marquerArrivee, marquerRetour, universDe } from './passage-registre';
import './passage-commun.css';

/** Au-delà, la page n'est pas prête : on ne retient plus l'affichage. */
const ATTENTE = 250;
const ENTREE = 320;

type Origine = 'lien' | 'retour';
const HTML = () => document.documentElement;

/** Le lien interne visé par l'évènement, s'il change de page et n'appartient à aucun autre passage. */
function lienDe(ev: Event): { lien: HTMLAnchorElement; url: URL } | null {
  const lien = (ev.target as Element | null)?.closest?.<HTMLAnchorElement>('a[href]');
  if (!lien || (lien.target && lien.target !== '_self') || lien.hasAttribute('download') || lien.hasAttribute('data-passage')) return null;
  const url = new URL(lien.href, window.location.href);
  const ici = window.location.pathname;
  if (url.origin !== window.location.origin || url.pathname === ici || /\.[a-z0-9]+$/i.test(url.pathname) || url.pathname.startsWith('/api/')) return null;
  if (estAccueil(url.pathname) && estAccueil(ici)) return null;
  if (url.pathname === '/portfolio') return null; // servie telle quelle (route.ts) : le navigateur charge la page lui-même
  if (lien.hasAttribute('data-metier') && document.querySelector('.pmt')) return null;
  return { lien, url };
}

/** L'en-tête affiché (l'accueil en porte deux), sauf posé à même la scène d'un accueil : là, il est ailleurs et suit sa page. */
const entete = () =>
  Array.from(document.querySelectorAll<HTMLElement>(':is(.hdr, .pdt-hdr):not(.acc-tete.sur-scene *)')).find((h) => h.checkVisibility?.({ visibilityProperty: true, opacityProperty: true }) ?? h.offsetParent !== null) ?? null;

/** Le fond du passage, pour ne traverser ni éclair clair entre deux pages de nuit, ni l'inverse : la teinte qu'une scène annonce
 *  (--passage-teinte, accueil/scene.css), sinon la couleur au bord de l'écran (au centre, on tomberait sur une carte). */
function fondDeLaPage(): string {
  for (const el of document.elementsFromPoint(window.innerWidth * 0.015, window.innerHeight / 2)) {
    const style = getComputedStyle(el), teinte = style.getPropertyValue('--passage-teinte'), c = style.backgroundColor;
    if (teinte) return teinte;
    const [, , , alpha = '1'] = c.match(/[\d.]+/g) ?? [];
    if (c !== 'transparent' && Number(alpha) > 0.9) return c;
  }
  return getComputedStyle(document.body).backgroundColor;
}

export default function PassageCommun() {
  const pathname = usePathname();
  const router = useRouter();
  const precedent = useRef(pathname);
  /** Le changement en cours : d'où il vient, l'ancre visée, et la suite à donner quand la page est là. */
  const cours = useRef<{ origine: Origine; ancre: string; image: boolean; posee: () => void } | null>(null);

  useEffect(() => {
    let nommes: HTMLElement[] = [];
    let dernier: object | null = null; // le passage le plus récent : lui seul range l'écran
    const nommer = (h: HTMLElement | null) => {
      if (!h) return;
      h.style.setProperty('view-transition-name', 'entete');
      nommes.push(h);
    };
    const denommer = () => {
      for (const h of nommes) h.style.removeProperty('view-transition-name');
      nommes = [];
    };

    const passer = (ancre: string, garderEntete: boolean, changer: () => void) => {
      const c = { origine: 'lien' as Origine, ancre, image: false, posee: () => {} };
      cours.current = c;
      dernier = c;
      marquerRetour(false);
      figerDefilement();
      if (typeof document.startViewTransition !== 'function' || document.hidden) return changer();
      c.image = true;
      denommer();
      const barre = garderEntete ? entete() : null;
      nommer(barre);
      const html = HTML();
      html.dataset.change = 'page';
      const vt = document.startViewTransition(async () => {
        const arrivee = new Promise<boolean>((f) => { c.posee = () => f(true); });
        changer();
        const prete = await Promise.race([arrivee, new Promise<boolean>((f) => window.setTimeout(() => f(false), ATTENTE))]);
        if (dernier !== c) return; // un autre lien a pris la suite
        if (!prete) {
          c.image = false; // la page viendra plus tard : elle apparaîtra en fondu
          vt.skipTransition();
          return;
        }
        denommer();
        if (barre) nommer(entete());
        html.style.setProperty('--passage-fond', fondDeLaPage());
      });
      vt.ready.catch(() => { /* passage sauté : la page est là, sans mouvement */ });
      vt.updateCallbackDone.catch(() => {});
      vt.finished.catch(() => {}).finally(() => {
        if (dernier !== c) return;
        denommer();
        delete html.dataset.change;
        html.style.removeProperty('--passage-fond');
      });
    };

    const clic = (ev: MouseEvent) => {
      if (ev.defaultPrevented || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey || couvert()) return;
      const t = lienDe(ev);
      if (!t) return;
      ev.preventDefault(); // le lien de Next voit l'évènement déjà traité et ne navigue pas lui-même
      const { url } = t;
      const accueil = estAccueil(url.pathname);
      if (accueil && url.hash) marquerArrivee(true); // on arrive sous la scène : elle n'a pas à se présenter scindée
      passer(url.hash, !accueil && universDe(url.pathname) === universDe(window.location.pathname), () => router.push(url.pathname + url.search + url.hash));
    };

    // Retour et avance : Next change la page pendant l'évènement même, puis le navigateur rend sa hauteur de lecture. S'intercaler
    // fausserait cette hauteur : la page revient donc tout de suite, en fondu. D'un univers à l'autre : PassageUnivers.
    let glisse = 0;
    const retour = (ev: PopStateEvent) => {
      const ancien = precedent.current, nouveau = window.location.pathname;
      if (ancien === nouveau) return;
      marquerRetour(true);
      // La hauteur est rendue d'un coup : le défilement doux du site ferait passer toute la page sous les yeux.
      const html = HTML();
      html.style.scrollBehavior = 'auto';
      html.getClientRects(); // Chrome ne voit le réglage qu'après un calcul de la page
      window.clearTimeout(glisse);
      glisse = window.setTimeout(() => html.style.removeProperty('scroll-behavior'), 500);
      if (universDe(ancien) !== universDe(nouveau) || couvert()) return;
      if ((ev as PopStateEvent & { hasUAVisualTransition?: boolean }).hasUAVisualTransition) return; // geste déjà animé par le navigateur
      dernier = cours.current = { origine: 'retour', ancre: '', image: false, posee: () => {} };
    };

    // La page visée se prépare dès que la souris, le doigt ou le clavier atteint le lien.
    const prepares = new Set<string>();
    const intention = (ev: Event) => {
      const t = lienDe(ev);
      if (!t || prepares.has(t.url.pathname)) return;
      prepares.add(t.url.pathname);
      try { router.prefetch(t.url.pathname); } catch { /* préchargement facultatif */ }
    };

    document.addEventListener('click', clic, true);
    window.addEventListener('popstate', retour, true);
    document.addEventListener('pointerover', intention, { passive: true });
    document.addEventListener('touchstart', intention, { passive: true });
    document.addEventListener('focusin', intention);
    return () => {
      document.removeEventListener('click', clic, true);
      window.removeEventListener('popstate', retour, true);
      document.removeEventListener('pointerover', intention);
      document.removeEventListener('touchstart', intention);
      document.removeEventListener('focusin', intention);
      window.clearTimeout(glisse);
      HTML().style.removeProperty('scroll-behavior');
      denommer();
    };
  }, [router]);

  // La nouvelle page est posée (ce composant suit le contenu dans la mise en page : tout est déjà en place).
  useLayoutEffect(() => {
    if (precedent.current === pathname) return;
    precedent.current = pathname;
    marquerRetour(false);
    const c = cours.current;
    cours.current = null;
    if (!c) return;
    HTML().dataset.passageCommun = 'oui'; // l'ancien fondu d'entrée des pages (PageEnter) laisse la place
    const contenu = document.getElementById('main-content');
    if (c.origine === 'lien') {
      // Next ne remonte pas quand le début du contenu est déjà à l'écran (sur l'accueil, il commence sous la scène).
      if (!c.ancre) window.scrollTo({ top: 0, behavior: 'instant' });
      const vise = (c.ancre && document.getElementById(decodeURIComponent(c.ancre.slice(1)))) || contenu;
      if (vise) {
        if (!vise.hasAttribute('tabindex')) {
          vise.tabIndex = -1;
          vise.addEventListener('blur', () => vise.removeAttribute('tabindex'), { once: true });
        }
        vise.dataset.focusPassage = '';
        vise.focus({ preventScroll: true });
      }
    }
    if (!c.image) contenu?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: reduit() ? 150 : ENTREE, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' });
    c.posee();
  }, [pathname]);

  return null;
}
