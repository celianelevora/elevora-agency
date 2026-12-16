/**
 * Bloc de confiance (livret 1.3) : qui est Elevora, garanties, paiement, contact,
 * liens juridiques et quatre emplacements de captures (images à fournir).
 */
import Link from 'next/link';
import { TRUST } from '@/lib/elevora-crm/copy';
import { NOM_PRODUIT } from '@/lib/produit';

/** `captures` : faux quand la page montre les captures dans sa propre section (accueil du produit). */
export default function EcrmTrust({ captures = true }: { captures?: boolean } = {}) {
  return (
    <section className="ecrm-sec ecrm-trust" aria-labelledby="ecrm-trust-title">
      <div className="container">
        <div className="ecrm-trust__grid">
          <div className="ecrm-trust__main" data-ecrm-reveal>
            <h2 className="ecrm-h2 ecrm-h2--md" id="ecrm-trust-title">
              {TRUST.title.slice(0, TRUST.title.length - NOM_PRODUIT.length)}
              <em>{NOM_PRODUIT}</em>
            </h2>
            <p className="ecrm-trust__text">{TRUST.text}</p>
            <p className="ecrm-trust__pay">{TRUST.payment}</p>
            <p className="ecrm-trust__contact">
              {TRUST.contactBefore}
              <Link href="/contact">{TRUST.contactLink}</Link>
              {TRUST.contactAfter}
            </p>
            <ul className="ecrm-trust__links">
              {TRUST.links.map((l) => (
                <li key={l.label}>{l.href ? <Link href={l.href}>{l.label}</Link> : <span>{l.label}</span>}</li>
              ))}
            </ul>
          </div>
          <ul className="ecrm-trust__guarantees" data-ecrm-reveal>
            {TRUST.guarantees.map((g, i) => (
              <li key={g}>
                <span className="ecrm-trust__num" aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span>{g}</span>
              </li>
            ))}
          </ul>
        </div>

        {captures && (
        <div className="ecrm-captures">
          {TRUST.captures.map((c) => (
            <figure key={c} className="ecrm-capture" data-ecrm-reveal>
              <div className="ecrm-capture__frame">
                <span>{TRUST.capturePlaceholder}</span>
              </div>
              <figcaption>{c}</figcaption>
            </figure>
          ))}
        </div>
        )}
      </div>
    </section>
  );
}
