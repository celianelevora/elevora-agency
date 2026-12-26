/**
 * SITE VITRINE, l'ouverture : le matin, une forme sous une toile rose, dans une tache de soleil. Le visiteur ne sait pas encore ce
 * que c'est : une lyre, que la page dévoile de partie en partie. Le texte est sur le mur nu, à gauche.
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

export default function Voile({ id, titre, chapeau, action, lien, mentions, complement }: Props) {
  return (
    <section className="li-piece li-accueil vi-piece vi-voile" aria-labelledby={id}>
      <Fond src="/agence/lieux/vitrine-voile.webp" largeur={2752} hauteur={1549} bord="bas" tailles={[1600]} vite className="vi-image" />
      <div className="vi-texte">
        <h1 id={id}>{titre[0]}<br /><span className="li-accent">{titre[1]}</span> {titre[2]}</h1>
        <p className="li-texte vi-chapeau">{chapeau}</p>
        <p className="vi-gestes"><BoutonRose href={action.href}>{action.texte}</BoutonRose><Link href={lien.href} className="cr-lien">{lien.texte}</Link></p>
        <ul className="vi-mentions vi-petit">{mentions.map((m) => <li key={m}>{m}</li>)}</ul>
        <p className="vi-petit vi-complement">{complement.avant} <Link href={complement.href}>{complement.texte}</Link></p>
      </div>
    </section>
  );
}
