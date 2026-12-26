/**
 * LANDING PAGE, la clepsydre, la nuit : une horloge à eau, graduée de laiton. Le délai, écrit en très grand sur le mur nu.
 */
import Revele from '@/components/mouvement/Revele';
import Fond from '@/components/agence/lieux/Fond';
import Titre from '@/components/agence/vitrine/Titre';

interface Props { id: string; duree: string; titre: readonly [string, string]; texte: string }

export default function Clepsydre({ id, duree, titre, texte }: Props) {
  return (
    <section className="li-piece li-sombre fo-piece fo-clepsydre" aria-labelledby={id}>
      <Fond src="/agence/lieux/landing-clepsydre.webp" largeur={2752} hauteur={1881} bord="bas" tailles={[1600]} className="fo-image" />
      <Revele className="fo-texte" debut="top 98%">
        <p className="fo-duree" data-revele="monte">{duree}</p>
        <Titre id={id} mots={titre} className="fo-moyen" />
        <p className="li-texte fo-suite" data-revele="monte">{texte}</p>
      </Revele>
    </section>
  );
}
