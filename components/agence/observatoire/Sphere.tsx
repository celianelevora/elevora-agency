/**
 * APPLICATION WEB ET MOBILE, la sphère, au petit jour : une sphère armillaire de laiton devant un disque de lapis creusé dans le mur, et
 * sa petite sœur de poche à côté : le grand écran et le petit. Le texte est sur le mur nu, à gauche.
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

export default function Sphere({ id, titre, chapeau, action, lien, mentions, complement }: Props) {
  return (
    <section className="li-piece ob-piece ob-sphere" aria-labelledby={id}>
      <Fond src="/agence/lieux/application-sphere.webp" largeur={2752} hauteur={1857} bord="bas" tailles={[1600]} vite className="ob-image" />
      <div className="ob-texte">
        <h1 id={id}>{titre[0]}<br /><span className="li-accent">{titre[1]}</span></h1>
        <p className="li-texte ob-chapeau">{chapeau}</p>
        <p className="ob-gestes"><BoutonRose href={action.href}>{action.texte}</BoutonRose><Link href={lien.href} className="cr-lien">{lien.texte}</Link></p>
        <ul className="ob-mentions ob-petit">{mentions.map((m) => <li key={m}>{m}</li>)}</ul>
        <p className="ob-petit ob-complement">{complement.avant} <Link href={complement.href}>{complement.texte}</Link></p>
      </div>
    </section>
  );
}
