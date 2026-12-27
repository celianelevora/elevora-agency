/**
 * APPLICATION, le socle technique, la nuit : un immeuble en coupe, un étage par couche. Les écrans en haut, le moteur, les téléphones,
 * les serveurs en bas. Sur un ordinateur, chaque ligne de texte est à la hauteur exacte de son étage.
 */
import Revele from '@/components/mouvement/Revele';
import Fond from '@/components/agence/lieux/Fond';
import Vivant from '@/components/agence/rangee/Vivant';
import Titre from '@/components/agence/vitrine/Titre';

interface Props { id: string; titre: readonly [string, string]; couches: readonly { mot: string; titre: string; texte: string }[] }

export default function Tour({ id, titre, couches }: Props) {
  return (
    <section className="li-piece li-sombre vi-piece ap-tour" aria-labelledby={id}>
      <Fond src="/agence/lieux/application-tour.webp" largeur={2752} hauteur={1573} bord="bas" tailles={[1600]} className="vi-image" />
      <Vivant scene="application-tour" />
      <Revele className="vi-texte" debut="top 98%">
        <Titre id={id} mots={titre} className="vi-moyen" />
        <ul>
          {couches.map((c) => (
            <li key={c.mot} data-revele="monte"><p className="vi-mot">{c.mot}</p><div><h3>{c.titre}</h3><p className="li-texte">{c.texte}</p></div></li>
          ))}
        </ul>
      </Revele>
    </section>
  );
}
