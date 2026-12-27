/**
 * LANDING PAGE, la source, à l'heure bleue : dans un haut mur sombre, une niche où couve une lueur rose. Un bec de laiton verse dans
 * une coupe ; il n'en part qu'un seul filet d'eau, qui descend ensuite toute la page. Le texte est sur le mur nu, à gauche.
 */
import Link from 'next/link';
import BoutonRose from '@/components/agence/BoutonRose';
import Fond from '@/components/agence/lieux/Fond';

interface Geste { href: string; texte: string }
interface Props {
  id: string;
  titre: readonly [string, string, string];
  chapeau: string;
  action: Geste;
  lien: Geste;
  mentions: readonly string[];
  complement: { avant: string; href: string; texte: string };
}

export default function Source({ id, titre, chapeau, action, lien, mentions, complement }: Props) {
  return (
    <section className="li-piece li-sombre fo-piece fo-source" aria-labelledby={id}>
      <Fond src="/agence/lieux/landing-source.webp" largeur={2752} hauteur={1934} bord="bas" tailles={[1600]} vite className="fo-image" />
      <div className="fo-texte">
        <h1 id={id}>{titre[0]}<br />{titre[1]} <span className="li-accent">{titre[2]}</span></h1>
        <p className="li-texte fo-chapeau">{chapeau}</p>
        <p className="fo-gestes"><BoutonRose href={action.href}>{action.texte}</BoutonRose><Link href={lien.href} className="cr-lien">{lien.texte}</Link></p>
        <ul className="fo-mentions fo-petit">{mentions.map((m) => <li key={m}>{m}</li>)}</ul>
        <p className="fo-petit fo-complement">{complement.avant} <Link href={complement.href}>{complement.texte}</Link></p>
      </div>
    </section>
  );
}
