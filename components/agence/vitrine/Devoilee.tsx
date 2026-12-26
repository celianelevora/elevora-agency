/**
 * SITE VITRINE, la lyre dévoilée, au grand jour : elle est debout sur un haut massif, la toile pend jusqu'au sol. À gauche, le même
 * mur nu du haut en bas : le prix, puis les questions, puis l'appel final. « À partir de », hors taxes en grand, toutes taxes
 * comprises en petit à côté (règle de Célian, 26/12/2026). Même montant que la page Tarifs.
 */
import Link from 'next/link';
import BoutonRose from '@/components/agence/BoutonRose';
import Mots from '@/components/mouvement/Mots';
import Revele from '@/components/mouvement/Revele';
import Fond from '@/components/agence/lieux/Fond';
import Titre from './Titre';

const TVA = 1.2;
const nombre = (n: number) => new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(n).replace(/\s/g, '\u00a0');

interface Geste { href: string; texte: string }
interface Props {
  prix: { id: string; titre: readonly [string, string, string]; ht: number; delai: string; action: Geste; paiement: { titre: string; texte: string }; compris: { titre: string; points: readonly string[] } };
  questions: { id: string; titre: readonly [string, string, string]; questions: readonly { question: string; answer: string }[] };
  appel: { id: string; titre: readonly [string, string]; texte: string; action: Geste; lien: Geste; courriel: string; lieu: string };
}

export default function Devoilee({ prix, questions, appel }: Props) {
  return (
    <div className="vi-piece vi-devoilee">
      <Fond src="/agence/lieux/vitrine-devoilee.webp" largeur={2752} hauteur={3513} bord="bas" tailles={[1600]} className="vi-image" />
      <section className="vi-texte" aria-labelledby={prix.id}>
        <Revele debut="top 98%">
          <Titre id={prix.id} mots={prix.titre} className="vi-grand" />
          <p className="cr-prix__ht vi-ht" data-revele="monte"><span>À partir de</span> {nombre(prix.ht)}&nbsp;€&nbsp;HT <small>{nombre(prix.ht * TVA)}&nbsp;€&nbsp;TTC</small></p>
          <p className="li-texte vi-suite" data-revele="monte">{prix.delai}</p>
          <p className="vi-gestes" data-revele="monte"><BoutonRose href={prix.action.href}>{prix.action.texte}</BoutonRose></p>
          <div className="vi-details">
            <div data-revele="monte"><h3 className="cr-sous">{prix.paiement.titre}</h3><p className="li-texte">{prix.paiement.texte}</p></div>
            <div data-revele="monte"><h3 className="cr-sous">{prix.compris.titre}</h3><ul>{prix.compris.points.map((p) => <li key={p} className="li-texte">{p}</li>)}</ul></div>
          </div>
        </Revele>
      </section>
      <section className="vi-questions" aria-labelledby={questions.id}>
        <Revele>
          <Titre id={questions.id} mots={questions.titre} className="vi-moyen" />
          {questions.questions.map((q) => (
            <div key={q.question} data-revele="monte"><h3 className="cr-sous">{q.question}</h3><p className="li-texte">{q.answer}</p></div>
          ))}
        </Revele>
      </section>
      <section className="vi-appel" aria-labelledby={appel.id}>
        <Revele>
          <h2 id={appel.id} className="vi-moyen" data-revele="lignes"><Mots texte={appel.titre[0]} /> <span className="li-accent"><Mots texte={appel.titre[1]} /></span></h2>
          <p className="li-texte vi-suite" data-revele="monte">{appel.texte}</p>
          <p className="vi-gestes" data-revele="monte"><BoutonRose href={appel.action.href}>{appel.action.texte}</BoutonRose><Link href={appel.lien.href} className="cr-lien">{appel.lien.texte}</Link></p>
          <p className="vi-petit vi-contact" data-revele="monte"><a href={`mailto:${appel.courriel}`}>{appel.courriel}</a><span>{appel.lieu}</span></p>
        </Revele>
      </section>
    </div>
  );
}
