/**
 * Elevora CRM — texte de l'abonnement de Bulle (IA5), affiché sous les offres et dans la composition.
 * Bulle n'est pas un module de taille : abonnement à part (offre « Lire et agir »), jamais ajouté au prix
 * d'une composition. Les montants viennent de `grille-v3.ts` (recopiés du SaaS, contrôlés par le test).
 */
import { OFFERS } from './copy';
import { formatEuros } from './format';
import { GRILLE_V3 } from './grille-v3';

const NNBSP = '\u202F';
const milliers = (n: number): string => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, NNBSP);

/** « 400 questions 25 €, 500 questions 28 €, 750 questions 34 €, 1 000 questions 40 € ». */
export function paliersBulle(): string {
  return GRILLE_V3.bulle.paliers.map((p) => `${milliers(p.questions)} questions ${formatEuros(p.mensuelHtCents)}`).join(', ');
}

/** Phrase complète de l'abonnement de Bulle. */
export function texteAbonnementBulle(): string {
  const b = GRILLE_V3.bulle;
  return OFFERS.bulle
    .replace('{prix}', formatEuros(b.mensuelHtCents))
    .replace('{questions}', milliers(b.questionsParMois))
    .replace('{offre}', b.offre)
    .replace('{paliers}', paliersBulle());
}
