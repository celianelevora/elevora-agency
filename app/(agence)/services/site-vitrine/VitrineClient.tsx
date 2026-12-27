/**
 * PAGE « SITE VITRINE » (refaite le 27/12/2026 d'après les retours de Célian) : un site sort du voile, puis on voit pour qui, avec quelles
 * exigences, en quatre étapes, sur quel socle, à quel prix. Huit pièces, une par écran (components/agence/vitrine/) ; le décor est à côté
 * du texte ou sous lui, jamais derrière. Le seul ciel est celui du pied commun. Mots : textes.ts. Rendue par le serveur, sans état.
 */
import Pause from '@/components/agence/rangee/Pause';
import Site from '@/components/agence/vitrine/Site';
import Metiers from '@/components/agence/vitrine/Metiers';
import Exigences from '@/components/agence/vitrine/Exigences';
import Etapes from '@/components/agence/vitrine/Etapes';
import Socle from '@/components/agence/vitrine/Socle';
import Prix from '@/components/agence/vitrine/Prix';
import Questions from '@/components/agence/vitrine/Questions';
import Appel from '@/components/agence/vitrine/Appel';
import { APPEL, ETAPES, EXIGENCES, OUVERTURE, POUR_QUI, PRIX, QUESTIONS, TECHNOS } from './textes';

export default function VitrineClient() {
  return (
    <div className="li vi">
      <Site id="site-vitrine" {...OUVERTURE} />
      <Metiers id="pour-qui" {...POUR_QUI} />
      <Exigences id="exigences" {...EXIGENCES} />
      <Etapes id="etapes" {...ETAPES} />
      <Socle id="technos" {...TECHNOS} />
      <Prix id="prix" {...PRIX} />
      <Questions id="questions" {...QUESTIONS} image="vitrine-reponses" classe="vi-reponses" />
      <Appel id="commencer" {...APPEL} image="vitrine-chantier" classe="vi-chantier" />
      <Pause />
    </div>
  );
}
