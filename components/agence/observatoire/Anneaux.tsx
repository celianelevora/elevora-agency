/**
 * APPLICATION WEB ET MOBILE, les anneaux, le matin : la sphère en quatre pièces, chacune sur son médaillon de lapis. Un module sous
 * chaque pièce.
 */
import Revele from '@/components/mouvement/Revele';
import Fond from '@/components/agence/lieux/Fond';
import Titre from '@/components/agence/vitrine/Titre';

interface Props { id: string; titre: readonly [string, string]; modules: readonly { mot: string; titre: string; texte: string }[] }

export default function Anneaux({ id, titre, modules }: Props) {
  return (
    <section className="li-piece ob-piece ob-anneaux" aria-labelledby={id}>
      <Fond src="/agence/lieux/application-anneaux.webp" largeur={2752} hauteur={1836} bord="bas" tailles={[1600]} className="ob-image" />
      <Revele className="ob-texte" debut="top 98%">
        <Titre id={id} mots={titre} className="ob-grand" />
        <ul>
          {modules.map((m) => <li key={m.mot} data-revele="monte"><p className="ob-mot">{m.mot}</p><h3 className="cr-sous">{m.titre}</h3><p className="li-texte">{m.texte}</p></li>)}
        </ul>
      </Revele>
    </section>
  );
}
