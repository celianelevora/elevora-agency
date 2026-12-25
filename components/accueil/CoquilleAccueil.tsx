'use client';

/**
 * LA COQUILLE DE L'ACCUEIL À DEUX UNIVERS (modèle validé par Célian le 23/12/2026).
 *
 * `/` (l'agence) et `/elevora-crm` (le logiciel) partagent cette mise en page : la scène reste en place quand on
 * passe de l'un à l'autre, seule la suite de la page change avec l'adresse. Chaque adresse garde son contenu,
 * son h1 et ses données structurées rendus par le serveur.
 *
 * - À l'arrivée sur `/`, l'écran est scindé en deux moitiés (retour de Célian du 23/12/2026, moteur/bascule.js) ; pas
 *   sur `/elevora-crm`, ni quand on vient de choisir l'agence depuis le logiciel : l'univers demandé s'ouvre en entier.
 * - L'adresse suit la bascule : sans nouvelle entrée d'historique quand la souris a suffi, avec une entrée
 *   quand on a cliqué ou glissé (le retour du navigateur ramène alors à l'autre univers).
 * - Les liens vers les deux accueils sont repris ici : la scène bascule sous les yeux au lieu du rideau
 *   (components/mouvement/PassageUnivers.tsx, qui sert toujours pour les autres pages).
 * - La 3D arrive après le premier affichage ; sans WebGL, en économie de données ou sans carte graphique,
 *   tout se lit à la suite sur les images (`sans3d`).
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Header from '@/components/Header';
import RomanRail from '@/components/RomanRail';
import ProduitHeader from '@/components/produit/ProduitHeader';
import {
  arriveeChoisie, couvert, marquerArrivee, memoriserUnivers, noterScene, obtenirBalayage, sceneAuRetour, universDe, type SceneQuittee,
} from '@/components/mouvement/passage-registre';
import { ACCUEIL_AGENCE, ACCUEIL_PRODUIT } from '@/lib/produit';
import logoBlanc from './donnees/logo-blanc.webp';
import { creerBascule } from './moteur/bascule';
import { auCalme, creerEtats, rendrePlace, sansBouger } from './moteur/etats';
import PassagePerle from './PassagePerle';
import SceneAccueil, { type Monde } from './SceneAccueil';
import './entetes.css';

const ADRESSE: Record<Monde, string> = { agence: ACCUEIL_AGENCE, saas: ACCUEIL_PRODUIT };
const mondeDe = (chemin: string): Monde => (universDe(chemin) === 'produit' ? 'saas' : 'agence');

type Bascule = ReturnType<typeof creerBascule>;
type Moteur = { seuil: () => number; detruire: () => void; essai: Record<string, unknown> };

/** Pas de 3D : économie de données demandée, WebGL absent, ou essai du repli (?sans3d). */
function sans3D(): boolean {
  const reseau = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (reseau?.saveData || new URLSearchParams(window.location.search).has('sans3d')) return true;
  return typeof WebGL2RenderingContext === 'undefined';
}

/** Après le chargement de la page, quand le navigateur est libre. */
function quandLibre(f: () => void): () => void {
  let id = 0;
  const poser = () => {
    id = 'requestIdleCallback' in window ? window.requestIdleCallback(f, { timeout: 1500 }) : (globalThis.setTimeout(f, 200) as unknown as number);
  };
  if (document.readyState === 'complete') poser();
  else window.addEventListener('load', poser, { once: true });
  return () => {
    window.removeEventListener('load', poser);
    if ('cancelIdleCallback' in window) window.cancelIdleCallback(id);
    else globalThis.clearTimeout(id);
  };
}

/** Le navigateur ramène plus bas que l'ouverture : l'écran scindé n'y a pas sa place. */
const revientPlusBas = (chemin: string) => {
  const q = sceneAuRetour();
  return !!q && q.adresse === chemin && q.y > window.innerHeight * 0.12;
};

export default function CoquilleAccueil({
  children,
  pied,
  accroche,
  essai,
  police,
}: {
  children: ReactNode;
  pied: ReactNode;
  accroche: string[];
  essai: string;
  police: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const adresse = mondeDe(pathname);
  const [depart] = useState<Monde>(adresse);
  const [monde, setMonde] = useState<Monde>(adresse);
  const [scinde] = useState(() => adresse === 'agence' && !(typeof window !== 'undefined' && (arriveeChoisie() || revientPlusBas(pathname))));
  const [complet, setComplet] = useState(false);
  const [surScene, setSurScene] = useState(true);

  const tete = useRef<HTMLDivElement>(null);
  const piste = useRef<HTMLDivElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const toile = useRef<HTMLDivElement>(null);
  const ecrans = useRef<HTMLDivElement>(null);
  const reperes = useMemo(() => ({ scene, toile, ecrans }), []);
  const bascule = useRef<Bascule | null>(null);
  const encoreScinde = useRef(scinde);
  const moteur = useRef<Moteur | null>(null);
  const adresseVue = useRef(adresse);
  const dejaSans3D = useRef(false);

  // Retour ou avance du navigateur : la scène a tout de suite la place qu'elle avait, avant que la hauteur soit rendue.
  useLayoutEffect(() => {
    const p = piste.current!;
    const q = sceneAuRetour();
    if (q?.scene) {
      p.dataset.retour = q.scene;
      dejaSans3D.current = q.scene === 'sans3d'; // la 3D n'a pas voulu tout à l'heure : on n'essaie pas de nouveau
      if (dejaSans3D.current) p.style.minHeight = q.haut + 'px';
    }
    return () => {
      const scene = p.dataset.retour ?? ['anime', 'sans3d'].find((c) => p.classList.contains(c)) ?? '';
      noterScene({ scene: scene as SceneQuittee['scene'], haut: p.offsetHeight, y: window.scrollY, adresse: ADRESSE[adresseVue.current] });
    };
  }, []);

  // L'autre univers est posé juste après l'affichage : la bascule est possible avant même l'arrivée de la 3D.
  useEffect(() => {
    marquerArrivee(false);
    setComplet(true);
  }, []);

  useEffect(() => {
    if (!complet) return;
    const calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches,
      tactile = window.matchMedia('(hover: none)').matches;
    const etats = creerEtats(tete.current!, piste.current!);
    let suite = 0;
    const b = creerBascule({
      tete: tete.current!,
      scene: scene.current!,
      etats,
      depart: adresseVue.current,
      scinde: encoreScinde.current,
      calme,
      surOuverture: () => {
        encoreScinde.current = false;
      },
      surChoix: (m) => {
        window.clearTimeout(suite);
        setMonde(m);
      },
      surFin: (m, origine) => {
        window.clearTimeout(suite);
        if (m === adresseVue.current) return;
        // La suite de la page change une fois la bascule posée : jamais pendant le mouvement.
        suite = window.setTimeout(
          () => {
            memoriserUnivers(m === 'saas' ? 'produit' : 'agence');
            if (origine === 'survol') router.replace(ADRESSE[m], { scroll: false });
            else router.push(ADRESSE[m], { scroll: false });
          },
          // sous le balayage : la suite, plus bas que l'écran, attend que l'autre univers soit découvert
          couvert() ? 620 : origine === 'survol' ? 260 : 60,
        );
      },
    });
    bascule.current = b;

    const abandon = new AbortController();
    let repli: { detruire: () => void } | null = null;
    const logo = logoBlanc.src;
    const sansCiel = async () => {
      const p = piste.current!;
      await auCalme();
      if (abandon.signal.aborted) return;
      sansBouger(p, () => {
        for (const c of ['pret', 'anime', 'descend', 'clair']) etats.classe(c, false);
        etats.classe('sans3d', true);
        if (p.dataset.retour === 'anime') rendrePlace(p);
      });
      moteur.current = null;
      b.brancher(null);
      const { poserEcrans } = await import('./moteur/repli');
      if (!abandon.signal.aborted && scene.current)
        sansBouger(p, () => {
          repli = poserEcrans({ scene: scene.current!, etats, tactile, logo });
          rendrePlace(p);
        });
      b.inertes();
    };
    let annuler = () => {};
    if (sans3D() || dejaSans3D.current) void sansCiel();
    else
      annuler = quandLibre(async () => {
        try {
          const { demarrer } = await import('./moteur/vue');
          if (abandon.signal.aborted) return;
          const css = getComputedStyle(piste.current!);
          const m = await demarrer({
            piste: piste.current!,
            scene: scene.current!,
            hoteToile: toile.current!,
            hoteEcrans: ecrans.current!,
            etats,
            bascule: b,
            calme,
            tactile,
            logo,
            polices: { titre: css.getPropertyValue('--font-playfair'), ecran: css.getPropertyValue('--font-poppins') },
            signal: abandon.signal,
            surPerte: () => void sansCiel(),
          });
          moteur.current = m;
          if (m && new URLSearchParams(window.location.search).has('essai'))
            (window as unknown as { __essai: unknown }).__essai = { ...m.essai, pret: true };
        } catch (e) {
          if (abandon.signal.aborted) return;
          console.info('Accueil sans 3D : ' + (e instanceof Error ? e.message : e));
          void sansCiel();
        }
      });

    // L'autre accueil est préparé au premier geste du visiteur (avant, sa feuille de style serait chargée pour rien).
    const preparer = () => {
      for (const e of ['pointermove', 'keydown', 'touchstart']) window.removeEventListener(e, preparer);
      router.prefetch(ADRESSE[adresseVue.current === 'agence' ? 'saas' : 'agence']);
    };
    for (const e of ['pointermove', 'keydown', 'touchstart']) window.addEventListener(e, preparer, { passive: true });
    return () => {
      for (const e of ['pointermove', 'keydown', 'touchstart']) window.removeEventListener(e, preparer);
      abandon.abort();
      annuler();
      window.clearTimeout(suite);
      moteur.current?.detruire();
      moteur.current = null;
      repli?.detruire();
      b.detruire();
      bascule.current = null;
      for (const c of ['anime', 'pret', 'descend', 'clair', 'sans3d', 'chauffe', 'passe']) etats.classe(c, false);
    };
  }, [complet, router]);

  // L'adresse a changé sans la scène (retour ou avance du navigateur) : la scène la rejoint.
  useLayoutEffect(() => {
    adresseVue.current = adresse;
    const b = bascule.current;
    if (!b || b.monde() === adresse) return;
    b.choisir(adresse, 'adresse', couvert() || !b.enHaut());
  }, [adresse]);

  // Les liens vers les deux accueils : même univers, on remonte ; autre univers, la scène bascule sous les yeux en haut
  // de page, et plus bas le balayage couvre l'écran (jamais de remontée visible).
  useEffect(() => {
    const clic = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const lien = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!lien || (lien.target && lien.target !== '_self') || lien.hasAttribute('download')) return;
      const url = new URL(lien.href, window.location.href);
      if (url.origin !== window.location.origin || url.hash || url.search) return;
      const vers = (Object.keys(ADRESSE) as Monde[]).find((m) => ADRESSE[m] === url.pathname);
      const b = bascule.current;
      if (!vers || !b) return;
      e.preventDefault(); // le lien de Next voit l'évènement déjà traité et ne navigue pas lui-même
      if (b.scinde()) return b.ouvrir(vers, 'lien');
      if (vers === b.monde()) return window.scrollTo({ top: 0, behavior: 'smooth' });
      const balayer = obtenirBalayage();
      if (b.enHaut() || !balayer) return b.choisir(vers, 'lien');
      balayer(vers === 'saas' ? 'produit' : 'agence', ADRESSE[vers], () => b.choisir(vers, 'lien', true));
    };
    document.addEventListener('click', clic, true);
    return () => document.removeEventListener('click', clic, true);
  }, []);

  // Sur la scène, les en-têtes sont posés à même le ciel ; plus bas, ils reprennent leur fond.
  useEffect(() => {
    let image = 0;
    const lire = () => {
      image = 0;
      const p = piste.current;
      if (!p) return;
      const seuil = moteur.current?.seuil() ?? p.offsetHeight - (p.querySelector('.scene')?.clientHeight ?? window.innerHeight);
      setSurScene(window.scrollY <= seuil + 24);
    };
    const demander = () => {
      if (!image) image = requestAnimationFrame(lire);
    };
    lire();
    window.addEventListener('scroll', demander, { passive: true });
    window.addEventListener('resize', demander);
    return () => {
      cancelAnimationFrame(image);
      window.removeEventListener('scroll', demander);
      window.removeEventListener('resize', demander);
    };
  }, []);
  useEffect(() => {
    tete.current?.classList.toggle('sur-scene', surScene);
  }, [surScene]);

  const base = {
    'data-monde': depart,
    'data-choix': depart,
    style: (scinde ? { '--b': 0.5, '--front': '50%', '--na': 1, '--ns': 1, '--np': 1 } : { '--b': depart === 'saas' ? 1 : 0 }) as unknown as React.CSSProperties,
  };
  // classes de départ, ensuite tenues par moteur/etats.js
  const coupe = scinde ? ' lame scinde' : '';
  const agence = complet || scinde || depart === 'agence',
    logiciel = complet || depart === 'saas';
  return (
    <>
      <div className={`acc-tete sur-scene${coupe}`} ref={tete} {...base}>
        <a href="#suite-accueil" className="skip-link">Passer l’animation d’ouverture</a>
        {agence && <div data-de="agence"><Header surScene={surScene} /></div>}
        {logiciel && <div data-de="saas"><ProduitHeader /></div>}
        <PassagePerle actuel={monde === 'agence' ? 'agence' : 'produit'} />
        <RomanRail suivre={`${pathname} ${monde}`} />
      </div>
      <main id="main-content" className="acc-main">
        <div
          className={`acc acc-piste ${police}${coupe}`}
          ref={piste}
          {...base}
          id="intro"
          data-roman-section=""
          data-roman="01"
          data-roman-title={monde === 'agence' ? 'La promesse' : 'Aperçu'}
          data-roman-tone={monde === 'agence' ? 'dark' : 'light'}
        >
          <SceneAccueil reperes={reperes} depart={depart} monde={monde} complet={complet} scinde={scinde} accroche={accroche} essai={essai} />
        </div>
        <div className="acc-suite" id="suite-accueil" tabIndex={-1} data-univers={adresse}>
          {children}
        </div>
      </main>
      {pied}
    </>
  );
}
