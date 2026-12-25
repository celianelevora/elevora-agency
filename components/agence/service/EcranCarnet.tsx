/**
 * Le module en gros plan de la page CRM/ERP : le « Carnet d'atelier » que l'on voit dans le menu du grand écran
 * (EcranOutil.tsx). Une page qu'aucun logiciel tout prêt ne contient : l'ouvrage coté, ses pièces, leur avancement.
 * Même entreprise et même affaire inventées que le grand écran. Dessiné par la page, net à toutes les tailles.
 * Les cotes se tiennent : 5 montants de 90, 3 vitrages de 940 et une porte de 930 font les 4 200 mm de la façade.
 */
import Icone from '@/components/produit/ciel/icones';
import { poppinsEcran } from '@/components/produit/ciel/police';
import './ecran-outil.css';

const PIECES: [nom: string, cotes: string, quantite: number, etat: string, ton: 'pret' | 'cours' | 'faire'][] = [
  ['Montants', '2 400 × 90 × 45', 5, 'Prêts', 'pret'],
  ['Traverses', '940 × 90 × 45', 9, 'Prêtes', 'pret'],
  ['Panneaux bas', '940 × 620 × 19', 3, 'Assemblage', 'cours'],
  ['Corniche', '4 200 × 250 × 60', 1, 'Usinage', 'cours'],
  ['Porte', '2 300 × 925 × 45', 1, 'À débiter', 'faire'],
];
const TOTAL = PIECES.reduce((n, p) => n + p[2], 0);
const PRETES = PIECES.filter((p) => p[4] === 'pret').reduce((n, p) => n + p[2], 0);

/** Bord gauche de chaque montant, en millimètres. */
const MONTANTS = [0, 1030, 2060, 3090, 4110];

export default function EcranCarnet({ description }: { description: string }) {
  return (
    <div className={`eo ec ${poppinsEcran.variable}`} role="img" aria-label={description}>
      <div className="ec__fen" aria-hidden="true">
        <div className="ec-tete">
          <p className="ec-tete__titre">Carnet d’atelier</p>
          <p className="eo-noir"><Icone nom="plus" />Ajouter une pièce</p>
        </div>
        <div className="eo-carte ec-plan">
          <p className="eo-t">Façade de vitrine</p>
          <small>Les Épis Dorés, chêne, finition huilée</small>
          <svg viewBox="-60 -80 4680 3260" fill="none">
            <g className="ec-bois">
              <path d="M0 0h4200v250H0z" />
              {MONTANTS.map((x) => <path key={x} d={`M${x} 250h90v2400h-90z`} />)}
              {MONTANTS.slice(0, 3).map((x) => <path key={x} d={`M${x + 90} 250h940v90h-940zM${x + 90} 1850h940v90h-940zM${x + 90} 2560h940v90h-940z`} />)}
            </g>
            <g className="ec-verre">{MONTANTS.slice(0, 3).map((x) => <path key={x} d={`M${x + 90} 340h940v1510h-940z`} />)}<path d="M3330 560h630v1200h-630z" /></g>
            <g className="ec-trait">
              {MONTANTS.slice(0, 3).map((x) => <path key={x} d={`M${x + 200} 2030h720v440h-720z`} />)}
              <path d="M3185 350h920v2300h-920zM3330 1920h630v560h-630zM4020 1500v220" />
            </g>
            <g className="ec-cote">
              <path d="M0 2860h4200M0 2780v160M4200 2780v160M4400 0v2650M4320 0h160M4320 2650h160" />
              <text x="2100" y="3090" textAnchor="middle">4 200</text>
              <text transform="translate(4590 1325) rotate(-90)" textAnchor="middle">2 650</text>
            </g>
          </svg>
        </div>
        <div className="eo-carte ec-pieces">
          <p className="eo-t">Pièces<span>{PRETES} prêtes sur {TOTAL}</span></p>
          <i className="ec-jauge"><i style={{ width: `${(PRETES / TOTAL) * 100}%` }} /></i>
          {PIECES.map(([nom, cotes, n, etat, ton]) => (
            <p key={nom} className="ec-piece"><b>{nom}<small>{cotes}</small></b><span>× {n}</span><em className={`est-${ton}`}>{etat}</em></p>
          ))}
        </div>
      </div>
    </div>
  );
}
