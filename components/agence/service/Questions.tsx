/** PAGE DE SERVICE, troisième temps : les questions, réponses visibles d'emblée. Les mêmes textes nourrissent faqSchema. */
import Mots from '@/components/mouvement/Mots';
import Revele from '@/components/mouvement/Revele';

interface Props {
  id: string;
  titre: string;
  questions: readonly { question: string; answer: string }[];
}

export default function Questions({ id, titre, questions }: Props) {
  return (
    <section className="sv-questions" aria-labelledby={id}>
      <Revele>
        <h2 id={id} data-revele="lignes"><Mots texte={titre} /></h2>
        <ul>
          {questions.map((q) => (
            <li key={q.question} data-revele="monte">
              <h3>{q.question}</h3>
              <p className="sv-texte">{q.answer}</p>
            </li>
          ))}
        </ul>
      </Revele>
    </section>
  );
}
