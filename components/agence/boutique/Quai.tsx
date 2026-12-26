/**
 * SITE E-COMMERCE, le quai, en fin d'après-midi : la barque chargée des colis est prête à partir. Sur le mur du quai, le prix et ce
 * qu'il comprend ; sur l'eau calme, sous les reflets, les questions et l'appel final. « À partir de », hors taxes en grand, toutes
 * taxes comprises en petit à côté. L'image tient à la ligne du quai : si le texte est long, le mur s'allonge en haut, l'eau en bas.
 */
import Link from 'next/link';
import BoutonRose from '@/components/agence/BoutonRose';
import Revele from '@/components/mouvement/Revele';
import Fond from '@/components/agence/lieux/Fond';
import Titre from '@/components/agence/vitrine/Titre';

const TVA = 1.2;
const nombre = (n: number) => new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(n).replace(/\s/g, '\u00a0');

interface Geste { href: string; texte: string }
interface Props {
  prix: { id: string; titre: readonly [string, string]; ht: number; delai: string; note: string; action: Geste; compris: { titre: string; points: readonly string[] } };
  questions: { id: string; titre: readonly [string, string]; questions: readonly { question: string; answer: string }[] };
  appel: { id: string; titre: readonly [string, string, string]; texte: string; action: Geste; lien: Geste; courriel: string; lieu: string };
}

export default function Quai({ prix, questions, appel }: Props) {
  return (
    <div className="bo-piece bo-quai">
      <section className="bo-mur" aria-labelledby={prix.id}>
        <Fond src="/agence/lieux/boutique-quai.webp" largeur={2752} hauteur={3279} bord="bas" tailles={[1600]} className="bo-image" />
        <Revele className="bo-texte" debut="top 98%">
          <div>
            <Titre id={prix.id} mots={prix.titre} className="bo-grand" />
            <p className="cr-prix__ht bo-ht" data-revele="monte"><span>À partir de</span> {nombre(prix.ht)}&nbsp;€&nbsp;HT <small>{nombre(prix.ht * TVA)}&nbsp;€&nbsp;TTC</small></p>
            <p className="li-texte bo-delai" data-revele="monte">{prix.delai}</p>
            <p className="li-texte bo-suite" data-revele="monte">{prix.note}</p>
            <p className="bo-gestes" data-revele="monte"><BoutonRose href={prix.action.href}>{prix.action.texte}</BoutonRose></p>
          </div>
          <div className="bo-compris" data-revele="monte">
            <h3 className="cr-sous">{prix.compris.titre}</h3>
            <ul>{prix.compris.points.map((p) => <li key={p} className="li-texte">{p}</li>)}</ul>
          </div>
        </Revele>
      </section>
      <div className="bo-eau">
        <section className="bo-questions" aria-labelledby={questions.id}>
          <Revele>
            <Titre id={questions.id} mots={questions.titre} className="bo-moyen" />
            {questions.questions.map((q) => (
              <div key={q.question} data-revele="monte"><h3 className="cr-sous">{q.question}</h3><p className="li-texte">{q.answer}</p></div>
            ))}
          </Revele>
        </section>
        <section className="bo-appel" aria-labelledby={appel.id}>
          <Revele>
            <Titre id={appel.id} mots={appel.titre} className="bo-moyen" />
            <p className="li-texte bo-suite" data-revele="monte">{appel.texte}</p>
            <p className="bo-gestes" data-revele="monte"><BoutonRose href={appel.action.href}>{appel.action.texte}</BoutonRose><Link href={appel.lien.href} className="cr-lien">{appel.lien.texte}</Link></p>
            <p className="bo-petit bo-contact" data-revele="monte"><a href={`mailto:${appel.courriel}`}>{appel.courriel}</a><span>{appel.lieu}</span></p>
          </Revele>
        </section>
      </div>
    </div>
  );
}
