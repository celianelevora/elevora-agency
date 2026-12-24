'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type CSSProperties } from 'react';

const TVA = 1.2;
const euros = (n: number) => new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(n).replace(/\u202f/g, '\u00a0') + '\u00a0€';
type Metier = {
  cle: string;
  nom: string;
  texte: string;
  prix: { avant?: string; ht: [number] | [number, number] } | string;
  liens: { href: string; texte: string; ht?: number }[];
};

const METIERS: Metier[] = [
  {
    cle: 'main',
    nom: 'Outils de gestion',
    texte: 'CRM, facturation, suivi des clients, équipe, opérations. L’outil qui suit votre façon de travailler, sans fonction inutile.',
    prix: { ht: [2000, 17500] },
    liens: [{ href: '/services/crm-outil-de-gestion', texte: 'CRM/ERP sur mesure' }],
  },
  {
    cle: 'oeil',
    nom: 'Sites web',
    texte: 'Ce que vos clients voient de vous avant de vous appeler. Rapide, lisible, et pensé pour qu’ils vous écrivent.',
    prix: { avant: 'dès', ht: [500] },
    liens: [
      { href: '/services/landing-page', texte: 'Page unique', ht: 500 },
      { href: '/services/site-vitrine', texte: 'Site vitrine', ht: 625 },
      { href: '/services/site-ecommerce', texte: 'Boutique en ligne', ht: 1700 },
    ],
  },
  {
    cle: 'drape',
    nom: 'Applications',
    texte: 'Web et mobile, quand aucun logiciel du marché ne fait ce que vous avez en tête.',
    prix: 'prix fixé après étude',
    liens: [{ href: '/services/application-web-mobile', texte: 'Application web et mobile' }],
  },
  {
    cle: 'couronne',
    nom: 'Identité visuelle',
    texte: 'Une image pensée pour votre métier, vos clients et votre ton. Elle accompagne l’outil ou le site que nous construisons.',
    prix: 'prix selon le projet',
    liens: [{ href: '/tarifs', texte: 'Tous les tarifs' }],
  },
];

function Prix({ prix }: { prix: Metier['prix'] }) {
  if (typeof prix === 'string') return <p className="ga-metier__prix">{prix}</p>;
  const [a, b] = prix.ht;
  const suite = (x: number, y?: number) => (y ? `de ${euros(x).replace('\u00a0€', '')} à ${euros(y)}` : `${prix.avant} ${euros(x)}`);
  return (
    <p className="ga-metier__prix">
      {suite(a, b)} HT
      <small>{suite(a * TVA, b && b * TVA)} TTC</small>
    </p>
  );
}

const DOSSIER = '/agence/temple';
/** Les images calculées (scripts/rendu) en trois largeurs : la carte graphique ne reçoit pas plus que l'écran. */
const images = (nom: string) => ({
  src: `${DOSSIER}/${nom}.webp`,
  srcSet: `${DOSSIER}/${nom}-1280.webp 1280w, ${DOSSIER}/${nom}-1920.webp 1920w, ${DOSSIER}/${nom}.webp 2560w`,
});
const borne = (x: number) => Math.min(1, Math.max(0, x));

function Calque({ nom, className, style }: { nom: string; className: string; style?: CSSProperties }) {
  const ciel = nom.startsWith('ciel');
  // eslint-disable-next-line @next/next/no-img-element
  return <img {...(ciel ? { src: `${DOSSIER}/${nom}.webp` } : images(nom))} sizes={ciel ? undefined : '(min-aspect-ratio: 5/4) 180vh, 100vw'} alt="" className={className} style={style} loading="lazy" decoding="async" draggable={false} />;
}

/**
 * 03, nos métiers : un temple au-dessus d'une mer de nuages, quatre colonnes sous un même toit, une par métier.
 * Sur grand écran la scène reste en place pendant qu'on descend : l'aube gagne une colonne après l'autre, et le métier
 * correspondant s'éclaire. Sans script, en mouvement réduit ou sur petit écran : tout est à l'aube et se lit à la suite.
 */
export default function Metiers() {
  const piste = useRef<HTMLDivElement>(null);
  const [actif, setActif] = useState(-1);

  useEffect(() => {
    const el = piste.current;
    if (!el) return;
    const epingle = window.matchMedia('(min-width: 1024px) and (min-aspect-ratio: 5/4) and (min-height: 660px) and (prefers-reduced-motion: no-preference)');
    let attente = 0;
    let vue = false;
    let avant = -1;
    const peindre = () => {
      attente = 0;
      const scene = el.firstElementChild as HTMLElement;
      const course = el.offsetHeight - scene.offsetHeight;
      const p = borne(-el.getBoundingClientRect().top / Math.max(1, course));
      // l'aube : une colonne après l'autre, puis le ciel entier
      for (let i = 0; i < 4; i++) scene.style.setProperty(`--a${i}`, borne((p - 0.04 - i * 0.2) / 0.16).toFixed(3));
      scene.style.setProperty('--ciel', borne(p / 0.82).toFixed(3));
      scene.style.setProperty('--entre', borne((p - 0.8) / 0.2).toFixed(3));
      scene.toggleAttribute('data-jour', p > 0.46);
      const i = Math.min(3, Math.max(0, Math.floor((p - 0.04) / 0.2)));
      if (i !== avant) setActif((avant = i));
    };
    const demander = () => {
      if (vue && !attente) attente = requestAnimationFrame(peindre);
    };
    const oublier = () => {
      const scene = el.firstElementChild as HTMLElement;
      scene.removeAttribute('style');
      scene.removeAttribute('data-jour');
      setActif((avant = -1));
    };
    const vigie = new IntersectionObserver(([e]) => {
      vue = e.isIntersecting && epingle.matches;
      demander();
    }, { rootMargin: '50% 0px' });
    const changer = () => {
      vigie.unobserve(el);
      if (!epingle.matches) oublier();
      vigie.observe(el);
    };
    vigie.observe(el);
    epingle.addEventListener('change', changer);
    window.addEventListener('scroll', demander, { passive: true });
    window.addEventListener('resize', demander);
    if (epingle.matches) peindre();
    return () => {
      vigie.disconnect();
      cancelAnimationFrame(attente);
      epingle.removeEventListener('change', changer);
      window.removeEventListener('scroll', demander);
      window.removeEventListener('resize', demander);
    };
  }, []);

  return (
    <section className="ga-temple ga-sombre" aria-labelledby="ga-metiers-titre">
      <div className="ga-temple__piste" ref={piste}>
        <div className="ga-temple__scene">
          <div className="ga-temple__vue" aria-hidden="true">
            <Calque nom="ciel-nuit" className="ga-temple__ciel" />
            <Calque nom="ciel-aube" className="ga-temple__ciel ga-temple__ciel--aube" />
            <div className="ga-temple__facade">
              <Calque nom="temple-nuit" className="ga-temple__pierre" />
              {[0, 1, 2, 3].map((i) => (
                <Calque key={i} nom="temple-aube" className={`ga-temple__pierre ga-temple__aube ga-temple__aube--${i}`} style={{ opacity: `var(--a${i}, 1)` }} />
              ))}
            </div>
          </div>
          <h2 id="ga-metiers-titre">
            Quatre métiers, <br />
            une même main.
          </h2>
          <ul className="ga-temple__liste">
            {METIERS.map((m, i) => (
              <li key={m.cle} className="ga-metier" data-actif={i === actif || undefined} style={{ '--i': i } as CSSProperties}>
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
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="ga-temple__brume" aria-hidden="true" />
    </section>
  );
}
