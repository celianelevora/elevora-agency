/**
 * Module montré sur la page d'un métier : nom, phrase du catalogue et état sur une ligne ; ce qu'il contient, et le lien
 * vers son détail sur la page Modules, une fois ouvert. Aucun prix : ce qui est achetable vient du serveur.
 */
import Link from 'next/link';
import Icone from '@/components/produit/ciel/icones';
import type { ModuleProduit } from '@/lib/modules-produit';
import { PAGES_PRODUIT } from '@/lib/produit';
import { METIERS_PAGE, MODULES_PAGE } from '@/lib/produit-textes';

export default function CarteModule({ module: m, disponible }: { module: ModuleProduit; disponible: boolean }) {
  return (
    <details className="lm volet" id={`module-${m.code}`}>
      <summary>
        <span className="lm__nom">
          <h3>{m.nom}</h3>
          {m.phrase && <span>{m.phrase}</span>}
        </span>
        <span className={`cl-puce ${disponible ? 'cl-puce--vert' : 'cl-puce--gris'}`}>{disponible ? MODULES_PAGE.disponible : MODULES_PAGE.bientot}</span>
        <Icone nom="plus" className="lm__signe" />
      </summary>
      <div className="lm__detail">
        {m.puces.length > 0 && <ul>{m.puces.map((p) => <li key={p}>{p}</li>)}</ul>}
        <Link href={`${PAGES_PRODUIT.modules}#module-${m.code}`} className="cl-lien">
          {METIERS_PAGE.videoLien}
          <span className="cl-sr"> : {m.nom}</span>
        </Link>
      </div>
    </details>
  );
}
