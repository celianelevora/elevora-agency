/**
 * Les huit écrans de la journée (page Modules) : de vrais éléments de page, dans leur état final. Sans script, tout
 * est lisible ; avec, Journee.tsx joue chaque écran une fois. Repères d'animation : data-a (apparaît), data-b (barre
 * qui monte), data-c (se découvre de gauche à droite) ; la valeur est l'instant de départ, en secondes.
 * Données fictives : lib/produit-journee.ts et lib/produit-demo.ts.
 */
import Icone from '@/components/produit/ciel/icones';
import { formatEuros } from '@/lib/elevora-crm/format';
import { ECRANS, FACTURES, LIGNES_IA } from '@/lib/produit-demo';
import { JOUR, attenduCents, type Moment } from '@/lib/produit-journee';

const somme = (etats: string[]) => FACTURES.filter((f) => etats.includes(f.etat)).reduce((t, f) => t + f.ttcCents, 0);

function Tete({ famille, titre, couleur, droite }: { famille: string; titre: string; couleur: string; droite?: React.ReactNode }) {
  return (
    <div className="cl-tete">
      <div>
        <p className="cl-tete__fam"><i style={{ background: couleur }} />{famille}</p>
        <p className="cl-tete__titre">{titre}</p>
      </div>
      {droite}
    </div>
  );
}

export function Kpis() {
  return (
    <dl className="mj-kpis">
      <div className="cl-carte" data-a="0"><dt>{ECRANS.factures.facturé}</dt><dd>{formatEuros(somme(['payee', 'retard', 'attente']))}</dd></div>
      <div className="cl-carte" data-a="0.12"><dt>{ECRANS.factures.encaisse}</dt><dd className="mj-vert">{formatEuros(somme(['payee']))}</dd></div>
      <div className="cl-carte" data-a="0.24"><dt>{ECRANS.factures.impaye}</dt><dd>{formatEuros(somme(['retard', 'attente']))}</dd></div>
    </dl>
  );
}

function Chiffres() {
  return (
    <>
      <Tete famille="Pilotage" titre="Vue d’ensemble" couleur="#8fb0ea" />
      <Kpis />
      <div className="mj-deux mj-deux--large">
        <div className="cl-carte mj-graphe" data-a="0.3">
          <p className="cl-carte__t">Facturé et encaissé</p>
          <div className="mj-graphe__barres">
            {JOUR.mois.map((m, i) => (
              <div key={m.nom}>
                <span><i data-b={0.5 + i * 0.08} style={{ height: `${m.facture}%` }} /><i data-b={0.56 + i * 0.08} style={{ height: `${m.encaisse}%` }} /></span>
                <small>{m.nom}</small>
              </div>
            ))}
          </div>
          <p className="mj-legende"><i /> Facturé <i /> Encaissé</p>
        </div>
        <div className="cl-carte mj-devise" data-a="0.42">
          <p className="cl-carte__t">Devis en cours</p>
          <p className="mj-grand">{formatEuros(JOUR.devise)}</p>
          <p className="mj-gris">{JOUR.transforme}</p>
          <div className="mj-cinq" aria-hidden="true"><i /><i /><i /><i /><i /></div>
        </div>
      </div>
    </>
  );
}

function Demande() {
  return (
    <>
      <Tete famille="Commercial" titre="Prospects / Clients" couleur="#5cc9a7" droite={<span className="cl-puce" data-a="1.5">1 nouvelle demande</span>} />
      <div className="mj-deux mj-demande">
        <div className="mj-site" data-a="0">
          <p className="mj-site__barre"><i /><i /><i /><span>Formulaire de votre site</span></p>
          <p className="mj-site__titre">Parlez-nous de votre projet</p>
          <p className="mj-champ"><small>Nom</small><span data-c="0.3">Élise Caradec</span></p>
          <p className="mj-champ"><small>Entreprise</small><span data-c="0.6">Pharmacie Castelune</span></p>
          <p className="mj-champ mj-champ--haut"><small>Votre besoin</small><span data-c="0.9">Un comptoir et des rayonnages en chêne clair.</span></p>
          <p className="mj-site__envoi">Envoyer</p>
        </div>
        <div className="cl-carte mj-fiche" data-a="1.6">
          <p className="mj-fiche__qui"><i className="cl-av">PC</i><span><b>Pharmacie Castelune</b><small>Élise Caradec</small></span></p>
          <p className="cl-puce cl-puce--gris">À qualifier</p>
          <dl>
            <div><dt>Origine</dt><dd>Formulaire de contact</dd></div>
            <div><dt>Reçue</dt><dd>Cette nuit, 23 h 47</dd></div>
            <div><dt>Besoin</dt><dd>Comptoir et rayonnages</dd></div>
          </dl>
          <p className="mj-note" data-a="2.1"><Icone nom="ok" />Claire a été prévenue</p>
        </div>
      </div>
    </>
  );
}

function Agenda() {
  const { nouveau } = JOUR;
  return (
    <>
      <Tete famille="Pilotage" titre="Calendrier" couleur="#8fb0ea" droite={<span className="cl-puce">Semaine du 18 janvier</span>} />
      <div className="cl-carte mj-agenda" data-a="0">
        <div className="mj-agenda__jours">{JOUR.jours.map((j) => <b key={j}>{j}</b>)}</div>
        <div className="mj-agenda__heures" aria-hidden="true">{JOUR.heures.map((h) => <small key={h}>{h}</small>)}</div>
        <div className="mj-agenda__grille">
          {JOUR.rdv.map((r, i) => (
            <p key={r.nom} className={`mj-rdv mj-rdv--${r.ton}`} data-a={0.15 + i * 0.1} style={{ gridColumn: r.jour + 1, gridRow: `${r.debut + 1} / span ${r.duree}` }}><b>{r.nom}</b><span>{r.client}</span></p>
          ))}
          <p className="mj-rdv mj-rdv--neuf" data-a="1.1" style={{ gridColumn: nouveau.jour + 1, gridRow: `${nouveau.debut + 1} / span ${nouveau.duree}` }}><b>{nouveau.nom}</b><span>{nouveau.client}</span></p>
        </div>
      </div>
      <p className="cl-carte mj-note mj-note--large" data-a="1.6"><Icone nom="agenda" /><span><b>Réservé en ligne à 7 h 52.</b> Un rappel partira avant la visite.</span></p>
    </>
  );
}

function Devis() {
  const ht = LIGNES_IA.reduce((t, l) => t + l.qte * l.puCents, 0);
  return (
    <>
      <Tete famille="Comptabilité" titre="Nouveau devis" couleur="#d3b0e8" droite={<span className="cl-puce cl-puce--gris">Brouillon</span>} />
      <div className="mj-dictee" data-a="0">
        <span className="mj-micro" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" /><path d="M19 10v2a7 7 0 0 1-14 0v-2" /><path d="M12 19v3" /></svg></span>
        <p data-c="0.3">{JOUR.dictee}</p>
      </div>
      <div className="cl-carte mj-lignes">
        <p className="mj-lignes__tete"><span>Lignes proposées, à relire</span><span>Total HT</span></p>
        {LIGNES_IA.map((l, i) => (
          <p key={l.id} data-a={1.5 + i * 0.22}><span><b>{l.texte}</b><small>{l.detail}</small></span><strong>{formatEuros(l.qte * l.puCents)}</strong></p>
        ))}
        <dl data-a="2.3">
          <div><dt>Total HT</dt><dd>{formatEuros(ht)}</dd></div>
          <div><dt>TVA 20 %</dt><dd>{formatEuros(ht * 0.2)}</dd></div>
          <div><dt>Total TTC</dt><dd>{formatEuros(ht * 1.2)}</dd></div>
        </dl>
      </div>
    </>
  );
}

const TRACE = 'M4 34c10-22 20-30 24-26s-10 30-6 30 16-26 22-26-4 20 2 20 12-16 18-16 0 14 6 14 14-10 24-12 20 6 44-6';

function Signature() {
  return (
    <>
      <Tete famille="Comptabilité" titre={ECRANS.devis.titre} couleur="#d3b0e8" droite={<span className="cl-puce cl-puce--vert" data-a="2.3"><Icone nom="ok" />Signé</span>} />
      <div className="mj-deux mj-deux--large">
        <div className="mj-papier" data-a="0">
          <p className="mj-papier__tete"><b>Atelier Brindeval</b><em>Devis</em></p>
          <p className="mj-papier__objet">Façade de vitrine<small>Les Épis Dorés</small></p>
          <p className="mj-papier__tot"><span>Total TTC</span><b>{formatEuros(162000)}</b></p>
          <div className="mj-signature">
            <small>{ECRANS.devis.aSigner}</small>
            <svg viewBox="0 0 170 46" aria-hidden="true" data-c="1.2"><path d={TRACE} /></svg>
            <small>Nadia Courtil</small>
          </div>
        </div>
        <div className="mj-suivi">
          <ol className="cl-carte">
            {JOUR.suivi.map((s, i) => (
              <li key={s.quand} data-a={0.2 + i * 1}><time>{s.quand}</time><span>{s.quoi}</span></li>
            ))}
          </ol>
          <p className="cl-carte mj-note" data-a="2.6"><Icone nom="entree" />Preuve de signature à télécharger</p>
        </div>
      </div>
    </>
  );
}

const TON = { payee: 'vert', retard: 'rouge', attente: 'gris' } as const;

function Facture() {
  const retard = FACTURES.find((f) => f.etat === 'retard')!;
  return (
    <>
      <Tete famille="Comptabilité" titre="Factures" couleur="#d3b0e8" />
      <ul className="cl-carte mj-factures">
        {FACTURES.map((f, i) => (
          <li key={f.numero} data-a={i * 0.14}>
            <Icone nom="facture" />
            <span><b>{f.client}</b><small>{f.numero}, échéance {f.echeance}</small></span>
            <strong>{formatEuros(f.ttcCents)}</strong>
            <em className={`cl-puce cl-puce--${TON[f.etat]}`}>{ECRANS.factures.etats[f.etat]}</em>
          </li>
        ))}
      </ul>
      <div className="mj-deux">
        <div className="cl-carte mj-courrier" data-a="0.9">
          <p className="cl-carte__t">Relance envoyée automatiquement</p>
          <p>Bonjour, la facture {retard.numero} de {formatEuros(retard.ttcCents)} est arrivée à échéance le {retard.echeance}. Pouvez-vous nous confirmer son règlement ?</p>
          <small>À {retard.client}, première relance</small>
        </div>
        <div className="cl-carte mj-mentions" data-a="1.2">
          <p className="cl-carte__t">Sur chaque facture</p>
          <ul><li>Numérotation continue</li><li>Mentions obligatoires</li><li>TVA calculée</li><li>Vos couleurs</li></ul>
        </div>
      </div>
    </>
  );
}

function Depense() {
  const d = JOUR.depense;
  return (
    <>
      <Tete famille="Comptabilité" titre="Nouvelle dépense" couleur="#d3b0e8" />
      <div className="mj-deux mj-depense">
        <div className="mj-ticket" data-a="0">
          <b>{d.marchand}</b><small>20/01/2027, 16 h 32</small>
          {d.lignes.map(([nom, c]) => <p key={nom}><span>{nom}</span><span>{formatEuros(c)}</span></p>)}
          <p className="mj-ticket__tot"><span>Total</span><span>{formatEuros(d.totalCents)}</span></p>
        </div>
        <dl className="cl-carte mj-saisie">
          <div data-a="0.6"><dt>Montant TTC</dt><dd>{formatEuros(d.totalCents)}</dd></div>
          <div data-a="0.85"><dt>TVA récupérable</dt><dd>{formatEuros(d.tvaCents)}</dd></div>
          <div data-a="1.1"><dt>Catégorie</dt><dd><span className="cl-puce">{d.categorie}</span></dd></div>
          <div data-a="1.35"><dt>Justificatif</dt><dd className="mj-vert"><Icone nom="ok" /> Joint</dd></div>
        </dl>
      </div>
    </>
  );
}

export function Pipeline() {
  return (
    <div className="mj-pipe">
      {JOUR.affaires.map((c, i) => (
        <div key={c.etape} data-a={i * 0.14}>
          <p className="mj-pipe__etape">{c.etape}</p>
          {c.cartes.map(([client, objet, montant, proba]) => (
            <div key={client} className={`cl-carte mj-pipe__carte${proba === 100 ? ' est-gagnee' : ''}`}>
              <b>{client}</b><small>{objet}</small>
              <strong>{formatEuros(montant)}</strong>
              <span className="mj-proba"><i style={{ transform: `scaleX(${proba / 100})` }} /></span>
              <small>{proba === 100 ? 'Signée' : `Probabilité ${proba} %`}</small>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

function EcranPipeline() {
  return (
    <>
      <Tete famille="Commercial" titre="Pipeline" couleur="#5cc9a7" />
      <Pipeline />
      <div className="cl-carte mj-attendu" data-a="0.9">
        <span><b>Encaissements attendus</b><small>Chaque affaire en cours, selon sa probabilité</small></span>
        <p className="mj-grand">{formatEuros(attenduCents())}</p>
      </div>
    </>
  );
}

const TOUS: Record<Moment['ecran'], () => React.JSX.Element> = { chiffres: Chiffres, demande: Demande, agenda: Agenda, devis: Devis, signature: Signature, facture: Facture, depense: Depense, pipeline: EcranPipeline };

export default function EcranJour({ nom }: { nom: Moment['ecran'] }) {
  const Ecran = TOUS[nom];
  return <Ecran />;
}
