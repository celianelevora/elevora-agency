/**
 * Le grand visuel de la page CRM/ERP : l'outil d'un atelier, son menu à lui, et la même journée sur le téléphone.
 * Mêmes données fictives, mêmes icônes, même police et mêmes couleurs que les écrans du logiciel (lib/produit-demo.ts,
 * lib/produit-journee.ts). Dessiné par la page, à la taille exacte du cadre : net partout, visible dès l'arrivée, sans
 * script. Le menu reprend les six familles de modules citées plus bas dans la page.
 */
import Icone, { type NomIcone } from '@/components/produit/ciel/icones';
import { poppinsEcran } from '@/components/produit/ciel/police';
import { formatEuros } from '@/lib/elevora-crm/format';
import { DEMO } from '@/lib/produit-demo';
import { JOUR } from '@/lib/produit-journee';
import './ecran-outil.css';

const MENU: { groupe: string; couleur: string; liens: [NomIcone, string][] }[] = [
  { groupe: 'Clients', couleur: '#5cc9a7', liens: [['gens', 'Fiches clients'], ['courbe', 'Pipeline']] },
  { groupe: 'Facturation', couleur: '#d3b0e8', liens: [['signe', 'Devis'], ['facture', 'Factures']] },
  { groupe: 'Équipe', couleur: '#f0b98a', liens: [['equipe', 'Congés'], ['entree', 'Notes de frais']] },
  { groupe: 'Terrain', couleur: '#8fb0ea', liens: [['agenda', 'Planning'], ['coche', 'Chantiers']] },
  { groupe: 'Extranet', couleur: '#8fd3e0', liens: [['cadenas', 'Espace client']] },
  { groupe: 'Votre métier', couleur: '#ef8fb0', liens: [['etincelle', 'Carnet d’atelier']] },
];

/** L'année de la vue d'ensemble, en milliers d'euros : facturé 142, encaissé 128,38. */
const MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
const FACTURE = [8, 9.5, 11, 12.5, 11.5, 13.5, 12, 7, 13, 14, 15.5, 14.5];
const ENCAISSE = [8, 9.5, 10.6, 12, 11.2, 12.4, 11.6, 6.8, 11.9, 12.3, 12.4, 9.68];
const CHIFFRES: [string, number, string?][] = [['Facturé TTC', 14200000], ['Encaissé', 12838000, 'vert'], ['Impayé', 1362000], ['Dont en retard', 292000, 'rouge']];

const PASSAGES = [
  { heure: '9 h', quoi: 'Pose', objet: 'Façade de vitrine', client: 'Les Épis Dorés', qui: 'TM' },
  { heure: '14 h', quoi: 'Métré', objet: 'Agencement de la boutique', client: 'Librairie Orvaline', qui: 'TM' },
  { heure: '16 h 30', quoi: 'Visite', objet: 'Comptoir et rayonnages', client: 'Pharmacie Castelune', qui: 'CV' },
];

const ESPACE = [
  ['Nadia Courtil', 'a signé le devis de la façade.', 'Il y a 12 minutes'],
  ['Marc Ollivier', 'a téléchargé sa facture.', 'Hier'],
  ['Inès Berthou', 'a déposé ses plans.', 'Lundi'],
];

export default function EcranOutil({ description }: { description: string }) {
  return (
    <div className={`eo ${poppinsEcran.variable}`} role="img" aria-label={description}>
      <div className="eo__scene">
        <div className="eo__fen" aria-hidden="true">
          <div className="eo-barre">
            <p className="eo-barre__soc">{DEMO.societe}</p>
            <p className="eo-lien est-ici"><Icone nom="grille" />Vue d’ensemble</p>
            {MENU.map((g) => (
              <div key={g.groupe}>
                <p className="eo-barre__grp"><i style={{ background: g.couleur }} />{g.groupe}</p>
                {g.liens.map(([icone, nom]) => <p key={nom} className="eo-lien"><Icone nom={icone} />{nom}</p>)}
              </div>
            ))}
          </div>
          <div className="eo-corps">
            <div className="eo-tete">
              <p className="eo-tete__titre">Vue d’ensemble</p>
              <p className="eo-cherche"><Icone nom="loupe" />Rechercher un client, un devis…</p>
              <p className="eo-noir"><Icone nom="plus" />Nouveau client</p>
              <i className="eo-av">CV</i>
            </div>
            <div className="eo-chiffres">
              {CHIFFRES.map(([nom, c, ton]) => <p key={nom} className="eo-carte"><span>{nom}</span><b className={ton && `eo-${ton}`}>{formatEuros(c)}</b></p>)}
            </div>
            <div className="eo-carte eo-graphe">
              <p className="eo-t">Facturé et encaissé, 2026<span><i />Facturé<i />Encaissé</span></p>
              <div className="eo-barres">
                {MOIS.map((m, i) => (
                  <div key={m}><span><i style={{ height: `${FACTURE[i] * 6}%` }} /><i style={{ height: `${ENCAISSE[i] * 6}%` }} /></span><small>{m}</small></div>
                ))}
              </div>
            </div>
            <div className="eo-cote">
              <div className="eo-carte">
                <p className="eo-t">Aujourd’hui</p>
                {PASSAGES.map((p) => <p key={p.heure} className="eo-rdv"><b>{p.heure}</b><span><b>{p.quoi}</b><small>{p.client}</small></span><i className="eo-av">{p.qui}</i></p>)}
              </div>
              <div className="eo-carte eo-espace">
                <p className="eo-t">Espace client</p>
                {ESPACE.map(([qui, quoi, quand]) => <p key={qui}><b>{qui}</b> {quoi}<small>{quand}</small></p>)}
              </div>
            </div>
            <div className="eo-pipe">
              {JOUR.affaires.map((c) => (
                <div key={c.etape}>
                  <p>{c.etape}</p>
                  {c.cartes.map(([client, objet, montant, proba]) => (
                    <div key={client} className={`eo-carte${proba === 100 ? ' est-gagnee' : ''}`}>
                      <b>{client}</b><small>{objet}</small><strong>{formatEuros(montant)}</strong>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="eo__tel" aria-hidden="true">
          <div className="eo-tel__ecran">
            <p className="eo-tel__date">Mercredi 20 janvier</p>
            <p className="eo-tel__titre">Ma journée</p>
            {PASSAGES.slice(0, 2).map((p, i) => (
              <div key={p.heure} className={`eo-tel__carte${i ? '' : ' est-ici'}`}>
                <p><b>{p.heure}</b>{p.quoi}</p>
                <strong>{p.client}</strong>
                <small>{p.objet}</small>
                {!i && <span>Commencer</span>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
