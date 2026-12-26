/**
 * APPLICATION WEB ET MOBILE, le socle, en plein jour : la sphère est finie. Deux parties pour une seule image. En haut, à côté de la
 * sphère, le budget et ce que le prix comprend ; dessous, les quatre couches techniques, chacune en face de son assise de pierre.
 */
import Link from 'next/link';
import BoutonRose from '@/components/agence/BoutonRose';
import Revele from '@/components/mouvement/Revele';
import Fond from '@/components/agence/lieux/Fond';
import Titre from '@/components/agence/vitrine/Titre';

interface Geste { href: string; texte: string }
interface Props {
  budget: { id: string; titre: readonly [string, string]; mot: string; lien: Geste; delai: string; note: string; action: Geste; compris: { titre: string; points: readonly string[] } };
  socle: { id: string; titre: readonly [string, string]; couches: readonly { mot: string; titre: string; texte: string }[] };
}

export default function Assises({ budget, socle }: Props) {
  return (
    <div className="ob-piece ob-assises">
      <Fond src="/agence/lieux/application-socle.webp" largeur={2752} hauteur={3447} bord="bas" tailles={[1600]} className="ob-image" />
      <section className="ob-budget" aria-labelledby={budget.id}>
        <Revele className="ob-texte" debut="top 98%">
          <Titre id={budget.id} mots={budget.titre} className="ob-grand" />
          <p className="ob-montant" data-revele="monte"><span>{budget.mot}</span> <Link href={budget.lien.href} className="cr-lien">{budget.lien.texte}</Link></p>
          <p className="li-texte ob-delai" data-revele="monte">{budget.delai}</p>
          <p className="li-texte ob-note" data-revele="monte">{budget.note}</p>
          <p className="ob-gestes" data-revele="monte"><BoutonRose href={budget.action.href}>{budget.action.texte}</BoutonRose></p>
          <div className="ob-compris" data-revele="monte">
            <h3 className="cr-sous">{budget.compris.titre}</h3>
            <ul>{budget.compris.points.map((p) => <li key={p} className="li-texte">{p}</li>)}</ul>
          </div>
        </Revele>
      </section>
      <section className="ob-couches" aria-labelledby={socle.id}>
        <Revele className="ob-texte" debut="top 98%">
          <Titre id={socle.id} mots={socle.titre} className="ob-grand" />
          <ol>
            {socle.couches.map((c) => (
              <li key={c.mot} data-revele="monte"><p className="ob-mot">{c.mot}</p><div><h3 className="cr-sous">{c.titre}</h3><p className="li-texte">{c.texte}</p></div></li>
            ))}
          </ol>
        </Revele>
      </section>
    </div>
  );
}
