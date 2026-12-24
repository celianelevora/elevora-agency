"use client";

import { useEffect, useRef } from "react";
import { useMouvementReduit } from "@/lib/use-mouvement-reduit";

const ENGAGEMENTS = [
  {
    icon: (
      <svg className="ic" viewBox="0 0 24 24">
        <rect x="2" y="3" width="20" height="8" rx="1" />
        <rect x="2" y="13" width="20" height="8" rx="1" />
        <line x1="6" y1="7" x2="6.01" y2="7" />
        <line x1="6" y1="17" x2="6.01" y2="17" />
      </svg>
    ),
    iconClass: 'icon-box-pink',
    title: 'Hébergement Infomaniak',
    desc: "Les sites sont hébergés en Suisse par Infomaniak. Pour un outil de gestion, la base de données peut être hébergée ailleurs : on vous le précise.",
  },
  {
    icon: (
      <svg className="ic" viewBox="0 0 24 24">
        <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4" />
      </svg>
    ),
    iconClass: 'icon-box-blue',
    title: 'Le code vous appartient',
    desc: 'Après paiement intégral du prix, les droits sur les livrables, code source compris, vous sont cédés.',
  },
  {
    icon: (
      <svg className="ic" viewBox="0 0 24 24">
        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
        <circle cx="12" cy="10" r="3" />
      </svg>
    ),
    iconClass: 'icon-box-pink',
    title: 'Aucun développement sous-traité à l’étranger',
    desc: 'Tout est fait par nous. Vous parlez aux gens qui codent votre projet.',
  },
  {
    icon: (
      <svg className="ic" viewBox="0 0 24 24">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="9" y1="15" x2="15" y2="15" />
      </svg>
    ),
    iconClass: 'icon-box-blue',
    title: 'Devis ferme, zéro surprise',
    desc: "Le prix qu'on annonce est le prix que vous payez. Pas de ligne cachée, pas de surcoût en cours de route.",
  },
  {
    icon: (
      <svg className="ic" viewBox="0 0 24 24">
        <path d="M12 2L2 7l10 5 10-5-10-5z" />
        <path d="M2 17l10 5 10-5" />
        <path d="M2 12l10 5 10-5" />
      </svg>
    ),
    iconClass: 'icon-box-pink',
    title: 'Stack moderne & maintenue',
    desc: 'Next.js, TypeScript, Tailwind : un socle maintenu.',
  },
  {
    icon: (
      <svg className="ic" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
      </svg>
    ),
    iconClass: 'icon-box-blue',
    title: 'Suivi 30 jours inclus',
    desc: "Après mise en ligne, on reste joignables : bugs, ajustements, formation. Vous n'êtes pas largué.",
  },
];

interface EngagementsGridProps {
  eyebrow?: string;
  title?: React.ReactNode;
}

export default function EngagementsGrid({ eyebrow = '04 — Pourquoi Elevora', title }: EngagementsGridProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);
  const reduit = useMouvementReduit();

  // Animation staggered des cards quand elles apparaissent dans le viewport
  useEffect(() => {
    const el = cardsRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            el.classList.add('in-view');
            obs.disconnect();
          }
        });
      },
      { threshold: 0.15 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // Boucle video personnalisee (RECAP-PROJET.md) :
  // joue 5.5s, fige sur la derniere image 5s, relance.
  // IntersectionObserver : ne tourne que quand la section est visible.
  // Mouvements réduits ou économie de données : ni chargée ni jouée, l'image fixe (poster) reste.
  useEffect(() => {
    const v = videoRef.current;
    const reseau = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (!v || reduit || reseau?.saveData) return;

    const PLAY_MS = 5500;
    const PAUSE_MS = 5000;
    let timer: ReturnType<typeof setTimeout> | null = null;
    let isVisible = false;

    const playCycle = () => {
      if (!isVisible) return;
      v.currentTime = 0;
      v.play().catch(() => {});
      timer = setTimeout(() => {
        v.pause();
        timer = setTimeout(playCycle, PAUSE_MS);
      }, PLAY_MS);
    };

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          isVisible = e.isIntersecting;
          if (isVisible && !timer) {
            playCycle();
          } else if (!isVisible && timer) {
            clearTimeout(timer);
            timer = null;
            v.pause();
          }
        });
      },
      { threshold: 0.2 }
    );
    obs.observe(v);

    // La vidéo (≈ 6 Mo) se charge à un écran de la section, pas à l'ouverture de la page ; prête quand elle devient visible.
    const approche = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        approche.disconnect();
        v.preload = "auto";
        if (v.paused && v.readyState === 0) v.load();
      },
      { rootMargin: "100% 0px" }
    );
    approche.observe(v);

    return () => {
      approche.disconnect();
      obs.disconnect();
      if (timer) clearTimeout(timer);
      v.pause();
    };
  }, [reduit]);

  return (
    <section id="engagements" className="eng-section">
      <div className="eng-stage">
        {/* Video brumeuse en fond de la section (boucle 5.5s + pause 5s) */}
        <video
          ref={videoRef}
          className="eng-video"
          muted
          playsInline
          preload="none"
          poster="/eng-fond.webp"
        >
          <source src="/eng-video.mp4" type="video/mp4" />
        </video>

        <div className="eng-head">
          <span className="eng-eyebrow">{eyebrow}</span>
          <h2 className="eng-title">
            {title || (
              <>
                Une jeune agence,<br />
                des engagements <span className="italic">fermes.</span>
              </>
            )}
          </h2>
        </div>

        <div className="eng-cards" ref={cardsRef}>
          {ENGAGEMENTS.map((e, i) => (
            <div key={i} className="eng-card" style={{ ['--stagger-i' as any]: i }}>
              <div className={`icon-box ${e.iconClass}`}>{e.icon}</div>
              <h4 className="eng-card-title">{e.title}</h4>
              <p className="eng-card-desc">{e.desc}</p>
            </div>
          ))}
        </div>
      </div>
      {/* Fondu de raccord vers la section suivante (#EAE9EE pur)
          pour effacer toute difference de couleur visible. */}
      <div className="eng-section-fade-bottom" aria-hidden="true" />
    </section>
  );
}
