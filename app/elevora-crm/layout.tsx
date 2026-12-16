import ProduitHeader from '@/components/produit/ProduitHeader';
import ProduitFooter from '@/components/produit/ProduitFooter';
import Footer from '@/components/Footer';
import { fondsCssVariables } from '@/lib/fonds';
import './produit.css';

/**
 * Univers PRODUIT (consigne du 15/12/2026, § 3) : sa propre mise en page, son en-tête, son menu,
 * son pied de page secondaire, puis le pied de page principal partagé. Adresse inchangée :
 * /elevora-crm et ses sous-pages. Pas de transition de page ni d'apparition animée dans ce qui est
 * nouveau (décision de Célian du 16/12/2026).
 */
export default function ProduitLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="pdt">
      {/* Fonds de l'espace produit : tous passent par le manifeste lib/fonds.ts. */}
      <style dangerouslySetInnerHTML={{ __html: fondsCssVariables() }} />
      <ProduitHeader />
      <main id="main-content" className="pdt-main">
        {children}
      </main>
      <ProduitFooter />
      <Footer univers="produit" />
    </div>
  );
}
