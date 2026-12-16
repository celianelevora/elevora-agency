'use client';

import { BlurFade } from '@/components/ui/blur-fade';

export default function Manifesto() {
  return (
    <section className="manifesto-section">
      <div className="lux-bg" aria-hidden="true" />
      <div className="container manifesto-container">
        <BlurFade inView delay={0}>
          <span className="eyebrow">05 — Notre manifeste</span>
        </BlurFade>
        <BlurFade inView delay={0.08}>
          <h2 className="manifesto-title">
            Un métier principal.<br />
            <span className="italic">Des compléments.</span>
          </h2>
        </BlurFade>

        <div className="manifesto-body">
          <BlurFade inView delay={0.12}>
            <p className="manifesto-lead">
              Elevora, c'est une agence basée à Nantes. Elle est née d'une idée
              simple&nbsp;: un prix annoncé d'avance et un interlocuteur qui répond.
              Des outils à la taille de votre équipe.
            </p>
          </BlurFade>

          <div className="manifesto-duo">
            <BlurFade inView delay={0.05}>
              <div className="manifesto-pillar">
                <div className="manifesto-pillar-num">01</div>
                <h3 className="manifesto-pillar-title">Des outils de gestion sur mesure</h3>
                <p>
                  <strong>CRM, facturation, gestion clients, RH, opérations.</strong>{' '}
                  On développe l'outil dont votre entreprise a besoin, sans
                  fonction inutile. Vous décrivez votre métier, on construit l'outil qui vous
                  ressemble.
                </p>
              </div>
            </BlurFade>

            <BlurFade inView delay={0.15}>
              <div className="manifesto-pillar">
                <div className="manifesto-pillar-num">02</div>
                <h3 className="manifesto-pillar-title">Des sites web qui rapportent</h3>
                <p>
                  On conçoit des sites <strong>vitrine, e-commerce, refonte ou
                  landing page</strong> qui font ce pour quoi ils sont faits :
                  amener des clients. Beaux,
                  rapides, lisibles, et surtout pensés pour <strong>convertir
                  vos visiteurs</strong> en demandes concrètes.
                </p>
              </div>
            </BlurFade>
          </div>

          <BlurFade inView delay={0.05}>
            <p className="manifesto-text">
              Notre métier&nbsp;: les outils de gestion. Les sites web et
              l'identité visuelle viennent les compléter.
            </p>
          </BlurFade>

          <BlurFade inView delay={0.05}>
            <p className="manifesto-text">
              Ce qu'on vous promet en retour&nbsp;: vous parlez à un humain
              (Célian, fondateur), un interlocuteur dédié du devis à la mise en
              ligne, et un
              engagement clair sur les délais, le prix et la qualité. Pas de bla-bla.
            </p>
          </BlurFade>

          <BlurFade inView delay={0.05}>
            <div className="manifesto-signature">
              <div className="manifesto-signature-text">
                <span className="manifesto-signature-name">Célian Soulet Lapetina</span>
                <span className="manifesto-signature-role">Fondateur d'Elevora</span>
              </div>
            </div>
          </BlurFade>
        </div>
      </div>
    </section>
  );
}
