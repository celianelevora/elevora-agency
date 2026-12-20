'use client';

/**
 * Elevora CRM — l'état de la page : catalogue du serveur, onglet, périodicité, volume,
 * réponses du questionnaire. Assemble les offres, le tableau, le questionnaire et la
 * composition à la carte. Aucun prix n'est calculé ici : tout est lu dans le catalogue
 * (`GET /public/site/catalog`) ou dans un devis signé (`GET /public/site/quote`).
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Mots from '@/components/mouvement/Mots';
import Revele from '@/components/mouvement/Revele';
import { COMPOSER, OFFERS, QUIZ, TABLE, fill } from '@/lib/elevora-crm/copy';
import { CATALOGUE_REPLI, CRM_API_BASE, CRM_API_DEMO, loadCatalog, requestQuote } from '@/lib/elevora-crm/api';
import { formatEuros } from '@/lib/elevora-crm/format';
import { GRILLE_V3 } from '@/lib/elevora-crm/grille-v3';
import { quoteRequestUrl } from '@/lib/elevora-crm/links';
import {
  answersCode as toCode,
  enterpriseOffer,
  featuresOffer,
  individualOffers,
  positionAtLeast,
  stepFor,
  type Answer,
  type Period,
} from '@/lib/elevora-crm/state';
import type { Catalog } from '@/lib/elevora-crm/types';
import EcrmCards from './EcrmCards';
import EcrmComposer from './EcrmComposer';
import EcrmEnterprise from './EcrmEnterprise';
import EcrmQuestionnaire, { type QuoteState } from './EcrmQuestionnaire';
import EcrmSlider from './EcrmSlider';
import EcrmTable from './EcrmTable';

type Load = { status: 'loading' } | { status: 'error' } | { status: 'ready'; catalog: Catalog; fallback?: boolean };
type Tab = 'independent' | 'enterprise';

function Segmented<T extends string>({
  name,
  label,
  value,
  options,
  onChange,
}: {
  name: string;
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="ecrm-seg" role="radiogroup" aria-label={label}>
      {options.map((o) => {
        const id = `${name}-${o.value}`;
        return (
          <span key={o.value} className="ecrm-seg__item">
            <input type="radio" id={id} name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} />
            <label htmlFor={id}>{o.label}</label>
          </span>
        );
      })}
    </div>
  );
}

/**
 * `initialCatalog` : catalogue lu par le serveur Next (relu au plus une fois par heure), pour que
 * les cartes s'affichent dès le premier rendu, même sans JavaScript. Le navigateur relit ensuite
 * le catalogue à jour ; s'il n'y parvient pas, le catalogue initial reste affiché.
 * S6 (20/12/2026) : sans catalogue du serveur, la grille v3 écrite dans le site (`CATALOGUE_REPLI`)
 * s'affiche à la place de « Réessayer » ; dès que le serveur répond, ses prix la remplacent.
 */
export default function EcrmExplorer({ initialCatalog = null }: { initialCatalog?: Catalog | null }) {
  const [load, setLoad] = useState<Load>(
    initialCatalog ? { status: 'ready', catalog: initialCatalog } : { status: 'ready', catalog: CATALOGUE_REPLI, fallback: true },
  );
  const [attempt, setAttempt] = useState(0);
  const [tab, setTab] = useState<Tab>('independent');
  const [period, setPeriod] = useState<Period>('monthly');
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([null, null, null]);
  const [movedTo, setMovedTo] = useState<number | null>(null);
  const [quote, setQuote] = useState<QuoteState>({ status: 'idle' });

  useEffect(() => {
    const ctrl = new AbortController();
    if (attempt > 0) setLoad({ status: 'loading' });
    loadCatalog(ctrl.signal)
      .then((catalog) => setLoad({ status: 'ready', catalog }))
      .catch((e) => {
        if ((e as Error)?.name === 'AbortError') return;
        setLoad((prev) => (prev.status === 'ready' ? prev : { status: 'ready', catalog: CATALOGUE_REPLI, fallback: true }));
      });
    return () => ctrl.abort();
  }, [attempt, initialCatalog]);

  const catalog = load.status === 'ready' ? load.catalog : null;
  const fallback = load.status === 'ready' && load.fallback === true;
  const positions = catalog?.slider.positions ?? [];
  const volume = positions[index] ?? 0;
  const step = catalog ? stepFor(catalog, volume) : null;
  const ordered = useMemo(() => (catalog ? individualOffers(catalog).map((o) => o.offer) : []), [catalog]);
  const answered = answers.some((a) => a !== null);
  const code = toCode(answers);
  const features = ordered.length ? featuresOffer(answers, QUIZ.offerIfYes, ordered) : '';
  // Offre recommandée : celle du volume, ou la plus haute entre fonctions et volume (lue dans le catalogue).
  const recommended = step ? (answered ? (step.recommended_by_features_offer[features] ?? step.proposed_offer) : step.proposed_offer) : '';
  const labelOf = (c: string) => catalog?.offers.find((o) => o.offer === c)?.label ?? c;

  const onAnswer = useCallback(
    (i: number, value: boolean) => {
      if (!catalog) return;
      const next = answers.map((a, j) => (j === i ? value : a));
      setAnswers(next);
      setTab('independent');
      const feat = featuresOffer(next, QUIZ.offerIfYes, ordered);
      const rec = stepFor(catalog, volume).recommended_by_features_offer[feat] ?? feat;
      const start = catalog.offers.find((o) => o.offer === rec)?.ai_volume ?? 0;
      if (volume < start) {
        const target = positionAtLeast(catalog.slider.positions, start);
        setIndex(catalog.slider.positions.indexOf(target));
        setMovedTo(target);
      } else {
        setMovedTo(null);
      }
    },
    [answers, catalog, ordered, volume],
  );

  // Devis du serveur pour la recommandation du questionnaire (temporisé : curseur et réponses).
  useEffect(() => {
    if (!catalog || !answered || !recommended) {
      setQuote({ status: 'idle' });
      return;
    }
    const ctrl = new AbortController();
    setQuote({ status: 'loading' });
    const t = setTimeout(() => {
      requestQuote({ selectedOffer: recommended, volume, answers: code }, ctrl.signal)
        .then((q) => setQuote({ status: 'ready', quote: q }))
        .catch((e) => {
          if ((e as Error)?.name !== 'AbortError') setQuote({ status: 'error' });
        });
    }, 600);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [catalog, answered, recommended, volume, code]);

  const enterprise = catalog ? enterpriseOffer(catalog) : null;
  const showComposer = !!catalog && catalog.composition !== null && catalog.modules.length > 0;

  return (
    <>
      <section className="ecrm-sec ecrm-offers" id="offres" aria-labelledby="ecrm-offers-title">
        <div className="container">
          <Revele className="ecrm-head">
            <span className="eyebrow" data-revele="monte">{OFFERS.eyebrow}</span>
            <h2 className="ecrm-h2" id="ecrm-offers-title" data-revele="lignes">
              <Mots texte="Choisissez " />
              <em>
                <Mots texte="votre offre" />
              </em>
            </h2>
            <p className="ecrm-sub" data-revele="monte">{OFFERS.subtitle}</p>
          </Revele>

          <div className="ecrm-controls">
            <Segmented
              name="ecrm-tab"
              label={OFFERS.tabsLabel}
              value={tab}
              onChange={setTab}
              options={[
                { value: 'independent', label: OFFERS.tabIndependent },
                { value: 'enterprise', label: OFFERS.tabEnterprise },
              ]}
            />
            <Segmented
              name="ecrm-period"
              label={OFFERS.periodLabel}
              value={period}
              onChange={setPeriod}
              options={[
                { value: 'monthly', label: OFFERS.monthly },
                { value: 'yearly', label: OFFERS.yearly },
              ]}
            />
          </div>

          {CRM_API_DEMO && <p className="ecrm-demo">{OFFERS.demoBanner}</p>}
          {fallback && !CRM_API_DEMO && <p className="ecrm-demo" role="note">{OFFERS.fallbackNote}</p>}

          {load.status === 'loading' && (
            <div className="ecrm-state" role="status" aria-live="polite">
              <div className="ecrm-skeleton" aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
              <p className="ecrm-sr">{OFFERS.loading}</p>
            </div>
          )}

          {load.status === 'error' && (
            <div className="ecrm-state ecrm-state--error" role="alert">
              <p className="ecrm-state__title">{OFFERS.unavailable}</p>
              <p>
                <Link href="/contact">{OFFERS.unavailableContact}</Link>
              </p>
              <button type="button" className="ecrm-btn ecrm-btn--ghost" onClick={() => setAttempt((n) => n + 1)}>
                <span className="ecrm-btn__label">{OFFERS.retry}</span>
              </button>
            </div>
          )}

          {catalog && step && tab === 'independent' && (
            <div className="ecrm-indep">
              <EcrmSlider positions={positions} index={index} onChange={(i) => { setIndex(i); setMovedTo(null); }} />
              <EcrmCards catalog={catalog} step={step} volume={volume} period={period} recommended={recommended} answers={code} />
            </div>
          )}

          {catalog && tab === 'enterprise' && enterprise && <EcrmEnterprise offer={enterprise} period={period} />}

          {catalog && (
            <div className="ecrm-under">
              <p>{OFFERS.belowCards}</p>
              <p>
                <strong>{OFFERS.promotionsLabel} : </strong>
                {OFFERS.promotions}
              </p>
              <p>
                <strong>{OFFERS.bulleLabel} : </strong>
                {fill(OFFERS.bulle, { questions: String(GRILLE_V3.bulle.questionsParMois), prix: formatEuros(GRILLE_V3.bulle.mensuelHtCents) })}
              </p>
              <p>
                {OFFERS.moreBefore}
                <a href={quoteRequestUrl(CRM_API_BASE)}>{OFFERS.moreLink}</a>
              </p>
            </div>
          )}
        </div>
      </section>

      {catalog && tab === 'independent' && (
        <section className="ecrm-sec ecrm-compare" aria-labelledby="ecrm-table-title">
          <div className="container">
            <Revele className="ecrm-head">
              <span className="eyebrow" data-revele="monte">{TABLE.eyebrow}</span>
              <h2 className="ecrm-h2 ecrm-h2--md" id="ecrm-table-title" data-revele="lignes">
                <Mots texte={TABLE.title} />
              </h2>
            </Revele>
            <EcrmTable offers={catalog.offers} />
            <ul className="ecrm-notes">
              {TABLE.notes.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {catalog && (
        <section className="ecrm-sec ecrm-quiz-sec" aria-labelledby="ecrm-quiz-title">
          <div className="container">
            <Revele className="ecrm-head">
              <h2 className="ecrm-h2 ecrm-h2--md" id="ecrm-quiz-title" data-revele="lignes">
                <Mots texte="Quelle offre " />
                <em>
                  <Mots texte="pour moi ?" />
                </em>
              </h2>
              <p className="ecrm-sub" data-revele="monte">{QUIZ.intro}</p>
            </Revele>
            <EcrmQuestionnaire
              answers={answers}
              onAnswer={onAnswer}
              recommended={recommended}
              recommendedLabel={labelOf(recommended)}
              volume={volume}
              answersCode={code}
              quote={quote}
              movedTo={movedTo}
            />
          </div>
        </section>
      )}

      {showComposer && catalog && (
        <section className="ecrm-sec ecrm-compose-sec" aria-labelledby="ecrm-compose-title">
          <div className="container">
            <Revele className="ecrm-head">
              <span className="eyebrow" data-revele="monte">{COMPOSER.eyebrow}</span>
              <h2 className="ecrm-h2 ecrm-h2--md ecrm-todo-title" id="ecrm-compose-title">
                {COMPOSER.title}
              </h2>
              <p className="ecrm-sub ecrm-todo">{COMPOSER.intro}</p>
            </Revele>
            <EcrmComposer modules={catalog.modules} />
          </div>
        </section>
      )}
    </>
  );
}
