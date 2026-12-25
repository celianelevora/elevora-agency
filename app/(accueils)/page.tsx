import '@/components/agence-accueil/agence-accueil.css';
import Engagements from '@/components/agence-accueil/Engagements';
import Methode from '@/components/agence-accueil/Methode';
import Metiers from '@/components/agence-accueil/Metiers';
import PourQui from '@/components/agence-accueil/PourQui';
import Preuve from '@/components/agence-accueil/Preuve';
import Questions from '@/components/agence-accueil/Questions';
import { QUESTIONS } from '@/components/agence-accueil/donnees';
import FinAgence from '@/components/agence/FinAgence';
import StructuredData from '@/components/StructuredData';
import { faqSchema, metaPage } from '@/lib/seo';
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
        data={[faqSchema(QUESTIONS)]}
      />
      {/* L'ouverture (la scène à deux univers) vient de app/(accueils)/layout.tsx et précède tout ceci. */}
      <div className="ga">
        <div id="constat" data-roman-section data-roman="02" data-roman-title="La preuve"><Preuve /></div>
        <div id="metiers" data-roman-section data-roman="03" data-roman-title="Nos métiers" data-roman-tone="dark"><Metiers /></div>
        <div id="pour-qui" data-roman-section data-roman="04" data-roman-title="Pour qui"><PourQui /></div>
        <div id="methode" data-roman-section data-roman="05" data-roman-title="Notre méthode" data-roman-tone="dark"><Methode /></div>
        <div id="pourquoi" data-roman-tone="dark" data-roman-section data-roman="06" data-roman-title="Pourquoi Elevora"><Engagements /></div>
        <div id="faq" data-roman-section data-roman="07" data-roman-title="Questions"><Questions /></div>
      </div>
      <div data-roman-section data-roman="08" data-roman-title="Votre projet" data-roman-tone="dark"><FinAgence id="projet" /></div>
    </div>
  );
}
