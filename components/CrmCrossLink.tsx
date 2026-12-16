/**
 * Encart « Elevora CRM » de la page du CRM/ERP sur mesure (livret 2.2, fiche 11).
 * Statique, sans état : importé par un composant client existant (CrmClient).
 */
import Link from 'next/link';
import { CROSS_LINK } from '@/lib/elevora-crm/copy';
import { NOM_PRODUIT } from '@/lib/produit';
import Revele from '@/components/mouvement/Revele';

const CSS = `
.crm-xlink { background: var(--cream); border-top: 1px solid var(--line); padding: clamp(28px,4vw,44px) 0; }
.crm-xlink__inner { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px 28px; }
.crm-xlink__text { margin: 0; font-family: var(--serif); font-size: clamp(20px,2.2vw,28px); line-height: 1.3; color: var(--ink); }
.crm-xlink__link { display: inline-flex; align-items: center; min-height: 44px; color: var(--klein); font-weight: 600; font-size: 15.5px;
  text-decoration: underline; text-underline-offset: 4px; }
.crm-xlink__link:hover { color: var(--klein-deep); }
.crm-xlink__link:focus-visible { outline: 2px solid var(--klein); outline-offset: 3px; }
@media (max-width: 619px) { .crm-xlink__inner { flex-direction: column; align-items: flex-start; } }
`;

export default function CrmCrossLink() {
  return (
    <aside className="crm-xlink" aria-label={NOM_PRODUIT}>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <Revele className="container crm-xlink__inner">
        <p className="crm-xlink__text" data-revele="monte">{CROSS_LINK.text}</p>
        <Link href="/elevora-crm" className="crm-xlink__link" data-revele="monte">
          {CROSS_LINK.link}
        </Link>
      </Revele>
    </aside>
  );
}
