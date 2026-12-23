'use client';

/**
 * Questionnaire « Quelle offre pour moi ? » : trois questions Oui / Non (radios natifs,
 * aucune réponse par défaut). L'offre conseillée et le volume viennent du catalogue ;
 * le récapitulatif (HT, TVA, TTC) et le reçu de l'essai viennent du devis du serveur.
 */
import { QUIZ, fill } from '@/lib/elevora-crm/copy';
import { CRM_API_BASE } from '@/lib/elevora-crm/api';
import { formatEuros } from '@/lib/elevora-crm/format';
import { signupFallback } from '@/lib/elevora-crm/links';
import type { Answer } from '@/lib/elevora-crm/state';
import type { Quote } from '@/lib/elevora-crm/types';
import EcrmTrialLink from './EcrmTrialLink';

export type QuoteState = { status: 'idle' | 'loading' | 'error' } | { status: 'ready'; quote: Quote };

interface Props {
  answers: Answer[];
  onAnswer: (index: number, value: boolean) => void;
  recommended: string;
  recommendedLabel: string;
  volume: number;
  answersCode: string;
  quote: QuoteState;
  movedTo: number | null;
}

export default function EcrmQuestionnaire({ answers, onAnswer, recommended, recommendedLabel, volume, answersCode, quote, movedTo }: Props) {
  const answered = answers.some((a) => a !== null);
  const q = quote.status === 'ready' ? quote.quote : null;
  return (
    <div className="ecrm-quiz">
      <div className="ecrm-quiz__questions">
        {QUIZ.questions.map((question, i) => (
          <fieldset key={question} className="ecrm-quiz__q">
            <legend>{question}</legend>
            <div className="ecrm-seg ecrm-seg--small">
              {[true, false].map((value) => {
                const id = `ecrm-q${i}-${value ? 'oui' : 'non'}`;
                return (
                  <span key={id} className="ecrm-seg__item">
                    <input
                      type="radio"
                      id={id}
                      name={`ecrm-q${i}`}
                      checked={answers[i] === value}
                      onChange={() => onAnswer(i, value)}
                    />
                    <label htmlFor={id}>{value ? QUIZ.yes : QUIZ.no}</label>
                  </span>
                );
              })}
            </div>
          </fieldset>
        ))}
      </div>

      <div className={`ecrm-quiz__result${answered ? ' is-on' : ''}`}>
        {/* Zone annoncée : présente dès le départ, remplie à la première réponse. */}
        <div aria-live="polite">
          {answered && <p key={recommended} className="ecrm-quiz__phrase">{QUIZ.phrases[recommended] ?? ''}</p>}
          {answered && movedTo !== null && <p className="ecrm-quiz__moved">{fill(QUIZ.volumeMoved, { volume: movedTo })}</p>}
        </div>
        {answered && (
          <div className="ecrm-quiz__card">
            <div className="ecrm-quiz__summary" aria-busy={quote.status === 'loading'}>
              <p className="ecrm-quiz__summary-title">
                {QUIZ.summaryTitle} · {fill(QUIZ.summaryOffer, { offer: recommendedLabel, volume })}
              </p>
              {quote.status === 'loading' && <p className="ecrm-quiz__muted">{QUIZ.summaryLoading}</p>}
              {quote.status === 'error' && <p className="ecrm-quiz__muted">{QUIZ.summaryError}</p>}
              {q && (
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
              )}
            </div>
            <p className="ecrm-quiz__below">{QUIZ.below}</p>
            <EcrmTrialLink
              className="ecrm-btn ecrm-btn--pink"
              params={{ selectedOffer: recommended, volume, answers: answersCode }}
              fallbackHref={signupFallback(CRM_API_BASE, recommended)}
              cached={q && q.choice.offer === recommended && q.choice.volume === volume ? q : null}
            >
              {QUIZ.button}
            </EcrmTrialLink>
          </div>
        )}
      </div>
    </div>
  );
}
