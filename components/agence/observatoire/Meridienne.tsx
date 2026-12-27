/**
 * APPLICATION WEB ET MOBILE, la méridienne, avant l'aube : une ligne de laiton traverse le sol, un repère par étape. La lumière a déjà
 * touché les trois premiers ; elle est sur le quatrième, la mise en production.
 */
import Revele from '@/components/mouvement/Revele';
import Fond from '@/components/agence/lieux/Fond';
import Titre from '@/components/agence/vitrine/Titre';

interface Props { id: string; titre: readonly [string, string]; etapes: readonly { titre: string; texte: string }[] }

export default function Meridienne({ id, titre, etapes }: Props) {
  return (
    <section className="li-piece li-sombre ob-piece ob-meridienne" aria-labelledby={id}>
      <Fond src="/agence/lieux/application-meridienne.webp" largeur={2752} hauteur={2198} bord="bas" tailles={[1600]} className="ob-image" />
      <Revele className="ob-texte" debut="top 98%">
        <Titre id={id} mots={titre} className="ob-grand" />
        <ol>
          {etapes.map((e) => <li key={e.titre} data-revele="monte"><h3 className="cr-sous">{e.titre}</h3><p className="li-texte">{e.texte}</p></li>)}
        </ol>
      </Revele>
    </section>
  );
}
