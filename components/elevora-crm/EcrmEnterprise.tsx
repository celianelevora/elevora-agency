'use client';

/**
 * L'offre Entreprise, à part, sous les trois cartes (retour du 23/12/2026) : on règle le nombre de licences (chaque
 * personne apparaît) et le total du forfait publié par le serveur suit ; dessous, les métiers et le CRM/ERP sur mesure.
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
import { PAGES_PRODUIT } from '@/lib/produit';
import { FACTURE } from '@/lib/produit-demo';
import EcrmPrice from './EcrmPrice';
import Icone from '@/components/produit/ciel/icones';
import EcrmTrialLink from './EcrmTrialLink';

/** La page de chaque métier de la liste, dans le même ordre (les trois métiers du bâtiment partagent la leur). */
const PAGES_METIER = ['batiment', 'batiment', 'batiment', 'entretien', 'immobilier', 'camping-hebergement', 'traiteur-reception', 'dossiers-juridique', 'commerce'];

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
  const shown = Math.min(seats, 14);
  const extra = bundle
    ? fill(period === 'yearly' ? ENTERPRISE.extraSeatYearly : ENTERPRISE.extraSeat, {
        price: formatEuros(enterpriseExtraSeat(bundle, period, rule.monthsPaid)),
        included: bundle.included_seats,
      })
    : '';

  return (
    <section className="tf-entreprise" id="entreprise" aria-labelledby="entreprise-titre">
      <div className="tf-ent">
        <div className="tf-ent__offre">
          <h3 id="entreprise-titre">{OFFERS.tabEnterprise}</h3>
          <p>{ENTERPRISE.hook}</p>
          <ul>
            {ENTERPRISE.points.map((p) => (
              <li key={p}><Icone nom="ok" />{fill(p, { docs: offer.ai_documents_per_license ?? '' })}</li>
            ))}
          </ul>
        </div>
        <div className="tf-ent__reglage">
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
              aria-describedby="ecrm-seats-aide"
              onChange={(e) => {
                setDraft(e.target.value);
                const n = readSeats(e.target.value);
                if (n !== null && n >= offer.min_seats && n <= offer.max_seats) setSeats(n);
              }}
              onBlur={(e) => commit(e.target.value)}
            />
            <button type="button" onClick={() => changer(1)} disabled={seats >= offer.max_seats} aria-label={FACTURE.licencesPlus}>+</button>
          </div>
          <div className="tf-equipe" aria-hidden="true">
            {Array.from({ length: shown }, (_, i) => (
              <i key={i} />
            ))}
            {seats > shown && <b>+{seats - shown}</b>}
          </div>
          <p id="ecrm-seats-aide">{ENTERPRISE.minimum}. {ENTERPRISE.note}</p>
        </div>
        <div className="tf-ent__prix">
          <p className="tf-ent__genre">{ENTERPRISE.cardTitle}</p>
          {price && <EcrmPrice ttc={price.ttc} ht={price.ht} unit={price.unit} />}
          {bundle && <p>{extra}</p>}
          {yearlyMissing && <p>{ENTERPRISE.yearlyMissing}</p>}
          <EcrmTrialLink
            className="cl-btn cl-btn--clair"
            params={{ selectedOffer: 'entreprise', seats }}
            fallbackHref={signupFallback(CRM_API_BASE, 'entreprise', seats)}
          >
            {ENTERPRISE.button}
          </EcrmTrialLink>
        </div>
      </div>

      <div className="tf-ent__suite">
        <div>
          <h4>{ENTERPRISE.tradesTitle}</h4>
          <ul>
            {ENTERPRISE.trades.map((t, i) => (
              <li key={t}>
                <Link href={`${PAGES_PRODUIT.metiers}/${PAGES_METIER[i]}`}>{t}<span aria-hidden="true">→</span></Link>
              </li>
            ))}
          </ul>
          <p>{ENTERPRISE.tradesOther}</p>
        </div>
        <div className="tf-mesure">
          <div>
            <h4>{ENTERPRISE.custom.title}</h4>
            <p>{ENTERPRISE.custom.text.replace(/ ([:?])/g, '\u00a0$1')}</p>
          </div>
          {/* Devis sur mesure : le formulaire « Démarrer un projet » du site (16/12/2026). */}
          <Link className="cl-btn cl-btn--clair" href="/demarrer-un-projet">{ENTERPRISE.custom.button}</Link>
        </div>
      </div>
    </section>
  );
}
