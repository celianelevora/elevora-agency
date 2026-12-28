/**
 * Bloc de confiance (livret 1.3) : qui est Elevora, garanties, paiement, contact, liens juridiques.
 * L'essai jour par jour a sa propre section au-dessus (23/12/2026). `captures` : faux quand la page montre les captures dans sa propre section.
 */
import Link from 'next/link';
import { TRUST } from '@/lib/elevora-crm/copy';
import { CRM_API_BASE } from '@/lib/elevora-crm/api';
import { CRM_OUVERT } from '@/lib/elevora-crm/ouverture';
import { PAGES_LEGALES_SITE } from '@/lib/documents-service';
import { NOM_PRODUIT } from '@/lib/produit';

export default function EcrmTrust({ captures = true }: { captures?: boolean } = {}) {
  return (
    <section className="cl-sec co" aria-labelledby="ecrm-trust-title">
      <div className="container">
        <div className="co__haut">
          <h2 className="cl-titre co__titre" id="ecrm-trust-title">
            {TRUST.title.slice(0, TRUST.title.length - NOM_PRODUIT.length)}
            <em>{NOM_PRODUIT}</em>
          </h2>
          <p className="cl-chapo">{TRUST.text}</p>
        </div>
        <ol className="co__garanties">
          {TRUST.guarantees.map((g, i) => (
            <li key={g}>
              <span aria-hidden="true">{i + 1}</span>
              <p>{g}</p>
            </li>
          ))}
        </ol>
        <div className="co__pied">
          <p className="cl-petit">{TRUST.payment}</p>
          <p className="cl-petit">
            {TRUST.contactBefore}
            <Link href="/contact">{TRUST.contactLink}</Link>
            {TRUST.contactAfter}
          </p>
          <ul>
            {TRUST.links.filter((l) => CRM_OUVERT || !('legal' in l && l.legal) || PAGES_LEGALES_SITE[l.legal]).map((l) => (
              <li key={l.label}>
                {'legal' in l && l.legal ? (
                  <a href={PAGES_LEGALES_SITE[l.legal] ?? `${CRM_API_BASE}/legal/${l.legal}`}>{l.label}</a>
                ) : l.href ? (
                  <Link href={l.href}>{l.label}</Link>
                ) : (
                  <span>{l.label}</span>
                )}
              </li>
            ))}
          </ul>
        </div>
        {captures && (
          <ul className="co__captures">
            {TRUST.captures.map((c) => (
              <li key={c}>{TRUST.capturePlaceholder} : {c}</li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
