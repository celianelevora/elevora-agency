'use client';

/**
 * Lien d'essai : au clic, demande au serveur un devis signé pour la sélection, puis
 * ouvre l'inscription avec `#devis=<reçu>` (l'application préremplit l'offre, les
 * licences et le volume). Sans JavaScript, clic avec modificateur ou devis refusé :
 * l'adresse de repli (`#offer=<code>`) reste valable.
 */
import { useState, type MouseEvent, type ReactNode } from 'react';
import { CRM_API_BASE, requestQuote } from '@/lib/elevora-crm/api';
import { signupWithReceipt } from '@/lib/elevora-crm/links';
import { OFFERS } from '@/lib/elevora-crm/copy';
import type { Quote, QuoteParams } from '@/lib/elevora-crm/types';

interface Props {
  params: QuoteParams;
  fallbackHref: string;
  className: string;
  children: ReactNode;
  /** Devis déjà reçu pour la même sélection (réutilisé s'il expire dans plus d'une minute). */
  cached?: Quote | null;
}

function fresh(q: Quote | null | undefined): q is Quote & { receipt: string } {
  if (!q?.receipt || !q.expires_at) return false;
  return Date.parse(q.expires_at) - Date.now() > 60_000;
}

export default function EcrmTrialLink({ params, fallbackHref, className, children, cached }: Props) {
  const [busy, setBusy] = useState(false);

  async function onClick(e: MouseEvent<HTMLAnchorElement>) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    let target = fallbackHref;
    try {
      const quote = fresh(cached) ? cached : await requestQuote(params);
      if (quote.receipt) target = signupWithReceipt(CRM_API_BASE, quote.receipt);
    } catch {
      // Devis indisponible : l'inscription s'ouvre quand même, sur l'offre du lien de repli.
    }
    window.location.assign(target);
    // La page peut rester affichée (retour arrière, nouvel onglet bloqué) : on réactive.
    setTimeout(() => setBusy(false), 4000);
  }

  return (
    <a href={fallbackHref} className={className} onClick={onClick} aria-busy={busy || undefined} data-busy={busy || undefined}>
      <span className="ecrm-btn__label">{children}</span>
      {busy && <span className="ecrm-sr" role="status">{OFFERS.opening}</span>}
      <svg className="ecrm-btn__arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <line x1="5" y1="12" x2="19" y2="12" />
        <polyline points="12 5 19 12 12 19" />
      </svg>
    </a>
  );
}
