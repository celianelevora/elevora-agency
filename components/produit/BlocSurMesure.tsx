/**
 * Demande de devis pour un CRM/ERP sur mesure (textes validés du livret 1.4) : mène au formulaire
 * existant « Démarrer un projet » du site. Aucune nouvelle route d'envoi.
 */
import Link from 'next/link';
import { ENTERPRISE } from '@/lib/elevora-crm/copy';
import Revele from '@/components/mouvement/Revele';
import Mots from '@/components/mouvement/Mots';

export default function BlocSurMesure() {
  return (
    <section className="pdt-sec pdt-sec--filet" aria-labelledby="pdt-sur-mesure-titre">
      <Revele className="container pdt-sur-mesure">
        <div>
          <h2 className="pdt-h2" id="pdt-sur-mesure-titre" data-revele="lignes"><Mots texte={ENTERPRISE.custom.title} /></h2>
          <p className="pdt-texte" data-revele="monte">{ENTERPRISE.custom.text}</p>
        </div>
        <Link href="/demarrer-un-projet" className="pdt-btn pdt-btn--bleu" data-revele="monte">
          {ENTERPRISE.custom.button}
        </Link>
      </Revele>
    </section>
  );
}
