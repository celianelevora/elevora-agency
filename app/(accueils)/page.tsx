import '@/components/agence-accueil/agence-accueil.css';
import Metiers from '@/components/agence-accueil/Metiers';
import PourQui from '@/components/agence-accueil/PourQui';
import Preuve from '@/components/agence-accueil/Preuve';
import WhyNow from '@/components/WhyNow';
import ForWho from '@/components/ForWho';
import EngagementsGrid from '@/components/EngagementsGrid';
import Manifesto from '@/components/Manifesto';
import ProjectShowcase from '@/components/ProjectShowcase';
import MethodSteps from '@/components/MethodSteps';
import { FaqsSection } from '@/components/FaqsSection';
import { CinematicFooter } from '@/components/CinematicFooter';
import StructuredData from '@/components/StructuredData';
import { faqSchema, videoSchema, metaPage } from '@/lib/seo';
import type { Metadata } from 'next';
import { DUREE_ESSAI_JOURS, NOM_PRODUIT, QUE_NOM_PRODUIT } from '@/lib/produit';

export const metadata: Metadata = metaPage({
  path: '/',
  title: 'Agence digitale à Nantes — Elevora | CRM/ERP & sites web',
  description:
    'Elevora, agence digitale nantaise. CRM/ERP et outils de gestion sur mesure, complétés par des sites web, pour indépendants et PME. Devis ferme.',
});

export default function HomePage() {
  return (
    <div className="home-with-cinematic-footer">
      <StructuredData
        data={[faqSchema([
          {
            question: 'Combien de temps faut-il pour créer mon site ?',
            answer:
              "Comptez 2 à 4 semaines pour une landing, 4 à 8 semaines pour un site vitrine complet, et 6 à 12 semaines pour un outil de gestion sur mesure. Tout dépend du nombre de pages, des fonctionnalités et de votre réactivité sur les retours. On vous donne un planning précis dès le démarrage.",
          },
          {
            question: 'Est-ce que je pourrai modifier mon site moi-même ?',
            answer:
              "Oui. On vous livre un site que vous pouvez gérer en autonomie, et on vous forme à son utilisation. Pour les modifications plus techniques, on reste disponibles via un accompagnement à la demande, sans engagement.",
          },
          {
            question: 'Combien coûte un CRM/ERP sur mesure ?',
            answer:
              "De 2 000 à 17 500 € HT selon le projet, après un audit de votre besoin.",
          },
          {
            question: `Qu’est-ce ${QUE_NOM_PRODUIT} ?`,
            answer:
              `${NOM_PRODUIT} réunit le suivi de vos clients, vos devis, vos factures et vos relances de paiement. Vous l’essayez gratuitement pendant ${DUREE_ESSAI_JOURS} jours, sans carte bancaire.`,
          },
          {
            question: 'Combien coûte un site avec Elevora ?',
            answer:
              "Nos sites démarrent à 500 € HT pour une landing page, 625 € HT pour un site vitrine et 1 700 € HT pour une boutique en ligne. Les applications sur mesure font l'objet d'un devis. Le tarif final dépend du périmètre — on le cadre ensemble, sans coût caché.",
          },
          {
            question: 'Proposez-vous un paiement en plusieurs fois ?',
            answer:
              "Oui. Par défaut, 30 % à la signature du devis et le solde à la livraison ; le devis peut prévoir un autre échéancier. Pour un site, aucun abonnement imposé.",
          },
          {
            question: 'Que se passe-t-il après la mise en ligne ?',
            answer:
              "On ne disparaît pas une fois le site livré : suivi gratuit pendant 30 jours pour les ajustements et corrections, puis maintenance ou évolutions à la demande, sans engagement.",
          },
          {
            question: 'Travaillez-vous avec des entreprises hors de Nantes ?',
            answer:
              "Bien sûr. On est basés à Nantes mais on accompagne des indépendants et PME partout en France. Tout se gère à distance, avec des points réguliers en visio.",
          },
        ]),
        // VideoObject : la vidéo de la page, pour Search Console (« vidéo non indexée : pas sur une page de
        // lecture »). Celle de l'ancienne ouverture (/hero-intro.mp4) n'est plus sur la page depuis le 23/12/2026.
        videoSchema({
          name: 'Elevora — nos engagements',
          description:
            "Ambiance visuelle de la section « Pourquoi Elevora » : nos engagements d'agence — devis ferme, code propre, accompagnement de A à Z.",
          contentPath: '/eng-video.mp4',
          thumbnailPath: '/eng-fond.webp',
          uploadDate: '2026-07-02T00:00:00+02:00',
        }),
        ]}
      />
      {/* Habillage de fond continu (halos + grille), derrière TOUT le contenu (z-index:-1).
          L'ouverture (la scène à deux univers) vient de app/(accueils)/layout.tsx et précède tout ceci. */}
      <div className="landing-dressing" aria-hidden="true">
        <span className="landing-dressing-grid" />
      </div>

      <div className="ga">
        <div id="constat" data-roman-section data-roman="02" data-roman-title="La preuve"><Preuve /></div>
        <div id="metiers" data-roman-section data-roman="03" data-roman-title="Nos métiers" data-roman-tone="dark"><Metiers /></div>
        <div id="pour-qui" data-roman-section data-roman="04" data-roman-title="Pour qui"><PourQui /></div>
      </div>

      {/* Parties 2+3 — fond gris commun (Le constat + Pour qui) */}
      <div className="lp-group lp-group-intro">
        {/* 02 — Le constat */}
        
        {/* 03 — Pour qui */}
        
      </div>

      {/* 04 — Pourquoi Elevora (engagements) — vidéo brumeuse, transitions fondues */}
      <div id="pourquoi" data-roman-section data-roman="04" data-roman-title="Pourquoi Elevora" className="lp-group-engage"><EngagementsGrid /></div>

      {/* Parties 5+6 — fond commun (Manifeste + Réalisations) */}
      <div className="lp-group lp-group-work">
        {/* Manifeste */}
        <div id="manifeste" data-roman-section data-roman="05" data-roman-title="Manifeste"><Manifesto /></div>
        {/* 06 — Réalisations */}
        <div id="realisations" data-roman-section data-roman="06" data-roman-title="Portfolio" className="sec-warm"><ProjectShowcase /></div>
      </div>

      {/* 07 — Méthode (sombre) */}
      <div id="methode" data-roman-section data-roman="07" data-roman-title="Notre méthode" data-roman-tone="dark" className="sec-night"><MethodSteps /></div>

      {/* 08 — FAQ */}
      <div id="faq" data-roman-section data-roman="08" data-roman-title="FAQ" className="sec-white"><FaqsSection /></div>

      <CinematicFooter />
    </div>
  );
}
