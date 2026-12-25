/**
 * PAGE « CRM/ERP SUR MESURE », de ce que ça contient aux questions (25/12/2026) : une maison que l'on construit pour une
 * seule personne, de la nuit au matin. L'ouverture et la façade sont posées par page.tsx. Une partie = un lieu
 * (components/agence/crm/), clair et sombre alternent ; les mots sont dans textes.ts.
 * Rendue par le serveur, sans état. Le nom du fichier est gardé : les contrôles d'Elevora CRM le lisent.
 */
import Link from 'next/link';
import BoutonRose from '@/components/agence/BoutonRose';
import EcranCarnet from '@/components/agence/service/EcranCarnet';
import Escalier from '@/components/agence/crm/Escalier';
import Galerie from '@/components/agence/crm/Galerie';
import Matin from '@/components/agence/crm/Matin';
import NichePrix from '@/components/agence/crm/NichePrix';
import Niches from '@/components/agence/crm/Niches';
import Portes from '@/components/agence/crm/Portes';
import CrmCrossLink from '@/components/CrmCrossLink';
import { COMPARAISON, ETAPES, FIN, GALERIE, MODULES, PRIX, QUESTIONS, RAISONS } from './textes';

export default function CrmClient() {
  return (
    <>
      <div className="li li--suite">
        {/* 3 — Ce que ça contient, puis comment ça se passe */}
        <Niches id="modules" titre={MODULES.titre} modules={MODULES.modules} gros={MODULES.gros}>
          <EcranCarnet description={MODULES.ecran} />
        </Niches>
        <Escalier id="etapes" {...ETAPES} />

        {/* 4 — L'abonnement ou le sur-mesure ; pour qui préfère l'abonnement, le logiciel est juste là. Puis les raisons */}
        <Portes id="abonnement-ou-sur-mesure" {...COMPARAISON}>
          <CrmCrossLink />
        </Portes>
        <Galerie id="raisons" {...RAISONS} {...GALERIE} />

        {/* 5 — Combien ça coûte */}
        <NichePrix id="prix" titre={PRIX.titre} ht={PRIX.ht} notes={[...PRIX.notes, FIN.texte]} compris={PRIX.compris}>
          <BoutonRose href={PRIX.action.href}>{PRIX.action.texte}</BoutonRose>
          <Link href="/demarrer-un-projet" className="cr-lien">Démarrer un projet</Link>
        </NichePrix>

        {/* 6 — Les questions */}
        <Matin id="questions" {...QUESTIONS} />
      </div>

      {/* 7 — CTA : l'appel final est celui du pied commun, juste après cette page (components/agence/FinAgence.tsx) */}
    </>
  );
}
