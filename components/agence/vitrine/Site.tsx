/**
 * SITE VITRINE, l'ouverture : le matin, un vrai site apparaît sur un grand écran, le voile rose vient d'en glisser. Le même site est
 * sur le téléphone à côté. « Votre marque » est un modèle, pas un client. Le texte est sur le mur nu, à gauche.
 */
import type { ReactNode } from 'react';
import Link from 'next/link';
import BoutonRose from '@/components/agence/BoutonRose';
import Fond from '@/components/agence/lieux/Fond';

interface Geste { href: string; texte: string }
interface Props {
  id: string;
  titre: readonly [string, string, string?];
  chapeau: string;
  action: Geste;
  lien: Geste;
  mentions: readonly (string | { texte: string; href: string })[];
  /** L'image et la classe de la pièce : celles de la page « Site vitrine » si rien n'est dit. */
  image?: string;
  classe?: string;
  /** Ce qui bouge dans l'image, posé juste après elle (rangee/Vivant.tsx). */
  vivant?: ReactNode;
  complement: { avant: string; href: string; texte: string };
}

export default function Site({ id, titre, chapeau, action, lien, mentions, complement, image = 'vitrine-site', classe = '', vivant }: Props) {
  return (
    <section className={`li-piece li-accueil vi-piece vi-site ${classe}`} aria-labelledby={id}>
      <Fond src={`/agence/lieux/${image}.webp`} largeur={2752} hauteur={1573} bord="bas" tailles={[1600]} vite className="vi-image" />
      {vivant}
      <div className="vi-texte">
        <h1 id={id}>{titre[0]}<br /><span className="li-accent">{titre[1]}</span> {titre[2]}</h1>
        <p className="li-texte vi-chapeau">{chapeau}</p>
        <p className="vi-gestes"><BoutonRose href={action.href}>{action.texte}</BoutonRose><Link href={lien.href} className="cr-lien">{lien.texte}</Link></p>
        <ul className="vi-mentions vi-petit">{mentions.map((m) => (typeof m === 'string' ? <li key={m}>{m}</li> : <li key={m.texte}><Link href={m.href}>{m.texte}</Link></li>))}</ul>
        <p className="vi-petit vi-complement">{complement.avant} <Link href={complement.href}>{complement.texte}</Link></p>
      </div>
    </section>
  );
}
