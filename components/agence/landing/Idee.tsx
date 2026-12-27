/**
 * LANDING PAGE, une idée seule sur son mur : le poteau aux huit directions et le bouton éclairé (la nuit), le calendrier de deux à
 * quatre semaines (le jour). Un titre, une phrase, rien d'autre : la page fait ce qu'elle dit.
 */
import Revele from '@/components/mouvement/Revele';
import Fond from '@/components/agence/lieux/Fond';
import Vivant from '@/components/agence/rangee/Vivant';
import Titre from '@/components/agence/vitrine/Titre';

interface Props { id: string; titre: readonly [string, string, string?]; texte: string; image: string; classe: string }

export default function Idee({ id, titre, texte, image, classe }: Props) {
  return (
    <section className={`li-piece vi-piece vi-appel ${classe}`} aria-labelledby={id}>
      <Fond src={`/agence/lieux/${image}.webp`} largeur={2752} hauteur={1573} bord="bas" tailles={[1600]} className="vi-image" />
      <Vivant scene={image} />
      <Revele className="vi-texte" debut="top 98%">
        <Titre id={id} mots={titre} className="vi-grand" />
        <p className="li-texte vi-chapeau" data-revele="monte">{texte}</p>
      </Revele>
    </section>
  );
}
