/**
 * PAGE « SITE E-COMMERCE » (26/12/2026) : la halle du marchand. Un colis noué d'un ruban framboise va de l'étal à la barque, comme
 * une vente va de la boutique au client. Cinq images pour sept parties et l'appel final (components/agence/boutique/), clair et
 * sombre alternent ; le décor est à côté du texte, jamais dessous. Le seul ciel est celui du pied commun. Mots : textes.ts.
 * Rendue par le serveur, sans état.
 */
import Etal from '@/components/agence/boutique/Etal';
import Devanture from '@/components/agence/boutique/Devanture';
import Comptoir from '@/components/agence/boutique/Comptoir';
import Depart from '@/components/agence/boutique/Depart';
import Quai from '@/components/agence/boutique/Quai';
import { APPEL, CONTROLE, CONVERSION, FONCTIONS, OUVERTURE, POUR_QUI, PRIX, QUESTIONS } from './textes';

export default function EcommerceClient() {
  return (
    <div className="li bo">
      <Etal id="site-ecommerce" {...OUVERTURE} />
      <Devanture profils={{ id: 'pour-qui', ...POUR_QUI }} controle={{ id: 'controle', ...CONTROLE }} />
      <Comptoir id="conversion" {...CONVERSION} />
      <Depart id="fonctions" {...FONCTIONS} />
      <Quai prix={{ id: 'prix', ...PRIX }} questions={{ id: 'questions', ...QUESTIONS }} appel={{ id: 'commencer', ...APPEL }} />
    </div>
  );
}
