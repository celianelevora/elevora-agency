/**
 * Les modules par le besoin qu'ils règlent (retour du 23/12/2026) : une question, sept réponses, une feuille. Rendu par
 * le serveur, sans script : des boutons radio, toutes les feuilles empilées dans la même case (la hauteur ne bouge
 * jamais, le texte est dans la page). Rien n'est sélectionnable à l'achat ici, et aucun prix.
 */
import Link from 'next/link';
import Icone from '@/components/produit/ciel/icones';
import { fill } from '@/lib/elevora-crm/copy';
import { FAMILLES, MODULES } from '@/lib/modules-site';
import { PAGES_PRODUIT } from '@/lib/produit';
import { BESOINS } from '@/lib/produit-demo';
import { ACCUEIL } from '@/lib/produit-textes';

export default function Besoins() {
  return (
    <div className="bs">
      <fieldset className="bs__zone">
        <legend className="cl-sr">{BESOINS.groupe}</legend>
        {BESOINS.liste.map((b, i) => (
          <input key={b.famille} type="radio" name="besoin" id={`besoin-${b.famille}`} defaultChecked={i === 0} />
        ))}
        <div className="bs__choix">
          {BESOINS.liste.map((b) => (
            <label key={b.famille} htmlFor={`besoin-${b.famille}`}><Icone nom={b.icone} />{b.besoin}</label>
          ))}
        </div>
        <div className="bs__feuilles">
          {BESOINS.liste.map((b) => {
          const modules = MODULES.filter((m) => m.famille === b.famille);
          const prets = modules.filter((m) => m.enVente);
          const aVenir = modules.filter((m) => !m.enVente);
          const famille = FAMILLES.find((f) => f.code === b.famille)?.nom ?? '';
          return (
              <div className="bs__feuille" key={b.famille}>
                <div className="bs__promesse">
                  <span className="bs__icone" aria-hidden="true"><Icone nom={b.icone} /></span>
                  <h3>{b.promesse}</h3>
                  <p>{b.texte}</p>
                  <Link href={`${PAGES_PRODUIT.modules}#famille-${b.famille}`} className="cl-lien">{fill(BESOINS.voir, { famille })}</Link>
                </div>
                <div className="bs__modules">
                  {prets.length > 0 && (
                    <>
                      <p className="bs__etat">{BESOINS.aujourdhui}</p>
                      <ul className="bs__prets">
                        {prets.map((m) => (
                          <li key={m.code}><b>{m.nom}</b><span>{m.phrase}</span></li>
                        ))}
                      </ul>
                    </>
                  )}
                  {aVenir.length > 0 && (
                    <>
                      <p className="bs__etat bs__etat--bientot">{BESOINS.bientot}</p>
                      <p className="bs__avenir">{aVenir.map((m) => m.nom.replace('E-mails', 'E\u2011mails')).join(', ')}.</p>
                    </>
                  )}
                </div>
              </div>
          );
        })}
        </div>
      </fieldset>
      <div className="bs__pied">
        <p className="cl-petit">{BESOINS.metiers} <a href="#pdt-metiers-titre">{BESOINS.metiersLien}</a></p>
        <Link href={PAGES_PRODUIT.modules} className="cl-btn cl-btn--verre">{ACCUEIL.modulesBouton}</Link>
      </div>
    </div>
  );
}
