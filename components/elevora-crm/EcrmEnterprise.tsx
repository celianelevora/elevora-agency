'use client';

/**
 * Onglet Entreprise : on règle le nombre de licences (chaque personne apparaît), et la facture à droite
 * donne le total du forfait publié par le serveur ; en dessous, le CRM/ERP sur mesure et les métiers.
 * Le curseur de volume ne s'applique pas ici.
 */
import { useState } from 'react';
import Link from 'next/link';
import { ENTERPRISE, fill } from '@/lib/elevora-crm/copy';
import { CRM_API_BASE } from '@/lib/elevora-crm/api';
import { formatEuros } from '@/lib/elevora-crm/format';
import { GRILLE_V3 } from '@/lib/elevora-crm/grille-v3';
import { signupFallback } from '@/lib/elevora-crm/links';
import { clampSeats, enterpriseExtraSeat, enterpriseTotal, readSeats, type Period } from '@/lib/elevora-crm/state';
import type { CatalogOffer } from '@/lib/elevora-crm/types';
import { OFFERS } from '@/lib/elevora-crm/copy';
import { NOM_PRODUIT } from '@/lib/produit';
import { FACTURE } from '@/lib/produit-demo';
import EcrmBarre from './EcrmBarre';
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
    const n = clampSeats(raw, offer.min_seats, offer.max_seats, seats);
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

  const changer = (pas: number) => commit(String(seats + pas));
  const shown = Math.min(seats, 30);
  const extra = bundle
    ? fill(period === 'yearly' ? ENTERPRISE.extraSeatYearly : ENTERPRISE.extraSeat, {
        price: formatEuros(enterpriseExtraSeat(bundle, period, rule.monthsPaid)),
        included: bundle.included_seats,
      })
    : '';

  return (
    <>
      <div className="tf-offres">
        <div className="tf-licences">
          <div className="tf-licences__tete">
            <label htmlFor="ecrm-seats">{ENTERPRISE.seatsLabel}</label>
            <div className="tf-licences__pas">
              <button type="button" onClick={() => changer(-1)} disabled={seats <= offer.min_seats} aria-label={FACTURE.licencesMoins}>−</button>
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
                  const n = readSeats(e.target.value);
                  if (n !== null && n >= offer.min_seats && n <= offer.max_seats) setSeats(n);
                }}
                onBlur={(e) => commit(e.target.value)}
              />
              <button type="button" onClick={() => changer(1)} disabled={seats >= offer.max_seats} aria-label={FACTURE.licencesPlus}>+</button>
            </div>
          </div>
          <div className="tf-equipe" aria-hidden="true">
            {Array.from({ length: shown }, (_, i) => (
              <i key={i} />
            ))}
            {seats > shown && <b>+{seats - shown}</b>}
          </div>
          <p className="tf-volume__aide">{ENTERPRISE.minimum}. {ENTERPRISE.note}</p>
        </div>

        <div className="tf-mesure">
          <h3>{ENTERPRISE.custom.title}</h3>
          <p>{ENTERPRISE.custom.text}</p>
          {/* Devis sur mesure : le formulaire « Démarrer un projet » du site (16/12/2026). */}
          <Link className="cl-btn cl-btn--verre cl-btn--petit" href="/demarrer-un-projet">{ENTERPRISE.custom.button}</Link>
        </div>

        <div className="tf-metiers">
          <h3>{ENTERPRISE.tradesTitle}</h3>
          <ul>
            {ENTERPRISE.trades.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <p>{ENTERPRISE.tradesOther}</p>
        </div>
      </div>

      <aside className="tf-facture" id="facture" aria-label={FACTURE.titre}>
        <div className="tf-facture__offre">
          <div className="tf-facture__tete">
            <b>{NOM_PRODUIT}</b>
            <span><em>{ENTERPRISE.cardTitle}</em><small>{ENTERPRISE.hook}</small></span>
          </div>
          {price && (
            <dl className="tf-total" data-total="">
              <div><dt>{FACTURE.ht}</dt><dd>{formatEuros(price.ht)}</dd></div>
              <div><dt>{FACTURE.tva}</dt><dd>{formatEuros(price.ttc - price.ht)}</dd></div>
              <div className="tf-total__ttc">
                <dt>{fill(FACTURE.ttc, { unite: price.unit })}</dt>
                <dd key={price.ttc} className="cl-fondu">{formatEuros(price.ttc)}</dd>
              </div>
            </dl>
          )}
          {bundle && <p className="tf-facture__sous">{extra}</p>}
          {yearlyMissing && <p className="tf-facture__sous">{ENTERPRISE.yearlyMissing}</p>}
          <EcrmTrialLink
            className="cl-btn tf-facture__cta"
            params={{ selectedOffer: 'entreprise', seats }}
            fallbackHref={signupFallback(CRM_API_BASE, 'entreprise', seats)}
          >
            {ENTERPRISE.button}
          </EcrmTrialLink>
          <ul className="tf-facture__lignes">
            {ENTERPRISE.points.map((p) => (
              <li key={p}>{fill(p, { docs: offer.ai_documents_per_license ?? '' })}</li>
            ))}
          </ul>
        </div>
      </aside>
      {price && <EcrmBarre nom={ENTERPRISE.cardTitle} prix={`${formatEuros(price.ttc)} ${OFFERS.ttc}`} unite={price.unit} />}
    </>
  );
}
