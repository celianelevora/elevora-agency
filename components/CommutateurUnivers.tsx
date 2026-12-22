/**
 * Commutateur « Agence » ↔ « {NOM_PRODUIT} » (consigne du 15/12/2026, § 3.1) : présent dans les
 * en-têtes des DEUX univers, jamais caché, accessible au clavier (deux liens ordinaires).
 *
 * - `variante="complet"` : les deux univers côte à côte, celui où l'on est est marqué (fond et graisse).
 * - `variante="compact"` : seulement l'autre univers, en pastille (barres étroites, téléphone).
 * Passage d'un monde à l'autre (accord de Célian du 16/12/2026 pour les animations) : le lien vers
 * l'AUTRE univers porte `data-passage` ; components/mouvement/PassageUnivers.tsx l'intercepte et joue
 * la transition signature. Sans JavaScript, c'est un lien ordinaire.
 */
import Link from 'next/link';
import { ACCUEIL_AGENCE, ACCUEIL_PRODUIT, NOM_PRODUIT } from '@/lib/produit';
import './commutateur-univers.css';

type Univers = 'agence' | 'produit';

const UNIVERS: { cle: Univers; libelle: string; href: string }[] = [
  { cle: 'agence', libelle: 'Agence', href: ACCUEIL_AGENCE },
  { cle: 'produit', libelle: NOM_PRODUIT, href: ACCUEIL_PRODUIT },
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
  const liste = variante === 'compact' ? UNIVERS.filter((u) => u.cle !== actuel) : UNIVERS;
  return (
    <nav
      className={`univers univers--${variante} univers--depuis-${actuel} ${className}`.trim()}
      aria-label="Changer d'univers : l'agence ou le produit"
    >
      {liste.map((u) => {
        const ici = u.cle === actuel;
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
            {variante === 'compact' && <span className="univers__vers">Aller à</span>}
            <span className="univers__nom">{u.libelle}</span>
            {variante === 'compact' && (
              <svg className="univers__fleche" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <line x1="7" y1="17" x2="17" y2="7" />
                <polyline points="8 7 17 7 17 16" />
              </svg>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
