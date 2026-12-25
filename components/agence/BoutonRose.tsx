/**
 * LE BOUTON ROSE du site de l'agence : un seul composant pour l'accueil et les pages de service.
 * Il reprend le relief de l'ancien bouton (haut éclairé, bord clair, ombre teintée, reflet au survol, enfoncement au clic),
 * en framboise. `className` sert à la mise en place seulement, jamais à l'apparence.
 */
import Link from 'next/link';
import './bouton-rose.css';

interface Props {
  href: string;
  children: React.ReactNode;
  className?: string;
}

export default function BoutonRose({ href, children, className }: Props) {
  return (
    <Link href={href} className={className ? `bouton-rose ${className}` : 'bouton-rose'}>
      <span>{children}</span>
      <svg viewBox="0 0 18 12" width="18" height="12" aria-hidden="true" focusable="false">
        <path d="M1 6h15M11 1l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </Link>
  );
}
