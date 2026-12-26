/**
 * CRM/ERP, la dernière salle, la nuit : une bibliothèque, un casier de marbre rempli de rouleaux. Les questions sont à droite,
 * sur le mur nu, réponses visibles d'emblée (les mêmes textes nourrissent faqSchema). Elle remplace le ciel du matin (retour de
 * Célian du 26/12/2026 : un seul ciel par page, tout en bas, dans le pied commun).
 */
import Mots from '@/components/mouvement/Mots';
import Revele from '@/components/mouvement/Revele';
import Fond from '@/components/agence/lieux/Fond';

interface Props {
  id: string;
  titre: string;
  questions: readonly { question: string; answer: string }[];
}

export default function Bibliotheque({ id, titre, questions }: Props) {
  return (
    <section className="li-piece li-sombre cr-biblio" aria-labelledby={id}>
      <Fond src="/agence/lieux/crm-bibliotheque.webp" largeur={2752} hauteur={2064} bord="bas" tailles={[1600]} className="cr-biblio__image" />
      <Revele className="cr-biblio__texte">
        <h2 id={id} className="cr-titre" data-revele="lignes"><Mots texte={titre} /></h2>
        <ul>
          {questions.map((q) => (
            <li key={q.question} data-revele="monte">
              <h3 className="cr-sous">{q.question}</h3>
              <p className="li-texte">{q.answer}</p>
            </li>
          ))}
        </ul>
      </Revele>
    </section>
  );
}
