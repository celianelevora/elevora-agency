/**
 * « Six questions, six réponses » : une fiche client posée entre deux lames de verre, comme une planche de musée. Chaque
 * question part d'un trait vers l'endroit de la fiche dont elle parle : le cachet (où), l'équipe (qui), le cadenas (mot de
 * passe), le repère (l'IA), les copies (la perte), l'export (le départ). Au survol ou au clavier, cet endroit s'éclaire et le
 * reste s'efface. La planche est un dessin : tout ce qu'elle dit est écrit dans les questions. Aucun script.
 */
import Icone from '@/components/produit/ciel/icones';
import Mots from '@/components/mouvement/Mots';
import Revele from '@/components/mouvement/Revele';
import { PAGE_SECURITE as T } from '@/lib/produit-securite';
import './questions.css';

const { planche: P } = T;

/** La réponse, ses mots décisifs en gras. */
function Reponse({ texte, fort }: { texte: string; fort: string }) {
  const i = texte.indexOf(fort);
  if (i < 0) return <span className="pl__r">{texte}</span>;
  return <span className="pl__r">{texte.slice(0, i)}<strong>{fort}</strong>{texte.slice(i + fort.length)}</span>;
}

function Champ({ place, nom, valeur }: { place: string; nom: string; valeur: string }) {
  return <p className={`pl__champ pl__champ--${place}`}><small>{nom}</small>{valeur}</p>;
}

function Planche() {
  return (
    <div className="pl__verre" aria-hidden="true" data-revele="monte">
      <div className="pl__p pl__p--5"><i /><i /><i /></div>
      <div className="pl__fiche">
        <p className="pl__tete"><i>{P.sigle}</i><span><b>{P.societe}</b>{P.nom}</span></p>
        <div className="pl__p pl__p--1">{P.cachets.map((c) => <i key={c}>{c}</i>)}</div>
        <div className="pl__p pl__p--2">{P.equipe.map((e) => <i key={e}>{e}</i>)}</div>
        <Champ place="a" {...P.champs[0]} />
        <div className="pl__p pl__p--3"><Icone nom="cadenas" /><i /><i /><i /><i /><i /><i /></div>
        <div className="pl__p pl__p--4">{T.ia.masques[0][1]}</div>
        <Champ place="b" {...P.champs[1]} />
        <div className="pl__p pl__p--6">{P.exporter}<Icone nom="entree" /></div>
        <Champ place="c" {...P.champs[2]} />
      </div>
    </div>
  );
}

export default function Questions() {
  return (
    <nav className="pl" aria-labelledby="se-questions-titre">
      <Revele className="container pl__table">
        <h2 className="cl-titre" id="se-questions-titre" data-revele="lignes"><Mots texte={T.questionsTitre} /></h2>
        <Planche />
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
