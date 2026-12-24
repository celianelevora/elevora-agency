/**
 * Passage entre les deux pages de tarifs (retour du 24/12/2026) : deux noms de même rang, la page ouverte se dit par
 * le fond teinté. De vrais liens : chaque page a son adresse, son titre et son fil d'Ariane.
 */
import Link from 'next/link';
import { PAGES_PRODUIT } from '@/lib/produit';
import { TARIFS_PROFILS } from '@/lib/produit-textes';

export type ProfilTarifs = 'independants' | 'equipes';

const PROFILS: { profil: ProfilTarifs; href: string }[] = [
  { profil: 'independants', href: PAGES_PRODUIT.tarifs },
  { profil: 'equipes', href: PAGES_PRODUIT.tarifsEquipes },
];

export default function EcrmBascule({ actif }: { actif: ProfilTarifs }) {
  return (
    <nav className="tf-bascule" aria-label={TARIFS_PROFILS.libelle}>
      {PROFILS.map(({ profil, href }) => (
        <Link key={profil} href={href} aria-current={profil === actif ? 'page' : undefined}>
          {TARIFS_PROFILS[profil]}
        </Link>
      ))}
    </nav>
  );
}
