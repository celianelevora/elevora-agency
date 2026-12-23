'use client';

/**
 * Ce qui part vers l'IA : le texte tapé, avec les noms des fiches et tout ce qui a la forme d'un e-mail ou d'un
 * téléphone remplacés par des repères. Démonstration simplifiée, dans le navigateur : aucun envoi.
 */
import { useId, useState, type ReactNode } from 'react';
import { PAGE_SECURITE } from '@/lib/produit-securite';

const T = PAGE_SECURITE.ia;
const REGLES: [RegExp, string][] = [
  [/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, 'E-MAIL'],
  [/(?:\+33|0)\s?[1-9](?:[\s.-]?\d{2}){4}|0\d(?:[\s.-]?\d{2}){4}/g, 'TÉLÉPHONE'],
  [/Nadia Courtil|Courtil/gi, 'PERSONNE 1'],
  [/(?:Les )?Épis Dorés/gi, 'SOCIÉTÉ 1'],
];

function masquer(texte: string): ReactNode[] {
  const trouves: { d: number; f: number; nom: string }[] = [];
  for (const [r, nom] of REGLES) for (const m of texte.matchAll(r)) {
    const d = m.index, f = d + m[0].length;
    if (!trouves.some((t) => d < t.f && f > t.d)) trouves.push({ d, f, nom });
  }
  trouves.sort((a, b) => a.d - b.d);
  const sortie: ReactNode[] = [];
  let i = 0;
  for (const t of trouves) { sortie.push(texte.slice(i, t.d), <mark key={t.d}>{t.nom}</mark>); i = t.f; }
  sortie.push(texte.slice(i));
  return sortie;
}

export default function Masquage() {
  const [texte, setTexte] = useState<string>(T.texte);
  const id = useId();
  return (
    <div className="ma">
      <div className="ma__cote">
        <label htmlFor={id}>{T.ecrit}</label>
        <textarea id={id} value={texte} maxLength={320} rows={6} onChange={(e) => setTexte(e.target.value)} />
        <p className="cl-petit">{T.fiches}</p>
      </div>
      <div className="ma__cote ma__cote--part">
        <p className="ma__t">{T.part}</p>
        <p className="ma__sortie" aria-live="polite">{masquer(texte)}</p>
        {/karim/i.test(texte) && <p className="ma__alerte">{T.alerte}</p>}
      </div>
      <p className="cl-petit ma__note">{T.exemple}</p>
    </div>
  );
}
