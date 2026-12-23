/**
 * Fin de page (livret 1.8), partagée par toutes les pages du logiciel : la dernière accroche avant le pied de
 * page. On traverse la brume et on passe au-dessus des nuages (retour de Célian du 23/12/2026 : « aussi
 * cinématique que la hero page »). Une accroche, une phrase, un bouton.
 */
import { FINAL } from '@/lib/elevora-crm/copy';
import { SCENE_FINALE } from '@/lib/produit-textes';
import { CRM_API_BASE } from '@/lib/elevora-crm/api';
import { signupFallback } from '@/lib/elevora-crm/links';
import Nuages from '@/components/produit/ciel/Nuages';
import CielFinal from '@/components/produit/final/CielFinal';
import '@/components/produit/ciel/ciel.css';
import '@/components/produit/final/final.css';

export default function EcrmFinal() {
  return (
    <section className="cl fin" aria-labelledby="ecrm-final-title">
      <div className="fin__cadre">
        <Nuages liste={[
          { forme: 'a', style: { left: '-8vw', bottom: '-6vh', width: 'min(1100px, 120vw)' } },
          { forme: 'b', style: { right: '-10vw', bottom: '4vh', width: 'min(900px, 100vw)' } },
          { forme: 'c', style: { left: '26vw', bottom: '-10vh', width: 'min(1000px, 120vw)' } },
        ]} />
        <CielFinal />
        <div className="fin__dedans">
          <h2 className="fin__titre" id="ecrm-final-title">
            <span>{SCENE_FINALE.titreDebut}</span>
            <span><em>{SCENE_FINALE.titreFin}.</em></span>
          </h2>
          <p className="fin__phrase">{SCENE_FINALE.phrase}</p>
          <a href={signupFallback(CRM_API_BASE)} className="cl-btn cl-btn--verre fin__btn">
            {FINAL.button}
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
          </a>
        </div>
      </div>
    </section>
  );
}
