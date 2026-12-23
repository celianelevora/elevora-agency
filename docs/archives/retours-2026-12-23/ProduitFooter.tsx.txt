/**
 * Pied de page SECONDAIRE de l'espace produit (consigne § 3.1), posé au-dessus du pied de page
 * principal partagé. Liens du produit, de l'essai et des documents ; aucune promesse ajoutée.
 */
import Link from 'next/link';
import { NOM_PRODUIT, PAGES_PRODUIT, SIGNATURE_PRODUIT } from '@/lib/produit';
import { CRM_API_BASE } from '@/lib/elevora-crm/api';
import { PIED_PRODUIT } from '@/lib/produit-textes';
import { signupFallback } from '@/lib/elevora-crm/links';

/** Documents publiés par l'application (routes `/legal/<chemin>` du SaaS). */
export const DOCUMENTS_SERVICE = [
  ['cgv', 'Conditions générales de vente'],
  ['cgu', 'Conditions générales d’utilisation'],
  ['privacy', 'Politique de confidentialité'],
  ['cookies', 'Politique de cookies et traceurs'],
  ['legal-notice', 'Mentions légales'],
  ['dpa', 'Accord de sous-traitance des données'],
  ['subprocessors', 'Liste des sous-traitants ultérieurs'],
  ['ai-notice', 'Usage de l’intelligence artificielle'],
] as const;

export default function ProduitFooter() {
  return (
    <div className="pdt-pied">
      <div className="pdt-pied__inner">
        <div className="pdt-pied__marque">
          <p className="pdt-pied__nom">{NOM_PRODUIT}</p>
          <p className="pdt-pied__sig">{SIGNATURE_PRODUIT}</p>
        </div>
        <nav className="pdt-pied__cols" aria-label={`Plan du site : ${NOM_PRODUIT}`}>
          <div>
            <p className="pdt-pied__titre">Le produit</p>
            <ul>
              <li><Link href={PAGES_PRODUIT.accueil}>Présentation</Link></li>
              <li><Link href={PAGES_PRODUIT.modules}>Modules</Link></li>
              <li><Link href={PAGES_PRODUIT.metiers}>{PIED_PRODUIT.metiers}</Link></li>
              <li><Link href={PAGES_PRODUIT.tarifs}>Tarifs</Link></li>
              <li><Link href={PAGES_PRODUIT.securite}>{PIED_PRODUIT.securite}</Link></li>
              <li><Link href={PAGES_PRODUIT.questions}>Questions fréquentes</Link></li>
            </ul>
          </div>
          <div>
            <p className="pdt-pied__titre">Commencer</p>
            <ul>
              <li><a href={signupFallback(CRM_API_BASE)}>Essai gratuit</a></li>
              <li><Link href="/demarrer-un-projet">Demander un devis personnalisé</Link></li>
              <li><Link href="/contact">Contact</Link></li>
            </ul>
          </div>
          <div>
            <p className="pdt-pied__titre">Documents du site</p>
            <ul>
              <li><Link href="/mentions-legales">Mentions légales</Link></li>
              <li><a href={`${CRM_API_BASE}/legal/cgv`}>Conditions générales de vente</a></li>
              <li><a href={`${CRM_API_BASE}/legal/cgu`}>Conditions générales d’utilisation</a></li>
              <li><Link href="/confidentialite">Politique de confidentialité</Link></li>
              <li><Link href="/cookies">Cookies</Link></li>
            </ul>
          </div>
          <div>
            <p className="pdt-pied__titre">Documents du service</p>
            <ul>
              {DOCUMENTS_SERVICE.filter(([chemin]) => chemin !== 'cgv' && chemin !== 'cgu').map(([chemin, libelle]) => (
                <li key={chemin}><a href={`${CRM_API_BASE}/legal/${chemin}`}>{libelle}</a></li>
              ))}
            </ul>
          </div>
        </nav>
      </div>
    </div>
  );
}
