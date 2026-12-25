/**
 * CRM/ERP, dehors, la nuit : un grand escalier de marbre au-dessus de la mer de nuages. Une étape par palier ; chaque texte
 * est posé sur sa marche. Sous 1180 px, la liste d'abord, l'escalier dessous.
 */
import Link from 'next/link';
import type { CSSProperties } from 'react';
import Mots from '@/components/mouvement/Mots';
import Revele from '@/components/mouvement/Revele';
import Fond from '@/components/agence/lieux/Fond';

interface Props {
  id: string;
  titre: string;
  etapes: readonly { titre: string; texte: string }[];
  lien: { href: string; texte: string };
}

export default function Escalier({ id, titre, etapes, lien }: Props) {
  return (
    <section className="li-piece li-sombre cr-escalier" aria-labelledby={id}>
      <Fond src="/agence/lieux/crm-escalier.webp" largeur={2752} hauteur={1540} bord="bas" tailles={[1600]} />
      <Revele className="cr-escalier__texte">
        <h2 id={id} data-revele="lignes"><Mots texte={titre} /></h2>
        <p className="cr-escalier__lien" data-revele="monte"><Link href={lien.href} className="cr-lien">{lien.texte}</Link></p>
        <ol>
          {etapes.map((e, i) => (
            <li key={e.titre} style={{ '--i': i } as CSSProperties} data-revele="monte">
              <h3>{e.titre}</h3>
              <p className="li-texte">{e.texte}</p>
            </li>
          ))}
        </ol>
      </Revele>
    </section>
  );
}
