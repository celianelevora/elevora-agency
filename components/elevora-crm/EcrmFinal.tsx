/**
 * Fin de page (livret 1.8) : le soir du ciel du logiciel (S15), titre, bouton d'essai. Partagée par toutes
 * les pages du produit.
 */
import { FINAL } from '@/lib/elevora-crm/copy';
import { NOM_PRODUIT } from '@/lib/produit';
import { CRM_API_BASE } from '@/lib/elevora-crm/api';
import { signupFallback } from '@/lib/elevora-crm/links';
import Nuages from '@/components/produit/ciel/Nuages';
import '@/components/produit/ciel/ciel.css';
import '@/components/produit/ciel/soir.css';

export default function EcrmFinal() {
  return (
    <section className="cl cl-soir" aria-labelledby="ecrm-final-title">
      <Nuages liste={[
        { forme: 'a', style: { left: '-8%', bottom: '-4%', width: 'min(760px, 90vw)' } },
        { forme: 'b', style: { right: '-6%', top: '24%', width: 'min(520px, 60vw)' } },
        { forme: 'c', style: { left: '34%', bottom: '2%', width: 'min(640px, 80vw)' } },
      ]} />
      <div className="container cl-soir__dedans">
        <h2 className="cl-titre cl-soir__titre" id="ecrm-final-title">
          {FINAL.title.slice(0, FINAL.title.length - NOM_PRODUIT.length - 2)}
          <em>{NOM_PRODUIT} ?</em>
        </h2>
        <a href={signupFallback(CRM_API_BASE)} className="cl-btn cl-btn--verre cl-soir__btn">
          {FINAL.button}
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <line x1="5" y1="12" x2="19" y2="12" />
            <polyline points="12 5 19 12 12 19" />
          </svg>
        </a>
        <p className="cl-soir__sous">{FINAL.belowButton}</p>
      </div>
    </section>
  );
}
