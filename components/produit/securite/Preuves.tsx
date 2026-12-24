'use client';

/**
 * Les quatre engagements sur l'IA, chacun avec sa preuve à voir : le masquage, sa limite, les durées, votre accord.
 * Les textes sont ceux de SECURITE.ia.points, mot pour mot : une phrase de chacun est seulement composée en grand
 * (PAGE_SECURITE.ia.grands). Les dessins sont décoratifs, sauf le bouton du quatrième, qu'on peut essayer.
 */
import { useEffect, useRef, useState } from 'react';
import { PAGE_SECURITE } from '@/lib/produit-securite';
import { SECURITE } from '@/lib/produit-textes';

const T = PAGE_SECURITE.ia;

/** La phrase mise en grand, et ce qui l'entoure. Phrase absente : le texte entier, sans mise en avant. */
function Texte({ texte, grand }: { texte: string; grand: string }) {
  const i = texte.indexOf(grand);
  if (i < 0) return <p>{texte}</p>;
  return <p>{texte.slice(0, i)}<strong>{grand}</strong>{texte.slice(i + grand.length)}</p>;
}

function Masque() {
  return (
    <div className="pv__scene pv-masque" aria-hidden="true">
      {T.masques.map(([clair, repere], i) => (
        <span key={repere} style={{ '--i': i } as React.CSSProperties}><b>{clair}</b><i>{repere}</i></span>
      ))}
    </div>
  );
}

function Limite() {
  return (
    <div className="pv__scene pv-limite" aria-hidden="true">
      <p><span>PERSONNE 1</span> et <span>SOCIÉTÉ 1</span> attendent la réponse de <mark>Karim</mark>.</p>
      <i />
    </div>
  );
}

function Durees() {
  return (
    <div className="pv__scene pv-durees" aria-hidden="true">
      {T.durees.map((d) => (
        <div key={d.jours}>
          <b>{d.jours}<small>jours</small></b>
          <span className="pv-jours">{Array.from({ length: d.jours }, (_, i) => <i key={i} style={{ '--i': i } as React.CSSProperties} />)}</span>
          <em>{d.quoi}</em>
        </div>
      ))}
    </div>
  );
}

function Accord() {
  const [oui, setOui] = useState(false);
  return (
    <div className={`pv__scene pv-accord${oui ? ' est-oui' : ''}`}>
      <div className="pv-lettre">
        <b>{T.accord.titre}</b>
        <i /><i /><i />
        <p aria-live="polite">{oui ? T.accord.apres : T.accord.avant}</p>
        <button type="button" className="se-demo" onClick={() => setOui(!oui)}>{oui ? T.accord.reprendre : T.accord.bouton}</button>
      </div>
    </div>
  );
}

const SCENES = [Masque, Limite, Durees, Accord];

export default function Preuves() {
  const ref = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const zone = ref.current;
    if (!zone) return;
    zone.classList.add('pv--pret');
    const oeil = new IntersectionObserver((l) => l.forEach((e) => e.target.classList.toggle('est-vue', e.isIntersecting)), { threshold: 0.35 });
    Array.from(zone.children).forEach((c) => oeil.observe(c));
    return () => oeil.disconnect();
  }, []);
  return (
    <ul className="pv" ref={ref}>
      {SECURITE.ia.points.map((p, i) => {
        const Dessin = SCENES[i];
        return <li key={p} className={`pv__p pv__p--${i + 1}`}>{Dessin && <Dessin />}<Texte texte={p} grand={T.grands[i] ?? ''} /></li>;
      })}
    </ul>
  );
}
