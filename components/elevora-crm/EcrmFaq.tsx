/**
 * FAQ (livret 1.7, avec les remplacements D8) : accordéons natifs `<details>`, tous rendus par le serveur ;
 * la recherche et les familles (S15) ne font que les masquer (EcrmFaqListe).
 */
import { FAQ, FAQ_TITLE } from '@/lib/elevora-crm/copy';
import { CRM_OUVERT, OUVERTURE } from '@/lib/elevora-crm/ouverture';
import EcrmFaqListe from './EcrmFaqListe';

export default function EcrmFaq() {
  return (
    <section className="cl-sec fq" id="questions" aria-labelledby="ecrm-faq-title">
      <div className="container fq__grille">
        <div className="fq__tete">
          <h2 className="cl-titre cl-titre--moyen" id="ecrm-faq-title">{FAQ_TITLE}</h2>
          {!CRM_OUVERT && <p className="cl-chapo">{OUVERTURE.noteFaq}</p>}
        </div>
        <EcrmFaqListe groupes={FAQ} />
      </div>
    </section>
  );
}
