/**
 * CRM/ERP, la nuit : un grand escalier de marbre le long d'un mur bleu nuit, une lampe par palier, un palier par étape.
 * Le titre et les quatre étapes sont sur le mur nu, au-dessus ; chaque colonne est à l'aplomb de son palier (retour de Célian
 * du 26/12/2026 : garder l'escalier, sortir le texte des marches). Sous 1180 px, la liste d'abord, l'escalier dessous.
 */
import Link from 'next/link';
import Mots from '@/components/mouvement/Mots';
import Revele from '@/components/mouvement/Revele';
import Fond from '@/components/agence/lieux/Fond';
import Vivant from '@/components/agence/rangee/Vivant';

interface Props {
  id: string;
  titre: readonly [string, string];
  etapes: readonly { titre: string; texte: string }[];
  lien: { href: string; texte: string };
}

export default function Escalier({ id, titre, etapes, lien }: Props) {
  return (
    <section className="li-piece li-sombre cr-escalier" aria-labelledby={id}>
      <Fond src="/agence/lieux/crm-escalier.webp" largeur={2752} hauteur={1754} bord="bas" tailles={[1600]} />
      <Vivant scene="crm-escalier" />
      <Revele className="cr-escalier__texte">
        <h2 id={id} className="cr-titre" data-revele="lignes"><Mots texte={titre[0]} /> <span className="li-accent"><Mots texte={titre[1]} /></span></h2>
        <p className="cr-escalier__lien" data-revele="monte"><Link href={lien.href} className="cr-lien">{lien.texte}</Link></p>
        <ol>
          {etapes.map((e) => (
            <li key={e.titre} data-revele="monte">
              <h3 className="cr-sous">{e.titre}</h3>
              <p className="li-texte">{e.texte}</p>
            </li>
          ))}
        </ol>
      </Revele>
    </section>
  );
}
