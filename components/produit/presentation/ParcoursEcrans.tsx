'use client';

/**
 * Les trois écrans manipulables de la présentation : clients, devis, factures. Données fictives
 * (lib/produit-demo.ts). Rien n'est envoyé ni gardé : tout vit dans la page et revient au départ.
 */
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { CLIENTS, DEMO, ECRANS, FACTURES, LIGNES_IA, LIGNES_MAIN, MENTIONS_DEMO, SIREN_DEMO, type CleMention, type Client, type Ligne, type Vue } from '@/lib/produit-demo';
import { formatEuros } from '@/lib/elevora-crm/format';
import { fill } from '@/lib/elevora-crm/copy';
import Icone, { type NomIcone } from '@/components/produit/ciel/icones';

/* ------------------------------------------------------------------ clients */
function EcranClients({ versDevis }: { versDevis?: () => void }) {
  const E = ECRANS.clients;
  const [clients, setClients] = useState<Client[]>(CLIENTS);
  const [actif, setActif] = useState(CLIENTS[0].id);
  const [fait, setFait] = useState<Record<string, boolean>>({});
  const [note, setNote] = useState('');
  const [erreur, setErreur] = useState('');
  const [ajout, setAjout] = useState(false);
  const [siren, setSiren] = useState('');
  const [sirenErreur, setSirenErreur] = useState('');
  const c = clients.find((x) => x.id === actif) ?? clients[0];
  const [cherche, setCherche] = useState('');
  const sansAccent = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
  const visibles = clients.filter((x) => sansAccent(x.nom).includes(sansAccent(cherche.trim())));
  const somme = (garde: (d: Client['documents'][number]) => boolean) => c.documents.filter(garde).reduce((a, d) => a + d.ttcCents, 0);
  const faites = c.taches.filter((t) => fait[`${c.id}-${t}`]).length;

  const noter = (e: FormEvent) => {
    e.preventDefault();
    const texte = note.trim();
    if (!texte) return setErreur(E.noteErreur);
    setClients((l) => l.map((x) => (x.id === c.id ? { ...x, histoire: [{ quand: E.maintenant, quoi: texte }, ...x.histoire].slice(0, 4) } : x)));
    setNote('');
    setErreur('');
  };
  const remplir = (e: FormEvent) => {
    e.preventDefault();
    if (siren.replace(/\s/g, '').length !== 9 || /\D/.test(siren.replace(/\s/g, ''))) return setSirenErreur(E.sirenErreur);
    const neuf: Client = { id: 'siren', nom: SIREN_DEMO.nom, statut: 'Prospect', ton: 'bleu', adresse: SIREN_DEMO.adresse, siren: siren.replace(/\s/g, ''), contact: 'Contact à compléter', histoire: [{ quand: E.maintenant, quoi: 'Fiche créée à partir du SIREN' }], taches: ['Faire connaissance'], documents: [] };
    setClients((l) => [neuf, ...l.filter((x) => x.id !== 'siren')]);
    setActif('siren');
    setCherche('');
    setAjout(false);
    setSiren('');
    setSirenErreur('');
  };

  return (
    <div className="cl-corps">
      <div className="cl-tete">
        <div>
          <p className="cl-tete__fam"><i style={{ background: '#2fa37e' }} />{E.famille}</p>
          <p className="cl-tete__titre">{E.titre}</p>
        </div>
        <button type="button" className="cl-noir" aria-expanded={ajout} onClick={() => setAjout((v) => !v)}>
          <Icone nom="plus" />{E.nouveau}
        </button>
      </div>
      {ajout && (
        <form className="cl-carte pc-siren cl-arrive" onSubmit={remplir} noValidate>
          <label htmlFor="pc-siren">{E.siren}</label>
          <input id="pc-siren" className="cl-champ" inputMode="numeric" maxLength={11} autoComplete="off" value={siren} onChange={(e) => setSiren(e.target.value)} aria-invalid={!!sirenErreur} aria-describedby="pc-siren-aide" />
          <button type="submit" className="cl-blanc">{E.remplir}</button>
          <p id="pc-siren-aide" className={sirenErreur ? 'cl-erreur' : 'pc-siren__aide'} role={sirenErreur ? 'alert' : undefined}>{sirenErreur || E.sirenAide}</p>
        </form>
      )}
      <div className="pc-clients">
        <div className="cl-carte pc-annuaire">
        <input type="search" className="cl-champ" placeholder={E.chercher} aria-label={E.chercher} value={cherche} onChange={(e) => setCherche(e.target.value)} />
        {visibles.length === 0 && (
          <p className="pc-rien" role="status">{E.introuvable} <button type="button" className="cl-blanc" onClick={() => setCherche('')}>{E.effacer}</button></p>
        )}
        <ul className="pc-liste" aria-label={E.liste}>
          {visibles.map((x) => (
            <li key={x.id}>
              <button type="button" aria-pressed={x.id === c.id} onClick={() => setActif(x.id)}>
                <span className="pc-liste__av" aria-hidden="true">{x.nom.split(' ').map((m) => m[0]).slice(0, 2).join('')}</span>
                <span className="pc-liste__nom">{x.nom}</span>
                <span className={`cl-puce cl-puce--${x.ton === 'bleu' ? '' : x.ton}`}>{x.statut}</span>
              </button>
            </li>
          ))}
        </ul>
        </div>
        <div className="pc-fiche cl-arrive" key={c.id}>
          <div className="cl-carte pc-identite">
            <div>
              <p className="pc-fiche__nom">{c.nom} <span className={`cl-puce cl-puce--${c.ton === 'bleu' ? '' : c.ton}`}>{c.statut}</span></p>
              <p className="pc-fiche__info">{c.contact} · {c.adresse}</p>
              <p className="pc-fiche__info">{E.siren} {c.siren}</p>
            </div>
            <dl className="pc-chiffres">
              <div><dt>{E.acceptes}</dt><dd>{formatEuros(somme((d) => d.genre === 'devis' && d.etat === 'Accepté'))}</dd></div>
              <div><dt>{E.facture}</dt><dd>{formatEuros(somme((d) => d.genre === 'facture'))}</dd></div>
              <div className={somme((d) => !!d.du) ? 'est-du' : ''}><dt>{E.reste}</dt><dd>{formatEuros(somme((d) => !!d.du))}</dd></div>
            </dl>
          </div>
          <div className="cl-carte">
            <p className="cl-carte__t">{E.histoire}</p>
            <ol className="pc-histoire" aria-live="polite">
              {c.histoire.map((h) => (
                <li key={h.quand + h.quoi} className="cl-arrive"><time>{h.quand}</time><span>{h.quoi}</span></li>
              ))}
            </ol>
            <form className="pc-note" onSubmit={noter} noValidate>
              <label className="cl-sr" htmlFor="pc-note">{E.note}</label>
              <input id="pc-note" className="cl-champ" placeholder={E.noteExemple} maxLength={80} value={note} onChange={(e) => { setNote(e.target.value); setErreur(''); }} aria-invalid={!!erreur} />
              <button type="submit" className="cl-blanc">{E.noter}</button>
            </form>
            {erreur && <p className="cl-erreur" role="alert">{erreur}</p>}
          </div>
          <div className="cl-carte">
            <p className="cl-carte__t">{E.taches} <span key={faites} className="pc-compte cl-fondu">{fill(E.fait, { n: faites, total: c.taches.length })}</span></p>
            {c.taches.map((t) => (
              <label key={t} className="pc-tache">
                <input type="checkbox" checked={!!fait[`${c.id}-${t}`]} onChange={(e) => setFait((f) => ({ ...f, [`${c.id}-${t}`]: e.target.checked }))} />
                <span>{t}</span>
              </label>
            ))}
          </div>
          <div className="cl-carte pc-docs">
            <p className="cl-carte__t">{E.documents}</p>
            {c.documents.length === 0 ? (
              <p className="pc-rien">{E.sansDocument} {versDevis && <button type="button" className="cl-blanc" onClick={versDevis}>{E.creerDevis}</button>}</p>
            ) : (
              <ul>
                {c.documents.map((d) => (
                  <li key={d.numero}>
                    <Icone nom={d.genre === 'devis' ? 'signe' : 'facture'} />
                    <b>{d.numero}</b>
                    <span className="pc-docs__objet">{d.objet}</span>
                    <span className="pc-docs__montant">{formatEuros(d.ttcCents)}</span>
                    <span className={`cl-puce cl-puce--${d.ton === 'bleu' ? '' : d.ton}`}>{d.etat}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ devis */
function EcranDevis() {
  const E = ECRANS.devis;
  const [lignes, setLignes] = useState<Ligne[]>([]);
  const [demande, setDemande] = useState(E.demandeValeur as string);
  const [etat, setEtat] = useState<'libre' | 'preparation'>('libre');
  const [erreur, setErreur] = useState('');
  const [signe, setSigne] = useState(false);
  const suite = useRef(0);
  const attente = useRef(0);
  const prochain = useRef(10);
  useEffect(() => () => window.clearTimeout(attente.current), []);

  const totalHt = lignes.reduce((a, l) => a + l.qte * l.puCents, 0);
  const tva = Math.round(totalHt / 5);

  const preparer = (e: FormEvent) => {
    e.preventDefault();
    if (!demande.trim()) return setErreur(E.demandeErreur);
    setErreur('');
    setSigne(false);
    setEtat('preparation');
    attente.current = window.setTimeout(() => {
      setLignes(LIGNES_IA);
      setEtat('libre');
    }, 900);
  };
  const ajouter = () => {
    const modele = LIGNES_MAIN[suite.current % LIGNES_MAIN.length];
    suite.current += 1;
    prochain.current += 1;
    setSigne(false);
    setLignes((l) => (l.length >= 5 ? l : [...l, { ...modele, id: prochain.current }]));
  };
  const changer = (id: number, pas: number) => {
    setSigne(false);
    setLignes((l) => l.flatMap((x) => (x.id !== id ? [x] : x.qte + pas < 1 ? [] : [{ ...x, qte: Math.min(9, x.qte + pas) }])));
  };

  return (
    <div className="cl-corps">
      <div className="cl-tete">
        <div>
          <p className="cl-tete__fam"><i style={{ background: '#2fa37e' }} />{E.famille}</p>
          <p className="cl-tete__titre">{E.titre}</p>
        </div>
        <span className={`cl-puce${signe ? ' cl-puce--vert' : ' cl-puce--gris'}`} role="status">{signe ? E.signe : E.brouillon}</span>
      </div>
      <form className="cl-carte pc-demande" onSubmit={preparer} noValidate>
        <label htmlFor="pc-demande">{E.demande}</label>
        <input id="pc-demande" className="cl-champ" maxLength={120} value={demande} onChange={(e) => { setDemande(e.target.value); setErreur(''); }} aria-invalid={!!erreur} />
        <button type="submit" className="cl-noir" disabled={etat === 'preparation'}>{etat === 'preparation' ? E.preparation : E.parIA}</button>
        {erreur && <p className="cl-erreur" role="alert">{erreur}</p>}
      </form>
      <div className="pc-devis">
        <div className="cl-carte pc-lignes" aria-live="polite" aria-busy={etat === 'preparation'}>
          <p className="pc-lignes__tete" aria-hidden="true"><span>{E.designation}</span><span>{E.qte}</span><span>{E.total}</span></p>
          {etat === 'preparation' ? (
            <div className="pc-attente" aria-label={E.preparation}><i /><i /><i /></div>
          ) : lignes.length === 0 ? (
            <p className="cl-vide">{E.vide}</p>
          ) : (
            <ul>
              {lignes.map((l, i) => (
                <li key={l.id} className="cl-arrive" style={{ animationDelay: `${i * 90}ms` }}>
                  <span><b>{l.texte}</b><small>{l.detail}</small></span>
                  <span className="pc-qte">
                    <button type="button" onClick={() => changer(l.id, -1)} aria-label={fill(E.moins, { ligne: l.texte })}><Icone nom="moins" /></button>
                    <output>{l.qte}</output>
                    <button type="button" onClick={() => changer(l.id, 1)} aria-label={fill(E.plus, { ligne: l.texte })}><Icone nom="plus" /></button>
                  </span>
                  <span className="pc-montant">{formatEuros(l.qte * l.puCents)}</span>
                </li>
              ))}
            </ul>
          )}
          <button type="button" className="pc-ajouter" onClick={ajouter} disabled={lignes.length >= 5 || etat === 'preparation'}><Icone nom="plus" />{E.aLaMain}</button>
        </div>
        <div className="cl-carte pc-total">
          <dl>
            <div><dt>{E.totalHt}</dt><dd>{formatEuros(totalHt)}</dd></div>
            <div><dt>{E.tva}</dt><dd>{formatEuros(tva)}</dd></div>
            <div className="pc-total__ttc"><dt>{E.ttc}</dt><dd key={totalHt} className="cl-fondu">{formatEuros(totalHt + tva)}</dd></div>
          </dl>
          <div className={`pc-signature${signe ? ' est-signe' : ''}`}>
            <p>{E.aSigner}</p>
            <svg viewBox="0 0 200 56" aria-hidden="true"><path d="M8 40c10-18 18-28 22-24s-6 24 0 26 16-22 22-22-2 18 6 18 12-12 18-12 2 10 10 9 14-16 22-20-4 22 6 22 14-12 24-14 12 8 26 2 18-12 28-14" pathLength={1} /></svg>
          </div>
          <button type="button" className="cl-noir pc-signer" disabled={!lignes.length || signe} onClick={() => setSigne(true)}><Icone nom="signe" />{E.signer}</button>
          <p className="pc-total__note"><span className="cl-puce">{E.signerOffre}</span> {E.relire}</p>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ factures */
function EcranFactures() {
  const E = ECRANS.factures;
  const [liste, setListe] = useState(FACTURES);
  const [actif, setActif] = useState(FACTURES[1].numero);
  const [relances, setRelances] = useState<Record<string, number>>({});
  const [mention, setMention] = useState<CleMention | null>(null);
  const f = liste.find((x) => x.numero === actif) ?? liste[0];
  const somme = (p: (x: (typeof liste)[number]) => boolean) => liste.filter(p).reduce((a, x) => a + x.ttcCents, 0);
  const n = relances[f.numero] ?? 0;
  const ton = f.etat === 'payee' ? 'vert' : f.etat === 'retard' ? 'rouge' : 'gris';
  const ht = Math.round((f.ttcCents * 5) / 6);
  const eclaire = (cle: CleMention) => (mention === cle ? ' est-eclaire' : '');

  return (
    <div className="cl-corps">
      <div className="cl-tete">
        <div>
          <p className="cl-tete__fam"><i style={{ background: '#a877c9' }} />{E.famille}</p>
          <p className="cl-tete__titre">{E.titre}</p>
        </div>
      </div>
      <dl className="pc-kpis">
        <div className="cl-carte"><dt>{E.facturé}</dt><dd>{formatEuros(somme(() => true))}</dd></div>
        <div className="cl-carte"><dt>{E.encaisse}</dt><dd key={somme((x) => x.etat === 'payee')} className="cl-fondu pc-vert">{formatEuros(somme((x) => x.etat === 'payee'))}</dd></div>
        <div className="cl-carte"><dt>{E.impaye}</dt><dd key={somme((x) => x.etat !== 'payee')} className="cl-fondu">{formatEuros(somme((x) => x.etat !== 'payee'))}</dd></div>
      </dl>
      <div className="pc-factures">
        <div className="cl-carte pc-suivi">
          <ul aria-label={E.liste}>
            {liste.map((x) => (
              <li key={x.numero}>
                <button type="button" aria-pressed={x.numero === f.numero} onClick={() => setActif(x.numero)}>
                  <span><b>{x.client}</b><small>{x.numero} · {fill(E.echeance, { date: x.echeance })}</small></span>
                  <span className="pc-suivi__droite">
                    <span className="pc-montant">{formatEuros(x.ttcCents)}</span>
                    <span key={x.etat} className={`cl-fondu cl-puce cl-puce--${x.etat === 'payee' ? 'vert' : x.etat === 'retard' ? 'rouge' : 'gris'}`}>{E.etats[x.etat]}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <div className="pc-actions">
            <button type="button" className="cl-blanc" disabled={f.etat !== 'retard' || n >= 3} onClick={() => setRelances((r) => ({ ...r, [f.numero]: n + 1 }))}>{E.relancer}</button>
            <button type="button" className="cl-noir" disabled={f.etat === 'payee'} onClick={() => setListe((l) => l.map((x) => (x.numero === f.numero ? { ...x, etat: 'payee' as const } : x)))}><Icone nom="ok" />{E.encaisser}</button>
          </div>
          <p className="pc-journal" role="status"><span key={`${f.numero}-${f.etat}-${n}`} className="cl-fondu">{f.etat === 'payee' ? E.payeeLe : n ? E.relances[n - 1] : ''}</span></p>
        </div>
        <div className="pc-papier cl-arrive" key={f.numero}>
          <div className={`pc-papier__tete${eclaire('numero')}`}><b>{DEMO.societe}</b><span><em>{E.facture}</em><small>{f.numero}</small></span></div>
          <div className={`pc-papier__qui${eclaire('siren')}`}><small>{E.client}</small><b>{f.client}</b><small>SIREN {CLIENTS.find((c) => c.nom === f.client)?.siren}</small></div>
          <dl className={`pc-papier__tot${eclaire('tva')}`}>
            <div><dt>{ECRANS.devis.totalHt}</dt><dd>{formatEuros(ht)}</dd></div>
            <div><dt>{ECRANS.devis.tva}</dt><dd>{formatEuros(f.ttcCents - ht)}</dd></div>
            <div><dt>{ECRANS.devis.ttc}</dt><dd>{formatEuros(f.ttcCents)}</dd></div>
          </dl>
          <p className={`pc-papier__bas${eclaire('echeance')}`}>{fill(E.echeance, { date: f.echeance })}. Pénalités de retard et indemnité de recouvrement indiquées.</p>
          <span className={`pc-tampon${f.etat === 'payee' ? ' est-la' : ''} cl-puce--${ton}`} aria-hidden="true">{E.etats.payee}</span>
          <div className="pc-mentions">
            <p>{E.mentions}</p>
            {MENTIONS_DEMO.map((m) => (
              <button key={m.cle} type="button" aria-pressed={mention === m.cle} onClick={() => setMention((v) => (v === m.cle ? null : m.cle))} onPointerEnter={(e) => e.pointerType === 'mouse' && setMention(m.cle)} onFocus={() => setMention(m.cle)}>
                <Icone nom="ok" />{m.texte}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ la fenêtre */
const MENU: { groupe: string; point: string; liens: { texte: string; icone: NomIcone; vue?: Vue }[] }[] = [
  { groupe: 'Pilotage', point: '#8fb0ea', liens: [{ texte: 'Vue d’ensemble', icone: 'grille' }, { texte: 'Tâches', icone: 'coche' }, { texte: 'Calendrier', icone: 'agenda' }] },
  { groupe: 'Commercial', point: '#5cc9a7', liens: [{ texte: 'Prospects / Clients', icone: 'gens', vue: 'clients' }, { texte: 'Devis', icone: 'signe', vue: 'devis' }] },
  { groupe: 'Comptabilité', point: '#d3b0e8', liens: [{ texte: 'Factures', icone: 'facture', vue: 'factures' }] },
];

export default function ParcoursEcrans({ vue, onVue }: { vue: Vue; onVue: (v: Vue) => void }) {
  return (
    <div className="cl-fen pc-fen cl-fondu">
      <nav className="cl-barre" aria-label="Menu de la démonstration">
        <p className="cl-barre__soc">{DEMO.societe}</p>
        <p className="cl-barre__qui"><i className="cl-av" aria-hidden="true">CV</i><span><b>{DEMO.personne}</b><small>{DEMO.role}</small></span></p>
        {MENU.map((g) => (
          <div key={g.groupe}>
            <p className="cl-barre__grp"><i style={{ background: g.point }} />{g.groupe}</p>
            {g.liens.map((l) =>
              l.vue ? (
                <button key={l.texte} type="button" className="cl-barre__lien" aria-current={vue === l.vue ? 'page' : undefined} onClick={() => onVue(l.vue!)}><Icone nom={l.icone} />{l.texte}</button>
              ) : (
                <p key={l.texte} className="cl-barre__lien"><Icone nom={l.icone} />{l.texte}</p>
              ),
            )}
          </div>
        ))}
      </nav>
      {/* Les trois écrans restent montés : ce qu'on a fait dans l'un est là quand on y revient. */}
      <div className="pc-ecran" hidden={vue !== 'clients'}><EcranClients versDevis={() => onVue('devis')} /></div>
      <div className="pc-ecran" hidden={vue !== 'devis'}><EcranDevis /></div>
      <div className="pc-ecran" hidden={vue !== 'factures'}><EcranFactures /></div>
    </div>
  );
}
