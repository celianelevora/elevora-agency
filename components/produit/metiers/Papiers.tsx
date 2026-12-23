/**
 * Les papiers de travail des sept métiers, dessinés en HTML et CSS (aucune image). Tout est à l'échelle de la largeur
 * du papier (unités « cqi ») : le même composant sert de vignette sur la page Métiers et de grand document sur la page
 * d'un métier. Décor : caché aux lecteurs d'écran, les repères sont expliqués à côté. Noms et montants inventés.
 * Une zone <Z n={2}> porte le repère 2 de DONNEES_METIERS[metier].reperes ; `est-lu` y passe le surligneur.
 */
import type { ReactNode } from 'react';
import { formatEuros } from '@/lib/elevora-crm/format';

function Z({ n, children, className = '' }: { n: number; children: ReactNode; className?: string }) {
  return <div className={`pa-z ${className}`.trim()} data-z={n}>{children}<b className="pa-n">{n}</b></div>;
}
const M = ({ children }: { children: ReactNode }) => <em className="pa-main">{children}</em>;

function Batiment() {
  const lots = [['Gros œuvre', 100], ['Charpente', 100], ['Couverture', 40], ['Menuiseries', 0]] as const;
  return (
    <>
      <i className="pa-pince" />
      <p className="pa-t"><b>Fiche de chantier</b><small>N° 27-014</small></p>
      <p className="pa-l"><span>Client</span><M>Mme Courtil, extension</M></p>
      <Z n={1} className="pa-lots">{lots.map(([nom, v]) => <p key={nom}><span>{nom}</span><i><u style={{ width: `${v}%` }} /></i><M>{v === 100 ? 'fini' : v === 0 ? 'à venir' : 'en cours'}</M></p>)}</Z>
      <Z n={2}><p className="pa-l pa-l--note"><span>Mardi</span><M>pluie, on ne monte pas. Couverture jeudi ?</M></p></Z>
      <Z n={3}><p className="pa-l"><span>Situation n° 2</span><M>{formatEuros(1240000)}</M></p></Z>
      <Z n={4}><p className="pa-l"><span>Retenue de garantie</span><M>à libérer en juin</M></p></Z>
    </>
  );
}

function Entretien() {
  const mois = ['M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N'];
  const lignes = [['Tonte', '111111110'], ['Haies', '000100010'], ['Feuilles', '000000011']] as const;
  return (
    <>
      <i className="pa-trous" />
      <p className="pa-t"><b>Carnet de passages</b><small>M. Delcroze</small></p>
      <Z n={1} className="pa-mois">
        <p><span />{mois.map((m, i) => <small key={i}>{m}</small>)}</p>
        {lignes.map(([nom, v]) => <p key={nom}><span>{nom}</span>{v.split('').map((x, i) => <i key={i}>{x === '1' && <svg viewBox="0 0 20 20"><path d="M3 11c2 2 3 4 4 6C9 11 12 6 18 2" /></svg>}</i>)}</p>)}
      </Z>
      <Z n={2}><p className="pa-l pa-l--note"><span>12 mai</span><M>haie du fond trop haute, à proposer en plus</M></p></Z>
      <Z n={3}><p className="pa-l"><span>Contrat</span><M>revoir le prix en janvier</M></p></Z>
      <Z n={4}><p className="pa-l"><span>Attestation</span><M>à envoyer !</M></p></Z>
    </>
  );
}

function Immobilier() {
  const biens = [['0214', 'Maison, 118 m²', 'Lestrade'], ['0215', 'Appartement, T3', 'Aubanel'], ['0216', 'Terrain, 640 m²', 'Ferrand']];
  return (
    <>
      <p className="pa-t"><b>Registre des mandats</b><small>Page 18</small></p>
      <div className="pa-reg">
        <Z n={1} className="pa-reg__n">{biens.map((b) => <M key={b[0]}>{b[0]}</M>)}</Z>
        <div>{biens.map((b) => <p key={b[0]}><b>{b[1]}</b><M>{b[2]}</M></p>)}</div>
      </div>
      <Z n={2}><p className="pa-l"><span>0215</span><M><s>{formatEuros(24900000)}</s> {formatEuros(23900000)}</M></p></Z>
      <Z n={3}><p className="pa-l pa-l--note"><span>Samedi</span><M>11 h les Garnier, 14 h M. Osei. Rappeler l’autre couple</M></p></Z>
      <Z n={4}><p className="pa-l"><span>0214</span><M>compromis le 12, prêt en attente</M></p></Z>
    </>
  );
}

function Camping() {
  const lieux = [['Pin 1', [[0, 4, 'a', 'Oberlin']]], ['Pin 2', [[1, 3, 'b', 'Sorel'], [5, 2, 'c', '']]], ['Mobil 7', [[0, 3, 'b', 'Haas'], [4, 3, 'a', 'Rivet']]], ['Mobil 8', [[2, 5, 'a', 'Club Sentier']]]] as const;
  return (
    <>
      <p className="pa-t"><b>Semaine 28</b><small>Emplacements</small></p>
      <Z n={1} className="pa-plan">
        <p><span />{['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((j, i) => <small key={i}>{j}</small>)}</p>
        {lieux.map(([nom, sejours]) => <p key={nom}><span>{nom}</span><i>{sejours.map(([d, n, ton, qui]) => <u key={d} className={`pa-s--${ton}`} style={{ left: `${(d / 7) * 100}%`, width: `calc(${(n / 7) * 100}% - 0.3em)` }}>{qui}</u>)}</i></p>)}
      </Z>
      <Z n={2}><p className="pa-l"><span>Rivet</span><M>solde à recevoir avant vendredi</M></p></Z>
      <Z n={3}><p className="pa-l"><span>Mobil 7</span><M>ménage entre 10 h et 15 h</M></p></Z>
      <Z n={4}><p className="pa-l"><span>Nuitées</span><M>46, taxe à compter</M></p></Z>
    </>
  );
}

function Traiteur() {
  return (
    <>
      <p className="pa-orne"><small>Fiche de réception</small><b>Sarah et Thomas</b></p>
      <Z n={1}><p className="pa-l"><span>Samedi 19 juin</span><M>Domaine de Vaussière, confirmé</M></p></Z>
      <Z n={2} className="pa-invites"><p><span>Invités</span><M><s>120</s> 134</M></p></Z>
      <Z n={3}><p className="pa-l pa-l--note"><span>Attention</span><M>2 sans gluten, 1 allergie aux noix, table 6</M></p></Z>
      <Z n={4}><p className="pa-l"><span>Cuisine</span><M>1 072 pièces, 9 serveurs ?</M></p></Z>
    </>
  );
}

function Juridique() {
  const pieces = [['Bail signé', 1], ['État des lieux', 1], ['Courrier du bailleur', 0]] as const;
  return (
    <>
      <p className="pa-t"><b>Ormont c. bailleur</b><small>Dossier 27-031</small></p>
      <Z n={1} className="pa-pieces">{pieces.map(([nom, la]) => <p key={nom}><i className={la ? 'est-la' : ''}>{la ? <svg viewBox="0 0 20 20"><path d="M3 11c2 2 3 4 4 6C9 11 12 6 18 2" /></svg> : null}</i><span>{nom}</span>{!la && <M>manque, avant le 14</M>}</p>)}</Z>
      <Z n={2}><p className="pa-l"><span>Jeudi</span><M>téléphone, 20 min</M></p></Z>
      <Z n={3} className="pa-tampon"><strong>Confidentiel</strong></Z>
      <Z n={4}><p className="pa-l"><span>Partie adverse</span><M>SCI Tournelle, déjà vue ?</M></p></Z>
    </>
  );
}

function Commerce() {
  return (
    <>
      <p className="pa-t"><b>Commandes</b><small>N° 0482</small></p>
      <Z n={1} className="pa-cmd"><p><span>Garcia, 2 tartes</span><M>retirée</M></p><p><span>Benali, 12 éclairs</span><M>prête</M></p></Z>
      <Z n={2}><p className="pa-l pa-l--note"><span>Lemoine</span><M>gâteau 20 parts, « Joyeux 40 ans », acompte reçu</M></p></Z>
      <Z n={3}><p className="pa-l"><span>Samedi 11 h</span><M>5 retraits, c’est plein</M></p></Z>
      <Z n={4}><p className="pa-l"><span>Boîtes 24 cm</span><M>reste 3</M></p></Z>
    </>
  );
}

const PAPIERS: Record<string, () => ReactNode> = {
  'batiment': Batiment, 'entretien': Entretien, 'immobilier': Immobilier, 'camping-hebergement': Camping,
  'traiteur-reception': Traiteur, 'dossiers-juridique': Juridique, 'commerce': Commerce,
};

export default function Papier({ metier, vignette = false }: { metier: string; vignette?: boolean }) {
  const Corps = PAPIERS[metier];
  return (
    <div className={`pa pa--${metier}${vignette ? ' pa--vignette' : ''}`} aria-hidden="true">
      <div className="pa__f"><Corps /></div>
    </div>
  );
}
