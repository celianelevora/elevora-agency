'use client';

/**
 * Lien d'essai : au clic, demande au serveur un devis signé pour la sélection, puis
 * ouvre l'inscription avec `#devis=<reçu>` (l'application préremplit l'offre, les
 * licences et le volume). Sans JavaScript ou clic avec modificateur : l'adresse de
 * repli (`#offer=<code>`). Devis indisponible : le repli n'est suivi d'office que s'il
 * ne perd rien de la sélection ; sinon on le dit, avec une reprise ou la suite au choix.
 */
import { useState, type MouseEvent, type ReactNode } from 'react';
import { CRM_API_BASE, requestQuote } from '@/lib/elevora-crm/api';
import { lostSelection, signupWithReceipt } from '@/lib/elevora-crm/links';
import { OFFERS, fill } from '@/lib/elevora-crm/copy';
import { CRM_OUVERT, OUVERTURE } from '@/lib/elevora-crm/ouverture';
import type { Quote, QuoteParams } from '@/lib/elevora-crm/types';

interface Props {
  params: QuoteParams;
  fallbackHref: string;
  className: string;
  children: ReactNode;
  /** Devis déjà reçu pour la même sélection (réutilisé s'il expire dans plus d'une minute). */
  cached?: Quote | null;
  /** Volume de départ de l'offre : repris par l'inscription sans reçu, il n'est donc pas « perdu ». */
  baseVolume?: number;
}

function fresh(q: Quote | null | undefined): q is Quote & { receipt: string } {
  if (!q?.receipt || !q.expires_at) return false;
  return Date.parse(q.expires_at) - Date.now() > 60_000;
}

export default function EcrmTrialLink({ params, fallbackHref, className, children, cached, baseVolume }: Props) {
  const [busy, setBusy] = useState(false);
  // L'avertissement vaut pour la sélection qui l'a produit : la changer l'efface.
  const selection = JSON.stringify(params);
  const [lost, setLost] = useState<{ selection: string; missing: string[] } | null>(null);

  async function onClick(e: MouseEvent<HTMLElement>) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    let target = '';
    try {
      const quote = fresh(cached) ? cached : await requestQuote(params);
      if (quote.receipt) target = signupWithReceipt(CRM_API_BASE, quote.receipt);
    } catch {
      // Devis indisponible : traité ci-dessous, comme une réponse sans reçu.
    }
    if (!target) {
      const missing = lostSelection(params, fallbackHref, baseVolume);
      if (missing.length) {
        setLost({ selection, missing });
        setBusy(false);
        return;
      }
      target = fallbackHref;
    }
    setLost(null);
    window.location.assign(target);
    // La page peut rester affichée (retour arrière, nouvel onglet bloqué) : on réactive.
    setTimeout(() => setBusy(false), 4000);
  }

  const fleche = (
    <svg className="ecrm-btn__arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  );
  // Logiciel fermé : ni devis ni inscription, le bouton mène à la page de contact.
  if (!CRM_OUVERT) {
    return (
      <a href={OUVERTURE.contact} className={className}>
        <span className="ecrm-btn__label">{OUVERTURE.bouton}</span>
        {fleche}
      </a>
    );
  }

  return (
    <>
      <a href={fallbackHref} className={className} onClick={onClick} aria-busy={busy || undefined} data-busy={busy || undefined}>
        <span className="ecrm-btn__label">{children}</span>
        {busy && <span className="ecrm-sr" role="status">{OFFERS.opening}</span>}
        {fleche}
      </a>
      {lost?.selection === selection && (
        <div className="ecrm-lost" role="alert">
          <p>{fill(OFFERS.lost, { perte: lost.missing.join(' ni ') })}</p>
          <div className="ecrm-lost__actions">
            <button type="button" onClick={onClick}>{OFFERS.retry}</button>
            <a href={fallbackHref}>{OFFERS.lostContinue}</a>
          </div>
        </div>
      )}
    </>
  );
}
