'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { QUESTIONS } from './donnees';

/* Les mots à trait d'union sont dans un <span> insécable : « faut-il » ne se coupe pas en fin de ligne. */
/**
 * 07, les questions : on est entré dans le temple. Un mur de grandes dalles sous la lumière basse de la fin de
 * journée ; chaque question est gravée dans une dalle, et celle qu'on ouvre se dégage et prend la lumière. La
 * statue reste, dans sa niche. Les réponses sont toujours dans la page ; les blocs sans texte sont du décor.
 */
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
      <div className="ga-questions__corps">
        {/* les assises du haut : le mur sort de la lumière, sans bord */}
        <div className="ga-mur__rang ga-mur__rang--haut" aria-hidden="true">
          <span className="ga-bloc" />
          <span className="ga-bloc" />
        </div>
        <div className="ga-mur__rang ga-mur__rang--titre">
          <div className="ga-dalle ga-dalle--linteau">
            <h2 id="ga-questions-titre">Ce que l’on nous demande.</h2>
          </div>
        </div>
        <div className="ga-questions__liste">
          {QUESTIONS.map((q, i) => (
            <div className="ga-mur__rang" key={q.question}>
              <details className="ga-dalle" name="questions-accueil" open={i === 0}>
                <summary>
                  <h3>
                    {q.question.split(/(\S+-\S+)/).map((mot, n) => (n % 2 ? <span key={n}>{mot}</span> : mot))}
                  </h3>
                  <i aria-hidden="true" />
                </summary>
                <p className="ga-texte">{q.answer}</p>
              </details>
              <span className="ga-bloc" aria-hidden="true" />
            </div>
          ))}
        </div>
        <div className="ga-mur__rang">
          <p className="ga-dalle ga-texte ga-questions__suite">
            Une question précise sur votre projet ?{' '}
            <Link href="/contact" className="ga-lien">
              Écrivez-nous
            </Link>
          </p>
          <span className="ga-bloc" aria-hidden="true" />
        </div>
      </div>
      <div className="ga-questions__niche" aria-hidden="true">
        <div className="ga-questions__statue" ref={statue}>
          <span />
        </div>
      </div>
    </section>
  );
}
