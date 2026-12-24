import type { ReactNode } from 'react';
import PassageMetier from '@/components/produit/metiers/PassageMetier';

/** Commun à la page Métiers et aux pages de chaque métier : le passage de l'une à l'autre. */
export default function MetiersLayout({ children }: { children: ReactNode }) {
  return <>{children}<PassageMetier /></>;
}
