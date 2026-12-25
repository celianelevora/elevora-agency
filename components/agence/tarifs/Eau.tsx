/** TARIFS, le bas de la salle : le sol est presque de l'eau, la nef s'y reflète. Les questions, réponses visibles d'emblée. */
import Mots from '@/components/mouvement/Mots';
import Revele from '@/components/mouvement/Revele';
import Fond from '@/components/agence/lieux/Fond';

export default function Eau({ questions }: { questions: readonly { q: string; a: string }[] }) {
  return (
    <section className="li-piece ta-eau" aria-labelledby="ta-eau-titre">
      <Fond src="/agence/lieux/tarifs-eau.webp" largeur={2752} hauteur={1500} bord="bas" tailles={[1600]} />
      <Revele className="ta-eau__dedans">
        <div className="ta-eau__tete">
          <h2 id="ta-eau-titre" data-revele="lignes">
            <Mots texte="Vos questions" /> <span className="ta-ligne"><Mots texte="sur nos" /> <span className="li-accent"><Mots texte="tarifs." /></span></span>
          </h2>
          <p className="li-texte" data-revele="monte">Des réponses claires sur notre façon de chiffrer un projet et de travailler avec vous.</p>
        </div>
        <ul>
          {questions.map(({ q, a }) => (
            <li key={q} data-revele="monte">
              <h3>{q}</h3>
              <p className="li-texte">{a}</p>
            </li>
          ))}
        </ul>
      </Revele>
    </section>
  );
}
