/**
 * PAGE « SITE VITRINE » (26/12/2026) : la salle du voile. Une lyre se dévoile au fil de la page, comme un site révèle une marque.
 * Cinq images pour sept parties et l'appel final (components/agence/vitrine/), clair et sombre alternent ; le décor est à côté du
 * texte, jamais dessous. Le seul ciel est celui du pied commun. Mots : textes.ts. Rendue par le serveur, sans état.
 */
import Voile from '@/components/agence/vitrine/Voile';
import Reserve from '@/components/agence/vitrine/Reserve';
import Exigences from '@/components/agence/vitrine/Exigences';
import Lumieres from '@/components/agence/vitrine/Lumieres';
import Devoilee from '@/components/agence/vitrine/Devoilee';
import { APPEL, ETAPES, EXIGENCES, OUVERTURE, POUR_QUI, PRIX, QUESTIONS, TECHNOS } from './textes';

export default function VitrineClient() {
  return (
    <div className="li vi">
      <Voile id="site-vitrine" {...OUVERTURE} />
      <Reserve id="pour-qui" {...POUR_QUI} />
      <Exigences id="exigences" {...EXIGENCES} />
      <Lumieres id="etapes" {...ETAPES} technos={{ id: 'technos', ...TECHNOS }} />
      <Devoilee prix={{ id: 'prix', ...PRIX }} questions={{ id: 'questions', ...QUESTIONS }} appel={{ id: 'commencer', ...APPEL }} />
    </div>
  );
}
