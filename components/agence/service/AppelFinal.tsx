/**
 * PAGE DE SERVICE, dernier mot : comment commencer.
 * Le jour redevient la nuit, en fondu, et finit exactement dans la couleur du pied de page commun (`--sv-pied`) :
 * ni bande, ni coupe entre les deux.
 */
import Link from 'next/link';
import Mots from '@/components/mouvement/Mots';
import Revele from '@/components/mouvement/Revele';
import BoutonRose from '@/components/agence/BoutonRose';

interface Props {
  id: string;
  titre: readonly string[];
  texte: string;
  action: { href: string; texte: string };
  lien?: { href: string; texte: string };
  courriel: string;
  lieu: string;
}

export default function AppelFinal({ id, titre, texte, action, lien, courriel, lieu }: Props) {
  return (
    <section className="sv-fin" aria-labelledby={id}>
      <Revele>
        <h2 id={id} data-revele="lignes">
          {titre.map((ligne, i) => (
            <span key={ligne} className="sv-ligne"><Mots texte={ligne} />{i < titre.length - 1 && ' '}</span>
          ))}
        </h2>
        <p className="sv-texte" data-revele="monte">{texte}</p>
        <p className="sv-actions" data-revele="monte">
          <BoutonRose href={action.href}>{action.texte}</BoutonRose>
          {lien && <Link href={lien.href} className="sv-lien">{lien.texte}</Link>}
        </p>
        <p className="sv-fin__contact" data-revele="monte"><a href={`mailto:${courriel}`}>{courriel}</a><span>{lieu}</span></p>
      </Revele>
    </section>
  );
}
