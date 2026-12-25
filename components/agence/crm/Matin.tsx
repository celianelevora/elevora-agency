/**
 * CRM/ERP, la fin : le jour est levé, on est dehors, au-dessus des nuages. Les questions, réponses visibles d'emblée (les
 * mêmes textes nourrissent faqSchema), puis les nuages deviennent la brume du pied commun. Le ciel est celui de l'accueil,
 * agrandi par scripts/rendu/crm-matin.mjs.
 */
import Mots from '@/components/mouvement/Mots';
import Revele from '@/components/mouvement/Revele';
import Fond from '@/components/agence/lieux/Fond';

interface Props {
  id: string;
  titre: string;
  questions: readonly { question: string; answer: string }[];
}

export default function Matin({ id, titre, questions }: Props) {
  return (
    <section className="li-piece li-sombre cr-matin" aria-labelledby={id}>
      <Fond src="/agence/lieux/crm-matin.webp" largeur={2752} hauteur={2150} bord="bas" tailles={[1600]} />
      <Revele className="cr-matin__texte">
        <h2 id={id} data-revele="lignes"><Mots texte={titre} /></h2>
        <ul>
          {questions.map((q) => (
            <li key={q.question} data-revele="monte">
              <h3>{q.question}</h3>
              <p className="li-texte">{q.answer}</p>
            </li>
          ))}
        </ul>
      </Revele>
    </section>
  );
}
