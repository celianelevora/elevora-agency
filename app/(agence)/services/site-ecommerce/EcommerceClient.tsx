/**
 * PAGE « SITE E-COMMERCE » (refaite le 27/12/2026 d'après les retours de Célian) : dès l'accueil, on voit une boutique où l'on achète.
 * Huit pièces, une par écran : le téléphone sous son auvent, l'immeuble du marchand (deux étages), la balance, les six fonctions, le
 * prix et la barque chargée, le guichet des questions, la porte où les colis arrivent. Le décor est à côté du texte ou sous lui, jamais
 * derrière. Le seul ciel est celui du pied commun. Mise en page commune avec « Site vitrine » (vitrine.css, préfixe vi-) ; ce qui est
 * propre à la boutique : components/agence/boutique/. Mots : textes.ts. Rendue par le serveur, sans état.
 */
import Pause from '@/components/agence/rangee/Pause';
import Site from '@/components/agence/vitrine/Site';
import Prix from '@/components/agence/vitrine/Prix';
import Questions from '@/components/agence/vitrine/Questions';
import Appel from '@/components/agence/vitrine/Appel';
import Immeuble from '@/components/agence/boutique/Immeuble';
import Balance from '@/components/agence/boutique/Balance';
import Fonctions from '@/components/agence/boutique/Fonctions';
import { APPEL, CONTROLE, CONVERSION, FONCTIONS, OUVERTURE, POUR_QUI, PRIX, QUESTIONS } from './textes';

export default function EcommerceClient() {
  return (
    <div className="li vi bo">
      <Site id="site-ecommerce" {...OUVERTURE} image="boutique-telephone" classe="bo-telephone" />
      <Immeuble profils={{ id: 'pour-qui', ...POUR_QUI }} controle={{ id: 'controle', ...CONTROLE }} />
      <Balance id="conversion" {...CONVERSION} />
      <Fonctions id="fonctions" {...FONCTIONS} />
      <Prix id="prix" {...PRIX} image="boutique-barque" classe="bo-barque" />
      <Questions id="questions" {...QUESTIONS} image="boutique-guichet" classe="li-sombre bo-guichet" />
      <Appel id="commencer" {...APPEL} image="boutique-porte" classe="bo-porte" />
      <Pause />
    </div>
  );
}
