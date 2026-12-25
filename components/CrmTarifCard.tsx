/**
 * Carte « Elevora CRM » de la page Tarifs (livret 2.1, fiche 11). Composant serveur :
 * le prix d'entrée est lu dans le catalogue publié par le SaaS (relu au plus une fois
 * par heure) ; sans réponse du SaaS, l'accroche s'affiche sans prix.
 */
import Link from 'next/link';
import { serverCatalog } from '@/lib/elevora-crm/api';
import { TARIF_CARD } from '@/lib/elevora-crm/copy';
import { formatEuros } from '@/lib/elevora-crm/format';
import { entryPrice } from '@/lib/elevora-crm/state';
import { fondUrl } from '@/lib/fonds';

// Passe visuelle du 16/12/2026 : la carte porte la statue de l'espace produit (fond du manifeste
// lib/fonds.ts, « produit-accueil-entete »), au lieu d'un encadré gris plat entre deux listes de prix.
const CSS = `
.crm-tcard { position: relative; isolation: isolate; overflow: hidden; margin-top: clamp(26px,3.4vw,38px);
  padding: clamp(26px,3.4vw,44px) clamp(22px,3vw,40px); border-radius: var(--radius-lg);
  border: 1px solid rgba(255,255,255,.9); background: var(--cream);
  box-shadow: 0 1px 2px rgba(26,26,46,.05), 0 36px 70px -48px rgba(13,43,80,.55);
  display: grid; grid-template-columns: 1fr auto; gap: 18px 32px; align-items: center; }
.crm-tcard::before { content: ''; position: absolute; inset: 0; z-index: -1; pointer-events: none;
  background: linear-gradient(90deg, var(--cream) 34%, rgba(234,233,238,.72) 62%, rgba(234,233,238,.2) 100%),
    url('${fondUrl('produit-accueil-entete')}') 100% 7% / auto 190% no-repeat; }
@media (min-width: 621px) { .crm-tcard { padding-right: clamp(40px, 26%, 300px); } }
.crm-tcard__title { font-family: var(--serif); font-weight: 500; font-size: clamp(24px,2.6vw,32px); letter-spacing: -0.01em; color: var(--ink); margin: 0; }
.crm-tcard__hook { margin: 8px 0 0; font-size: 16px; line-height: 1.55; color: var(--ink-soft); }
.crm-tcard__hook strong { color: var(--klein); font-weight: 600; }
.crm-tcard__ttc { font-size: 13.5px; color: var(--ink-soft); white-space: nowrap; }
.crm-tcard__text { margin: 6px 0 0; font-size: 14.5px; line-height: 1.6; color: var(--ink-soft); }
.crm-tcard__btn { display: inline-flex; align-items: center; justify-content: center; gap: 10px; min-height: 48px; padding: 12px 24px;
  border-radius: 999px; color: #fff; font-size: 15px; font-weight: 600; text-decoration: none; white-space: nowrap;
  /* le même relief que le bouton rose commun (bouton-rose.css), en bleu */
  background: linear-gradient(135deg, #2c67aa 0%, #1b4f8a 48%, #103560 100%); border: 1px solid rgba(255,255,255,.36); text-shadow: 0 1px 1px rgba(6,24,54,.45);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.44), inset 0 -3px 7px rgba(5,20,46,.42), 0 14px 28px -10px rgba(20,62,116,.6), 0 0 38px -10px rgba(78,136,204,.5);
  transition: transform .25s cubic-bezier(.16,1,.3,1), box-shadow .35s cubic-bezier(.16,1,.3,1), filter .3s ease; }
.crm-tcard__btn:hover { filter: brightness(1.07); transform: translateY(-2px);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.5), inset 0 -3px 7px rgba(5,20,46,.46), 0 20px 36px -12px rgba(20,62,116,.68), 0 0 52px -8px rgba(78,136,204,.6); }
.crm-tcard__btn:active { transform: translateY(1px) scale(.985); filter: brightness(.97); box-shadow: inset 0 3px 8px rgba(5,20,46,.5), 0 6px 14px -8px rgba(20,62,116,.6); }
.crm-tcard__btn:focus-visible { outline: 2px solid var(--klein); outline-offset: 3px; }
@media (max-width: 620px) {
  /* la statue en bandeau au-dessus du texte, même cadrage que sur ordinateur */
  .crm-tcard { grid-template-columns: 1fr; padding-top: 172px; }
  .crm-tcard::before { bottom: auto; height: 176px; background: linear-gradient(180deg, rgba(234,233,238,0) 58%, var(--cream) 100%), linear-gradient(90deg, var(--cream) 12%, rgba(234,233,238,.1) 60%),
    url('${fondUrl('produit-accueil-entete')}') 100% 7% / auto 190% no-repeat; }
  .crm-tcard__btn { width: 100%; white-space: normal; }
}
@media (prefers-reduced-motion: reduce) { .crm-tcard__btn { transition: filter .15s ease; } .crm-tcard__btn:hover, .crm-tcard__btn:active { transform: none; } }
`;

export default async function CrmTarifCard() {
  const catalog = await serverCatalog();
  const entry = catalog ? entryPrice(catalog) : null;
  return (
    <section className="crm-tcard" aria-labelledby="crm-tcard-title">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <div>
        <h3 className="crm-tcard__title" id="crm-tcard-title">
          {TARIF_CARD.title}
        </h3>
        <p className="crm-tcard__hook">
          {entry ? (
            <>
              {TARIF_CARD.hookBefore}
              <strong>{`${formatEuros(entry.ht)} HT`}</strong>
              {TARIF_CARD.hookAfter} <span className="crm-tcard__ttc">{`(soit ${formatEuros(entry.ttc)} TTC)`}</span>
            </>
          ) : (
            TARIF_CARD.hookFallback
          )}
        </p>
        <p className="crm-tcard__text">{TARIF_CARD.text}</p>
      </div>
      <Link href="/elevora-crm" className="crm-tcard__btn" prefetch={false}>
        {TARIF_CARD.button}
      </Link>
    </section>
  );
}
