'use client';

/**
 * La phrase qui pilote l'écran (S15) : « Un CRM simple pour gérer [vos clients], [vos devis] et
 * [vos factures] ». Chaque fin de phrase ouvre son écran du CRM, manipulable (ParcoursEcrans, chargé à
 * l'approche). Avant le chargement et sans JavaScript : la vraie capture du produit occupe la place.
 */
import { Fragment, useId, useRef, useState, type ReactNode } from 'react';
import { DEMO, type Vue } from '@/lib/produit-demo';
import { HERO, TRUST } from '@/lib/elevora-crm/copy';
import { useApproche, useRemiseAZero } from '@/components/produit/ciel/use-approche';
import Icone from '@/components/produit/ciel/icones';
import type EcransParcours from './ParcoursEcrans';

/** Déjà chargés pendant la visite : au retour du navigateur, ils sont là dès le premier affichage, à leur hauteur. */
let charges: typeof EcransParcours | null = null;
const chargerEcrans = () => import('./ParcoursEcrans').then((m) => ((charges = m.default), m));

export default function Parcours({ titreId, suite }: { titreId: string; suite: ReactNode }) {
  const [vue, setVue] = useState<Vue>('clients');
  const [tour, setTour] = useState(0);
  const section = useRef<HTMLDivElement>(null);
  const zone = useId();
  const Ecrans = useApproche(section, chargerEcrans) ?? charges;
  const recommencer = () => {
    setVue('clients');
    setTour((t) => t + 1);
  };
  useRemiseAZero(section, recommencer);
  const capture = TRUST.ecrans[0];

  return (
    <div className="pc" ref={section}>
      <div className="pc__tete">
        <h2 className="cl-titre pc__titre" id={titreId}>
          {HERO.titleStart}
          {DEMO.choix.map((c, i) => (
            <Fragment key={c.vue}>
              <span className="pc__groupe">
                <button type="button" className="pc__mot" aria-pressed={vue === c.vue} aria-controls={zone} onClick={() => setVue(c.vue)}>
                  {c.texte}
                </button>
                {i === 0 ? ',' : i === 1 ? ' et' : ''}
              </span>{' '}
            </Fragment>
          ))}
        </h2>
        <p className="pc__indice">{DEMO.indice}</p>
      </div>

      <div className="pc__zone" id={zone}>
        {Ecrans ? (
          <Ecrans key={tour} vue={vue} onVue={setVue} />
        ) : (
          <figure className="pc__capture">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={capture.image.replace('-1440.', '-720.')} srcSet={`${capture.image.replace('-1440.', '-720.')} 720w, ${capture.image} 1440w`} sizes="(max-width: 1240px) 94vw, 1180px" width={1440} height={900} alt={`${capture.legende}. ${TRUST.ecransNote}`} loading="lazy" decoding="async" />
          </figure>
        )}
      </div>

      <div className="pc__outils">
        <p className="cl-petit">{DEMO.fictif}</p>
        <button type="button" className="pc__raz" onClick={recommencer}>
          <Icone nom="recommencer" />
          {DEMO.recommencer}
        </button>
      </div>

      {suite}
    </div>
  );
}
