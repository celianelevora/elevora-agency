/**
 * LES QUESTIONS, une pièce à elles seules (pages « Site vitrine » et « Site e-commerce ») : chaque question est un vrai titre, nettement
 * plus fort que sa réponse (retour de Célian sur la page Agence, 26/12/2026). Le décor est à gauche, le mur de droite est nu.
 */
import Revele from '@/components/mouvement/Revele';
import Fond from '@/components/agence/lieux/Fond';
import Vivant from '@/components/agence/rangee/Vivant';
import Titre from './Titre';

interface Props {
  id: string;
  titre: readonly [string, string, string?];
  questions: readonly { question: string; answer: string }[];
  /** Le nom de l'image dans public/agence/lieux, et la classe de la pièce (sa couleur de mur, son recadrage au téléphone). */
  image: string;
  classe: string;
}

export default function Questions({ id, titre, questions, image, classe }: Props) {
  return (
    <section className={`li-piece vi-piece vi-questions ${classe}`} aria-labelledby={id}>
      <Fond src={`/agence/lieux/${image}.webp`} largeur={2752} hauteur={1573} bord="bas" tailles={[1600]} className="vi-image" />
      <Vivant scene={image} />
      <Revele className="vi-texte" debut="top 98%">
        <Titre id={id} mots={titre} className="vi-moyen" />
        <ul>
          {questions.map((q) => (
            <li key={q.question} data-revele="monte"><h3>{q.question}</h3><p className="li-texte">{q.answer}</p></li>
          ))}
        </ul>
      </Revele>
    </section>
  );
}
