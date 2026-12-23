import { Fragment } from 'react';
import Link from 'next/link';
import { ACCUEIL_PRODUIT, NOM_PRODUIT, PAGES_PRODUIT } from '@/lib/produit';
import { SCENE_LOGICIEL } from '@/lib/produit-textes';
import Fleche from './Fleche';

/** Ce que montre l'écran vivant de l'ouverture, pour qui ne le voit pas (entreprise et chiffres inventés). */
const APERCU =
  'Aperçu animé du logiciel, avec des chiffres fictifs : une facture en retard de 1 620 € est payée, l’encaissé de l’année passe à 130 000 €.';

/** Côté logiciel : le titre de l'ouverture et l'accroche (prix et durée d'essai viennent du serveur). */
export function OuvertureLogiciel({ titre: Titre, accroche }: { titre: 'h1' | 'p'; accroche: string[] }) {
  return (
    <section className="monde saas" data-etape="saas" data-de="saas" aria-label={`${NOM_PRODUIT}, le logiciel`}>
      <p className="cache">{APERCU}</p>
      <div className="saas-texte monde__texte">
        <div className="monde__interieur">
        <div className="monde__titre">
        <p className="moitie-nom" aria-hidden="true">{NOM_PRODUIT}, le logiciel</p>
        <Titre className="grand-titre">
          <span className="cache">{NOM_PRODUIT} : </span>
          Devis, factures,
          <br />
          planning&nbsp;: tout
          <br />
          au même <em>endroit</em>.
        </Titre>
        </div>
        <div className="monde__bas">
        <div className="entree">
          <p>{accroche.join(' ').replace('€ HT', '€\u00A0HT')}</p>
          <a className="porte" href={ACCUEIL_PRODUIT} data-ouvre="saas">
            Découvrir le logiciel
            <Fleche />
          </a>
        </div>
        <div className="ctas">
          <Link className="cta" href={PAGES_PRODUIT.modules} prefetch={false}>
            {SCENE_LOGICIEL.modules}
            <Fleche />
          </Link>
        </div>
        </div>
        </div>
      </div>
      <p className="ligne">
        <span>
          {accroche.map((l, i) => (
            <Fragment key={l}>
              {i > 0 && <br />}
              {l}
            </Fragment>
          ))}
        </span>
      </p>
    </section>
  );
}

/** La descente du logiciel : cinq scènes ; l'écran vivant de chacune est posé par le moteur (ou sous le texte, sans la 3D). */
export function EtapesLogiciel({ essai }: { essai: string }) {
  return SCENE_LOGICIEL.etapes.map((e, i) => (
    <Fragment key={e.fin}>
      <section className={`etape ${i % 2 || i === 4 ? 'a-gauche' : 'a-droite'} jour`} data-etape={`s${i + 1}`} data-de="saas">
        <h2 className="etape__titre">
          {e.debut}
          <em>{e.fin}</em>
        </h2>
        <p>{e.texte}</p>
        {i === 4 && (
          <p className="action">
            <a className="cta" href={essai}>
              {SCENE_LOGICIEL.essai}
            </a>
            <small>{SCENE_LOGICIEL.sousEssai}</small>
          </p>
        )}
      </section>
      <div className="etape-ecran" data-ecran={i + 1} data-de="saas" />
    </Fragment>
  ));
}
