/**
 * LANDING PAGE, le bassin, en plein jour : le filet d'eau arrive, et une seule rigole traverse le sol vers la suite. Sur le mur, le prix
 * et ce qu'il comprend ; sur le sol nu, à gauche de la rigole, les questions et l'appel final. « À partir de », hors taxes en grand,
 * toutes taxes comprises en petit à côté. L'image tient au pied du mur : le texte long allonge le mur en haut, le sol en bas.
 */
import Link from 'next/link';
import BoutonRose from '@/components/agence/BoutonRose';
import Revele from '@/components/mouvement/Revele';
import Fond from '@/components/agence/lieux/Fond';
import Titre from '@/components/agence/vitrine/Titre';

const TVA = 1.2;
const nombre = (n: number) => new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(n).replace(/\s/g, '\u00a0');
// « dites-nous » : jamais coupé au trait d’union. Pas dans une question : le texte balisé pour les moteurs doit être celui de la page, à la lettre
const lie = (t: string) => t.replace(/-(?=(il|elle|nous|vous|lui)\b)/gi, '-\u2060');

interface Geste { href: string; texte: string }
interface Props {
  prix: { id: string; titre: readonly [string, string, string]; ht: number; delai: string; note: string; action: Geste; compris: { titre: string; points: readonly string[] } };
  questions: { id: string; titre: readonly [string, string, string]; questions: readonly { question: string; answer: string }[] };
  appel: { id: string; titre: readonly [string, string]; texte: string; action: Geste; lien: Geste; courriel: string; lieu: string };
}

export default function Bassin({ prix, questions, appel }: Props) {
  return (
    <div className="fo-piece fo-bassin">
      <section className="fo-mur" aria-labelledby={prix.id}>
        <Fond src="/agence/lieux/landing-bassin.webp" largeur={2752} hauteur={3414} bord="bas" tailles={[1600]} className="fo-image" />
        <Revele className="fo-texte" debut="top 98%">
          <Titre id={prix.id} mots={prix.titre} className="fo-grand" />
          <div className="fo-prix">
            <div>
              <p className="cr-prix__ht fo-ht" data-revele="monte"><span>À partir de</span> {nombre(prix.ht)}&nbsp;€&nbsp;HT <small>{nombre(prix.ht * TVA)}&nbsp;€&nbsp;TTC</small></p>
              <p className="fo-gestes" data-revele="monte"><BoutonRose href={prix.action.href}>{prix.action.texte}</BoutonRose></p>
            </div>
            <div>
              <p className="li-texte fo-delai" data-revele="monte">{prix.delai}</p>
              <p className="li-texte" data-revele="monte">{prix.note}</p>
            </div>
          </div>
          <div className="fo-compris" data-revele="monte">
            <h3 className="cr-sous">{prix.compris.titre}</h3>
            <ul>{prix.compris.points.map((p) => <li key={p} className="li-texte">{p}</li>)}</ul>
          </div>
        </Revele>
      </section>
      <div className="fo-sol">
        <section className="fo-questions" aria-labelledby={questions.id}>
          <Revele>
            <Titre id={questions.id} mots={questions.titre} className="fo-moyen" />
            <div className="fo-paires">
              {questions.questions.map((q) => (
                <div key={q.question} data-revele="monte"><h3 className="cr-sous">{q.question}</h3><p className="li-texte">{q.answer}</p></div>
              ))}
            </div>
          </Revele>
        </section>
        <section className="fo-appel" aria-labelledby={appel.id}>
          <Revele>
            <Titre id={appel.id} mots={appel.titre} className="fo-moyen" />
            <p className="li-texte fo-suite" data-revele="monte">{lie(appel.texte)}</p>
            <p className="fo-gestes" data-revele="monte"><BoutonRose href={appel.action.href}>{appel.action.texte}</BoutonRose><Link href={appel.lien.href} className="cr-lien">{appel.lien.texte}</Link></p>
            <p className="fo-petit fo-contact" data-revele="monte"><a href={`mailto:${appel.courriel}`}>{appel.courriel}</a><span>{appel.lieu}</span></p>
          </Revele>
        </section>
      </div>
    </div>
  );
}
