'use client';

/**
 * Questionnaire « Quelle offre pour moi ? » : trois questions Oui / Non (radios natifs,
 * aucune réponse par défaut). L'offre conseillée et le volume viennent du catalogue ;
 * le récapitulatif (HT, TVA, TTC) et le reçu de l'essai viennent du devis du serveur. Tant que le devis manque
 * (service muet), le prix de base de l'offre est montré d'après la grille : jamais une erreur là où un prix est connu.
 */
import { QUIZ, fill } from '@/lib/elevora-crm/copy';
import { CRM_API_BASE } from '@/lib/elevora-crm/api';
import { formatEuros } from '@/lib/elevora-crm/format';
import { signupFallback } from '@/lib/elevora-crm/links';
import type { Answer } from '@/lib/elevora-crm/state';
import type { Quote } from '@/lib/elevora-crm/types';
import { TARIFS_PAGE } from '@/lib/produit-demo';
import Chiffres from './Chiffres';
import EcrmNomConseille from './EcrmNomConseille';
import EcrmTrialLink from './EcrmTrialLink';

export type QuoteState = { status: 'idle' | 'loading' } | { status: 'error'; message?: string } | { status: 'ready'; quote: Quote };

interface Props {
  answers: Answer[];
  onAnswer: (index: number, value: boolean) => void;
  recommended: string;
  recommendedLabel: string;
  volume: number;
  answersCode: string;
  quote: QuoteState;
  movedTo: number | null;
  /** Prix mensuel de l'offre conseillée, lu dans l'étape du catalogue : montré tant que le devis manque. */
  base: { ht: number; ttc: number } | null;
}

export default function EcrmQuestionnaire({ answers, onAnswer, recommended, recommendedLabel, volume, answersCode, quote, movedTo, base }: Props) {
  const answered = answers.some((a) => a !== null);
  const q = quote.status === 'ready' ? quote.quote : null;
  const montant = q ? { ht: q.ht_cents, ttc: q.ttc_cents } : base;
  // La phrase du livret commence par « Nous vous conseillons X. » : le nom est montré à part, la suite dessous.
  const suite = (QUIZ.phrases[recommended] ?? '').replace(/^[^.]*\. /, '');
  return (
    <div className="tf-questions">
      <div>
        {QUIZ.questions.map((question, i) => (
          <fieldset key={question} className={`tf-question${answers[i] === true ? ' est-oui' : ''}`}>
            <legend className="ecrm-sr">{question}</legend>
            <p aria-hidden="true">{question}</p>
            <div className="tf-seg">
              {[true, false].map((value) => {
                const id = `ecrm-q${i}-${value ? 'oui' : 'non'}`;
                return (
                  <span key={id}>
                    <input type="radio" id={id} name={`ecrm-q${i}`} checked={answers[i] === value} onChange={() => onAnswer(i, value)} />
                    <label htmlFor={id}>{value ? QUIZ.yes : QUIZ.no}</label>
                  </span>
                );
              })}
            </div>
          </fieldset>
        ))}
      </div>

      <div className={`tf-conseil${answered ? ' est-la' : ''}`}>
        {/* Zone annoncée : présente dès le départ, remplie à la première réponse. */}
        <div aria-live="polite">
          {answered ? (
            <div key={recommended} className="cl-arrive">
              <EcrmNomConseille nom={recommendedLabel} />
              <p className="tf-conseil__phrase">{suite}</p>
            </div>
          ) : <p className="tf-conseil__attente">{TARIFS_PAGE.attente}</p>}
          {answered && movedTo !== null && <p className="cl-petit">{fill(QUIZ.volumeMoved, { volume: movedTo })}</p>}
        </div>
        {answered && (
          <>
            <div className="tf-conseil__devis" aria-busy={quote.status === 'loading'}>
              <p><b>{QUIZ.summaryTitle}</b> · {fill(QUIZ.summaryOffer, { offer: recommendedLabel, volume })}</p>
              {quote.status === 'loading' && !montant && <p className="cl-petit">{QUIZ.summaryLoading}</p>}
              {quote.status === 'error' && !montant && <p className="cl-petit">{QUIZ.summaryError}</p>}
              {montant && (
                <dl className="tf-total">
                  <div className="tf-total__grand"><dt>{QUIZ.summaryHt}</dt><dd><Chiffres cents={montant.ht} /></dd></div>
                  {q && <div><dt>{QUIZ.summaryVat}</dt><dd>{formatEuros(q.vat_cents)}</dd></div>}
                  <div><dt>{QUIZ.summaryTtc}</dt><dd>{formatEuros(montant.ttc)}</dd></div>
                </dl>
              )}
            </div>
            <EcrmTrialLink
              className="cl-btn"
              params={{ selectedOffer: recommended, volume, answers: answersCode }}
              fallbackHref={signupFallback(CRM_API_BASE, recommended)}
              cached={q && q.choice.offer === recommended && q.choice.volume === volume ? q : null}
            >
              {QUIZ.button}
            </EcrmTrialLink>
            <p className="cl-petit">{QUIZ.below}</p>
          </>
        )}
      </div>
    </div>
  );
}
