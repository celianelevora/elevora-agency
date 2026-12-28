/**
 * LANDING PAGE, les quatre étages, le jour : la page en quatre morceaux sur deux tringles de laiton, l'accroche, la promesse, la preuve,
 * le bouton. Sur un ordinateur, chaque ligne de texte est à la hauteur exacte de son morceau.
 */
import Revele from '@/components/mouvement/Revele';
import Fond from '@/components/agence/lieux/Fond';
import Vivant from '@/components/agence/rangee/Vivant';
import Titre from '@/components/agence/vitrine/Titre';

interface Props { id: string; titre: readonly [string, string, string?]; etages: readonly { titre: string; texte: string }[] }

export default function Etages({ id, titre, etages }: Props) {
  return (
    <section className="li-piece vi-piece la-etages" aria-labelledby={id}>
      <Fond src="/agence/lieux/landing-etages.webp" largeur={2752} hauteur={1573} bord="bas" tailles={[1600]} className="vi-image" />
      <Vivant scene="landing-etages" />
      <Revele className="vi-texte" debut="top 98%">
        <Titre id={id} mots={titre} className="vi-moyen" />
        <ol>
          {etages.map((e) => <li key={e.titre} data-revele="monte"><h3>{e.titre}</h3><p className="li-texte">{e.texte}</p></li>)}
        </ol>
      </Revele>
    </section>
  );
}
