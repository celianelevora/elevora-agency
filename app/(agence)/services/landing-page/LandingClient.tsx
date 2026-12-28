/**
 * PAGE « LANDING PAGE » (refaite le 27/12/2026) : la page déroulée et son bouton. Une seule longue feuille descend jusqu'à un seul vrai
 * bouton framboise, que l'on retrouve de pièce en pièce. Huit pièces, une par écran : la feuille et le téléphone, le poteau aux huit
 * directions face au bouton éclairé, la page en quatre étages, quatre moments et leurs quatre pages, le calendrier, les versions A et B,
 * les visites qui deviennent des clients, le geste. Le décor est à côté du texte ou sous lui, jamais derrière ; le seul ciel est celui
 * du pied commun. Mise en page commune avec « Site vitrine » (vitrine.css) ; le reste : components/agence/landing/. Mots : textes.ts.
 * Rendue par le serveur, sans état.
 */
import Pause from '@/components/agence/rangee/Pause';
import Vivant from '@/components/agence/rangee/Vivant';
import Site from '@/components/agence/vitrine/Site';
import Prix from '@/components/agence/vitrine/Prix';
import Questions from '@/components/agence/vitrine/Questions';
import Appel from '@/components/agence/vitrine/Appel';
import Colonnes from '@/components/agence/application/Colonnes';
import Idee from '@/components/agence/landing/Idee';
import Etages from '@/components/agence/landing/Etages';
import { APPEL, DELAI, ETAGES, MOMENTS, OUVERTURE, PRINCIPE, PRIX, QUESTIONS } from './textes';

export default function LandingClient() {
  return (
    <div className="li vi la">
      <Site id="landing-page" {...OUVERTURE} image="landing-deroulee" classe="la-deroulee" vivant={<Vivant scene="landing-deroulee" />} />
      <Idee id="principe" {...PRINCIPE} image="landing-carrefour" classe="li-sombre la-carrefour" />
      <Etages id="etages" {...ETAGES} />
      <Colonnes id="moments" titre={MOMENTS.titre} colonnes={MOMENTS.moments} image="landing-moments" classe="la-moments" />
      <Idee id="delai" {...DELAI} image="landing-calendrier" classe="la-calendrier" />
      <Prix id="prix" {...PRIX} image="landing-versions" classe="li-sombre la-versions" />
      <Questions id="questions" {...QUESTIONS} image="landing-entonnoir" classe="la-entonnoir" />
      <Appel id="commencer" {...APPEL} image="landing-geste" classe="la-geste" />
      <Pause />
    </div>
  );
}
