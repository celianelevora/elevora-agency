/**
 * Le module en gros plan de la page CRM/ERP : le « Carnet d'atelier » que l'on voit dans le menu du grand écran
 * (EcranOutil.tsx). Une page qu'aucun logiciel tout prêt ne contient. Refait le 26/12/2026 (retour de Célian : plus détaillé,
 * plus clair) : on doit comprendre en trois secondes le métier, le chantier, qui fait quoi, pour quand et ce qui manque.
 * Même entreprise, même affaire et mêmes dates inventées que le grand écran et le logiciel (lib/produit-journee.ts : pose le
 * lundi 18). Dessiné par la page, net à toutes les tailles.
 * Les cotes se tiennent : 5 montants de 90, 3 vitrages de 940 et une porte de 930 font les 4 200 mm de la façade.
 */
import Icone from '@/components/produit/ciel/icones';
import { poppinsEcran } from '@/components/produit/ciel/police';
import { DEMO } from '@/lib/produit-demo';
import './ecran-outil.css';

type Ton = 'pret' | 'cours' | 'faire';
const PIECES: { nom: string; cotes: string; n: number; qui: string; pour: string; etat: string; ton: Ton }[] = [
  { nom: 'Montants', cotes: '2 400 × 90 × 45', n: 5, qui: 'Théo', pour: 'lun. 11', etat: 'Prêts', ton: 'pret' },
  { nom: 'Traverses', cotes: '940 × 90 × 45', n: 9, qui: 'Théo', pour: 'mar. 12', etat: 'Prêtes', ton: 'pret' },
  { nom: 'Panneaux bas', cotes: '940 × 620 × 19', n: 3, qui: 'Camille', pour: 'mer. 13', etat: 'Assemblage', ton: 'cours' },
  { nom: 'Corniche', cotes: '4 200 × 250 × 60', n: 1, qui: 'Camille', pour: 'jeu. 14', etat: 'Usinage', ton: 'cours' },
  { nom: 'Porte', cotes: '2 300 × 925 × 45', n: 1, qui: 'Lina', pour: 'ven. 15', etat: 'À débiter', ton: 'faire' },
];
const TOTAL = PIECES.reduce((n, p) => n + p.n, 0);
const PRETES = PIECES.filter((p) => p.ton === 'pret').reduce((n, p) => n + p.n, 0);
const MANQUE: { quoi: string; suite: string; presse?: boolean }[] = [
  { quoi: '3 vitrages, 1 510 × 940', suite: 'Commandés, livrés jeudi 14' },
  { quoi: '4 charnières laiton', suite: 'À commander aujourd’hui', presse: true },
];

/** Bord gauche de chaque montant, en millimètres. */
const MONTANTS = [0, 1030, 2060, 3090, 4110];

export default function EcranCarnet({ description }: { description: string }) {
  return (
    <div className={`eo ec ${poppinsEcran.variable}`} role="img" aria-label={description}>
      <div className="ec__fen" aria-hidden="true">
        <div className="ec-tete">
          <p className="ec-tete__titre">Carnet d’atelier<small>{DEMO.societe}, menuiserie</small></p>
          <p className="ec-tete__jour">Mardi 12 janvier</p>
        </div>

        <div className="eo-carte ec-plan">
          <p className="ec-chantier">Façade de vitrine<small>Boulangerie Les Épis Dorés, chêne huilé</small></p>
          <svg viewBox="-60 -40 4680 3190" fill="none">
            <g className="ec-bois">
              <path d="M0 0h4200v250H0z" />
              {MONTANTS.map((x) => <path key={x} d={`M${x} 250h90v2400h-90z`} />)}
              {MONTANTS.slice(0, 3).map((x) => <path key={x} d={`M${x + 90} 250h940v90h-940zM${x + 90} 1850h940v90h-940zM${x + 90} 2560h940v90h-940z`} />)}
            </g>
            {/* ce qui manque encore : les vitrages, en pointillé */}
            <g className="ec-verre">{MONTANTS.slice(0, 3).map((x) => <path key={x} d={`M${x + 90} 340h940v1510h-940z`} />)}</g>
            <g className="ec-trait">
              {MONTANTS.slice(0, 3).map((x) => <path key={x} d={`M${x + 200} 2030h720v440h-720z`} />)}
              <path d="M3185 350h920v2300h-920zM3330 560h630v1200h-630zM3330 1920h630v560h-630zM4020 1500v220" />
            </g>
            <g className="ec-cote">
              <path d="M0 2830h4200M0 2750v160M4200 2750v160M4400 0v2650M4320 0h160M4320 2650h160" />
              <text x="2100" y="3070" textAnchor="middle">4 200</text>
              <text transform="translate(4590 1325) rotate(-90)" textAnchor="middle">2 650</text>
            </g>
          </svg>
          <p className="ec-pose"><Icone nom="agenda" /><span>Pose <b>lundi 18 janvier, 9 h</b></span></p>
        </div>

        <div className="eo-carte ec-pieces">
          <p className="eo-t">Qui fait quoi, pour quand<span>{PRETES} pièces prêtes sur {TOTAL}</span></p>
          <i className="ec-jauge"><i style={{ width: `${(PRETES / TOTAL) * 100}%` }} /></i>
          {PIECES.map((p) => (
            <p key={p.nom} className="ec-piece">
              <b>{p.n > 1 && `${p.n} `}{p.n > 1 ? p.nom.toLowerCase() : p.nom}<small>{p.cotes}</small></b>
              <span className="ec-qui"><i>{p.qui[0]}</i>{p.qui}</span>
              <span className="ec-pour">{p.pour}</span>
              <em className={`est-${p.ton}`}>{p.etat}</em>
            </p>
          ))}
        </div>

        <div className="eo-carte ec-manque">
          <p className="eo-t">Il manque</p>
          {MANQUE.map((m) => <p key={m.quoi} className={m.presse ? 'est-presse' : undefined}><b>{m.quoi}</b><span>{m.suite}</span></p>)}
        </div>
      </div>
    </div>
  );
}
