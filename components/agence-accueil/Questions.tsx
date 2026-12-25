import Link from 'next/link';
import { QUESTIONS } from './donnees';
import StatueBlanche from './statue/StatueBlanche';

/* Les mots à trait d'union sont dans un <span> insécable : « faut-il » ne se coupe pas en fin de ligne. */
/**
 * 07, les questions : le titre et la liste sur une page claire ; la statue blanche, en volume, à droite, coupée par le
 * bord. Les réponses sont toujours dans la page.
 */
export default function Questions() {
  return (
    <section className="ga-questions" aria-labelledby="ga-questions-titre">
      <div className="ga-questions__tete">
        <h2 id="ga-questions-titre">Ce que l’on nous demande.</h2>
        <p className="ga-questions__suite">
          Une question précise sur votre projet ?{' '}
          <Link href="/contact" className="ga-lien">
            Écrivez-nous
          </Link>
        </p>
      </div>
      <div className="ga-questions__cote">
        <StatueBlanche />
      </div>
      <div className="ga-questions__liste">
        {QUESTIONS.map((q, i) => (
          <details name="questions-accueil" open={i === 0} key={q.question}>
            <summary>
              <h3>{q.question.split(/(\S+-\S+)/).map((mot, n) => (n % 2 ? <span key={n}>{mot}</span> : mot))}</h3>
              <i aria-hidden="true" />
            </summary>
            <p>{q.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
