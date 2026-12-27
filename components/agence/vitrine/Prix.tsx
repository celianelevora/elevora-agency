/**
 * SITE VITRINE, le prix, au grand jour : à droite, le devis en grand sur son pupitre, prêt à signer. À gauche, sur le mur nu, « à partir
 * de », hors taxes en grand, toutes taxes comprises en petit à côté (règle de Célian, 26/12/2026). Même montant que la page Tarifs.
 */
import BoutonRose from '@/components/agence/BoutonRose';
import Revele from '@/components/mouvement/Revele';
import Fond from '@/components/agence/lieux/Fond';
import Vivant from '@/components/agence/rangee/Vivant';
import Titre from './Titre';

const TVA = 1.2;
const nombre = (n: number) => new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(n).replace(/\s/g, '\u00a0');

interface Props {
  id: string;
  titre: readonly [string, string, string?];
  ht: number;
  delai: string;
  action: { href: string; texte: string };
  /** Le paiement, dans sa colonne (vitrine), ou une note sous le prix (e-commerce). */
  paiement?: { titre: string; texte: string };
  note?: string;
  image?: string;
  classe?: string;
  compris: { titre: string; points: readonly string[] };
}

export default function Prix({ id, titre, ht, delai, action, paiement, note, compris, image = 'vitrine-devis', classe = '' }: Props) {
  return (
    <section className={`li-piece vi-piece vi-prix ${classe}`} aria-labelledby={id}>
      <Fond src={`/agence/lieux/${image}.webp`} largeur={2752} hauteur={1573} bord="bas" tailles={[1600]} className="vi-image" />
      <Vivant scene={image} />
      <Revele className="vi-texte">
        <Titre id={id} mots={titre} className="vi-moyen" />
        <p className="cr-prix__ht vi-ht" data-revele="monte"><span>À partir de</span> {nombre(ht)}&nbsp;€&nbsp;HT <small>{nombre(ht * TVA)}&nbsp;€&nbsp;TTC</small></p>
        <p className="vi-gestes" data-revele="monte"><BoutonRose href={action.href}>{action.texte}</BoutonRose><span className="li-texte">{delai}</span></p>
        {note && <p className="li-texte vi-suite vi-note" data-revele="monte">{note}</p>}
        <div className="vi-details">
          <div data-revele="monte"><h3 className="cr-sous">{compris.titre}</h3><ul>{compris.points.map((p) => <li key={p} className="li-texte">{p}</li>)}</ul></div>
          {paiement && <div data-revele="monte"><h3 className="cr-sous">{paiement.titre}</h3><p className="li-texte">{paiement.texte}</p></div>}
        </div>
      </Revele>
    </section>
  );
}
