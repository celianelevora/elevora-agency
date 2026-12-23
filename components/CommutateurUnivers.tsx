'use client';

/**
 * Commutateur « Agence (perle) Logiciel » (validé par Célian le 23/12/2026, à la place des deux pastilles
 * du 16/12/2026) : présent dans les en-têtes des DEUX univers, jamais caché, accessible au clavier
 * (deux liens ordinaires ; la perle, décorative, répond au clic de la souris).
 *
 * - `variante="complet"` : les deux univers de part et d'autre de la perle, celui où l'on est en gras.
 * - `variante="compact"` : la perle et seulement l'autre univers (barres étroites, téléphone).
 * Le lien vers l'AUTRE univers porte `data-passage` : entre les deux accueils, la scène bascule sous les
 * yeux (components/accueil/CoquilleAccueil.tsx) ; depuis une autre page, components/mouvement/PassageUnivers.tsx
 * joue la transition signature. Sans JavaScript, c'est un lien ordinaire.
 */
import Link from 'next/link';
import { useRef } from 'react';
import Perle from '@/components/Perle';
import { ACCUEIL_AGENCE, ACCUEIL_PRODUIT, NOM_PRODUIT } from '@/lib/produit';
import './commutateur-univers.css';

type Univers = 'agence' | 'produit';

const UNIVERS: { cle: Univers; libelle: string; precision?: string; href: string }[] = [
  { cle: 'agence', libelle: 'Agence', href: ACCUEIL_AGENCE },
  { cle: 'produit', libelle: 'Logiciel', precision: NOM_PRODUIT, href: ACCUEIL_PRODUIT },
];

export default function CommutateurUnivers({
  actuel,
  variante = 'complet',
  className = '',
  onNavigate,
}: {
  actuel: Univers;
  variante?: 'complet' | 'compact';
  className?: string;
  onNavigate?: () => void;
}) {
  const racine = useRef<HTMLElement>(null);
  const lien = (u: (typeof UNIVERS)[number]) => {
    const ici = u.cle === actuel;
    if (ici && variante === 'compact') return null;
    return (
      <Link
        key={u.cle}
        href={u.href}
        prefetch={false}
        className={`univers__lien${ici ? ' est-ici' : ''}`}
        aria-current={ici ? 'true' : undefined}
        data-passage={ici ? undefined : u.cle}
        onClick={onNavigate}
      >
        {variante === 'compact' && <span className="univers__vers">Aller à : </span>}
        <span className="univers__nom">{u.libelle}</span>
        {u.precision && <span className="univers__vers"> ({u.precision})</span>}
      </Link>
    );
  };
  return (
    <nav
      ref={racine}
      className={`univers univers--${variante} univers--depuis-${actuel} ${className}`.trim()}
      aria-label="Changer d'univers : l'agence ou le logiciel"
    >
      {lien(UNIVERS[0])}
      <Perle b={actuel === 'produit' ? 1 : 0} onClick={() => racine.current?.querySelector<HTMLAnchorElement>('a[data-passage]')?.click()} />
      {lien(UNIVERS[1])}
    </nav>
  );
}
