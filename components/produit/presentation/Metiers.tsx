/**
 * Les neuf métiers de l'offre Entreprise (S15) : leurs noms à choisir, et à côté la feuille des modules
 * du métier (instantané du catalogue, disponibles ou à venir). Sans JavaScript : de simples boutons radio,
 * la feuille change en CSS. Aucun prix.
 */
import Link from 'next/link';
import Icone from '@/components/produit/ciel/icones';
import { ENTERPRISE } from '@/lib/elevora-crm/copy';
import { METIERS_PAGE as TEXTES, MODULES_PAGE } from '@/lib/produit-textes';
import { METIERS, modulesDuMetier } from '@/lib/metiers-produit';
import { MODULES } from '@/lib/modules-site';
import { PAGES_PRODUIT } from '@/lib/produit';

/** Métier de la liste (livret 1.4) → page métier. Trois métiers du bâtiment partagent la même page. */
const PAGE: Record<string, string> = {
  'Maçonnerie et gros œuvre': 'batiment',
  'Électricité, plomberie, chauffage': 'batiment',
  'Menuiserie, charpente, couverture': 'batiment',
  'Entretien et espaces verts': 'entretien',
  'Agences immobilières': 'immobilier',
  'Campings et hébergements': 'camping-hebergement',
  'Restauration et événementiel': 'traiteur-reception',
  'Cabinets juridiques et conseil': 'dossiers-juridique',
  'Commerce de proximité': 'commerce',
};

export default function Metiers() {
  return (
    <ul className="mt">
      {ENTERPRISE.trades.map((t, i) => {
        const metier = METIERS.find((m) => m.slug === PAGE[t]);
        const { propres, prerequis } = metier ? modulesDuMetier(metier.famille, MODULES) : { propres: [], prerequis: [] };
        return (
          <li key={t} className="mt__ligne">
            <input type="radio" name="metier" id={`metier-${i}`} defaultChecked={i === 0} />
            <label htmlFor={`metier-${i}`}>{t}<Icone nom="fleche" /></label>
            {metier && (
              <div className="mt__feuille">
                <p className="mt__titre">{t}</p>
                <p className="mt__sous">{TEXTES.propresTitre}</p>
                <ul>
                  {propres.map((m) => (
                    <li key={m.code}>
                      <span>{m.nom}</span>
                      <span className={`cl-puce ${m.enVente ? 'cl-puce--vert' : 'cl-puce--gris'}`}>{m.enVente ? MODULES_PAGE.disponible : MODULES_PAGE.bientot}</span>
                    </li>
                  ))}
                </ul>
                {prerequis.length > 0 && (
                  <p className="mt__avec">
                    <b>{TEXTES.prerequisTitre} : </b>
                    {prerequis.map((m) => (m.enVente ? m.nom : `${m.nom} (${MODULES_PAGE.bientot.toLowerCase()})`)).join(', ')}.
                  </p>
                )}
                <Link href={`${PAGES_PRODUIT.metiers}/${metier.slug}`} className="cl-lien">{TEXTES.voir}<span className="cl-sr"> : {t}</span></Link>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
