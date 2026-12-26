/**
 * APPLICATION WEB ET MOBILE, la table à tracer, la nuit : la sphère n'est encore qu'un dessin de laiton sur l'ardoise. Les trois
 * profils, à droite, sont ceux qui arrivent avec une idée.
 */
import Revele from '@/components/mouvement/Revele';
import Fond from '@/components/agence/lieux/Fond';
import Titre from '@/components/agence/vitrine/Titre';

interface Props { id: string; titre: readonly [string, string]; profils: readonly { titre: string; texte: string }[] }

export default function Trace({ id, titre, profils }: Props) {
  return (
    <section className="li-piece li-sombre ob-piece ob-trace" aria-labelledby={id}>
      <Fond src="/agence/lieux/application-trace.webp" largeur={2752} hauteur={1844} bord="bas" tailles={[1600]} className="ob-image" />
      <Revele className="ob-texte" debut="top 98%">
        <Titre id={id} mots={titre} className="ob-moyen" />
        <ul>
          {profils.map((p) => <li key={p.titre} data-revele="monte"><h3 className="cr-sous">{p.titre}</h3><p className="li-texte">{p.texte}</p></li>)}
        </ul>
      </Revele>
    </section>
  );
}
