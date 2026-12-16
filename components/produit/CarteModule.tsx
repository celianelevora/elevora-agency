/**
 * Module montré sur la page d'un métier : état, nom, phrase du catalogue, lien vers son détail
 * (vidéo comprise) sur la page Modules. Aucun prix : ce qui est achetable vient du serveur.
 */
import Link from 'next/link';
import type { ModuleProduit } from '@/lib/modules-produit';
import { PAGES_PRODUIT } from '@/lib/produit';
import { METIERS_PAGE, MODULES_PAGE } from '@/lib/produit-textes';

export default function CarteModule({ module: m, disponible, puces = false }: { module: ModuleProduit; disponible: boolean; puces?: boolean }) {
  return (
    <article className="pdt-module" aria-labelledby={`module-${m.code}`}>
      <span className={`pdt-statut ${disponible ? 'pdt-statut--dispo' : 'pdt-statut--bientot'}`}>
        {disponible ? MODULES_PAGE.disponible : MODULES_PAGE.bientot}
      </span>
      <h3 id={`module-${m.code}`}>{m.nom}</h3>
      {m.phrase && <p className="pdt-module__phrase">{m.phrase}</p>}
      {puces && m.puces.length > 0 && (
        <ul>
          {m.puces.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      )}
      <Link href={`${PAGES_PRODUIT.modules}#module-${m.code}`} className="pdt-module__lien">
        {METIERS_PAGE.videoLien}
        <span className="pdt-sr"> : {m.nom}</span>
      </Link>
    </article>
  );
}
