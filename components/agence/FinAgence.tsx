/**
 * La fin de toutes les pages de l'agence (retour de Célian du 25/12/2026) : la même mécanique que celle du logiciel
 * (brume, lever du jour, nuit, puis le pied de page sans coupe), avec le temple debout dans la mer de nuages.
 * La scène est celle de components/produit/final (mer.js) ; les images fixes servent sans WebGL ni JavaScript.
 */
import BoutonRose from '@/components/agence/BoutonRose';
import FaitsFin from '@/components/agence/FaitsFin';
import CielFinal from '@/components/produit/final/CielFinal';
import fixe from './fin-agence.webp';
import fixeTel from './fin-agence-tel.webp';
import '@/components/produit/ciel/ciel.css';
import '@/components/produit/final/final.css';
import './fin-agence.css';

const LOIN = '/agence/temple/loin';
const TEMPLE: { soir: [string, string]; nuit: [string, string] } = {
  soir: [`${LOIN}-soir-1280.webp`, `${LOIN}-soir.webp`],
  nuit: [`${LOIN}-nuit-1280.webp`, `${LOIN}-nuit.webp`],
};
/** La couleur des pages de l'agence (--cream), dans laquelle la scène se dissout en haut. */
const PAGE: [number, number, number] = [234 / 255, 233 / 255, 238 / 255];

export default function FinAgence({ id }: { id?: string }) {
  return (
    <section className="cl fin fin--agence" id={id} aria-labelledby="fin-agence-titre">
      <div className="fin__cadre">
        <picture>
          <source media="(max-width: 760px)" srcSet={fixeTel.src} width={fixeTel.width} height={fixeTel.height} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="fin__image" src={fixe.src} width={fixe.width} height={fixe.height} alt="" loading="lazy" decoding="async" />
        </picture>
        <CielFinal temple={TEMPLE} page={PAGE} />
        <div className="fin__dedans">
          <h2 className="fin__titre" id="fin-agence-titre">
            <span>La place</span> <span><em>est prête.</em></span>
          </h2>
          <p className="fin__phrase">Il ne manque que votre nom sur la pierre.</p>
          <BoutonRose className="fin__btn" href="/demarrer-un-projet">Démarrer un projet</BoutonRose>
          <FaitsFin />
        </div>
      </div>
    </section>
  );
}
