/**
 * Fin de page (livret 1.8) : section sombre, image de fond, bouton d'essai.
 */
import { FINAL } from '@/lib/elevora-crm/copy';
import { NOM_PRODUIT } from '@/lib/produit';
import { CRM_API_BASE } from '@/lib/elevora-crm/api';
import { signupFallback } from '@/lib/elevora-crm/links';
import Revele from '@/components/mouvement/Revele';
import Mots from '@/components/mouvement/Mots';

export default function EcrmFinal() {
  return (
    <section className="ecrm-final" aria-labelledby="ecrm-final-title">
      <div className="ecrm-final__bg" aria-hidden="true" />
      {/* Filigrane du nom (décor), comme le mot « ELEVORA » géant sous l'appel final de l'accueil agence. */}
      <span className="ecrm-final__filigrane" aria-hidden="true">{NOM_PRODUIT}</span>
      <Revele className="container ecrm-final__inner">
        <h2 className="ecrm-h2 ecrm-final__title" id="ecrm-final-title" data-revele="lignes">
          <Mots texte={FINAL.title.slice(0, FINAL.title.length - NOM_PRODUIT.length - 2)} />
          <em><Mots texte={`${NOM_PRODUIT} ?`} /></em>
        </h2>
        <a href={signupFallback(CRM_API_BASE)} className="ecrm-btn ecrm-btn--pink ecrm-btn--lg" data-revele="monte">
          <span className="ecrm-btn__label">{FINAL.button}</span>
          <svg className="ecrm-btn__arrow" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <line x1="5" y1="12" x2="19" y2="12" />
            <polyline points="12 5 19 12 12 19" />
          </svg>
        </a>
        <p className="ecrm-final__below" data-revele="monte">{FINAL.belowButton}</p>
      </Revele>
    </section>
  );
}
