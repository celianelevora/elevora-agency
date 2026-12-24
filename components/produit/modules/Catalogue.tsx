'use client';

/**
 * Le catalogue de la page Modules : une famille à la fois, une recherche, un filtre « disponible ». Les familles et les
 * modules sont écrits par le serveur (enfants) ; ce composant ne fait que montrer ou masquer (attribut hidden). Sans
 * script, tout est affiché, à la suite. Les adresses #famille-V et #module-F1 ouvrent la bonne famille.
 */
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import Icone from '@/components/produit/ciel/icones';
import { fill } from '@/lib/elevora-crm/copy';
import { PAGE_MODULES as T } from '@/lib/produit-journee';

export interface FamilleCatalogue { code: string; nom: string; n: number; dispo: number; metier: boolean }

const plat = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[\u2019']/g, ' ').toLowerCase();

export default function Catalogue({ familles, children }: { familles: FamilleCatalogue[]; children: ReactNode }) {
  const zone = useRef<HTMLDivElement>(null);
  const [pret, setPret] = useState(false);
  const [famille, setFamille] = useState(familles[0].code);
  const [mot, setMot] = useState('');
  const [dispo, setDispo] = useState(false);
  const [coche, setCoche] = useState(false); // l'interrupteur répond tout de suite, la liste juste après
  const [n, setN] = useState(0);
  const [part, setPart] = useState(false);
  const sortie = useRef(0);
  const vise = useRef<{ el: HTMLElement; block: ScrollLogicalPosition } | null>(null);
  const [tour, setTour] = useState(0);

  // Ce qui est affiché s'efface (140 ms), puis la suite arrive. Un second clic pendant l'effacement prend la place du premier.
  const passer = useCallback((suite: () => void) => {
    window.clearTimeout(sortie.current);
    setPart(true);
    sortie.current = window.setTimeout(() => { suite(); setPart(false); }, 140);
  }, []);
  useEffect(() => () => window.clearTimeout(sortie.current), []);
  useEffect(() => { setCoche(dispo); }, [dispo]);

  // Adresse avec une ancre : la bonne famille s'ouvre, le module demandé se déplie.
  useEffect(() => {
    const lire = () => {
      const [, genre, code] = /^#(famille|module)-(\w+)$/.exec(window.location.hash) ?? [];
      if (!code) return;
      const cible = document.getElementById(`${genre}-${code}`);
      const section = cible?.closest<HTMLElement>('.ct-famille');
      if (!cible || !section) return;
      setMot('');
      setDispo(false);
      setFamille(section.dataset.famille!);
      const detail = genre === 'module' ? cible.closest('details') : null;
      if (detail) detail.open = true;
      // On vise une fois la liste filtrée (effet suivant) : avant, la page est bien plus longue et la visée tombe à côté.
      vise.current = { el: detail ?? section, block: detail ? 'center' : 'start' };
      setTour((t) => t + 1);
    };
    setPret(true);
    lire();
    window.addEventListener('hashchange', lire);
    return () => window.removeEventListener('hashchange', lire);
  }, []);

  useEffect(() => {
    const el = zone.current;
    if (!el || !pret) return;
    const mots = plat(mot).split(/\s+/).filter(Boolean);
    let total = 0;
    el.querySelectorAll<HTMLElement>('.ct-famille').forEach((s) => {
      const enVue = mots.length > 0 || dispo || s.dataset.famille === famille;
      const nom = plat(s.dataset.nom ?? '');
      let vus = 0;
      s.querySelectorAll<HTMLElement>('.ct-module').forEach((m) => {
        const texte = `${nom} ${plat(m.textContent ?? '')}`;
        const ok = enVue && (!dispo || m.dataset.dispo === '1') && mots.every((x) => texte.includes(x));
        m.hidden = !ok;
        if (ok) { m.style.setProperty('--rang', String(Math.min(vus, 9))); vus += 1; }
      });
      s.hidden = vus === 0;
      total += vus;
    });
    setN(total);
    const but = vise.current;
    vise.current = null;
    if (but) requestAnimationFrame(() => but.el.scrollIntoView({ block: but.block }));
  }, [mot, dispo, famille, pret, tour]);

  const choisir = useCallback((code: string) => {
    passer(() => { setMot(''); setDispo(false); setFamille(code); });
    window.history.replaceState(window.history.state, '', `#famille-${code}`);
  }, [passer]);

  const libre = !mot.trim() && !dispo;
  const groupes = [
    { titre: T.general, liste: familles.filter((f) => !f.metier) },
    { titre: T.metier, liste: familles.filter((f) => f.metier) },
  ];

  return (
    <div className={`ct${pret ? ' ct--vif' : ''}${part ? ' ct--part' : ''}`}>
      <div className="ct-outils">
        <label className="ct-champ">
          <span className="cl-sr">{T.champ}</span>
          <Icone nom="loupe" />
          <input type="search" value={mot} placeholder={T.exemple} onChange={(e) => setMot(e.target.value)} autoComplete="off" />
        </label>
        <label className="ct-dispo">
          <input type="checkbox" checked={coche} onChange={(e) => { const oui = e.target.checked; setCoche(oui); passer(() => setDispo(oui)); }} />
          <span className="ct-dispo__rail" aria-hidden="true" />
          {T.dispo}
        </label>
        <label className="ct-liste">
          <span>{T.familleLabel}</span>
          <select value={libre ? famille : ''} onChange={(e) => choisir(e.target.value)}>
            {!libre && <option value="" disabled>Toutes</option>}
            {groupes.map((g) => (
              <optgroup key={g.titre} label={g.titre}>
                {g.liste.map((f) => <option key={f.code} value={f.code}>{`${f.nom} (${f.n})`}</option>)}
              </optgroup>
            ))}
          </select>
        </label>
      </div>
      <div className="ct-corps">
        <nav className="ct-rail" aria-label="Familles de modules">
          {groupes.map((g) => (
            <div key={g.titre}>
              <p>{g.titre}</p>
              <ul>
                {g.liste.map((f) => (
                  <li key={f.code}>
                    <a href={`#famille-${f.code}`} aria-current={pret && libre && f.code === famille ? 'true' : undefined} onClick={(e) => { e.preventDefault(); choisir(f.code); }}>
                      {f.nom}<span>{f.n}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        <div className="ct-panneau" ref={zone}>
          <p className="cl-sr" role="status">{pret ? (n === 1 ? T.resultat : fill(T.resultats, { n })) : ''}</p>
          {children}
          {pret && n === 0 && (
            <div className="ct-aucun">
              <p>{T.aucun}</p>
              <button type="button" className="cl-btn cl-btn--verre cl-btn--petit" onClick={() => passer(() => { setMot(''); setDispo(false); })}>{T.tout}</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
