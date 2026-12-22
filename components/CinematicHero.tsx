"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

/* ============================================================
   CinematicHero — ouverture de la landing (v23, scrub CANVAS).

   Architecture : UNE grande section (.cine2, ~560vh) avec une scène en
   position:STICKY (.cine2-stage, 100dvh) -> jamais piégeable, toujours = écran.

   Le scrub n'est PLUS une vidéo pilotée par currentTime (les seeks se
   regroupent quand on scrolle vite -> on saute des frames). À la place :
   122 frames WebP pré-décodées, dessinées sur un <canvas>. Dessiner une image
   est instantané -> en lissant l'INDEX de frame, on joue toutes les frames
   intermédiaires même en scrollant vite. (Technique « à la Apple ».)

   Déroulé piloté par la progression P du scroll :
     1. HERO    : Hero.mp4 (gros plan, en boucle) + titre façon « Visual power ».
     2. LIAISON : fondu Hero -> canvas (frame 0 = le hero) -> on entre dans la vidéo.
     3. SCRUB   : le canvas défile frame par frame (avant/arrière) au scroll.
     4. PROMESSE: dernière frame figée, « Ce qu'on dit, on le tient » par-dessus,
                  puis raccord crème vers « 01 — Le constat ».
   ============================================================ */

interface Props {
  heroSrc?: string;
  framesDir?: string;
  frameCount?: number;
  poster?: string;
}

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const eoCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const map = (v: number, a: number, b: number) => clamp01((v - a) / (b - a));
const pad3 = (n: number) => String(n).padStart(3, "0");

const FRAME_LERP = 0.16; // lissage de l'index de frame (plus petit = plus de frames intermédiaires)

export default function CinematicHero({
  heroSrc = "/hero-intro.mp4",
  framesDir = "/scrub-frames",
  frameCount = 122,
  poster = "/scrub-poster.webp",
}: Props) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const heroVidRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fadeRef = useRef<HTMLDivElement>(null);
  const heroUiRef = useRef<HTMLDivElement>(null);
  const promiseRef = useRef<HTMLDivElement>(null);
  const cueRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    const heroVid = heroVidRef.current;
    const fade = fadeRef.current;
    const heroUi = heroUiRef.current;
    const promise = promiseRef.current;
    const cue = cueRef.current;
    if (!section || !canvas || !heroVid || !fade || !heroUi || !promise) return;

    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // MOBILE : le scrub canvas charge 122 frames en 1916x1080. Une fois
    // décodées, elles représentent ~1 Go de bitmaps en mémoire — un navigateur
    // mobile ne peut pas les conserver, il les évince, le canvas reste alors
    // VIDE. Comme drive() masque la vidéo (opacity 0) pour révéler le canvas,
    // on se retrouvait avec un écran sombre pendant tout le défilement du hero.
    // => Sur mobile on désactive complètement le scrub : on garde la vidéo (ou
    // son poster) visible, on ne charge aucune frame, on ne bascule jamais vers
    // le canvas. La statue reste donc visible via la vidéo en boucle.
    const isMobile = window.matchMedia("(max-width: 760px)").matches;
    const root = document.documentElement;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (isMobile) section.classList.add("cine2--mobile");

    // ---- préchargement des frames (desktop uniquement) ----
    const frames: HTMLImageElement[] = new Array(frameCount);
    const loaded: boolean[] = new Array(frameCount).fill(false);
    let lastDrawn = -1;

    const chargerFrames = () => {
      if (isMobile) return;
      for (let i = 0; i < frameCount; i++) {
        const img = new Image();
        img.decoding = "async";
        // Les frames du scrub sont NOMBREUSES (122). En priorité normale, leurs
        // requêtes saturent le pool de connexions et retardent les vraies photos
        // du site (logos, covers, avatars). La 1re frame reste prioritaire (elle
        // s'affiche tout de suite), les suivantes passent en priorité basse pour
        // laisser passer le contenu visible d'abord.
        (img as HTMLImageElement & { fetchPriority?: string }).fetchPriority =
          i === 0 ? "high" : "low";
        img.onload = () => {
          loaded[i] = true;
          // dès que la 1re frame est prête, on la peint (utile pour la liaison)
          if (i === 0 && lastDrawn < 0) draw(0);
        };
        img.src = `${framesDir}/f_${pad3(i + 1)}.webp`;
        frames[i] = img;
      }
    };

    let vh = window.innerHeight;
    let dark = false;
    let curFrame = 0;
    let raf = 0;

    const sizeCanvas = () => {
      const w = canvas.clientWidth || window.innerWidth;
      const h = canvas.clientHeight || window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      vh = window.innerHeight;
      lastDrawn = -1; // forcer un redraw au prochain tick
    };

    const draw = (idx: number) => {
      let i = Math.max(0, Math.min(frameCount - 1, Math.round(idx)));
      // si la frame n'est pas encore prête, on cherche la plus proche déjà chargée
      if (!loaded[i]) {
        let found = -1;
        for (let d = 1; d < frameCount; d++) {
          if (i - d >= 0 && loaded[i - d]) { found = i - d; break; }
          if (i + d < frameCount && loaded[i + d]) { found = i + d; break; }
        }
        if (found < 0) return; // rien de chargé encore -> on garde l'écran
        i = found;
      }
      if (i === lastDrawn) return;
      const img = frames[i];
      const cw = canvas.width, ch = canvas.height;
      const iw = img.naturalWidth, ih = img.naturalHeight;
      if (!iw || !ih) return;
      const scale = Math.max(cw / iw, ch / ih); // cover
      const dw = iw * scale, dh = ih * scale;
      const dx = (cw - dw) / 2, dy = (ch - dh) / 2;
      ctx.drawImage(img, 0, 0, iw, ih, dx, dy, dw, dh);
      lastDrawn = i;
    };

    const setDark = (on: boolean) => {
      if (dark === on) return;
      dark = on;
      root.classList.toggle("cine-hero", on);
    };

    const playHero = () => heroVid.play().catch(() => {});
    heroVid.addEventListener("canplay", playHero);

    let topNow = 0;
    let bottomNow = 0;
    const drive = (P: number) => {
      // ---- LIAISON hero -> canvas (fondu, les 2 montrent la même pose) ----
      // Sur mobile : xfade forcé à 0 -> la vidéo reste visible, le canvas (vide,
      // non chargé) n'est jamais révélé. Fini l'écran sombre au scroll.
      const xfade = isMobile ? 0 : map(P, 0.07, 0.15);
      heroVid.style.opacity = (1 - xfade).toFixed(3);
      canvas.style.opacity = xfade.toFixed(3);

      // ---- SCRUB : index de frame piloté par le scroll, LISSÉ ----
      // 0 tant que la liaison n'est pas finie (calé sur la pose du hero),
      // puis avance jusqu'à la dernière frame, puis se fige.
      const targetFrame = map(P, 0.15, 0.72) * (frameCount - 1);
      if (reduce) {
        curFrame = targetFrame;
      } else {
        curFrame += (targetFrame - curFrame) * FRAME_LERP;
        if (Math.abs(targetFrame - curFrame) < 0.35) curFrame = targetFrame;
      }
      draw(curFrame);

      // ---- HERO UI : titre, sort en montant + flou ----
      const heroOut = eoCubic(map(P, 0.02, 0.1));
      heroUi.style.opacity = (1 - heroOut).toFixed(3);
      if (!reduce) {
        heroUi.style.transform = `translateY(${(-60 * heroOut).toFixed(1)}px)`;
        heroUi.style.filter = `blur(${(8 * heroOut).toFixed(1)}px)`;
      }
      heroUi.style.pointerEvents = heroOut > 0.5 ? "none" : "auto";
      if (cue) cue.style.opacity = (1 - map(P, 0.01, 0.06)).toFixed(3);

      // ---- PROMESSE : sur la dernière frame, repart au fondu final ----
      const pin = eoCubic(map(P, 0.76, 0.86));
      const pout = 1 - map(P, 0.94, 0.99);
      promise.style.opacity = (pin * pout).toFixed(3);
      if (!reduce) promise.style.transform = `translateY(${((1 - pin) * 36).toFixed(1)}px)`;
      promise.style.pointerEvents = pin > 0.5 && pout > 0.5 ? "auto" : "none";

      // ---- PLUS de page grise : la dernière frame laisse apparaître la
      //      partie 01 directement (le voile crème est neutralisé). ----
      fade.style.opacity = "0";

      // ---- header : texte clair tant que la statue est à l'écran, puis
      //      bascule clair (texte sombre) juste avant la partie 01. ----
      // Seuil sur l'accueil (16/12/2026) : tant que l'ouverture n'a pas atteint le haut de l'écran
      // (le seuil est au-dessus), l'en-tête garde son style normal.
      // Sur téléphone la section ne dépasse pas la hauteur de l'écran : P reste à 0. Le bas de la section dit alors
      // que la statue est passée ; sans lui, l'en-tête restait blanc sur fond clair jusqu'en bas de la page.
      setDark(P < 0.997 && topNow <= 60 && bottomNow > 60);
    };

    const tick = () => {
      const rect = section.getBoundingClientRect();
      const total = section.offsetHeight - vh;
      const P = total > 0 ? clamp01(-rect.top / total) : 0;
      topNow = rect.top;
      bottomNow = rect.bottom;
      drive(P);
      raf = requestAnimationFrame(tick);
    };

    const onResize = () => sizeCanvas();
    window.addEventListener("resize", onResize);

    // La cinématique est sous le seuil : la vidéo (≈ 4 Mo) et les 122 images ne se chargent qu'à l'approche de la section
    // ou une fois la page chargée, pour ne pas retarder le premier écran (mesure S14 : affichage principal à 8 s sur mobile).
    let demarre = false;
    const demarrer = () => {
      if (demarre) return;
      demarre = true;
      approche.disconnect();
      window.removeEventListener("load", demarrer);
      chargerFrames();
      playHero();
    };
    // Marge négative : une section qui commence juste au bord bas de l'écran ne compte pas encore.
    const approche = new IntersectionObserver(
      (entrees) => { if (entrees.some((e) => e.isIntersecting)) demarrer(); },
      { rootMargin: "0px 0px -5% 0px" },
    );

    sizeCanvas();
    approche.observe(section);
    if (document.readyState === "complete") demarrer();
    else window.addEventListener("load", demarrer);
    raf = requestAnimationFrame(tick);

    return () => {
      approche.disconnect();
      window.removeEventListener("load", demarrer);
      window.removeEventListener("resize", onResize);
      heroVid.removeEventListener("canplay", playHero);
      if (raf) cancelAnimationFrame(raf);
      root.classList.remove("cine-hero");
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [heroSrc, framesDir, frameCount, poster]);

  return (
    <section
      ref={sectionRef}
      className="cine2"
      data-roman-section
      data-roman="01"
      data-roman-title="La promesse"
      data-roman-tone="dark"
      id="intro"
    >
      <div ref={stageRef} className="cine2-stage">
        {/* hero en boucle (vidéo) */}
        <video
          ref={heroVidRef}
          className="cine2-vid"
          poster={poster}
          loop
          muted
          playsInline
          preload="none"
          tabIndex={-1}
          disablePictureInPicture
        >
          <source src={heroSrc} type="video/mp4" />
        </video>

        {/* scrub : frames dessinées sur canvas (révélé pendant la liaison) */}
        <canvas ref={canvasRef} className="cine2-canvas" aria-hidden="true" />

        {/* vignette de lisibilité */}
        <div className="cine2-scrim" aria-hidden="true" />

        {/* HERO — titre façon « Visual power » */}
        <div ref={heroUiRef} className="cine2-hero-ui">
          <div className="cine2-hero-headline">
            <h1 className="cine2-title">
              Le digital qui donne
              <br />
              de la <em>puissance</em>
              <br />à votre marque.
            </h1>
            <div className="cine2-ctas">
              <Link href="/contact" className="cine2-cta">
                <span>Parler de votre projet</span>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>
              </Link>
              <Link href="/portfolio" className="cine2-cta-ghost">
                Voir notre portfolio
              </Link>
            </div>
          </div>
          <p className="cine2-tagline">
            CRM/ERP et outils sur mesure.
            <br />Sites web et identité visuelle. Nantes.
          </p>
          {/* Indice de scroll : trait lumineux seul — le mot « défiler » a été
              retiré (demande Célian, 23/08). Le div reste : le JS anime cueRef. */}
          <div ref={cueRef} className="cine2-cue" aria-hidden="true">
            <i />
          </div>
        </div>

        {/* PROMESSE — sur la dernière frame */}
        <div ref={promiseRef} className="cine2-promise">
          <p className="cine2-promise-eyebrow">
            <span /> La promesse
          </p>
          <h2 className="cine2-promise-title">
            Ce qu&apos;on dit, <em>on le tient.</em>
          </h2>
          <div className="cine2-promise-cards">
            <article className="cine2-pcard">
              <span className="cine2-pcard-n">N°1</span>
              <h3>Un interlocuteur dédié</h3>
              <p>
                Un interlocuteur dédié du devis à la mise en ligne.
              </p>
            </article>
            <article className="cine2-pcard">
              <span className="cine2-pcard-n">N°2</span>
              <h3>Des délais tenus</h3>
              <p>
                Le planning est posé dès le premier rendez-vous, et vous savez
                toujours où en est votre projet.
              </p>
            </article>
          </div>
        </div>

        {/* raccord crème (par-dessus tout) */}
        <div ref={fadeRef} className="cine2-fade" aria-hidden="true" />
      </div>
    </section>
  );
}
