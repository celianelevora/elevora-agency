/**
 * SITE E-COMMERCE, la devanture, la nuit : une façade à deux étages, à gauche. Devant la fenêtre de l'étage, les trois profils ;
 * devant la boutique restée allumée, « à votre nom, sous votre contrôle » et ses trois chiffres (24/7 : elle vend la nuit aussi).
 * Deux titres, deux sections, une seule image.
 */
import Revele from '@/components/mouvement/Revele';
import Fond from '@/components/agence/lieux/Fond';
import Titre from '@/components/agence/vitrine/Titre';

interface Props {
  profils: { id: string; titre: readonly [string, string, string]; texte: string; profils: readonly { mot: string; titre: string; texte: string }[] };
  controle: { id: string; titre: readonly [string, string]; chiffres: readonly { valeur: string; legende: string }[] };
}

export default function Devanture({ profils, controle }: Props) {
  return (
    <div className="li-sombre bo-piece bo-devanture">
      <Fond src="/agence/lieux/boutique-devanture.webp" largeur={2752} hauteur={2880} bord="bas" tailles={[1600]} className="bo-image" />
      <section className="bo-texte bo-profils" aria-labelledby={profils.id}>
        <Revele debut="top 98%">
          <Titre id={profils.id} mots={profils.titre} className="bo-moyen" />
          <p className="li-texte bo-suite" data-revele="monte">{profils.texte}</p>
          <ul>
            {profils.profils.map((p) => (
              <li key={p.titre} data-revele="monte">
                <p className="bo-mot">{p.mot}</p>
                <div><h3>{p.titre}</h3><p className="li-texte">{p.texte}</p></div>
              </li>
            ))}
          </ul>
        </Revele>
      </section>
      <section className="bo-controle" aria-labelledby={controle.id}>
        <Revele>
          <Titre id={controle.id} mots={controle.titre} className="bo-moyen" />
          <dl>
            {controle.chiffres.map((c) => (
              <div key={c.legende} data-revele="monte"><dt className="li-texte">{c.legende}</dt><dd>{c.valeur}</dd></div>
            ))}
          </dl>
        </Revele>
      </section>
    </div>
  );
}
