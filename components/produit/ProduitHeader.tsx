'use client';

/**
 * En-tête de l'espace PRODUIT (univers « interface ») : barre pleine largeur, nette, gris perle.
 * - Bureau (768 px et plus) : nom du produit, commutateur d'univers, liens (à partir de 1200 px, sinon
 *   dans le menu), bouton d'essai (bleu : le
 *   seul point framboise de chaque vue reste le bouton d'essai de la page, charte).
 * - Téléphone (moins de 768 px) : nom, pastille vers l'agence, menu burger (règles des sites, § 7) :
 *   bouton de 44 px, aria-expanded, Échap ferme, clic sur un lien ou à côté ferme, défilement bloqué,
 *   Tab reste dans l'en-tête et le menu tant qu'il est ouvert.
 * Aucune animation (décision de Célian du 16/12/2026) : le menu apparaît sans transition.
 */
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import CommutateurUnivers from '@/components/CommutateurUnivers';
import { NOM_PRODUIT, PAGES_PRODUIT, SIGNATURE_PRODUIT } from '@/lib/produit';
import { CRM_API_BASE } from '@/lib/elevora-crm/api';
import { signupFallback } from '@/lib/elevora-crm/links';
import { lienEssai, selonOuverture } from '@/lib/elevora-crm/ouverture';
import { ENTETE_PRODUIT } from '@/lib/produit-textes';
import { retenirTab } from '@/lib/retenir-tab';
import './entete-produit.css';

const LIENS = [
  { href: PAGES_PRODUIT.accueil, libelle: ENTETE_PRODUIT.liens.presentation },
  { href: PAGES_PRODUIT.modules, libelle: ENTETE_PRODUIT.liens.modules },
  { href: PAGES_PRODUIT.metiers, libelle: ENTETE_PRODUIT.liens.metiers },
  { href: PAGES_PRODUIT.tarifs, libelle: ENTETE_PRODUIT.liens.tarifs },
  { href: PAGES_PRODUIT.securite, libelle: ENTETE_PRODUIT.liens.securite },
  { href: PAGES_PRODUIT.questions, libelle: ENTETE_PRODUIT.liens.questions },
];

export default function ProduitHeader() {
  const [ouvert, setOuvert] = useState(false);
  const pathname = usePathname();
  const tiroir = useRef<HTMLDivElement>(null);
  const bouton = useRef<HTMLButtonElement>(null);
  const entete = useRef<HTMLElement>(null);

  useEffect(() => setOuvert(false), [pathname]);

  useEffect(() => {
    if (!ouvert) return;
    const avant = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const touche = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOuvert(false);
        bouton.current?.focus();
      } else if (bouton.current?.getClientRects().length) retenirTab(e, entete.current);
    };
    const clic = (e: MouseEvent) => {
      const t = e.target as Node;
      if (!tiroir.current?.contains(t) && !bouton.current?.contains(t)) setOuvert(false);
    };
    window.addEventListener('keydown', touche);
    document.addEventListener('mousedown', clic);
    return () => {
      document.body.style.overflow = avant;
      window.removeEventListener('keydown', touche);
      document.removeEventListener('mousedown', clic);
    };
  }, [ouvert]);

  const fermer = () => setOuvert(false);
  // La page d'un métier garde « Métiers » marqué (« true » : section courante, pas la page elle-même).
  const courant = (href: string): 'page' | 'true' | undefined => {
    if (href.includes('#')) return undefined;
    if (pathname === href) return 'page';
    return (href === PAGES_PRODUIT.metiers || href === PAGES_PRODUIT.tarifs) && pathname.startsWith(`${href}/`) ? 'true' : undefined;
  };
  const essai = lienEssai(signupFallback(CRM_API_BASE));

  return (
    <header ref={entete} className={selonOuverture('pdt-hdr', 'pdt-hdr pdt-hdr--ferme')}>
      <div className="pdt-hdr__barre">
        <Link href={PAGES_PRODUIT.accueil} className="pdt-marque" onClick={fermer} aria-label={`${NOM_PRODUIT}, ${SIGNATURE_PRODUIT} : présentation`}>
          <span className="pdt-marque__nom">{NOM_PRODUIT}</span>
          <span className="pdt-marque__sig">{SIGNATURE_PRODUIT}</span>
        </Link>

        <CommutateurUnivers actuel="produit" className="pdt-hdr__univers" />

        <nav className="pdt-hdr__nav" aria-label={`Navigation : ${NOM_PRODUIT}`}>
          {LIENS.map((l) => (
            <Link key={l.href} href={l.href} className={`pdt-hdr__lien${courant(l.href) ? ' est-actif' : ''}`} aria-current={courant(l.href)}>
              {l.libelle}
            </Link>
          ))}
        </nav>

        <a href={essai} className="pdt-btn pdt-btn--bleu pdt-hdr__essai">
          {ENTETE_PRODUIT.essai}
        </a>

        <CommutateurUnivers actuel="produit" variante="compact" className="pdt-hdr__univers-mobile" />

        <button
          ref={bouton}
          type="button"
          className="pdt-hdr__burger"
          aria-label={ouvert ? 'Fermer le menu' : 'Ouvrir le menu'}
          aria-expanded={ouvert}
          aria-controls="pdt-tiroir"
          onClick={() => setOuvert((o) => !o)}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            {ouvert ? (
              <>
                <line x1="6" y1="6" x2="18" y2="18" />
                <line x1="6" y1="18" x2="18" y2="6" />
              </>
            ) : (
              <>
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </>
            )}
          </svg>
        </button>
      </div>

      <div id="pdt-tiroir" ref={tiroir} className={`pdt-tiroir${ouvert ? ' est-ouvert' : ''}`} hidden={!ouvert}>
        <CommutateurUnivers actuel="produit" className="pdt-tiroir__univers" onNavigate={fermer} />
        <nav aria-label={`Menu : ${NOM_PRODUIT}`}>
          {LIENS.map((l) => (
            <Link key={l.href} href={l.href} className={`pdt-tiroir__lien${courant(l.href) ? ' est-actif' : ''}`} aria-current={courant(l.href)} onClick={fermer}>
              {l.libelle}
            </Link>
          ))}
        </nav>
        <a href={essai} className="pdt-btn pdt-btn--bleu pdt-tiroir__essai" onClick={fermer}>
          {ENTETE_PRODUIT.essai}
        </a>
      </div>
    </header>
  );
}
