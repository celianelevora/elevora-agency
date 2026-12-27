/**
 * APPLICATION WEB ET MOBILE, l'observatoire le soir : la première pièce, retournée, le globe allumé. Les questions, puis l'appel final,
 * à droite de la sphère. Le sol s'efface dans la clarté du pied.
 */
import Link from 'next/link';
import BoutonRose from '@/components/agence/BoutonRose';
import Revele from '@/components/mouvement/Revele';
import Fond from '@/components/agence/lieux/Fond';
import Titre from '@/components/agence/vitrine/Titre';

interface Geste { href: string; texte: string }
interface Props {
  questions: { id: string; titre: readonly [string, string, string]; questions: readonly { question: string; answer: string }[] };
  appel: { id: string; titre: readonly [string, string]; texte: string; action: Geste; lien: Geste; courriel: string; lieu: string };
}

// « dites-nous », « donnons-lui » : jamais coupés au trait d'union
const lie = (t: string) => t.replace(/-(?=(il|elle|nous|vous|lui)\b)/gi, '-\u2060');

export default function Soir({ questions, appel }: Props) {
  return (
    <div className="li-sombre ob-piece ob-soir">
      <Fond src="/agence/lieux/application-soir.webp" largeur={2752} hauteur={1954} bord="bas" tailles={[1600]} className="ob-image" />
      <section className="ob-questions" aria-labelledby={questions.id}>
        <Revele debut="top 98%">
          <Titre id={questions.id} mots={questions.titre} className="ob-moyen" />
          <div className="ob-paires">
            {questions.questions.map((q) => <div key={q.question} data-revele="monte"><h3 className="cr-sous">{q.question}</h3><p className="li-texte">{q.answer}</p></div>)}
          </div>
        </Revele>
      </section>
      <section className="ob-appel" aria-labelledby={appel.id}>
        <Revele debut="top 98%">
          <Titre id={appel.id} mots={[appel.titre[0], lie(appel.titre[1])]} className="ob-moyen" />
          <p className="li-texte ob-suite" data-revele="monte">{lie(appel.texte)}</p>
          <p className="ob-gestes" data-revele="monte"><BoutonRose href={appel.action.href}>{appel.action.texte}</BoutonRose><Link href={appel.lien.href} className="cr-lien">{appel.lien.texte}</Link></p>
          <p className="ob-petit ob-contact" data-revele="monte"><a href={`mailto:${appel.courriel}`}>{appel.courriel}</a><span>{appel.lieu}</span></p>
        </Revele>
      </section>
    </div>
  );
}
