'use client';

import { useRef, useState } from 'react';
import { DEMO } from '@/lib/produit-demo';
import { MODULES_PAGE } from '@/lib/produit-textes';
import { fill } from '@/lib/elevora-crm/copy';
import { useRemiseAZero } from '@/components/produit/ciel/use-approche';
import Icone from '@/components/produit/ciel/icones';

export interface PropsMenu {
  familles: { code: string; nom: string }[];
  modules: { code: string; nom: string; phrase: string; famille: string; enVente: boolean }[];
  textes: { titre: string; compte: string; compteUn: string; vide: string; familles: string; ajouter: string };
}

export default function MenuModulesDemo({ familles, modules, textes }: PropsMenu) {
  const depart = modules.filter((m) => m.enVente).slice(0, 2).map((m) => m.code);
  const [choisis, setChoisis] = useState<string[]>(depart);
  const [famille, setFamille] = useState(modules.find((m) => m.enVente)?.famille ?? familles[0]?.code);
  const zone = useRef<HTMLDivElement>(null);
  useRemiseAZero(zone, () => setChoisis(depart));
  const basculer = (code: string) => setChoisis((l) => (l.includes(code) ? l.filter((c) => c !== code) : [...l, code]));
  const nom = (code: string) => modules.find((m) => m.code === code)?.nom ?? code;
  const liste = modules.filter((m) => m.famille === famille);

  return (
    <div className="mm cl-fondu" ref={zone}>
      <div className="mm__menu">
        <div className="cl-barre">
          <p className="cl-barre__soc">{DEMO.societe}</p>
          <p className="cl-barre__qui"><i className="cl-av" aria-hidden="true">CV</i><span><b>{DEMO.personne}</b><small>{DEMO.role}</small></span></p>
          <p className="cl-barre__grp"><i style={{ background: '#8fb0ea' }} />{textes.titre}</p>
          {choisis.length === 0 ? (
            <p className="mm__vide">{textes.vide}</p>
          ) : (
            <ul>
              {choisis.map((c) => (
                <li key={c} className="mm__entree">
                  <span>{nom(c)}</span>
                  <button type="button" onClick={() => basculer(c)} aria-label={`Retirer ${nom(c)}`}><Icone nom="croix" /></button>
                </li>
              ))}
            </ul>
          )}
          <div className="mm__pied">
            <p role="status">{choisis.length === 1 ? textes.compteUn : fill(textes.compte, { n: choisis.length })}</p>
            <button type="button" onClick={() => setChoisis(depart)}><Icone nom="recommencer" />{DEMO.recommencer}</button>
          </div>
        </div>
      </div>
      <div className="mm__choix">
        <div className="mm__familles" role="group" aria-label={textes.familles}>
          {familles.map((f) => (
            <button key={f.code} type="button" aria-pressed={f.code === famille} onClick={() => setFamille(f.code)}>{f.nom}</button>
          ))}
        </div>
        <ul className="mm__liste" key={famille}>
          {liste.map((m, i) => {
            const pris = choisis.includes(m.code);
            return (
              <li key={m.code} className={`mm__mod cl-arrive${m.enVente ? '' : ' est-avenir'}${pris ? ' est-pris' : ''}`} style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }}>
                <div>
                  <p className="mm__nom">{m.nom}</p>
                  <p className="mm__phrase">{m.phrase}</p>
                </div>
                {m.enVente ? (
                  <button type="button" role="switch" aria-checked={pris} aria-label={fill(textes.ajouter, { nom: m.nom })} className="cl-inter" onClick={() => basculer(m.code)}><i /></button>
                ) : (
                  <span className="cl-puce cl-puce--gris">{MODULES_PAGE.bientot}</span>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
