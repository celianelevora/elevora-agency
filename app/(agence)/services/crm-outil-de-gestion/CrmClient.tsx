/**
 * PAGE « CRM/ERP SUR MESURE », de ce que ça contient aux questions (25/12/2026) : une maison que l'on construit pour une
 * seule personne. L'ouverture et la façade sont posées par page.tsx. Une partie = un lieu (components/agence/crm/), clair et
 * sombre alternent, et le décor change de côté : il est autour du texte, jamais dessous (26/12/2026). Mots : textes.ts.
 * Rendue par le serveur, sans état. Le nom du fichier est gardé : les contrôles d'Elevora CRM le lisent.
 */
import Link from 'next/link';
import BoutonRose from '@/components/agence/BoutonRose';
import EcranCarnet from '@/components/agence/service/EcranCarnet';
import Bibliotheque from '@/components/agence/crm/Bibliotheque';
import Escalier from '@/components/agence/crm/Escalier';
import Galerie from '@/components/agence/crm/Galerie';
import NichePrix from '@/components/agence/crm/NichePrix';
import Niches from '@/components/agence/crm/Niches';
import Portes from '@/components/agence/crm/Portes';
import Pause from '@/components/agence/rangee/Pause';
import CrmCrossLink from '@/components/CrmCrossLink';
import { COMPARAISON, ETAPES, GALERIE, MODULES, PRIX, QUESTIONS, RAISONS } from './textes';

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
        <NichePrix id="prix" titre={PRIX.titre} ht={PRIX.ht} precision={PRIX.precision} notes={PRIX.notes} compris={PRIX.compris}>
          <BoutonRose href={PRIX.action.href}>{PRIX.action.texte}</BoutonRose>
          <Link href="/tarifs" className="cr-lien">Voir tous les tarifs</Link>
        </NichePrix>

        {/* 6 — Les questions */}
        <Bibliotheque id="questions" {...QUESTIONS} />
        <Pause />
      </div>

      {/* 7 — CTA : l'appel final est celui du pied commun, juste après cette page (components/agence/FinAgence.tsx) */}
    </>
  );
}
