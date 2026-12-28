/**
 * Page d'un texte légal DU LOGICIEL (confidentialité, conditions d'utilisation), à part des documents du site de l'agence.
 * Le texte vient tel quel du dépôt du SaaS (content/logiciel/*.json, écrit par scripts/textes-logiciel.mjs) : ne pas le
 * corriger ici, mais à la source, puis relancer le script.
 */
import { Fragment, type ReactNode } from 'react';
import StructuredData from '@/components/StructuredData';
import { breadcrumbSchema } from '@/lib/seo';
import { ancre, lireLigne, lireTexte, type Morceau } from '@/lib/elevora-crm/texte-legal';
import { NOM_PRODUIT, PAGES_PRODUIT } from '@/lib/produit';
import './texte-legal.css';

function rendre(morceaux: Morceau[]): ReactNode {
  return morceaux.map((m, i) => {
    switch (m.t) {
      case 'gras': return <strong key={i}>{rendre(m.morceaux)}</strong>;
      case 'italique': return <em key={i}>{rendre(m.morceaux)}</em>;
      // Une adresse longue se coupe après un « / », pas au milieu d'un mot.
      case 'code': return <code key={i}>{m.texte.split(/(?<=\/)(?!\/)/).map((p, j) => <Fragment key={j}>{j > 0 && <wbr />}{p}</Fragment>)}</code>;
      case 'adresse': return <a key={i} href={m.texte} rel="noopener noreferrer">{m.texte}</a>;
      default: return <Fragment key={i}>{m.texte}</Fragment>;
    }
  });
}

const enLigne = (texte: string) => rendre(lireLigne(texte));

const suite = (lignes: string[]) => lignes.map((l, i) => <Fragment key={i}>{i > 0 && <br />}{enLigne(l)}</Fragment>);

export interface TexteDuLogiciel {
  version: string;
  publication: string | null;
  texte: string;
}

/** avant : une ligne du site, au-dessus du texte repris (elle n'en fait pas partie). */
export default function TexteLegal({ chemin, nom, source, avant }: { chemin: string; nom: string; source: TexteDuLogiciel; avant?: string }) {
  return (
    <article className="tl" data-version={source.version}>
      <StructuredData
        data={[breadcrumbSchema([{ name: 'Accueil', path: '/' }, { name: NOM_PRODUIT, path: PAGES_PRODUIT.accueil }, { name: nom, path: chemin }])]}
      />
      <div className="tl__feuille">
        {source.publication && (
          <p className="tl__date">Version mise en ligne le {source.publication.split('-').reverse().join('/')}.</p>
        )}
        {avant && <p className="tl__date">{avant}</p>}
        {lireTexte(source.texte).map((b, i) => {
          if (b.t === 'titre') {
            if (b.niveau === 1) return <h1 key={i}>{enLigne(b.texte)}</h1>;
            const Titre = b.niveau === 2 ? 'h2' : 'h3';
            return <Titre key={i} id={ancre(b.texte)}>{enLigne(b.texte)}</Titre>;
          }
          if (b.t === 'filet') return <hr key={i} />;
          if (b.t === 'citation') return <blockquote key={i}><p>{suite(b.lignes)}</p></blockquote>;
          if (b.t === 'liste') return <ul key={i}>{b.elements.map((e, j) => <li key={j}>{enLigne(e)}</li>)}</ul>;
          if (b.t === 'tableau') {
            return (
              <div key={i} className="tl__tableau" tabIndex={0} role="group" aria-label={`Tableau : ${b.tete.join(', ')}`}>
                <table>
                  <thead><tr>{b.tete.map((c, j) => <th key={j} scope="col">{enLigne(c)}</th>)}</tr></thead>
                  <tbody>{b.lignes.map((l, j) => <tr key={j}>{l.map((c, k) => <td key={k}>{enLigne(c)}</td>)}</tr>)}</tbody>
                </table>
              </div>
            );
          }
          return <p key={i}>{suite(b.lignes)}</p>;
        })}
      </div>
    </article>
  );
}
