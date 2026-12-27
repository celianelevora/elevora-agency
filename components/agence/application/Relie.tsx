/**
 * APPLICATION, ce que l'on construit, le jour : à gauche, un même câble rose relie l'ordinateur, le téléphone, trois outils et la base
 * de données en tambours de colonne. À droite, sur le mur nu, les quatre modules, deux par deux.
 */
import Revele from '@/components/mouvement/Revele';
import Fond from '@/components/agence/lieux/Fond';
import Titre from '@/components/agence/vitrine/Titre';

interface Props { id: string; titre: readonly [string, string]; modules: readonly { mot: string; titre: string; texte: string }[] }

export default function Relie({ id, titre, modules }: Props) {
  return (
    <section className="li-piece vi-piece ap-relie" aria-labelledby={id}>
      <Fond src="/agence/lieux/application-relie.webp" largeur={2752} hauteur={1573} bord="bas" tailles={[1600]} className="vi-image" />
      <Revele className="vi-texte" debut="top 98%">
        <Titre id={id} mots={titre} className="vi-moyen" />
        <ul>
          {modules.map((m) => (
            <li key={m.mot} data-revele="monte"><h3 className="cr-sous">{m.titre}</h3><p className="ap-mot">{m.mot}</p><p className="li-texte">{m.texte}</p></li>
          ))}
        </ul>
      </Revele>
    </section>
  );
}
