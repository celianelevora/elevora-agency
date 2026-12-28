'use client';

/**
 * Composition module par module (affichée seulement si le serveur publie une grille de
 * modules) : des interrupteurs, et à droite le bon de commande (S15). Le serveur résout les dépendances, applique les remises par tranche et rend
 * les lignes, le HT, la TVA et le TTC : rien n'est calculé ici. Appels temporisés.
 *
 * 27/12/2026 : le socle ne se prend pas seul. Sans module payant, aucun devis n'est demandé, la phrase est affichée et le bouton
 * est désactivé ; la phrase d'un refus du serveur (`paid_module_required`, 422) est affichée de même.
 */
import { useEffect, useMemo, useState } from 'react';
import { COMPOSER, QUIZ, fill } from '@/lib/elevora-crm/copy';
import { CRM_API_BASE, CrmApiError, requestQuote } from '@/lib/elevora-crm/api';
import { formatEuros, formatPercent } from '@/lib/elevora-crm/format';
import { texteAbonnementBulle } from '@/lib/elevora-crm/bulle';
import { GRILLE_V3 } from '@/lib/elevora-crm/grille-v3';
import { signupFallback } from '@/lib/elevora-crm/links';
import type { CatalogModule } from '@/lib/elevora-crm/types';
import { TARIFS_PAGE } from '@/lib/produit-demo';
import { VIDEOS_MODULES } from '@/lib/videos-modules';
import Chiffres from './Chiffres';
import EcrmFenetreVideo from './EcrmFenetreVideo';
import EcrmTrialLink from './EcrmTrialLink';
import EcrmBarre from './EcrmBarre';
import type { QuoteState } from './EcrmQuestionnaire';

export default function EcrmComposer({ modules }: { modules: CatalogModule[] }) {
  const [picked, setPicked] = useState<string[]>([]);
  const [quote, setQuote] = useState<QuoteState>({ status: 'idle' });
  const [search, setSearch] = useState('');
  const [attempt, setAttempt] = useState(0);
  // La vidéo ouverte et le bouton qui l'a ouverte. Elle est à part du choix : ni coche ni prix ne changent.
  const [video, setVideo] = useState<{ src: string; titre: string; retour: HTMLElement } | null>(null);
  const key = useMemo(() => [...picked].sort().join(','), [picked]);
  const names = useMemo(() => new Map(modules.map((m) => [m.code, m.name])), [modules]);

  // Un module payant est un module au mois avec un prix : les modules gratuits, à l'usage et Bulle ne comptent pas.
  const payant = picked.some((c) => modules.some((m) => m.code === c && m.pricing_mode === 'monthly' && (m.monthly_ht_cents ?? 0) > 0));

  useEffect(() => {
    if (!key || !payant) {
      setQuote({ status: 'idle' });
      return;
    }
    const ctrl = new AbortController();
    setQuote({ status: 'loading' });
    const t = setTimeout(() => {
      requestQuote({ selectedOffer: 'composition', modules: key.split(','), seats: 1 }, ctrl.signal)
        .then((q) => setQuote({ status: 'ready', quote: q }))
        .catch((e) => {
          if ((e as Error)?.name !== 'AbortError') setQuote({ status: 'error', message: e instanceof CrmApiError ? e.detail : '' });
        });
    }, 600);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [key, payant, attempt]);

  const flat = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const shown = (m: CatalogModule) => !search.trim() || flat(`${m.name} ${m.description}`).includes(flat(search.trim()));
  const toggle = (code: string) => setPicked((p) => (p.includes(code) ? p.filter((c) => c !== code) : [...p, code]));
  const q = quote.status === 'ready' ? quote.quote : null;

  return (
    <div className="tf-composer" id="tf-composer">
      <div>
        <label className="ecrm-sr" htmlFor="tf-chercher">{TARIFS_PAGE.chercherModule}</label>
        <input id="tf-chercher" type="search" className="tf-chercher" placeholder={TARIFS_PAGE.chercherModule} value={search} onChange={(e) => setSearch(e.target.value)} autoComplete="off" />
        {!modules.some(shown) && <p className="cl-petit tf-composer__vide">{TARIFS_PAGE.aucunModule}</p>}
        <fieldset className="tf-composer__liste">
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
              <div key={m.code} className={`tf-mod${picked.includes(m.code) ? ' est-pris' : ''}`} hidden={!shown(m)}>
                <input type="checkbox" role="switch" id={id} checked={picked.includes(m.code)} onChange={() => toggle(m.code)} aria-describedby={`${id}-d`} />
                <label htmlFor={id}>
                  <i aria-hidden="true" />
                  <span>{m.name}</span>
                  <b>{price}</b>
                </label>
                <p id={`${id}-d`}>{m.description}</p>
                {VIDEOS_MODULES[m.code] && (
                  <button
                    type="button"
                    className="tf-mod__video"
                    aria-haspopup="dialog"
                    aria-label={`${COMPOSER.videoButton} : ${m.name}`}
                    onClick={(e) => setVideo({ src: VIDEOS_MODULES[m.code], titre: m.name, retour: e.currentTarget })}
                  >
                    {COMPOSER.videoButton}
                  </button>
                )}
              </div>
            );
          })}
        </fieldset>
      </div>

      <aside className="tf-bon" id="tf-bon" data-total="" aria-busy={quote.status === 'loading'}>
        <p className="ecrm-sr" aria-live="polite">{q ? `${QUIZ.summaryHt} : ${formatEuros(q.ht_cents)}` : ''}</p>
        <p className="tf-bon__titre">{TARIFS_PAGE.bon}</p>
        {picked.length > 0 && (
          <ul className="tf-bon__choix">
            {picked.map((c) => (
              <li key={c}>{names.get(c) ?? c}</li>
            ))}
          </ul>
        )}
        {quote.status === 'idle' && <p className="cl-vide">{picked.length === 0 ? COMPOSER.empty : COMPOSER.paidRequired}</p>}
        {quote.status === 'loading' && <p className="cl-vide">{QUIZ.summaryLoading}</p>}
        {quote.status === 'error' && (
          <div className="tf-bon__erreur" role="alert">
            <p>{quote.message || QUIZ.summaryError}</p>
            <button type="button" className="cl-btn cl-btn--verre cl-btn--petit" onClick={() => setAttempt((n) => n + 1)}>{TARIFS_PAGE.reessayer}</button>
          </div>
        )}
        {q && (
          <>
            <ul className="tf-bon__lignes">
              {q.lines.map((l, i) => (
                <li key={`${l.code}-${i}`}>
                  <span>
                    {l.code === 'core' ? COMPOSER.core : l.code === 'seats' ? COMPOSER.extraSeats : (l.name ?? names.get(l.code) ?? l.code)}
                    {l.discount_basis_points ? <small> · {fill(COMPOSER.discount, { rate: formatPercent(l.discount_basis_points) })}</small> : null}
                  </span>
                  <span>{`${formatEuros(l.monthly_cents)} HT`}</span>
                </li>
              ))}
            </ul>
            {Object.keys(q.usage).length > 0 && (
              <div className="tf-bon__usage">
                <p><b>{COMPOSER.usageTitle}</b></p>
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
            <dl className="tf-total">
              <div className="tf-total__grand"><dt>{QUIZ.summaryHt}</dt><dd><Chiffres cents={q.ht_cents} /></dd></div>
              <div><dt>{QUIZ.summaryVat}</dt><dd>{formatEuros(q.vat_cents)}</dd></div>
              <div><dt>{QUIZ.summaryTtc}</dt><dd>{formatEuros(q.ttc_cents)}</dd></div>
            </dl>
            <EcrmTrialLink
              className="cl-btn"
              params={{ selectedOffer: 'composition', modules: key.split(','), seats: 1 }}
              fallbackHref={signupFallback(CRM_API_BASE)}
              cached={q}
            >
              {COMPOSER.button}
            </EcrmTrialLink>
          </>
        )}
        {!q && <button type="button" className="cl-btn tf-bon__inactif" disabled>{COMPOSER.button}</button>}
        {picked.length > 0 && <button type="button" className="tf-bon__vider" onClick={() => setPicked([])}>{TARIFS_PAGE.vider}</button>}
      </aside>
      {picked.length > 0 && (
        <EcrmBarre
          zone="tf-composer"
          cible="tf-bon"
          nom={TARIFS_PAGE.bon}
          prix={q ? `${formatEuros(q.ht_cents)} HT` : quote.status === 'error' ? TARIFS_PAGE.prixIndisponible : '…'}
          unite={picked.length === 1 ? TARIFS_PAGE.unModule : fill(TARIFS_PAGE.modules, { n: picked.length })}
        />
      )}
      {video && <EcrmFenetreVideo {...video} onFermee={() => setVideo(null)} />}
    </div>
  );
}
