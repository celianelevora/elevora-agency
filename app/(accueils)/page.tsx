import '@/components/agence-accueil/agence-accueil.css';
import Engagements from '@/components/agence-accueil/Engagements';
import Methode from '@/components/agence-accueil/Methode';
import Metiers from '@/components/agence-accueil/Metiers';
import PourQui from '@/components/agence-accueil/PourQui';
import Preuve from '@/components/agence-accueil/Preuve';
import Questions from '@/components/agence-accueil/Questions';
import { QUESTIONS } from '@/components/agence-accueil/donnees';
import Socle from '@/components/agence-accueil/Socle';
import StructuredData from '@/components/StructuredData';
import { faqSchema, videoSchema, metaPage } from '@/lib/seo';
import type { Metadata } from 'next';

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
        data={[faqSchema(QUESTIONS),
        // VideoObject : la vidéo de la page, pour Search Console (« vidéo non indexée : pas sur une page de
        // lecture »). Celle de l'ancienne ouverture (/hero-intro.mp4) n'est plus sur la page depuis le 23/12/2026.
        videoSchema({
          name: 'La statue vivante d’Elevora',
          description:
            'Une statue de marbre qui cligne des yeux, éclairée de rose et de bleu : la vidéo de la partie « Nous ne travaillons pas avec tout le monde » de l’accueil d’Elevora.',
          contentPath: '/agence/statue-vivante.mp4',
          thumbnailPath: '/agence/statue-vivante.webp',
          uploadDate: '2026-12-24T00:00:00+01:00',
        }),
        ]}
      />
      {/* L'ouverture (la scène à deux univers) vient de app/(accueils)/layout.tsx et précède tout ceci. */}
      <div className="ga">
        <div id="constat" data-roman-section data-roman="02" data-roman-title="La preuve"><Preuve /></div>
        <div id="metiers" data-roman-section data-roman="03" data-roman-title="Nos métiers" data-roman-tone="dark"><Metiers /></div>
        <div id="pour-qui" data-roman-section data-roman="04" data-roman-title="Pour qui"><PourQui /></div>
        <div id="methode" data-roman-section data-roman="05" data-roman-title="Notre méthode" data-roman-tone="dark"><Methode /></div>
        <div id="pourquoi" data-roman-section data-roman="06" data-roman-title="Pourquoi Elevora"><Engagements /></div>
        <div id="faq" data-roman-section data-roman="07" data-roman-title="Questions"><Questions /></div>
        <div data-roman-section data-roman="08" data-roman-title="Votre projet" data-roman-tone="dark"><Socle /></div>
      </div>
    </div>
  );
}
