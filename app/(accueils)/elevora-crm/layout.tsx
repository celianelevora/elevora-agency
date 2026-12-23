import { fondsCssVariables } from '@/lib/fonds';
import '../../elevora-crm/produit.css';

/** La suite de l'accueil du logiciel : l'univers « interface » (mêmes styles et fonds que app/elevora-crm/layout.tsx). */
export default function AccueilProduitLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="pdt pdt--suite">
      <style dangerouslySetInnerHTML={{ __html: fondsCssVariables() }} />
      {children}
    </div>
  );
}
