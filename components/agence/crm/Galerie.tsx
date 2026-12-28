/**
 * CRM/ERP, une galerie la nuit : trois détails d'Elevora CRM, encadrés en grand, chacun sous sa lampe. Les cadres d'abord,
 * sous l'en-tête, puis le titre et les trois raisons sur le mur nu, chacune à l'aplomb d'un cadre. Le mur et les cadres sont
 * dans l'image ; les détails (Details.tsx) sont posés dedans, nets.
 */
import Mots from '@/components/mouvement/Mots';
import Revele from '@/components/mouvement/Revele';
import Fond from '@/components/agence/lieux/Fond';
import Vivant from '@/components/agence/rangee/Vivant';
import { DetailAgenda, DetailFacture, DetailPipeline } from './Details';

const DETAILS = [DetailAgenda, DetailPipeline, DetailFacture];

interface Props {
  id: string;
  titre: string;
  raisons: readonly { titre: string; texte: string }[];
  /** Ce qu'on voit dans chaque cadre, dans l'ordre : l'agenda, le pipeline, la facture. */
  vues: readonly string[];
  legende: string;
}

export default function Galerie({ id, titre, raisons, vues, legende }: Props) {
  return (
    <section className="li-piece li-sombre cr-galerie" aria-labelledby={id}>
      <Fond src="/agence/lieux/crm-galerie.webp" largeur={2752} hauteur={1682} tailles={[1600]} className="cr-galerie__image" />
      <Vivant scene="crm-galerie" />
      <Revele className="cr-galerie__texte">
        <h2 id={id} className="cr-titre" data-revele="lignes"><Mots texte={titre} /></h2>
        <ul role="list">
          {raisons.map((r, i) => {
            const Detail = DETAILS[i];
            return (
              <li key={r.titre}>
                <Detail description={vues[i]} />
                <div className="cr-galerie__raison" data-revele="monte">
                  <h3 className="cr-sous">{r.titre}</h3>
                  <p className="li-texte">{r.texte}</p>
                </div>
              </li>
            );
          })}
        </ul>
        <p className="cr-galerie__legende" data-revele="monte">{legende}</p>
      </Revele>
    </section>
  );
}
