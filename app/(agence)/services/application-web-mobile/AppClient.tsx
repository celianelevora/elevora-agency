/**
 * PAGE « APPLICATION WEB ET MOBILE » (refaite le 27/12/2026) : le quartier miniature. Une application suit la tournée d'une équipe et,
 * devant elle, le petit quartier de plâtre qu'elle pilote. Huit pièces, une par écran : l'application, trois maisons la nuit, tout ce
 * qui est relié, l'immeuble qui monte en même temps que l'écran, le budget encadré, la tour à quatre étages, les questions, l'icône où
 * l'idée prend racine. Le décor est à côté du texte ou sous lui, jamais derrière ; le seul ciel est celui du pied commun. Mise en page
 * commune avec « Site vitrine » (vitrine.css) ; le reste : components/agence/application/. Mots : textes.ts. Rendue par le serveur, sans état.
 */
import Pause from '@/components/agence/rangee/Pause';
import Vivant from '@/components/agence/rangee/Vivant';
import Link from 'next/link';
import Site from '@/components/agence/vitrine/Site';
import Questions from '@/components/agence/vitrine/Questions';
import Appel from '@/components/agence/vitrine/Appel';
import Colonnes from '@/components/agence/application/Colonnes';
import Relie from '@/components/agence/application/Relie';
import Cadre from '@/components/agence/application/Cadre';
import Tour from '@/components/agence/application/Tour';
import { APPEL, BUDGET, MODULES, OUVERTURE, PARCOURS, POUR_QUI, QUESTIONS, SOCLE } from './textes';

/** Décision du 17/12/2026 : « Sur devis » est remplacé par « Démarrer un projet » ; écrit ici, là où elevora-crm.check.mjs le contrôle. */
const LIEN = <Link href="/demarrer-un-projet" className="cr-lien"><span>Démarrer un projet</span></Link>;

export default function AppClient() {
  return (
    <div className="li vi ap">
      <Site id="application-web-mobile" {...OUVERTURE} image="application-quartier" classe="ap-quartier" vivant={<Vivant scene="application-quartier" />} />
      <Colonnes id="pour-qui" titre={POUR_QUI.titre} colonnes={POUR_QUI.profils} image="application-maisons" classe="ap-maisons" />
      <Relie id="modules" {...MODULES} />
      <Colonnes id="parcours" titre={PARCOURS.titre} colonnes={PARCOURS.etapes} image="application-chantiers" classe="ap-chantiers" suite />
      <Cadre id="budget" {...BUDGET} lien={LIEN} />
      <Tour id="socle" {...SOCLE} />
      <Questions id="questions" {...QUESTIONS} image="application-bulles" classe="ap-bulles" />
      <Appel id="commencer" {...APPEL} image="application-icone" classe="ap-icone" />
      <Pause />
    </div>
  );
}
