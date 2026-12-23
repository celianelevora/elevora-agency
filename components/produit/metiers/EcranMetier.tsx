/** Le logiciel avec les mots d'un métier : un devis et la semaine qui vient. Exemple inventé (lib/produit-metiers.ts). */
import Icone from '@/components/produit/ciel/icones';
import { formatEuros } from '@/lib/elevora-crm/format';
import { MENU_JOUR } from '@/lib/produit-journee';
import { PAGE_METIERS as T, type EcranDuMetier } from '@/lib/produit-metiers';

export default function EcranMetier({ ecran: e, cle }: { ecran: EcranDuMetier; cle?: string }) {
  return (
    <div className="cl-fen em">
      <div className="cl-barre">
        <p className="cl-barre__soc">{e.societe}</p>
        <p className="cl-barre__qui"><i className="cl-av">{e.initiales}</i><span><b>{e.personne}</b><small>Admin</small></span></p>
        {MENU_JOUR.map((g) => (
          <div key={g.groupe}>
            <p className="cl-barre__grp"><i style={{ background: g.couleur }} />{g.groupe}</p>
            {g.liens.map(([icone, nom]) => <p key={nom} className={`em-lien${nom === 'Devis' ? ' est-ici' : ''}`}><Icone nom={icone} />{nom}</p>)}
          </div>
        ))}
      </div>
      <div className="cl-corps em-corps cl-arrive" key={cle}>
        <div className="cl-tete">
          <div><p className="cl-tete__fam"><i style={{ background: '#d3b0e8' }} />{T.famille}</p><p className="cl-tete__titre">{T.devis}</p></div>
        </div>
        <div className="em-deux">
          <div className="cl-carte em-devis">
            <p className="em-objet"><small>{T.pour} {e.client}</small>{e.objet}</p>
            {e.lignes.map((l) => <p key={l.texte} className="em-ligne"><span><b>{l.texte}</b><small>{l.detail}</small></span><strong>{formatEuros(l.cents)}</strong></p>)}
            <p className="em-total"><span>{T.totalHt}</span><strong>{formatEuros(e.lignes.reduce((t, l) => t + l.cents, 0))}</strong></p>
          </div>
          <div className="cl-carte em-semaine">
            <p className="cl-carte__t">{T.semaine}</p>
            {e.semaine.map((r) => <p key={r.jour} className="em-rdv"><time><b>{r.jour}</b>{r.heure}</time><span><b>{r.quoi}</b><small>{r.qui}</small></span></p>)}
          </div>
        </div>
      </div>
    </div>
  );
}
