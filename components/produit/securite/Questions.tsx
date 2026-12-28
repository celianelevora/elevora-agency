/**
 * « Six questions, six réponses » (reprise du 26/12/2026 : plus de givre, de plaque de pierre ni de fil de laiton). Une seule
 * page à lire de gauche à droite : la question, sa réponse, puis l'endroit de la fiche client où on la voit. La fiche est la
 * troisième colonne : une feuille d'un seul tenant, un étage par question. Au survol, au doigt ou au clavier, l'étage concerné
 * sort de la feuille comme un tiroir et vient chercher sa question ; le reste s'efface un peu. Tout est en HTML, net à toutes
 * les tailles, sans script. Au téléphone, chaque étage se range sous sa question.
 * Ce que montre la fiche est écrit dans les réponses (personne et société inventées) : elle est cachée aux lecteurs d'écran.
 */
import type { ReactNode } from 'react';
import Mots from '@/components/mouvement/Mots';
import Revele from '@/components/mouvement/Revele';
import Icone from '@/components/produit/ciel/icones';
import { PAGE_SECURITE as T } from '@/lib/produit-securite';
import './questions.css';

const [NOM, REPERE] = T.ia.masques[0];

/** Un étage de la fiche par question, dans le même ordre. */
const ETAGES: Record<(typeof T.questions)[number]['ancre'], ReactNode> = {
  lieux: (
    <>
      <p><b>Zurich</b><small>La base</small></p>
      <p><b>Suisse</b><small>Application, fichiers, sauvegardes</small></p>
    </>
  ),
  acces: (
    <>
      <span className="qf-equipe"><i className="cl-av cl-av--vert">SB</i><i className="cl-av cl-av--rose">LM</i><i className="cl-av">VR</i></span>
      <span className="qf-droit">{T.acces.voir}<i className="qf-bouton est-mis" /></span>
      <span className="qf-droit">{T.acces.modifier}<i className="qf-bouton" /></span>
    </>
  ),
  protections: (
    <>
      <span className="qf-code">{Array.from({ length: 8 }, (_, i) => <i key={i} />)}</span>
      <span className="qf-verrou"><Icone nom="cadenas" />Compte verrouillé</span>
    </>
  ),
  ia: (
    <>
      <span className="qf-nom">{NOM}</span>
      <Icone nom="fleche" />
      <span className="qf-repere">{REPERE}</span>
    </>
  ),
  sauvegardes: (
    <>
      <span className="qf-copies">{Array.from({ length: 30 }, (_, i) => <i key={i} style={{ transitionDelay: `${i * 9}ms` }} />)}</span>
      <small>30 jours</small>
    </>
  ),
  depart: (
    <>
      <small>30 jours en lecture seule</small>
      <span className="qf-export">Tout exporter<Icone nom="entree" /></span>
    </>
  ),
};

/** La réponse, ses mots décisifs en gras. */
function Reponse({ texte, fort }: { texte: string; fort: string }) {
  const i = texte.indexOf(fort);
  if (i < 0) return <span className="qf__r">{texte}</span>;
  return <span className="qf__r">{texte.slice(0, i)}<strong>{fort}</strong>{texte.slice(i + fort.length)}</span>;
}

export default function Questions() {
  return (
    <nav className="qf" aria-labelledby="se-questions-titre">
      {/* titre et six réponses tiennent dans un écran : ils entrent ensemble, sans attendre le défilement */}
      <Revele className="container qf__page" debut="top 98%">
        <div className="qf__feuille" aria-hidden="true" data-revele="monte">
          <i className="cl-av">ÉD</i>
          <p><b>Les Épis Dorés</b><small>Fiche client</small></p>
        </div>
        <span className="qf__tiroir" aria-hidden="true" />
        <h2 className="cl-titre" id="se-questions-titre" data-revele="lignes"><Mots texte={T.questionsTitre} /></h2>
        <ol>
          {T.questions.map((x) => (
            <li key={x.ancre} data-revele="monte">
              <a href={`#${x.ancre}`}>
                <b className="qf__q">{x.q}</b>
                <Reponse texte={x.r} fort={x.fort} />
              </a>
              <div className={`qf__etage qf__etage--${x.ancre}`} aria-hidden="true">{ETAGES[x.ancre]}</div>
            </li>
          ))}
        </ol>
      </Revele>
    </nav>
  );
}
