/**
 * CRM/ERP, le matin : dans une niche, à droite, la maquette d'un petit temple, sa porte allumée ; à gauche, sur le mur nu, le
 * prix. « À partir de », hors taxes en grand, toutes taxes comprises en petit dessous (règles de Célian des 24 et 26/12/2026 :
 * plus de fourchette, plus de prix dans la niche). Même montant que la page Tarifs et que l'accueil. `children` : les liens.
 */
import type { ReactNode } from 'react';
import Mots from '@/components/mouvement/Mots';
import Revele from '@/components/mouvement/Revele';
import Fond from '@/components/agence/lieux/Fond';
import Vivant from '@/components/agence/rangee/Vivant';

const TVA = 1.2;
const nombre = (n: number) => new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(n).replace(/\s/g, '\u00a0');

interface Props {
  id: string;
  titre: readonly [string, string];
  /** Le montant de départ, hors taxes, en euros. */
  ht: number;
  /** Quand le logiciel en abonnement suffit : dit avant tout devis. */
  precision: string;
  notes: { titre: string; points: readonly string[] };
  compris: { titre: string; points: readonly string[] };
  children: ReactNode;
}

export default function NichePrix({ id, titre, ht, precision, notes, compris, children }: Props) {
  return (
    <section className="li-piece cr-prix" aria-labelledby={id}>
      <Fond src="/agence/lieux/crm-bassin.webp" largeur={2752} hauteur={2045} bord="bas" tailles={[1600]} className="cr-prix__image" />
      <Vivant scene="crm-bassin" />
      <Revele className="cr-prix__texte">
        <h2 id={id} className="cr-titre" data-revele="lignes"><Mots texte={titre[0]} /> <span className="li-accent"><Mots texte={titre[1]} /></span></h2>
        <p className="cr-prix__ht" data-revele="monte">
          <span>À partir de</span> {nombre(ht)}&nbsp;€&nbsp;HT
          <small>{nombre(ht * TVA)}&nbsp;€ TTC</small>
        </p>
        <p className="li-texte cr-prix__precision" data-revele="monte">{precision}</p>
        <p className="cr-prix__gestes" data-revele="monte">{children}</p>
        <div className="cr-prix__colonnes">
          <div data-revele="monte">
            <h3 className="cr-sous">{notes.titre}</h3>
            {notes.points.map((n) => <p key={n} className="li-texte">{n}</p>)}
          </div>
          <div className="cr-prix__compris" data-revele="monte">
            <h3 className="cr-sous">{compris.titre}</h3>
            <ul>{compris.points.map((p) => <li key={p} className="li-texte">{p}</li>)}</ul>
          </div>
        </div>
      </Revele>
    </section>
  );
}
