'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { QUESTIONS } from './donnees';

/* Les mots à trait d'union sont dans un <span> insécable : « faut-il » ne se coupe pas en fin de ligne. */
/** 07, questions : la statue de droite reste, une lueur passe sur son marbre. Les réponses sont toujours dans la page. */
export default function Questions() {
  const statue = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = statue.current;
    if (!el) return;
    const vigie = new IntersectionObserver(([e]) => el.classList.toggle('est-vue', e.isIntersecting));
    vigie.observe(el);
    return () => vigie.disconnect();
  }, []);
  return (
    <section className="ga-questions" aria-labelledby="ga-questions-titre">
      <div className="ga-questions__statue" ref={statue} aria-hidden="true">
        <span />
      </div>
      <div className="ga-questions__corps">
        <h2 id="ga-questions-titre">Ce que l’on nous demande.</h2>
        <div className="ga-questions__liste">
          {QUESTIONS.map((q, i) => (
            <details key={q.question} name="questions-accueil" open={i === 0}>
              <summary>
                <h3>
                  {q.question.split(/(\S+-\S+)/).map((mot, n) => (n % 2 ? <span key={n}>{mot}</span> : mot))}
                </h3>
                <i aria-hidden="true" />
              </summary>
              <p className="ga-texte">{q.answer}</p>
            </details>
          ))}
        </div>
        <p className="ga-texte ga-questions__suite">
          Une question précise sur votre projet ?{' '}
          <Link href="/contact" className="ga-lien">
            Écrivez-nous
          </Link>
        </p>
      </div>
    </section>
  );
}
