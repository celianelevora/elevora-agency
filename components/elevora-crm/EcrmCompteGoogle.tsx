/**
 * Ce que fait le logiciel avec un compte Google (facultatif), pour le visiteur et le relecteur de Google, avec le lien vers
 * la politique de confidentialité. Reprend l'article « 6 bis » de cette politique, sans rien y ajouter. Au futur tant que le
 * logiciel ou la fonction n'est pas en service. Aucun logo de Google.
 */
import Link from 'next/link';
import { IN_SERVICE } from '@/lib/elevora-crm/copy';
import { PAGES_LEGALES_SITE } from '@/lib/documents-service';
import { CRM_OUVERT } from '@/lib/elevora-crm/ouverture';
import { NOM_PRODUIT } from '@/lib/produit';

export default function EcrmCompteGoogle() {
  const agenda = CRM_OUVERT && IN_SERVICE.googleAgenda;
  const meet = CRM_OUVERT && IN_SERVICE.googleMeet;
  return (
    <section className="cl-sec pr-google" id="compte-google" aria-labelledby="pdt-google-titre">
      <div className="container pr-google__grille">
        <div>
          <h2 className="cl-titre cl-titre--moyen" id="pdt-google-titre">Votre compte Google, si vous le voulez</h2>
          <p className="cl-chapo">
            {NOM_PRODUIT} réunit le suivi de vos clients, vos devis, vos factures, vos relances de paiement et votre planning.
            {agenda ? ' Relier votre compte Google est facultatif : le planning fonctionne sans lui.' : ' Relier votre compte Google sera facultatif : le planning fonctionnera sans lui.'}
          </p>
        </div>
        <div>
          <ul>
            <li>{agenda ? 'Vos rendez-vous sont synchronisés' : 'Vos rendez-vous seront synchronisés'} avec Google Agenda, dans les deux sens, sur votre agenda principal.</li>
            <li>{agenda ? 'Le logiciel crée' : 'Le logiciel créera'} le lien Google Meet d’un rendez-vous.</li>
            <li>
              {meet
                ? 'Avec l’option « Compte rendu Google Meet », le logiciel propose le résumé et les tâches d’une réunion Meet liée à un rendez-vous. Vous les relisez et les validez : rien n’est créé tout seul.'
                : 'Avec l’option « Compte rendu Google Meet », le logiciel proposera le résumé et les tâches d’une réunion Meet liée à un rendez-vous. Vous les relirez et les validerez : rien ne sera créé tout seul.'}
            </li>
            <li>{agenda ? 'Vous déconnectez' : 'Vous pourrez déconnecter'} votre compte Google à tout moment, avec le bouton « Déconnecter ».</li>
          </ul>
          <p className="cl-petit">
            Ce que le logiciel lit, garde et efface, et l’usage limité des données reçues de Google, sont détaillés dans la{' '}
            <Link href={PAGES_LEGALES_SITE.privacy!}>politique de confidentialité du logiciel</Link>.
          </p>
        </div>
      </div>
    </section>
  );
}
