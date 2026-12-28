/**
 * Fin de page (livret 1.8), partagée par toutes les pages du logiciel : la dernière accroche avant le pied de
 * page. On traverse les nuages, on passe au-dessus au lever du jour, puis la nuit monte et devient le pied de page
 * (retours de Célian du 23/12/2026 : « encore plus réaliste, encore plus immersif »). Une accroche, une phrase, un bouton.
 */
import { FINAL } from '@/lib/elevora-crm/copy';
import { SCENE_FINALE } from '@/lib/produit-textes';
import { CRM_API_BASE } from '@/lib/elevora-crm/api';
import { signupFallback } from '@/lib/elevora-crm/links';
import { lienEssai, texteEssai } from '@/lib/elevora-crm/ouverture';
import CielFinal from '@/components/produit/final/CielFinal';
import aube from '@/components/produit/final/nuages-aube.webp';
import aubeTel from '@/components/produit/final/nuages-aube-tel.webp';
import '@/components/produit/ciel/ciel.css';
import '@/components/produit/final/final.css';

export default function EcrmFinal() {
  return (
    <section className="cl fin" aria-labelledby="ecrm-final-title">
      <div className="fin__cadre">
        {/* Image fixe calculée par la même scène (mer.js) : elle suffit sans WebGL et sans JavaScript. */}
        <picture>
          <source media="(max-width: 760px)" srcSet={aubeTel.src} width={aubeTel.width} height={aubeTel.height} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="fin__image" src={aube.src} width={aube.width} height={aube.height} alt="" loading="lazy" decoding="async" />
        </picture>
        <CielFinal />
        <div className="fin__dedans">
          <h2 className="fin__titre" id="ecrm-final-title">
            <span>{SCENE_FINALE.titreDebut}</span>
            <span><em>{SCENE_FINALE.titreFin}.</em></span>
          </h2>
          <p className="fin__phrase">{SCENE_FINALE.phrase}</p>
          <a href={lienEssai(signupFallback(CRM_API_BASE))} className="cl-btn cl-btn--verre fin__btn">
            {texteEssai(FINAL.button)}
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
