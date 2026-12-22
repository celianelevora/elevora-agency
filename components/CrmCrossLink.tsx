/**
 * Encart « Elevora CRM » de la page du CRM/ERP sur mesure (livret 2.2, fiche 11).
 * Statique, sans état : importé par un composant client existant (CrmClient).
 */
import Link from 'next/link';
import { CROSS_LINK } from '@/lib/elevora-crm/copy';
import { NOM_PRODUIT } from '@/lib/produit';
import Revele from '@/components/mouvement/Revele';
import { fondUrl } from '@/lib/fonds';

// Passe visuelle du 16/12/2026 : l'encart porte la statue de l'espace produit (manifeste lib/fonds.ts),
// au lieu d'une simple ligne sur fond uni entre deux scènes travaillées.
const CSS = `
.crm-xlink { position: relative; isolation: isolate; overflow: hidden; background: var(--cream); border-top: 1px solid var(--line); padding: clamp(48px,7vw,96px) 0; }
.crm-xlink::before { content: ''; position: absolute; inset: 0; z-index: -1; pointer-events: none;
  background: linear-gradient(90deg, var(--cream) 30%, rgba(234,233,238,.6) 62%, rgba(234,233,238,.05) 100%),
    url('${fondUrl('produit-accueil-entete')}') 100% 18% / auto 150% no-repeat; }
@media (min-width: 620px) { .crm-xlink__inner { padding-right: 30%; } }
.crm-xlink__inner { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 18px 28px; }
.crm-xlink__text { margin: 0; max-width: 22ch; font-family: var(--serif); font-weight: 300; font-size: clamp(26px,3.2vw,42px); line-height: 1.15; letter-spacing: -0.01em; color: var(--ink); }
.crm-xlink__link { display: inline-flex; align-items: center; gap: 10px; min-height: 48px; padding: 12px 24px; border-radius: 999px;
  background: var(--klein); color: var(--cream); font-weight: 600; font-size: 15px; text-decoration: none; transition: background-color .25s var(--ease); }
.crm-xlink__link:hover { background: var(--klein-deep); }
.crm-xlink__link:focus-visible { outline: 2px solid var(--klein); outline-offset: 3px; }
@media (max-width: 619px) {
  .crm-xlink__inner { flex-direction: column; align-items: flex-start; }
  .crm-xlink { padding-bottom: clamp(200px, 60vw, 280px); }
  .crm-xlink::before { background: linear-gradient(180deg, var(--cream) 42%, rgba(234,233,238,.3) 100%),
    url('${fondUrl('produit-accueil-entete', 'mobile')}') center bottom / cover no-repeat; }
}
@media (prefers-reduced-motion: reduce) { .crm-xlink__link { transition-duration: .15s; } }
`;

export default function CrmCrossLink() {
  return (
    <aside className="crm-xlink" aria-label={NOM_PRODUIT}>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <Revele className="container crm-xlink__inner">
        <p className="crm-xlink__text" data-revele="monte">{CROSS_LINK.text}</p>
        <Link href="/elevora-crm" className="crm-xlink__link" data-revele="monte" prefetch={false}>
          {CROSS_LINK.link}
        </Link>
      </Revele>
    </aside>
  );
}
