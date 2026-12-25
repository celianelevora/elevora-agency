/**
 * PAGE « CRM/ERP SUR MESURE », de ce que ça contient à l'appel final (refonte du 25/12/2026, retour de Célian : « simple,
 * sobre, qui reste dans la DA »). L'ouverture et « pour qui » sont posées par page.tsx. Tout est au clair, sur un même
 * fond ; chaque partie a sa composition. Les parties sont des composants de `components/agence/service/`, à reprendre
 * pour les autres pages de service ; les mots sont dans textes.ts.
 * Rendue par le serveur, sans état. Le nom du fichier est gardé : les contrôles d'Elevora CRM le lisent.
 */
import Link from 'next/link';
import BoutonRose from '@/components/agence/BoutonRose';
import Comparaison from '@/components/agence/service/Comparaison';
import EcranCarnet from '@/components/agence/service/EcranCarnet';
import Etapes from '@/components/agence/service/Etapes';
import Niches from '@/components/agence/crm/Niches';
import Prix from '@/components/agence/service/Prix';
import Questions from '@/components/agence/service/Questions';
import Raisons from '@/components/agence/service/Raisons';
import CrmCrossLink from '@/components/CrmCrossLink';
import { COMPARAISON, ETAPES, MODULES, PRIX, QUESTIONS, RAISONS } from './textes';

export default function CrmClient() {
  return (
    <>
      {/* 3 — Ce que ça contient, et comment ça se passe */}
      <div className="li li--suite">
        <Niches id="modules" titre={MODULES.titre} modules={MODULES.modules} gros={MODULES.gros}>
          <EcranCarnet description={MODULES.ecran} />
        </Niches>
      </div>
      <div className="sv sv--suite">
      <Etapes id="etapes" {...ETAPES} />

      {/* 4 — L'abonnement ou le sur-mesure ; pour qui préfère l'abonnement, le logiciel est juste là */}
      <Comparaison id="abonnement-ou-sur-mesure" {...COMPARAISON} />
      <CrmCrossLink />
      <Raisons id="raisons" {...RAISONS} />

      {/* 5 — Combien ça coûte */}
      <Prix id="prix" titre={PRIX.titre} ht={PRIX.ht} notes={PRIX.notes} compris={PRIX.compris}>
        <BoutonRose href={PRIX.action.href}>{PRIX.action.texte}</BoutonRose>
        <Link href="/demarrer-un-projet" className="sv-lien"><span>Démarrer un projet</span></Link>
      </Prix>

      {/* 6 — Les questions */}
      <Questions id="questions" {...QUESTIONS} />
      </div>

      {/* 7 — CTA : l'appel final est celui du pied commun, juste après cette page (components/agence/FinAgence.tsx) */}
    </>
  );
}
