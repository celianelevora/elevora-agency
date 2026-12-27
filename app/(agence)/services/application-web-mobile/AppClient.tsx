/**
 * PAGE « APPLICATION WEB ET MOBILE » (26/12/2026) : l'observatoire. Une sphère armillaire de laiton suit le projet : tracée sur
 * l'ardoise, mise en pièces, réglée sur la ligne du soleil, posée sur son socle. Six images pour sept parties et l'appel final
 * (components/agence/observatoire/), clair et nuit alternent ; le décor est à côté du texte, jamais dessous. Le seul ciel est celui du
 * pied commun. Mots : textes.ts. Rendue par le serveur, sans état.
 */
import Link from 'next/link';
import Sphere from '@/components/agence/observatoire/Sphere';
import Trace from '@/components/agence/observatoire/Trace';
import Anneaux from '@/components/agence/observatoire/Anneaux';
import Meridienne from '@/components/agence/observatoire/Meridienne';
import Assises from '@/components/agence/observatoire/Assises';
import Soir from '@/components/agence/observatoire/Soir';
import { APPEL, BUDGET, MODULES, OUVERTURE, PARCOURS, POUR_QUI, QUESTIONS, SOCLE } from './textes';

/** Décision du 17/12/2026 : « Sur devis » est remplacé par « Démarrer un projet » ; écrit ici, là où elevora-crm.check.mjs le contrôle. */
const LIEN = <Link href="/demarrer-un-projet" className="cr-lien"><span>Démarrer un projet</span></Link>;

export default function AppClient() {
  return (
    <div className="li ob">
      <Sphere id="application-web-mobile" {...OUVERTURE} />
      <Trace id="pour-qui" {...POUR_QUI} />
      <Anneaux id="modules" {...MODULES} />
      <Meridienne id="parcours" {...PARCOURS} />
      <Assises budget={{ id: 'budget', ...BUDGET, lien: LIEN }} socle={{ id: 'socle', ...SOCLE }} />
      <Soir questions={{ id: 'questions', ...QUESTIONS }} appel={{ id: 'commencer', ...APPEL }} />
    </div>
  );
}
