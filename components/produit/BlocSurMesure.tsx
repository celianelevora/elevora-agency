/**
 * Demande de devis pour un CRM/ERP sur mesure (textes validés du livret 1.4) : mène au formulaire
 * existant « Démarrer un projet » du site. Aucune nouvelle route d'envoi.
 *
 * Le bandeau (retour de Célian du 24/12/2026 : fond vide, bouton sans animation) : la nuit de l'agence à gauche, le jour du
 * logiciel à droite, quelques étoiles et des nuages qui dérivent lentement ; le bouton répond au survol et au clic.
 */
import Link from 'next/link';
import { ENTERPRISE } from '@/lib/elevora-crm/copy';
import Revele from '@/components/mouvement/Revele';
import Mots from '@/components/mouvement/Mots';
import Icone from '@/components/produit/ciel/icones';
import './sur-mesure.css';

export default function BlocSurMesure() {
  return (
    <section className="sme" aria-labelledby="pdt-sur-mesure-titre">
      <Revele className="sme__carte">
        <div className="sme__ciel" aria-hidden="true">
          <i className="sme__etoiles" />
          <i className="sme__nuage sme__nuage--loin" />
          <i className="sme__nuage sme__nuage--pres" />
        </div>
        <div className="sme__texte">
          <h2 id="pdt-sur-mesure-titre" data-revele="lignes"><Mots texte={ENTERPRISE.custom.title} /></h2>
          <p data-revele="monte">{ENTERPRISE.custom.text.replace(/ ([?:])/g, '\u00a0$1')}</p>
        </div>
        <div className="sme__action" data-revele="monte">
          <Link href="/demarrer-un-projet" className="sme__bouton">
            <span>{ENTERPRISE.custom.button}</span>
            <i aria-hidden="true"><Icone nom="fleche" /><Icone nom="fleche" /></i>
          </Link>
        </div>
      </Revele>
    </section>
  );
}
