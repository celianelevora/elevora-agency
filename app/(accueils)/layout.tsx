import localFont from 'next/font/local';
import Footer from '@/components/Footer';
import CoquilleAccueil from '@/components/accueil/CoquilleAccueil';
import ProduitFooter from '@/components/produit/ProduitFooter';
import { CRM_API_BASE } from '@/lib/elevora-crm/api';
import { formatEuros } from '@/lib/elevora-crm/format';
import { GRILLE_V3 } from '@/lib/elevora-crm/grille-v3';
import { signupFallback } from '@/lib/elevora-crm/links';
import { DUREE_ESSAI_JOURS } from '@/lib/produit';
import { SCENE_LOGICIEL } from '@/lib/produit-textes';

/** Police des écrans du logiciel, montrés dans la scène (licence OFL jointe). Jamais préchargée. */
const poppins = localFont({
  src: [
    { path: '../../components/accueil/donnees/poppins-400.woff2', weight: '400' },
    { path: '../../components/accueil/donnees/poppins-500.woff2', weight: '500' },
    { path: '../../components/accueil/donnees/poppins-600.woff2', weight: '600' },
  ],
  variable: '--font-poppins',
  preload: false,
  display: 'swap',
});

/** Offre la moins chère de la grille : le « dès » du site. */
const PRIX_ENTREE = formatEuros(Math.min(...GRILLE_V3.offres.map((o) => o.mensuelHtCents)));

/**
 * LES DEUX ACCUEILS (23/12/2026) : « / » (l'agence) et « /elevora-crm » (le logiciel) partagent cette mise en
 * page, donc la même scène d'ouverture, qui bascule de l'un à l'autre sans changer de page. Le groupe
 * « (accueils) » n'apparaît pas dans les adresses. Les autres pages gardent leur mise en page :
 * app/(agence)/layout.tsx et app/elevora-crm/layout.tsx.
 */
export default function AccueilsLayout({ children }: { children: React.ReactNode }) {
  return (
    <CoquilleAccueil
      police={poppins.variable}
      accroche={SCENE_LOGICIEL.accroche.map((l) => l.replace('{prix}', PRIX_ENTREE).replace('{jours}', String(DUREE_ESSAI_JOURS)))}
      essai={signupFallback(CRM_API_BASE)}
      pieds={{
        agence: <Footer />,
        saas: (
          <div className="pdt pdt--pied">
            <ProduitFooter />
            <Footer univers="produit" />
          </div>
        ),
      }}
    >
      {children}
    </CoquilleAccueil>
  );
}
