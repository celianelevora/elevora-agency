/**
 * SITE E-COMMERCE, l'immeuble du marchand, la nuit : une façade, deux étages, un écran chacun. En haut, trois fenêtres égales, une par
 * profil ; en bas, la boutique allumée, sa porte et le trottoir. Les textes des deux étages sont sur la même grille de trois colonnes
 * égales (retour E2 de Célian, 26/12/2026) : les profils, puis les chiffres, juste dessous.
 */
import Revele from '@/components/mouvement/Revele';
import Fond from '@/components/agence/lieux/Fond';
import Vivant from '@/components/agence/rangee/Vivant';
import Titre from '@/components/agence/vitrine/Titre';

interface Props {
  profils: { id: string; titre: readonly [string, string, string]; texte: string; profils: readonly { mot: string; titre: string; texte: string }[] };
  controle: { id: string; titre: readonly [string, string]; chiffres: readonly { valeur: string; legende: string; cases: number; pleines: number }[] };
}

export default function Immeuble({ profils, controle }: Props) {
  return (
    <>
      <section className="li-piece li-sombre vi-piece bo-etage" aria-labelledby={profils.id}>
        <Fond src="/agence/lieux/boutique-etage.webp" largeur={2752} hauteur={1573} bord="bas" tailles={[1600]} className="vi-image" />
        <Vivant scene="boutique-etage" />
        <Revele className="vi-texte" debut="top 98%">
          <Titre id={profils.id} mots={profils.titre} className="vi-moyen" />
          <p className="li-texte vi-suite" data-revele="monte">{profils.texte}</p>
          <ul className="bo-trois">
            {profils.profils.map((p) => (
              <li key={p.titre} data-revele="monte"><p className="vi-mot">{p.mot}</p><h3>{p.titre}</h3><p className="li-texte">{p.texte}</p></li>
            ))}
          </ul>
        </Revele>
      </section>
      <section className="li-piece li-sombre vi-piece bo-rue" aria-labelledby={controle.id}>
        <Fond src="/agence/lieux/boutique-rue.webp" largeur={2752} hauteur={1573} bord="bas" tailles={[1600]} className="vi-image" />
        <Vivant scene="boutique-rue" />
        <Revele className="vi-texte" debut="top 98%">
          <Titre id={controle.id} mots={controle.titre} className="vi-moyen" />
          <dl className="bo-trois">
            {controle.chiffres.map((c) => (
              <div key={c.legende} data-revele="monte">
                <dt>{c.legende}</dt>
                <dd>{c.valeur}<span className="bo-jauge" aria-hidden="true">{Array.from({ length: c.cases }, (_, i) => <i key={i} className={i < c.pleines ? 'est-plein' : undefined} />)}</span></dd>
              </div>
            ))}
          </dl>
        </Revele>
      </section>
    </>
  );
}
