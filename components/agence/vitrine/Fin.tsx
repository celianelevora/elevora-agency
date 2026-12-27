/**
 * SITE VITRINE, la fin, le soir : trois questions en trois colonnes, puis l'appel final. À droite, une petite vitrine en construction :
 * l'échafaudage, les blocs qui attendent, le plan déroulé. « Votre vitrine vous attend. Construisons-la. »
 */
import Link from 'next/link';
import BoutonRose from '@/components/agence/BoutonRose';
import Mots from '@/components/mouvement/Mots';
import Revele from '@/components/mouvement/Revele';
import Fond from '@/components/agence/lieux/Fond';
import Titre from './Titre';

interface Geste { href: string; texte: string }
interface Props {
  questions: { id: string; titre: readonly [string, string, string]; questions: readonly { question: string; answer: string }[] };
  appel: { id: string; titre: readonly [string, string]; texte: string; action: Geste; lien: Geste; courriel: string; lieu: string };
}

export default function Fin({ questions, appel }: Props) {
  return (
    <div className="vi-piece vi-fin">
      <Fond src="/agence/lieux/vitrine-chantier.webp" largeur={2752} hauteur={1573} bord="bas" tailles={[1600]} className="vi-image" />
      <section className="vi-questions" aria-labelledby={questions.id}>
        <Revele>
          <Titre id={questions.id} mots={questions.titre} className="vi-moyen" />
          <div className="vi-colonnes">
            {questions.questions.map((q) => (
              <div key={q.question} data-revele="monte"><h3>{q.question}</h3><p className="li-texte">{q.answer}</p></div>
            ))}
          </div>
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
