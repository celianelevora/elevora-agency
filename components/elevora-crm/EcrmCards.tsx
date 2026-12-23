'use client';

/**
 * Onglet Indépendant (S15) : les offres en lignes à choisir, et à droite la facture de l'offre choisie
 * (total toujours en haut). Prix, plages et position de chaque offre : lus dans l'étape du catalogue du
 * serveur, rien n'est calculé ici (la TVA affichée est la différence TTC moins HT publiés).
 * Sans JavaScript, les trois factures s'affichent l'une sous l'autre, chacune avec son lien d'essai.
 */
import { CARDS, OFFERS, QUIZ, fill } from '@/lib/elevora-crm/copy';
import { CRM_API_BASE } from '@/lib/elevora-crm/api';
import { quoteRequestUrl, signupFallback } from '@/lib/elevora-crm/links';
import { cardPrice, includedVolume, volumeForCard, type Period } from '@/lib/elevora-crm/state';
import { formatEuros } from '@/lib/elevora-crm/format';
import { NOM_PRODUIT } from '@/lib/produit';
import { FACTURE } from '@/lib/produit-demo';
import type { Catalog, CatalogStep } from '@/lib/elevora-crm/types';
import EcrmPrice from './EcrmPrice';
import EcrmTrialLink from './EcrmTrialLink';
import EcrmBarre from './EcrmBarre';

interface Props {
  catalog: Catalog;
  step: CatalogStep;
  volume: number;
  period: Period;
  recommended: string;
  chosen: string;
  onChoose: (offer: string) => void;
  answers: string;
}

export default function EcrmCards({ catalog, step, volume, period, recommended, chosen, onChoose, answers }: Props) {
  const startOf = (code: string) => catalog.offers.find((o) => o.offer === code)?.ai_volume ?? 0;
  const labelOf = (code: string) => catalog.offers.find((o) => o.offer === code)?.label ?? code;
  const unit = period === 'monthly' ? OFFERS.perMonth : OFFERS.perYear;
  const offers = step.offers.flatMap((card) => {
    const copy = CARDS.find((c) => c.code === card.offer);
    return copy ? [{ card, copy, price: cardPrice(card, period), n: includedVolume(volume, startOf(card.offer)) }] : [];
  });
  const picked = offers.find((o) => o.card.offer === chosen) ?? offers[0];

  return (
    <>
      <fieldset className="tf-offres">
        <legend className="ecrm-sr">{FACTURE.choisir}</legend>
        {offers.map(({ card, copy, price }) => {
          const isReco = card.offer === recommended;
          const threshold = isReco
            ? null
            : card.position === 'above'
              ? fill(OFFERS.thresholdAbove, { x: card.range_start })
              : card.position === 'below'
                ? fill(OFFERS.thresholdBelow, { x: card.range_end })
                : null;
          return (
            <label key={card.offer} className={`tf-offre${card.offer === picked?.card.offer ? ' est-choisie' : ''}${isReco ? ' est-reco' : ''}`}>
              <input type="radio" name="tf-offre" value={card.offer} checked={card.offer === picked?.card.offer} onChange={() => onChoose(card.offer)} />
              <span className="tf-offre__nom">
                {labelOf(card.offer)}
                {isReco && <span className="tf-offre__reco">{OFFERS.recommended}</span>}
              </span>
              <span className="tf-offre__accroche">{copy.hook}</span>
              {threshold && <span className="tf-offre__seuil">{threshold}</span>}
              <EcrmPrice ttc={price.ttc} ht={price.ht} unit={unit} size="md" />
            </label>
          );
        })}
        {step.quote_card && (
          <div className="tf-offre tf-offre--devis">
            <span className="tf-offre__nom">{OFFERS.quoteCard.title}</span>
            <span className="tf-offre__accroche">{fill(OFFERS.quoteCard.text, { max: catalog.slider.max })}</span>
            <a className="cl-btn cl-btn--verre cl-btn--petit" href={quoteRequestUrl(CRM_API_BASE)}>{OFFERS.quoteCard.button}</a>
          </div>
        )}
      </fieldset>

      <aside className="tf-facture" id="facture" aria-label={FACTURE.titre}>
        <noscript><style>{'.tf-facture__offre[hidden]{display:flex!important}.tf-facture{position:static!important;max-height:none!important}'}</style></noscript>
        {offers.map(({ card, copy, price, n }) => (
          <div key={card.offer} className="tf-facture__offre" hidden={card.offer !== picked?.card.offer}>
            <div className="tf-facture__tete">
              <b>{NOM_PRODUIT}</b>
              <span><em>{labelOf(card.offer)}</em><small>{fill(OFFERS.sliderValue, { volume: n })}</small></span>
            </div>
            <dl className="tf-total" data-total="">
              <div><dt>{FACTURE.ht}</dt><dd>{formatEuros(price.ht)}</dd></div>
              <div><dt>{FACTURE.tva}</dt><dd>{formatEuros(price.ttc - price.ht)}</dd></div>
              <div className="tf-total__ttc"><dt>{fill(FACTURE.ttc, { unite: unit })}</dt><dd key={price.ttc} className="cl-fondu">{formatEuros(price.ttc)}</dd></div>
            </dl>
            <EcrmTrialLink
              className="cl-btn tf-facture__cta"
              params={{ selectedOffer: card.offer, volume: volumeForCard(card, volume), answers }}
              fallbackHref={signupFallback(CRM_API_BASE, card.offer)}
              baseVolume={card.range_start}
            >
              {copy.button}
            </EcrmTrialLink>
            <p className="tf-facture__sous">{QUIZ.below}</p>
            <ul className="tf-facture__lignes" tabIndex={0} aria-label={fill(FACTURE.inclus, { offre: labelOf(card.offer) })}>
              {copy.points.map((p) => (
                <li key={p}>{p === '{volumeLine}' ? fill(copy.volumeLine, { n }) : p}</li>
              ))}
            </ul>
          </div>
        ))}
      </aside>
      {picked && <EcrmBarre nom={labelOf(picked.card.offer)} prix={`${formatEuros(picked.price.ttc)} ${OFFERS.ttc}`} unite={unit} />}
    </>
  );
}
