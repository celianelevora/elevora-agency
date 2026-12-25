/**
 * CRM/ERP, la galerie : trois détails d'Elevora CRM, en grand. L'agenda du jour, trois cartes du pipeline, une facture.
 * Repris des vraies captures du compte de démonstration (public/produit/ecrans : planning, pipeline, facture), mais dessinés
 * par la page : une capture agrandie serait floue, ici chaque mot se lit à toutes les tailles. Entreprise et clients inventés.
 */
import type { ReactNode } from 'react';
import { poppinsEcran } from '@/components/produit/ciel/police';
import '@/components/agence/service/ecran-outil.css';

const JOURS = [['Auj.', 20], ['lun.', 21], ['mar.', 22], ['mer.', 23], ['jeu.', 24], ['ven.', 25], ['sam.', 26]] as const;
const TACHES = ['Préparer le métré détaillé du chantier n°\u00a015', 'Préparer le métré détaillé du chantier n°\u00a024', 'Réunion de cadrage avec les Ateliers du Midi'];
const ETAPES = [
  ['Contact pris', '716\u00a0070,00\u00a0€', 'Rénovation énergétique, tranche 9', 'Cabinet Lemoine &\u00a0Associés', '459\u00a0870,00\u00a0€'],
  ['Rencontre programmée', '1\u00a0522\u00a0100,00\u00a0€', 'Extension de l’atelier\u00a010', 'Établissements Fictifs', '120\u00a0000,00\u00a0€'],
  ['Proposition envoyée', '1\u00a0007\u00a0500,50\u00a0€', 'Rénovation énergétique, tranche 11', 'Résidence du\u00a0Parc', '64\u00a0000,00\u00a0€'],
] as const;

function Detail({ nom, description, children }: { nom: string; description: string; children: ReactNode }) {
  return (
    <div className={`eo cr-detail ${poppinsEcran.variable}`} role="img" aria-label={description}>
      <div className={`cr-detail__vue cr-detail--${nom}`} aria-hidden="true">{children}</div>
    </div>
  );
}

export function DetailAgenda({ description }: { description: string }) {
  return (
    <Detail nom="agenda" description={description}>
      <div className="eo-carte cr-jours">{JOURS.map(([j, n]) => <p key={n} className={n === 20 ? 'est-ici' : undefined}>{j}<b>{n}</b></p>)}</div>
      <div className="eo-carte cr-taches">
        <p className="eo-t">Aujourd’hui, dimanche 20 décembre</p>
        {TACHES.map((t) => (
          <div key={t}>
            <svg viewBox="0 0 20 20" fill="none"><path d="m5.5 10.5 3 3 6-6.5" /></svg>
            <p><b>{t}</b><small>Tâche</small></p>
          </div>
        ))}
      </div>
    </Detail>
  );
}

export function DetailPipeline({ description }: { description: string }) {
  return (
    <Detail nom="pipeline" description={description}>
      <p className="cr-detail__titre">Pipeline<small>12 missions ouvertes</small></p>
      <div className="cr-colonnes">
        {ETAPES.map(([etape, montant, mission, client, prix]) => (
          <div key={etape}>
            <p className="cr-etape"><b>{etape}</b><small>{montant}</small></p>
            <div className="eo-carte"><b>{mission}</b><small>{client}</small><strong>{prix}</strong></div>
          </div>
        ))}
      </div>
    </Detail>
  );
}

export function DetailFacture({ description }: { description: string }) {
  return (
    <Detail nom="facture" description={description}>
      <div className="cr-facture__tete">
        <p>Atelier Exemple Conseil</p>
        <p><i>Facture</i><b>N° FA-2026-006</b>Émise le 18/12/2026<br />Échéance le 17/01/2027</p>
      </div>
      <div className="cr-facture__corps">
        <p><small>Client</small><b>Cabinet de kinésithérapie Moreau</b></p>
        <p className="cr-facture__ligne"><span>Atelier de formation<small>1 × 780,00&nbsp;€, TVA 20&nbsp;%</small></span><b>780,00&nbsp;€</b></p>
        <dl>
          <div><dt>Total HT</dt><dd>780,00&nbsp;€</dd></div>
          <div><dt>TVA 20&nbsp;%</dt><dd>156,00&nbsp;€</dd></div>
          <div className="cr-facture__total"><dt>Total TTC</dt><dd>936,00&nbsp;€</dd></div>
        </dl>
      </div>
    </Detail>
  );
}
