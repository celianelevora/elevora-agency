'use client';

/** Recherche et familles de la FAQ : les réponses restent dans la page, seul l'affichage change. */
import { useState } from 'react';
import type { FaqGroup } from '@/lib/elevora-crm/copy';
import { RECHERCHE_FAQ } from '@/lib/produit-demo';

const plat = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/’/g, "'");

export default function EcrmFaqListe({ groupes }: { groupes: FaqGroup[] }) {
  const [mot, setMot] = useState('');
  const [famille, setFamille] = useState('');
  const [filtree, setFiltree] = useState(false); // la première fois, rien ne bouge : la liste est déjà là
  const q = plat(mot.trim());
  const garde = (g: FaqGroup, i: { q: string; a: string }) => (!famille || g.title === famille) && (!q || plat(`${i.q} ${i.a}`).includes(q));
  const total = groupes.reduce((n, g) => n + g.items.filter((i) => garde(g, i)).length, 0);

  return (
    <div className="fq__corps">
      <div className="fq__outils">
        <label className="cl-sr" htmlFor="fq-mot">{RECHERCHE_FAQ.label}</label>
        <input id="fq-mot" type="search" value={mot} onChange={(e) => setMot(e.target.value)} placeholder={RECHERCHE_FAQ.exemple} autoComplete="off" />
        <div className="fq__familles" role="group" aria-label={RECHERCHE_FAQ.familles}>
          {['', ...groupes.map((g) => g.title)].map((t) => (
            <button key={t || 'toutes'} type="button" aria-pressed={famille === t} onClick={() => { setFamille(t); setFiltree(true); }}>{t || RECHERCHE_FAQ.toutes}</button>
          ))}
        </div>
        <p className="cl-sr" role="status">{total} {RECHERCHE_FAQ.resultats}</p>
      </div>
      {total === 0 && (
        <div className="fq__vide cl-arrive">
          <p>{RECHERCHE_FAQ.vide}</p>
          <button type="button" className="cl-btn cl-btn--verre cl-btn--petit" onClick={() => { setMot(''); setFamille(''); }}>{RECHERCHE_FAQ.effacer}</button>
        </div>
      )}
      {groupes.map((g) => (
        <div key={`${g.title}-${famille}`} className={`fq__groupe${filtree ? ' cl-arrive' : ''}`} hidden={!g.items.some((i) => garde(g, i))}>
          <h3>{g.title}</h3>
          {g.items.map((i) => (
            <details key={i.q} hidden={!garde(g, i)}>
              <summary>
                <span>{i.q}</span>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
              </summary>
              <p>{i.a}</p>
            </details>
          ))}
        </div>
      ))}
    </div>
  );
}
