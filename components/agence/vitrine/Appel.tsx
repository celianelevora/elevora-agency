/**
 * L'APPEL FINAL, une pièce à lui seul (pages « Site vitrine » et « Site e-commerce ») : une grande phrase, un bouton, une adresse. À
 * droite, ce qui attend le client : sa petite vitrine en travaux, ou les colis livrés devant la porte.
 */
import Link from 'next/link';
import BoutonRose from '@/components/agence/BoutonRose';
import Revele from '@/components/mouvement/Revele';
import Fond from '@/components/agence/lieux/Fond';
import Vivant from '@/components/agence/rangee/Vivant';
import Titre from './Titre';

interface Geste { href: string; texte: string }
interface Props {
  id: string;
  titre: readonly [string, string, string?];
  texte: string;
  action: Geste;
  lien: Geste;
  courriel: string;
  lieu: string;
  image: string;
  classe: string;
}

export default function Appel({ id, titre, texte, action, lien, courriel, lieu, image, classe }: Props) {
  return (
    <section className={`li-piece vi-piece vi-appel ${classe}`} aria-labelledby={id}>
      <Fond src={`/agence/lieux/${image}.webp`} largeur={2752} hauteur={1573} bord="bas" tailles={[1600]} className="vi-image" />
      <Vivant scene={image} />
      <Revele className="vi-texte" debut="top 98%">
        <Titre id={id} mots={titre} className="vi-grand" />
        <p className="li-texte vi-chapeau" data-revele="monte">{texte}</p>
        <p className="vi-gestes" data-revele="monte"><BoutonRose href={action.href}>{action.texte}</BoutonRose><Link href={lien.href} className="cr-lien">{lien.texte}</Link></p>
        <p className="vi-petit vi-contact" data-revele="monte"><a href={`mailto:${courriel}`}>{courriel}</a><span>{lieu}</span></p>
      </Revele>
    </section>
  );
}
