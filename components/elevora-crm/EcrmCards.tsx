'use client';

/**
 * Les trois cartes de l'onglet Indépendant (et la carte « Sur devis » au volume maximum).
 * Prix, plages et position de chaque carte : lus dans l'étape du catalogue du serveur.
 * Le badge « Recommandé » est un seul élément qui glisse d'une carte à l'autre (GSAP) ;
 * chaque carte garde aussi le mot « Recommandé » pour les lecteurs d'écran.
 */
import { useLayoutEffect, useRef } from 'react';
import { CARDS, OFFERS, fill } from '@/lib/elevora-crm/copy';
import { CRM_API_BASE } from '@/lib/elevora-crm/api';
import { quoteRequestUrl, signupFallback } from '@/lib/elevora-crm/links';
import { cardPrice, includedVolume, volumeForCard, type Period } from '@/lib/elevora-crm/state';
import type { Catalog, CatalogStep } from '@/lib/elevora-crm/types';
import EcrmPrice from './EcrmPrice';
import EcrmTrialLink from './EcrmTrialLink';
import { COURBE, DECALAGE, DUREE, MONTEE, apresPreloader, apresRideau, dansLEcran, dejaALEcran, suivreHauteur } from '@/lib/mouvement';
import { MOTION, ScrollTrigger, gsap, prefersReducedMotion, registerGsap } from './motion';

registerGsap();

interface Props {
  catalog: Catalog;
  step: CatalogStep;
  volume: number;
  period: Period;
  recommended: string;
  answers: string;
}

const CHECK = (
  <svg className="ecrm-check" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

export default function EcrmCards({ catalog, step, volume, period, recommended, answers }: Props) {
  const gridRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLSpanElement>(null);
  const placed = useRef(false);

  // Badge : glisse vers l'ancre de la carte recommandée ; recalé sans animation au redimensionnement.
  useLayoutEffect(() => {
    const grid = gridRef.current;
    const badge = badgeRef.current;
    if (!grid || !badge) return;
    const place = (animate: boolean) => {
      const anchor = grid.querySelector<HTMLElement>(`[data-badge-anchor="${recommended}"]`);
      if (!anchor) {
        gsap.set(badge, { autoAlpha: 0 });
        return;
      }
      // Positions de mise en page (offset*) : indépendantes des transformations en cours
      // (entrée des cartes), contrairement à getBoundingClientRect.
      const card = anchor.closest<HTMLElement>('.ecrm-card');
      if (!card) return;
      const x = card.offsetLeft + anchor.offsetLeft;
      const y = card.offsetTop + anchor.offsetTop;
      if (!animate || !placed.current) {
        gsap.set(badge, { x, y, autoAlpha: 1 });
        placed.current = true;
        return;
      }
      if (prefersReducedMotion()) {
        gsap.timeline()
          .to(badge, { autoAlpha: 0, duration: MOTION.reduced / 2 })
          .set(badge, { x, y })
          .to(badge, { autoAlpha: 1, duration: MOTION.reduced / 2 });
        return;
      }
      gsap.to(badge, { x, y, autoAlpha: 1, duration: MOTION.glide, ease: MOTION.glideEase, overwrite: true });
    };
    place(true);
    const ro = new ResizeObserver(() => place(false));
    ro.observe(grid);
    return () => ro.disconnect();
  }, [recommended, step.quote_card]);

  // Entrée des cartes quand on les atteint ; le badge attend avec elles (data-attente, voir styles.ts).
  useLayoutEffect(() => {
    const grid = gridRef.current;
    const cards = grid?.querySelectorAll('.ecrm-card');
    if (!grid || !cards?.length) return;
    if (dejaALEcran() && dansLEcran(grid)) return; // déjà sous les yeux du visiteur : rien à rejouer
    suivreHauteur();
    const doux = prefersReducedMotion();
    let vivant = true;
    grid.dataset.attente = '';
    gsap.set(cards, { opacity: 0, y: doux ? 0 : MONTEE });
    const jouer = () => {
      if (!vivant) return;
      delete grid.dataset.attente;
      gsap.to(cards, {
        opacity: 1,
        y: 0,
        duration: doux ? DUREE.reduit : 0.9,
        ease: doux ? 'none' : COURBE.entree,
        stagger: doux ? 0 : DECALAGE.standard,
        clearProps: 'opacity,transform',
      });
    };
    const declencheur = ScrollTrigger.create({
      trigger: grid,
      start: 'top 86%',
      once: true,
      onEnter: () => void Promise.all([apresPreloader(), apresRideau()]).then(jouer),
    });
    grid.addEventListener('focusin', jouer, { once: true });
    return () => {
      vivant = false;
      declencheur.kill();
      grid.removeEventListener('focusin', jouer);
      delete grid.dataset.attente;
      gsap.killTweensOf(cards);
      gsap.set(cards, { clearProps: 'opacity,transform' });
    };
  }, []);

  const startOf = (code: string) => catalog.offers.find((o) => o.offer === code)?.ai_volume ?? 0;
  const unit = period === 'monthly' ? OFFERS.perMonth : OFFERS.perYear;

  return (
    <div className={`ecrm-cards${step.quote_card ? ' ecrm-cards--four' : ''}`} ref={gridRef}>
      <span className="ecrm-badge ecrm-badge--float" ref={badgeRef} aria-hidden="true">
        {OFFERS.recommended}
      </span>
      {step.offers.map((card) => {
        const copy = CARDS.find((c) => c.code === card.offer);
        const label = catalog.offers.find((o) => o.offer === card.offer)?.label ?? card.offer;
        if (!copy) return null;
        const isReco = card.offer === recommended;
        const n = includedVolume(volume, startOf(card.offer));
        const price = cardPrice(card, period);
        const threshold = isReco
          ? null
          : card.position === 'above'
            ? fill(OFFERS.thresholdAbove, { x: card.range_start })
            : card.position === 'below'
              ? fill(OFFERS.thresholdBelow, { x: card.range_end })
              : null;
        const titleId = `ecrm-card-${card.offer}`;
        return (
          <article key={card.offer} className={`ecrm-card${isReco ? ' is-reco' : ' is-muted'}`} aria-labelledby={titleId}>
            <div className="ecrm-card__top">
              <h3 className="ecrm-card__title" id={titleId}>
                {label}
                {isReco && <span className="ecrm-sr">{`, ${OFFERS.recommended}`}</span>}
              </h3>
              <span className="ecrm-card__anchor" data-badge-anchor={card.offer} aria-hidden="true" />
            </div>
            <p className="ecrm-card__hook">{copy.hook}</p>
            <EcrmPrice ttc={price.ttc} ht={price.ht} unit={unit} />
            <p key={threshold ?? ''} className="ecrm-card__threshold">{threshold ?? ' '}</p>
            <ul className="ecrm-card__points">
              {copy.points.map((p) => (
                <li key={p}>
                  {CHECK}
                  <span>{p === '{volumeLine}' ? fill(copy.volumeLine, { n }) : p}</span>
                </li>
              ))}
            </ul>
            <EcrmTrialLink
              className={`ecrm-btn ${isReco ? 'ecrm-btn--pink' : 'ecrm-btn--blue'} ecrm-card__cta`}
              params={{ selectedOffer: card.offer, volume: volumeForCard(card, volume), answers }}
              fallbackHref={signupFallback(CRM_API_BASE, card.offer)}
              baseVolume={card.range_start}
            >
              {copy.button}
            </EcrmTrialLink>
          </article>
        );
      })}
      {step.quote_card && (
        <article className="ecrm-card ecrm-card--quote" aria-labelledby="ecrm-card-quote">
          <div className="ecrm-card__top">
            <h3 className="ecrm-card__title" id="ecrm-card-quote">
              {OFFERS.quoteCard.title}
            </h3>
          </div>
          <p className="ecrm-card__hook">{fill(OFFERS.quoteCard.text, { max: catalog.slider.max })}</p>
          <a className="ecrm-btn ecrm-btn--blue ecrm-card__cta" href={quoteRequestUrl(CRM_API_BASE)}>
            <span className="ecrm-btn__label">{OFFERS.quoteCard.button}</span>
          </a>
        </article>
      )}
    </div>
  );
}
