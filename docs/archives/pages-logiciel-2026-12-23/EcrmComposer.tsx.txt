'use client';

/**
 * Composition module par module (affichée seulement si le serveur publie une grille de
 * modules). Le serveur résout les dépendances, applique les remises par tranche et rend
 * les lignes, le HT, la TVA et le TTC : rien n'est calculé ici. Appels temporisés.
 */
import { useEffect, useMemo, useState } from 'react';
import { COMPOSER, QUIZ, fill } from '@/lib/elevora-crm/copy';
import { CRM_API_BASE, requestQuote } from '@/lib/elevora-crm/api';
import { formatEuros, formatPercent } from '@/lib/elevora-crm/format';
import { texteAbonnementBulle } from '@/lib/elevora-crm/bulle';
import { GRILLE_V3 } from '@/lib/elevora-crm/grille-v3';
import { signupFallback } from '@/lib/elevora-crm/links';
import type { CatalogModule } from '@/lib/elevora-crm/types';
import EcrmTrialLink from './EcrmTrialLink';
import type { QuoteState } from './EcrmQuestionnaire';

export default function EcrmComposer({ modules }: { modules: CatalogModule[] }) {
  const [picked, setPicked] = useState<string[]>([]);
  const [quote, setQuote] = useState<QuoteState>({ status: 'idle' });
  const key = useMemo(() => [...picked].sort().join(','), [picked]);
  const names = useMemo(() => new Map(modules.map((m) => [m.code, m.name])), [modules]);

  useEffect(() => {
    if (!key) {
      setQuote({ status: 'idle' });
      return;
    }
    const ctrl = new AbortController();
    setQuote({ status: 'loading' });
    const t = setTimeout(() => {
      requestQuote({ selectedOffer: 'composition', modules: key.split(','), seats: 1 }, ctrl.signal)
        .then((q) => setQuote({ status: 'ready', quote: q }))
        .catch((e) => {
          if ((e as Error)?.name !== 'AbortError') setQuote({ status: 'error' });
        });
    }, 600);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [key]);

  const toggle = (code: string) => setPicked((p) => (p.includes(code) ? p.filter((c) => c !== code) : [...p, code]));
  const q = quote.status === 'ready' ? quote.quote : null;

  return (
    <div className="ecrm-compose">
      <fieldset className="ecrm-compose__list">
        <legend className="ecrm-sr">{COMPOSER.legend}</legend>
        {modules.map((m) => {
          const id = `ecrm-mod-${m.code}`;
          const price =
            m.pricing_mode === 'monthly' && m.monthly_ht_cents !== null
              ? `${formatEuros(m.monthly_ht_cents)} ${COMPOSER.perMonth}`
              : m.pricing_mode === 'free'
                ? COMPOSER.free
                : m.pricing_mode === 'subscription'
                  ? `${COMPOSER.subscription} : ${formatEuros(GRILLE_V3.bulle.mensuelHtCents)} ${COMPOSER.perMonth}`
                  : COMPOSER.usage;
          return (
            <div key={m.code} className="ecrm-mod">
              <input type="checkbox" id={id} checked={picked.includes(m.code)} onChange={() => toggle(m.code)} aria-describedby={`${id}-d`} />
              <label htmlFor={id}>
                <span className="ecrm-mod__name">{m.name}</span>
                <span className="ecrm-mod__price">{price}</span>
              </label>
              <p className="ecrm-mod__desc" id={`${id}-d`}>
                {m.description}
              </p>
            </div>
          );
        })}
      </fieldset>

      <aside className="ecrm-compose__sum" aria-busy={quote.status === 'loading'}>
        <p className="ecrm-sr" aria-live="polite">{q ? `${QUIZ.summaryTtc} : ${formatEuros(q.ttc_cents)}` : ''}</p>
        <p className="ecrm-quiz__summary-title">{QUIZ.summaryTitle}</p>
        {quote.status === 'idle' && <p className="ecrm-quiz__muted">{COMPOSER.empty}</p>}
        {quote.status === 'loading' && <p className="ecrm-quiz__muted">{QUIZ.summaryLoading}</p>}
        {quote.status === 'error' && <p className="ecrm-quiz__muted">{QUIZ.summaryError}</p>}
        {q && (
          <>
            <ul className="ecrm-lines">
              {q.lines.map((l, i) => (
                <li key={`${l.code}-${i}`}>
                  <span>
                    {l.code === 'core' ? COMPOSER.core : l.code === 'seats' ? COMPOSER.extraSeats : (l.name ?? names.get(l.code) ?? l.code)}
                    {l.discount_basis_points ? (
                      <span className="ecrm-lines__disc"> · {fill(COMPOSER.discount, { rate: formatPercent(l.discount_basis_points) })}</span>
                    ) : null}
                  </span>
                  <span>{`${formatEuros(l.monthly_cents)} HT`}</span>
                </li>
              ))}
            </ul>
            {Object.keys(q.usage).length > 0 && (
              <div className="ecrm-usage">
                <p className="ecrm-usage__title">{COMPOSER.usageTitle}</p>
                <ul>
                  {Object.entries(q.usage).map(([code, mode]) => (
                    <li key={code}>
                      {names.get(code) ?? code}
                      {mode === 'subscription' ? `. ${texteAbonnementBulle()}` : ` : ${mode === 'free' ? COMPOSER.free : COMPOSER.usage}`}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <dl className="ecrm-totals">
              <div>
                <dt>{QUIZ.summaryHt}</dt>
                <dd>{formatEuros(q.ht_cents)}</dd>
              </div>
              <div>
                <dt>{QUIZ.summaryVat}</dt>
                <dd>{formatEuros(q.vat_cents)}</dd>
              </div>
              <div className="is-total">
                <dt>{QUIZ.summaryTtc}</dt>
                <dd>{formatEuros(q.ttc_cents)}</dd>
              </div>
            </dl>
            <EcrmTrialLink
              className="ecrm-btn ecrm-btn--pink"
              params={{ selectedOffer: 'composition', modules: key.split(','), seats: 1 }}
              fallbackHref={signupFallback(CRM_API_BASE)}
              cached={q}
            >
              {COMPOSER.button}
            </EcrmTrialLink>
          </>
        )}
      </aside>
    </div>
  );
}
