/**
 * Encart « Elevora CRM » de la page du CRM/ERP sur mesure (livret 2.2, fiche 11). Statique, sans état.
 * 25/12/2026 : une phrase et un lien, posés sous le tableau « En abonnement, ou sur mesure » (style dans
 * components/agence/service/service.css). La statue et le bouton bleu sont partis avec les anciennes images de la page.
 */
import Link from 'next/link';
import { CROSS_LINK } from '@/lib/elevora-crm/copy';
import { NOM_PRODUIT } from '@/lib/produit';
import Revele from '@/components/mouvement/Revele';

export default function CrmCrossLink() {
  return (
    <aside className="crm-xlink" aria-label={NOM_PRODUIT}>
      <Revele className="crm-xlink__inner">
        <p className="crm-xlink__text" data-revele="monte">{CROSS_LINK.text.replace(/ (?=[?!:;])/g, '\u00a0')}</p>
        <p data-revele="monte"><Link href="/elevora-crm" className="sv-lien" prefetch={false}>{CROSS_LINK.link}</Link></p>
      </Revele>
    </aside>
  );
}
