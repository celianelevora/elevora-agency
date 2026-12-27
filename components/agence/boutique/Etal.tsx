/**
 * SITE E-COMMERCE, l'étal : l'après-midi, un comptoir sous son auvent rayé, des colis noués de framboise. Un de ces colis ira
 * jusqu'à la barque du bas de page. Le texte est sur le mur nu, à gauche.
 */
import Link from 'next/link';
import BoutonRose from '@/components/agence/BoutonRose';
import Fond from '@/components/agence/lieux/Fond';

interface Geste { href: string; texte: string }
interface Props {
  id: string;
  titre: readonly [string, string];
  chapeau: string;
  action: Geste;
  lien: Geste;
  mentions: readonly string[];
  complement: { avant: string; href: string; texte: string };
}

export default function Etal({ id, titre, chapeau, action, lien, mentions, complement }: Props) {
  return (
    <section className="li-piece li-accueil bo-piece bo-etal" aria-labelledby={id}>
      <Fond src="/agence/lieux/boutique-etal.webp" largeur={2752} hauteur={1624} bord="bas" tailles={[1600]} vite className="bo-image" />
      <div className="bo-texte">
        <h1 id={id}>{titre[0]}<br /><span className="li-accent">{titre[1]}</span></h1>
        <p className="li-texte bo-chapeau">{chapeau}</p>
        <p className="bo-gestes"><BoutonRose href={action.href}>{action.texte}</BoutonRose><Link href={lien.href} className="cr-lien">{lien.texte}</Link></p>
        <ul className="bo-mentions bo-petit">{mentions.map((m) => <li key={m}>{m}</li>)}</ul>
        <p className="bo-petit bo-complement">{complement.avant} <Link href={complement.href}>{complement.texte}</Link></p>
      </div>
    </section>
  );
}
