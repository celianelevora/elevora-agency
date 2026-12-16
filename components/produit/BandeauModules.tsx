/**
 * Bandeau défilant des modules en vente (passe visuelle du 16/12/2026), dans l'esprit du bandeau
 * de l'accueil agence (components/Marquee.tsx) : mêmes mots en italique, défilement lent, aux
 * couleurs de l'espace produit (losange bleu, pas de point framboise). Décor : la liste complète et
 * lisible est sur la page Modules ; le bandeau est donc caché aux lecteurs d'écran.
 * « Réduire les animations » : immobile, les noms passent à la ligne (produit.css).
 */
import { MODULES } from '@/lib/modules-produit';

export default function BandeauModules() {
  const noms = MODULES.filter((m) => m.enVente).map((m) => m.nom);
  if (noms.length === 0) return null;
  const groupe = (cle: string) => (
    <div className="pdt-defile__groupe" key={cle}>
      {noms.map((n) => (
        <span className="pdt-defile__mot" key={`${cle}-${n}`}>{n}</span>
      ))}
    </div>
  );
  return (
    <div className="pdt-defile" aria-hidden="true">
      <div className="pdt-defile__piste">{[groupe('a'), groupe('b')]}</div>
    </div>
  );
}
