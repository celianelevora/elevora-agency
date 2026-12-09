/**
 * En-tête de la page Elevora CRM (livret 1.2) : le seul h1 de la page.
 * Mêmes apparitions que le héros du site (BlurFade).
 */
import { BlurFade } from '@/components/ui/blur-fade';
import { HERO } from '@/lib/elevora-crm/copy';
import { CRM_API_BASE } from '@/lib/elevora-crm/api';
import { signupFallback } from '@/lib/elevora-crm/links';

export default function EcrmHero() {
  return (
    <section className="ecrm-hero">
      <div className="container ecrm-hero__inner">
        <BlurFade delay={0} yOffset={8} duration={0.5}>
          <span className="eyebrow">{HERO.eyebrow}</span>
        </BlurFade>
        <BlurFade delay={0.06} yOffset={10} blur="8px" duration={0.6}>
          <h1 className="ecrm-h1">
            {HERO.titleStart}<span className="italic">{HERO.titleEnd}</span>
          </h1>
        </BlurFade>
        <BlurFade delay={0.16} yOffset={8} duration={0.6}>
          <p className="lead ecrm-hero__lead">{HERO.subtitle}</p>
        </BlurFade>
        <BlurFade delay={0.26} yOffset={8} duration={0.6}>
          <div className="ecrm-hero__cta">
            <a href={signupFallback(CRM_API_BASE)} className="ecrm-btn ecrm-btn--pink ecrm-btn--lg">
              <span className="ecrm-btn__label">{HERO.button}</span>
              <svg className="ecrm-btn__arrow" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </a>
            <a href="#offres" className="cta-secondary ecrm-hero__secondary">
              {HERO.secondary}
            </a>
          </div>
          <p className="ecrm-hero__below">{HERO.belowButton}</p>
        </BlurFade>
      </div>
    </section>
  );
}
