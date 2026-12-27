/**
 * APPLICATION, le budget, le jour : à droite, la tablette dit ce qui est compris et un cadre de laiton tient tout le projet. À gauche,
 * le délai en grand, le devis ferme, les deux gestes et la liste complète. Aucun montant : il dépend du périmètre.
 */
import type { ReactNode } from 'react';
import BoutonRose from '@/components/agence/BoutonRose';
import Revele from '@/components/mouvement/Revele';
import Fond from '@/components/agence/lieux/Fond';
import Titre from '@/components/agence/vitrine/Titre';

interface Props {
  id: string;
  titre: readonly [string, string];
  delai: string;
  note: string;
  action: { href: string; texte: string };
  /** « Démarrer un projet » : écrit dans la page, là où l'essai elevora-crm le contrôle. */
  lien: ReactNode;
  compris: { titre: string; points: readonly string[] };
}

export default function Cadre({ id, titre, delai, note, action, lien, compris }: Props) {
  return (
    <section className="li-piece vi-piece vi-prix ap-cadre" aria-labelledby={id}>
      <Fond src="/agence/lieux/application-cadre.webp" largeur={2752} hauteur={1573} bord="bas" tailles={[1600]} className="vi-image" />
      <Revele className="vi-texte" debut="top 98%">
        <Titre id={id} mots={titre} className="vi-moyen" />
        <p className="ap-delai" data-revele="monte">{delai}</p>
        <p className="li-texte vi-suite" data-revele="monte">{note}</p>
        <p className="vi-gestes" data-revele="monte"><BoutonRose href={action.href}>{action.texte}</BoutonRose>{lien}</p>
        <div className="vi-details">
          <div data-revele="monte"><h3 className="cr-sous">{compris.titre}</h3><ul>{compris.points.map((p) => <li key={p} className="li-texte">{p}</li>)}</ul></div>
        </div>
      </Revele>
    </section>
  );
}
