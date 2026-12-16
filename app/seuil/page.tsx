import type { Metadata } from 'next';
import Seuil from '@/components/seuil/Seuil';
import { SEUIL } from '@/lib/produit-textes';

/**
 * LE SEUIL, page d'APERÇU (consigne du 15/12/2026, § 4.1) : le même seuil que le premier écran de
 * l'accueil (components/seuil/Seuil.tsx, piste « la statue partagée », animée le 16/12/2026), seul,
 * avec son propre titre de niveau 1. Hors plan du site et non indexée. Lisible sans JavaScript
 * (deux liens ordinaires). Version fixe d'origine : docs/archives/seuil-fixe-2026-12-16/.
 *
 * Mémoire du choix (§ 4.1) : le dernier univers choisi (stockage local, clé « elevora-univers »,
 * sans traceur) est proposé en premier au retour. À mentionner sur la page Cookies (préférence
 * technique, pas de consentement requis selon nous : à confirmer).
 */
export const metadata: Metadata = {
  title: { absolute: SEUIL.seoTitre },
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
  alternates: { canonical: '/seuil' },
};

export default function SeuilPage() {
  return (
    <main id="main-content" className="seuil-page">
      <Seuil contexte="page" />
    </main>
  );
}
