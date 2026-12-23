'use client';

/**
 * Les trois offres côte à côte (retour du 23/12/2026) : prix, pour qui, ce qui s'ajoute à l'offre d'avant, essai. Tout
 * se compare sans clic, et le curseur de volume change les trois cartes ensemble. La carte éclairée est l'offre que le
 * serveur propose pour ce volume. Prix, plages et position : lus dans l'étape du catalogue, rien n'est calculé ici.
 * Sur téléphone, une ligne « les trois prix » reste en haut pendant qu'on lit les cartes l'une sous l'autre.
 */
import Link from 'next/link';
import { CARDS, OFFERS, fill } from '@/lib/elevora-crm/copy';
import { CRM_API_BASE } from '@/lib/elevora-crm/api';
import { quoteRequestUrl, signupFallback } from '@/lib/elevora-crm/links';
import { cardPrice, includedVolume, volumeForCard, type Period } from '@/lib/elevora-crm/state';
import { CARTES } from '@/lib/produit-demo';
import Icone from '@/components/produit/ciel/icones';
import type { Catalog, CatalogStep } from '@/lib/elevora-crm/types';
import Chiffres from './Chiffres';
import EcrmPrice from './EcrmPrice';
import EcrmTrialLink from './EcrmTrialLink';

/** « (3 au plus » et « cela » » ne se coupent pas en fin de ligne. */
const insecable = (t: string) => t.replace(/« /g, '«\u00a0').replace(/ »/g, '\u00a0»').replace('fais cela', 'fais\u00a0cela');

/** Lignes montrées d'emblée ; le reste s'ouvre sur place et figure dans le tableau. */
const LIGNES = 5;

interface Props {
  catalog: Catalog;
  step: CatalogStep;
  volume: number;
  period: Period;
  recommended: string;
  answers: string;
}

export default function EcrmCards({ catalog, step, volume, period, recommended, answers }: Props) {
  const offre = (code: string) => catalog.offers.find((o) => o.offer === code);
  const unit = period === 'monthly' ? OFFERS.perMonth : OFFERS.perYear;
  const cartes = step.offers.flatMap((card) => {
    const copy = CARDS.find((c) => c.code === card.offer);
    return copy ? [{ card, copy, nom: offre(card.offer)?.label ?? card.offer, price: cardPrice(card, period), n: includedVolume(volume, offre(card.offer)?.ai_volume ?? 0) }] : [];
  });

  return (
    <div className="tf-choix">
      <nav className="tf-trio" aria-label={CARTES.trio}>
        {cartes.map(({ card, nom, price }) => (
          <a key={card.offer} href={`#offre-${card.offer}`} className={card.offer === recommended ? 'est-reco' : ''}>
            <span>{nom}</span>
            <b><Chiffres cents={price.ttc} /></b>
          </a>
        ))}
        <small>{`${OFFERS.ttc} ${unit}`}</small>
      </nav>

      <div className="tf-cartes">
        {cartes.map(({ card, copy, nom, price, n }, rang) => {
          const reco = card.offer === recommended;
          const seuil = card.position === 'above'
            ? fill(OFFERS.thresholdAbove, { x: card.range_start })
            : card.position === 'below' ? fill(OFFERS.thresholdBelow, { x: card.range_end }) : '';
          // « Tout l'Essentiel » devient le titre de la liste ; le volume a sa propre ligne.
          const points = copy.points.slice(rang ? 1 : 0).filter((p) => p !== '{volumeLine}');
          const note = copy.volumeLine.split(', ').slice(1).join(', ');
          return (
            <article key={card.offer} id={`offre-${card.offer}`} className={`tf-carte${reco ? ' est-reco' : ''}`} aria-labelledby={`offre-${card.offer}-nom`}>
              {reco && <span className="tf-carte__reco">{fill(CARTES.recommande, { n: volume })}</span>}
              <h3 id={`offre-${card.offer}-nom`}>{nom}</h3>
              <p className="tf-carte__pour">{copy.hook}</p>
              <EcrmPrice ttc={price.ttc} ht={price.ht} unit={unit} />
              <div className="tf-carte__volume">
                <p><b>{n}</b> {CARTES.documents}</p>
                <p>{seuil || CARTES.adapte}</p>
              </div>
              <div className="tf-carte__essai">
                <EcrmTrialLink
                  className={`cl-btn${reco ? ' cl-btn--clair' : ''}`}
                  params={{ selectedOffer: card.offer, volume: volumeForCard(card, volume), answers }}
                  fallbackHref={signupFallback(CRM_API_BASE, card.offer)}
                  baseVolume={card.range_start}
                >
                  {copy.button}
                </EcrmTrialLink>
              </div>
              <div className="tf-carte__plus">
                <h4>{rang ? fill(CARTES.plus, { base: copy.points[0] }) : CARTES.comprend}</h4>
                <ul>
                  {points.slice(0, LIGNES).map((p) => <li key={p}><Icone nom="ok" />{insecable(p)}</li>)}
                  {note && <li><Icone nom="ok" />{`${CARTES.ia} ${note}`.replace('(3 au', '(3\u00a0au')}</li>}
                </ul>
                {points.length > LIGNES && (
                  <details>
                    <summary>{fill(CARTES.suite, { n: points.length - LIGNES })}</summary>
                    <ul>{points.slice(LIGNES).map((p) => <li key={p}><Icone nom="ok" />{p}</li>)}</ul>
                  </details>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {step.quote_card && (
        <p className="tf-devis" role="status">
          <span><b>{OFFERS.quoteCard.title}.</b> {fill(OFFERS.quoteCard.text, { max: catalog.slider.max })}</span>
          <a className="cl-btn cl-btn--verre cl-btn--petit" href={quoteRequestUrl(CRM_API_BASE)}>{OFFERS.quoteCard.button}</a>
        </p>
      )}
      <p className="tf-souscartes">
        {OFFERS.belowCards} <Link href="#ecrm-table-title">{CARTES.tableau}</Link>
      </p>
    </div>
  );
}
