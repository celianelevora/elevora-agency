/**
 * LANDING PAGE, la cascade, la nuit : quatre vasques l'une sous l'autre, l'eau descend de l'une à l'autre. Un étage de la page en face
 * de chacune ; un filet mène de chaque texte au bord de sa vasque.
 */
import Revele from '@/components/mouvement/Revele';
import Fond from '@/components/agence/lieux/Fond';
import Titre from '@/components/agence/vitrine/Titre';

interface Props { id: string; titre: readonly [string, string, string]; etages: readonly { titre: string; texte: string }[] }

export default function Cascade({ id, titre, etages }: Props) {
  return (
    <section className="li-piece li-sombre fo-piece fo-cascade" aria-labelledby={id}>
      <Fond src="/agence/lieux/landing-cascade.webp" largeur={2752} hauteur={2315} bord="bas" tailles={[1600]} className="fo-image" />
      <Revele className="fo-texte" debut="top 98%">
        <Titre id={id} mots={titre} className="fo-grand" />
        <ol>
          {etages.map((e) => (
            <li key={e.titre} data-revele="monte"><h3 className="cr-sous">{e.titre}</h3><p className="li-texte">{e.texte}</p></li>
          ))}
        </ol>
      </Revele>
    </section>
  );
}
