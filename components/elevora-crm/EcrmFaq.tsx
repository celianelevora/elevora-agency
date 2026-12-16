/**
 * FAQ (livret 1.7, avec les remplacements D8) : accordéons natifs `<details>`.
 */
import { FAQ, FAQ_TITLE } from '@/lib/elevora-crm/copy';
import Revele from '@/components/mouvement/Revele';
import Mots from '@/components/mouvement/Mots';

export default function EcrmFaq() {
  return (
    <section className="ecrm-sec ecrm-faq" id="questions" aria-labelledby="ecrm-faq-title">
      <div className="container ecrm-faq__layout">
        <Revele className="ecrm-faq__head">
          <span className="eyebrow" data-revele="monte">FAQ</span>
          <h2 className="ecrm-h2 ecrm-h2--md" id="ecrm-faq-title" data-revele="lignes">
            <Mots texte={FAQ_TITLE} />
          </h2>
        </Revele>
        <div className="ecrm-faq__groups">
          {FAQ.map((group) => (
            <div key={group.title} className="ecrm-faq__group" data-ecrm-reveal>
              <h3 className="ecrm-faq__gtitle">{group.title}</h3>
              {group.items.map((item) => (
                <details key={item.q} className="ecrm-faq__item">
                  <summary>
                    <span>{item.q}</span>
                    <svg className="ecrm-faq__icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                      <line x1="12" y1="5" x2="12" y2="19" />
                      <line x1="5" y1="12" x2="19" y2="12" />
                    </svg>
                  </summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
