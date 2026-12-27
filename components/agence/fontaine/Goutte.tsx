/**
 * LANDING PAGE, la goutte : une eau claire vue d'aplomb. La goutte tombe à un seul endroit, les cercles et les pétales se rassemblent
 * autour d'elle : c'est ce que dit la phrase, « un site disperse l'attention, une landing page la concentre ».
 */
import Revele from '@/components/mouvement/Revele';
import Fond from '@/components/agence/lieux/Fond';
import Titre from '@/components/agence/vitrine/Titre';

interface Props { id: string; titre: readonly [string, string]; texte: string }

export default function Goutte({ id, titre, texte }: Props) {
  return (
    <section className="li-piece fo-piece fo-goutte" aria-labelledby={id}>
      <Fond src="/agence/lieux/landing-goutte.webp" largeur={2752} hauteur={1500} bord="bas" tailles={[1600]} className="fo-image" />
      <Revele className="fo-texte" debut="top 98%">
        <Titre id={id} mots={titre} className="fo-manifeste" />
        <p className="li-texte fo-chapeau" data-revele="monte">{texte}</p>
      </Revele>
    </section>
  );
}
