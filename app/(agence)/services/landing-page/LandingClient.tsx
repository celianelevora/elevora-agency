/**
 * PAGE « LANDING PAGE » (26/12/2026) : la fontaine. Un seul filet d'eau descend toute la page, au même endroit de l'écran, comme une
 * landing page mène à un seul geste. Six images pour sept parties et l'appel final (components/agence/fontaine/), sombre et clair
 * alternent ; le décor est à côté du texte, jamais dessous. Le seul ciel est celui du pied commun. Mots : textes.ts.
 * Rendue par le serveur, sans état.
 */
import Source from '@/components/agence/fontaine/Source';
import Goutte from '@/components/agence/fontaine/Goutte';
import Cascade from '@/components/agence/fontaine/Cascade';
import Becs from '@/components/agence/fontaine/Becs';
import Clepsydre from '@/components/agence/fontaine/Clepsydre';
import Bassin from '@/components/agence/fontaine/Bassin';
import { APPEL, DELAI, ETAGES, MOMENTS, OUVERTURE, PRINCIPE, PRIX, QUESTIONS } from './textes';

export default function LandingClient() {
  return (
    <div className="li fo">
      <Source id="landing-page" {...OUVERTURE} />
      <Goutte id="principe" {...PRINCIPE} />
      <Cascade id="etages" {...ETAGES} />
      <Becs id="moments" {...MOMENTS} />
      <Clepsydre id="delai" {...DELAI} />
      <Bassin prix={{ id: 'prix', ...PRIX }} questions={{ id: 'questions', ...QUESTIONS }} appel={{ id: 'commencer', ...APPEL }} />
    </div>
  );
}
