'use client';

/**
 * Le questionnaire détaillé (retour du 24/12/2026), proposé par un bouton : une question à la fois, retour en arrière,
 * reprise après rechargement (stockage de session : des choix cochés, aucune donnée personnelle). Les règles et les
 * phrases viennent de `lib/elevora-crm/questionnaire-long.ts` (sans IA) ; les prix sont lus dans le catalogue.
 * Le nombre de questions ne change jamais : quand une réponse demande une précision, elle s'ouvre dessous, dans la même étape.
 */
import { useEffect, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { ENTERPRISE, OFFERS, QUIZ, QUIZ_LONG, fill } from '@/lib/elevora-crm/copy';
import { CRM_API_BASE } from '@/lib/elevora-crm/api';
import { signupFallback } from '@/lib/elevora-crm/links';
import { texteAbonnementBulle } from '@/lib/elevora-crm/bulle';
import { ETAPES, NOMS, PERSONNES, choixVisibles, conseiller, etapeComplete, precisionDe, premiereIncomplete, reponsesUtiles, type Contexte, type Question, type Reponses } from '@/lib/elevora-crm/questionnaire-long';
import { cardPrice, enterpriseOffer, enterpriseTotal, individualOffers, stepFor, type Period } from '@/lib/elevora-crm/state';
import type { Catalog } from '@/lib/elevora-crm/types';
import { PAGES_PRODUIT } from '@/lib/produit';
import EcrmNomConseille from './EcrmNomConseille';
import EcrmPrice from './EcrmPrice';
import EcrmTrialLink from './EcrmTrialLink';

const CLE_QUESTIONNAIRE = 'elevora-questionnaire';
interface Etat { r: Reponses; i: number; ouvert: boolean; fini: boolean }
const DEPART: Etat = { r: {}, i: 0, ouvert: false, fini: false };

/** Ce que le stockage rend peut avoir été modifié : tout est relu et borné. */
function relire(brut: string | null): Etat | null {
  try {
    const e = JSON.parse(brut ?? 'null') as Partial<Etat> | null;
    if (!e || typeof e.r !== 'object' || e.r === null) return null;
    const r = reponsesUtiles(e.r);
    // Jamais plus loin que la première étape à remplir : une question ne peut pas être sautée par une reprise.
    const manque = premiereIncomplete(r);
    const plafond = manque < 0 ? ETAPES.length - 1 : manque;
    const i = Number.isInteger(e.i) ? Math.min(Math.max(e.i as number, 0), plafond) : 0;
    return { r, i, ouvert: e.ouvert === true, fini: e.fini === true && manque < 0 };
  } catch {
    return null;
  }
}

function contexte(catalog: Catalog): Contexte {
  const base = (code: string) => individualOffers(catalog).find((o) => o.offer === code)?.ai_volume ?? 0;
  return {
    bases: { essentiel: base('essentiel'), croissance: base('croissance'), pilotage: base('pilotage') },
    offrePour: (volume, minimum) => stepFor(catalog, volume).recommended_by_features_offer[minimum] ?? minimum,
    documentsParLicence: enterpriseOffer(catalog)?.ai_documents_per_license ?? 100,
  };
}

export default function EcrmQuestionnaireLong({ catalog, period }: { catalog: Catalog; period: Period }) {
  const [etat, setEtat] = useState<Etat>(DEPART);
  const [lu, setLu] = useState(false);
  const titre = useRef<HTMLHeadingElement>(null);
  const zone = useRef<HTMLDivElement>(null);
  const deplacer = useRef(false);

  // Reprise après rechargement. Lu après le premier rendu : le serveur et le navigateur affichent d'abord la même chose.
  useEffect(() => {
    try {
      const reprise = relire(window.sessionStorage.getItem(CLE_QUESTIONNAIRE));
      if (reprise) setEtat(reprise);
    } catch {
      // Stockage refusé par le navigateur : le questionnaire fonctionne sans reprise.
    }
    setLu(true);
  }, []);

  useEffect(() => {
    if (!lu) return;
    try {
      if (etat === DEPART) window.sessionStorage.removeItem(CLE_QUESTIONNAIRE);
      else window.sessionStorage.setItem(CLE_QUESTIONNAIRE, JSON.stringify(etat));
    } catch {
      // Stockage refusé : rien à faire.
    }
    // Le titre de l'écran reçoit le focus après un geste du visiteur seulement (clavier et lecteurs d'écran).
    if (deplacer.current) {
      deplacer.current = false;
      // Le haut de la carte doit rester sous le menu : on ne laisse pas le navigateur placer le titre lui-même.
      titre.current?.focus({ preventScroll: true });
      const haut = zone.current?.getBoundingClientRect().top ?? 0;
      if (haut < 96 || haut > window.innerHeight / 2) zone.current?.scrollIntoView({ block: 'start' });
    }
  }, [etat, lu]);

  const aller = (suite: Etat) => {
    deplacer.current = true;
    setEtat(suite);
  };

  // Ce qui compte vraiment : un choix devenu invisible (« Des objectifs par personne » quand on est seul) ne bloque rien.
  const r = reponsesUtiles(etat.r);
  const question = ETAPES[Math.min(etat.i, ETAPES.length - 1)];
  const precision = precisionDe(question, r);
  const complete = etapeComplete(question, r);

  const cocher = (q: Question, v: string, coche: boolean) => {
    const valeur = r[q.id] ?? [];
    const choix = choixVisibles(q, r);
    const seul = (x: string) => choix.find((c) => c.v === x)?.seul === true;
    const suite = q.type === 'unique' ? [v] : !coche ? valeur.filter((x) => x !== v) : seul(v) ? [v] : [...valeur.filter((x) => !seul(x)), v];
    setEtat({ ...etat, r: { ...etat.r, [q.id]: suite } });
  };

  const suivant = (e: FormEvent) => {
    e.preventDefault();
    if (!complete) return;
    const manque = premiereIncomplete(r);
    if (etat.i + 1 < ETAPES.length) aller({ ...etat, i: etat.i + 1 });
    else if (manque >= 0) aller({ ...etat, i: manque });
    else aller({ ...etat, fini: true });
  };

  /** Les réponses d'une question ou de sa précision. */
  const reponses = (q: Question) => {
    const valeur = r[q.id] ?? [];
    if (q.type === 'nombre') {
      return (
        <input
          className="tf-long__nombre" type="number" inputMode="numeric" min={PERSONNES.min} max={PERSONNES.max} step={1}
          aria-label={q.titre} aria-describedby={q.aide ? `ecrm-long-aide-${q.id}` : undefined} value={valeur[0] ?? ''}
          onChange={(e) => setEtat({ ...etat, r: { ...etat.r, [q.id]: [e.target.value] } })}
        />
      );
    }
    return (
      <div className="tf-long__choix">
        {choixVisibles(q, r).map((c) => (
          <label key={c.v} className={valeur.includes(c.v) ? 'est-coche' : undefined}>
            <input
              type={q.type === 'unique' ? 'radio' : 'checkbox'} name={`long-${q.id}`} value={c.v}
              checked={valeur.includes(c.v)} onChange={(e) => cocher(q, c.v, e.target.checked)}
            />
            <span>{c.t}</span>
          </label>
        ))}
      </div>
    );
  };
  const aide = (q: Question) => q.aide && <p className="tf-long__aide" id={`ecrm-long-aide-${q.id}`}>{q.aide}</p>;

  const conseil = etat.fini ? conseiller(etat.r, contexte(catalog)) : null;
  const entreprise = enterpriseOffer(catalog);
  const unite = period === 'monthly' ? OFFERS.perMonth : OFFERS.perYear;
  let prix: { ht: number; ttc: number; unit: string } | null = null;
  if (conseil && !conseil.depasse50) {
    if (conseil.offre !== 'entreprise') {
      const carte = stepFor(catalog, conseil.volume).offers.find((o) => o.offer === conseil.offre);
      if (carte) prix = { ...cardPrice(carte, period), unit: unite };
    } else if (entreprise && conseil.sieges !== null) {
      const total = enterpriseTotal(entreprise, conseil.sieges, period);
      if (total) prix = { ...total, unit: fill(period === 'yearly' ? ENTERPRISE.forSeatsYearly : ENTERPRISE.forSeats, { n: conseil.sieges }) };
    }
  }
  const siege = conseil?.sieges ?? undefined;
  const base = conseil ? individualOffers(catalog).find((o) => o.offer === conseil.offre)?.ai_volume ?? undefined : undefined;

  return (
    <section className="cl-sec tf-long" id="questionnaire-detaille" aria-labelledby="ecrm-long-titre">
      <div className="container">
        <div className="tf-long__tete">
          <h2 className="cl-titre cl-titre--moyen" id="ecrm-long-titre">{QUIZ_LONG.titre}</h2>
          <p className="cl-chapo">{QUIZ_LONG.intro}</p>
          {!etat.ouvert && (
            <button type="button" className="cl-btn" aria-expanded="false" onClick={() => aller({ ...etat, ouvert: true })}>{QUIZ_LONG.ouvrir}</button>
          )}
        </div>

        <div className="tf-long__zone" ref={zone}>
        {etat.ouvert && !conseil && (
          <form className="tf-long__carte" onSubmit={suivant} noValidate>
            <p className="tf-long__pas">{fill(QUIZ_LONG.avancement, { n: etat.i + 1, total: ETAPES.length })}</p>
            <progress value={etat.i} max={ETAPES.length} aria-hidden="true" />
            <div key={question.id} className="cl-arrive">
              <fieldset aria-describedby={question.aide ? `ecrm-long-aide-${question.id}` : undefined}>
                <legend><h3 ref={titre} tabIndex={-1}>{question.titre}</h3></legend>
                {aide(question)}
                {reponses(question)}
              </fieldset>
              {precision && (
                <fieldset key={precision.id} className="tf-long__precision cl-arrive" aria-describedby={precision.aide ? `ecrm-long-aide-${precision.id}` : undefined}>
                  <legend>{precision.titre}</legend>
                  {aide(precision)}
                  {reponses(precision)}
                </fieldset>
              )}
            </div>
            {/* toujours dans la page : les lecteurs d'écran annoncent la précision quand elle s'ouvre */}
            <p className="ecrm-sr" role="status">{precision ? fill(QUIZ_LONG.precision, { titre: precision.titre }) : ''}</p>
            <div className="tf-long__actions">
              {etat.i > 0 && <button type="button" className="cl-btn cl-btn--verre cl-btn--petit" onClick={() => aller({ ...etat, i: etat.i - 1 })}>{QUIZ_LONG.precedent}</button>}
              <button type="submit" className="cl-btn cl-btn--petit" disabled={!complete}>
                {etat.i + 1 < ETAPES.length ? QUIZ_LONG.suivant : QUIZ_LONG.voir}
              </button>
            </div>
          </form>
        )}

        {conseil && (
          <div className="tf-long__carte tf-long__resultat cl-arrive">
            <h3 ref={titre} tabIndex={-1} className="ecrm-sr">{QUIZ_LONG.resultat}</h3>
            <EcrmNomConseille nom={NOMS[conseil.offre]} />
            {prix && <EcrmPrice ttc={prix.ttc} ht={prix.ht} unit={prix.unit} />}
            {conseil.phrases.map((p) => <p key={p} className="tf-conseil__phrase">{p}</p>)}
            {conseil.bulle !== 'non' && (
              <div className="tf-long__encart">
                <h4>{QUIZ_LONG.bulle[conseil.bulle]}</h4>
                <p>{texteAbonnementBulle()}</p>
              </div>
            )}
            {conseil.surMesure.length > 0 && (
              <div className="tf-long__encart">
                <h4>{ENTERPRISE.custom.title}</h4>
                <p>{fill(QUIZ_LONG.surMesure, { quoi: conseil.surMesure.join(', ') })}</p>
                <Link href="/demarrer-un-projet" className="cl-lien">{ENTERPRISE.custom.button}</Link>
              </div>
            )}
            {conseil.site && <p className="tf-long__aide">{QUIZ_LONG.site} <Link href="/tarifs" className="cl-lien">{QUIZ_LONG.siteLien}</Link></p>}
            {!conseil.depasse50 && (
              <>
                <EcrmTrialLink
                  className="cl-btn"
                  params={conseil.offre === 'entreprise' ? { selectedOffer: 'entreprise', seats: siege } : { selectedOffer: conseil.offre, volume: conseil.volume }}
                  fallbackHref={signupFallback(CRM_API_BASE, conseil.offre, siege)}
                  baseVolume={base}
                >
                  {QUIZ.button}
                </EcrmTrialLink>
                {conseil.offre === 'entreprise' && <Link href={`${PAGES_PRODUIT.tarifsEquipes}#entreprise`} className="cl-lien">{QUIZ_LONG.voirEntreprise}</Link>}
              </>
            )}
            <div className="tf-long__actions">
              <button type="button" className="cl-btn cl-btn--verre cl-btn--petit" onClick={() => aller({ ...etat, fini: false, i: 0 })}>{QUIZ_LONG.modifier}</button>
              <button type="button" className="cl-btn cl-btn--verre cl-btn--petit" onClick={() => aller({ ...DEPART, ouvert: true })}>{QUIZ_LONG.recommencer}</button>
            </div>
          </div>
        )}
        </div>
      </div>
    </section>
  );
}
