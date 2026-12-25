/**
 * « Six questions, six réponses » : la fiche client de la cloche, cette fois posée sur une plaque de pierre et tenue sous une
 * vitre par quatre plots de laiton. Chaque question tire un fil de laiton jusqu'à l'endroit de la fiche dont elle parle : les
 * cachets (où), l'équipe (qui), le cadenas (mot de passe), le repère (l'IA), les copies (la perte), l'export (le départ). Au
 * survol ou au clavier, la vitre se givre partout sauf là. Les deux images sont calculées à l'avance (scripts/rendu, scènes
 * planche et planche-givre) ; tout ce qu'elles montrent est écrit dans les questions. Aucun script.
 */
import Mots from '@/components/mouvement/Mots';
import Revele from '@/components/mouvement/Revele';
import { PAGE_SECURITE as T } from '@/lib/produit-securite';
import planche from './planche.webp';
import planchePetite from './planche-petite.webp';
import givre from './planche-givre.webp';
import givrePetit from './planche-givre-petite.webp';
import './questions.css';

const TAILLES = '(max-width: 1180px) 460px, (min-height: 900px) 680px, 460px';

/** La réponse, ses mots décisifs en gras. */
function Reponse({ texte, fort }: { texte: string; fort: string }) {
  const i = texte.indexOf(fort);
  if (i < 0) return <span className="pl__r">{texte}</span>;
  return <span className="pl__r">{texte.slice(0, i)}<strong>{fort}</strong>{texte.slice(i + fort.length)}</span>;
}

export default function Questions() {
  return (
    <nav className="pl" aria-labelledby="se-questions-titre">
      <Revele className="container pl__table">
        <h2 className="cl-titre" id="se-questions-titre" data-revele="lignes"><Mots texte={T.questionsTitre} /></h2>
        <div className="pl__planche" aria-hidden="true" data-revele="monte">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={planche.src} srcSet={`${planchePetite.src} 600w, ${planche.src} 1200w`} sizes={TAILLES} width={1200} height={1800} alt="" loading="lazy" decoding="async" draggable={false} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="pl__givre" src={givre.src} srcSet={`${givrePetit.src} 600w, ${givre.src} 1200w`} sizes={TAILLES} width={1200} height={1800} alt="" loading="lazy" decoding="async" draggable={false} />
        </div>
        <ol>
          {T.questions.map((x) => (
            <li key={x.ancre}>
              <i className="pl__fil" aria-hidden="true"><b data-revele="trait" /></i>
              <a href={`#${x.ancre}`} data-revele="monte">
                <b className="pl__q">{x.q}</b>
                <Reponse texte={x.r} fort={x.fort} />
              </a>
            </li>
          ))}
        </ol>
      </Revele>
    </nav>
  );
}
