'use client';

/**
 * Onglet Entreprise : la carte « Abonnement par licence » (prix du forfait publié par
 * le serveur pour le nombre de licences choisi) et la carte « CRM/ERP sur mesure ».
 * Le curseur de volume ne s'applique pas ici.
 */
import { useState } from 'react';
import Link from 'next/link';
import { ENTERPRISE, fill } from '@/lib/elevora-crm/copy';
import { CRM_API_BASE } from '@/lib/elevora-crm/api';
import { formatEuros } from '@/lib/elevora-crm/format';
import { GRILLE_V3 } from '@/lib/elevora-crm/grille-v3';
import { signupFallback } from '@/lib/elevora-crm/links';
import { clampSeats, enterpriseExtraSeat, enterpriseTotal, type Period } from '@/lib/elevora-crm/state';
import type { CatalogOffer } from '@/lib/elevora-crm/types';
import EcrmPrice from './EcrmPrice';
import EcrmTrialLink from './EcrmTrialLink';

interface Props {
  offer: CatalogOffer;
  period: Period;
  /** Taux de TVA du catalogue (points de base), pour le TTC du prix annuel calculé par le site. */
  vatBasisPoints?: number;
}

export default function EcrmEnterprise({ offer, period, vatBasisPoints }: Props) {
  const [seats, setSeats] = useState(offer.min_seats);
  const [draft, setDraft] = useState(String(offer.min_seats));
  const bundle = offer.enterprise_bundle;
  // Règle du prix annuel quand le serveur ne le publie pas : mêmes mois payés que les trois autres offres, TVA du catalogue.
  const rule = { monthsPaid: GRILLE_V3.entreprise.moisPayesEnAnnuel, vatBasisPoints: vatBasisPoints ?? GRILLE_V3.tvaPointsDeBase };

  const commit = (raw: string) => {
    const n = clampSeats(raw, offer.min_seats, offer.max_seats);
    setSeats(n);
    setDraft(String(n));
  };

  // Prix : forfait publié (total pour n licences, mensuel ou annuel, 21/12/2026) ; sinon prix par licence publié.
  let price: { ttc: number; ht: number; unit: string } | null = null;
  let yearlyMissing = false;
  if (bundle) {
    const total = enterpriseTotal(offer, seats, period, rule);
    if (total) price = { ...total, unit: fill(period === 'yearly' ? ENTERPRISE.forSeatsYearly : ENTERPRISE.forSeats, { n: seats }) };
    else if (period === 'yearly') yearlyMissing = true;
  } else if (period === 'monthly') {
    price = { ttc: offer.monthly_price_ttc_cents, ht: offer.monthly_price_ht_cents, unit: ENTERPRISE.perSeatMonthly };
  } else if (offer.yearly_price_ht_cents !== null && offer.yearly_price_ttc_cents !== null) {
    price = { ttc: offer.yearly_price_ttc_cents, ht: offer.yearly_price_ht_cents, unit: ENTERPRISE.perSeatYearly };
  } else {
    yearlyMissing = true;
  }

  return (
    <div className="ecrm-ent">
      <div className="ecrm-cards ecrm-cards--two">
        <article className="ecrm-card is-reco" aria-labelledby="ecrm-ent-title">
          <div className="ecrm-card__top">
            <h3 className="ecrm-card__title" id="ecrm-ent-title">
              {ENTERPRISE.cardTitle}
            </h3>
          </div>
          <p className="ecrm-card__hook">{ENTERPRISE.hook}</p>
          {price && <EcrmPrice ttc={price.ttc} ht={price.ht} unit={price.unit} />}
          {bundle && (
            <p className="ecrm-card__threshold">
              {fill(period === 'yearly' ? ENTERPRISE.extraSeatYearly : ENTERPRISE.extraSeat, {
                price: formatEuros(enterpriseExtraSeat(bundle, period, rule.monthsPaid)),
                included: bundle.included_seats,
              })}
            </p>
          )}
          {yearlyMissing && <p className="ecrm-card__threshold">{ENTERPRISE.yearlyMissing}</p>}
          <p className="ecrm-card__min">{ENTERPRISE.minimum}</p>
          <div className="ecrm-field">
            <label htmlFor="ecrm-seats">{ENTERPRISE.seatsLabel}</label>
            <input
              id="ecrm-seats"
              type="number"
              inputMode="numeric"
              min={offer.min_seats}
              max={offer.max_seats}
              step={1}
              value={draft}
              onChange={(e) => {
                setDraft(e.target.value);
                const n = Number.parseInt(e.target.value, 10);
                if (Number.isInteger(n) && n >= offer.min_seats && n <= offer.max_seats) setSeats(n);
              }}
              onBlur={(e) => commit(e.target.value)}
            />
          </div>
          <ul className="ecrm-card__points">
            {ENTERPRISE.points.map((p) => (
              <li key={p}>
                <svg className="ecrm-check" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <span>{fill(p, { docs: offer.ai_documents_per_license ?? '' })}</span>
              </li>
            ))}
          </ul>
          <EcrmTrialLink
            className="ecrm-btn ecrm-btn--pink ecrm-card__cta"
            params={{ selectedOffer: 'entreprise', seats }}
            fallbackHref={signupFallback(CRM_API_BASE, 'entreprise', seats)}
          >
            {ENTERPRISE.button}
          </EcrmTrialLink>
          <p className="ecrm-card__note">{ENTERPRISE.note}</p>
        </article>

        <article className="ecrm-card ecrm-card--quote" aria-labelledby="ecrm-custom-title">
          <div className="ecrm-card__top">
            <h3 className="ecrm-card__title" id="ecrm-custom-title">
              {ENTERPRISE.custom.title}
            </h3>
          </div>
          <p className="ecrm-card__hook">{ENTERPRISE.custom.text}</p>
          {/* Devis sur mesure : le formulaire « Démarrer un projet » du site (16/12/2026). */}
          <Link className="ecrm-btn ecrm-btn--blue ecrm-card__cta" href="/demarrer-un-projet">
            <span className="ecrm-btn__label">{ENTERPRISE.custom.button}</span>
          </Link>
        </article>
      </div>

      <div className="ecrm-trades">
        <h3 className="ecrm-trades__title">{ENTERPRISE.tradesTitle}</h3>
        <ul className="ecrm-trades__list">
          {ENTERPRISE.trades.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        <p className="ecrm-trades__other">{ENTERPRISE.tradesOther}</p>
      </div>
    </div>
  );
}
