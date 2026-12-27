/** Un titre en trois temps : le début, les mots en italique, la fin. Chaque mot monte à son tour (Revele, « lignes »). */
import Mots from '@/components/mouvement/Mots';

export default function Titre({ id, mots, className, niveau: Balise = 'h2' }: { id: string; mots: readonly [string, string, string?]; className: string; niveau?: 'h1' | 'h2' }) {
  const [debut, accent, fin] = mots;
  return (
    <Balise id={id} className={className} data-revele="lignes">
      <Mots texte={debut} /> <span className="li-accent"><Mots texte={accent} /></span>{fin && <> <Mots texte={fin} /></>}
    </Balise>
  );
}
