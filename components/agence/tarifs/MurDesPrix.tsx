/**
 * TARIFS, sous le balcon : le mur de marbre où les prix sont posés. Ce sont eux que l'on voit d'abord ; le mur se tait.
 * Le prix hors taxes en grand, le prix toutes taxes comprises en petit dessous. `children` : l'encart Elevora CRM.
 */
import type { ReactNode } from 'react';
import Link from 'next/link';
import Mots from '@/components/mouvement/Mots';
import Revele from '@/components/mouvement/Revele';
import Fond from '@/components/agence/lieux/Fond';
import { NOM_PRODUIT } from '@/lib/produit';
import { selonOuverture } from '@/lib/elevora-crm/ouverture';

export interface Tarif {
  name: string;
  desc: string;
  from: string | null;
  amount: string;
  ttc?: string;
  href: string;
}

const Fleche = () => (
  <svg className="ta-fleche" viewBox="0 0 26 12" width="26" height="12" aria-hidden="true" focusable="false">
    <path d="M1 6h23M19 1l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

function Ligne({ tarif: { name, desc, from, amount, ttc, href }, grande }: { tarif: Tarif; grande?: boolean }) {
  return (
    <Link href={href} className={`ta-prix${grande ? ' ta-prix--grand' : ''}`} data-revele="monte">
      <span className="ta-prix__quoi">
        <strong>{name}</strong>
        <span className="li-texte">{desc}</span>
      </span>
      <span className="ta-prix__combien">
        {from && <small>{from}</small>}
        <b className={ttc ? undefined : 'ta-prix__geste'}>{amount}</b>
        {ttc && <small>{ttc}</small>}
      </span>
      <Fleche />
    </Link>
  );
}

export default function MurDesPrix({ principal, points, children }: { principal: Tarif; points: readonly Tarif[]; children: ReactNode }) {
  return (
    <section className="li-piece ta-mur" aria-labelledby="ta-mur-titre">
      <Fond src="/agence/lieux/tarifs-mur.webp" largeur={2752} hauteur={3164} tailles={[1600]} className="ta-mur__haut" />
      <Fond src="/agence/lieux/tarifs-sol-des-prix.webp" largeur={2752} hauteur={1309} bord="bas" tailles={[1600]} className="ta-mur__sol" />
      <Fond src="/agence/lieux/tarifs-drap.webp" largeur={688} hauteur={3220} bord="bas" className="ta-mur__drap" />
      <Revele className="ta-mur__tete">
        <h2 id="ta-mur-titre" data-revele="lignes"><Mots texte="Combien pour" /> <span className="li-accent"><Mots texte="votre projet ?" /></span></h2>
        <p className="li-texte" data-revele="monte">
          L’outil de gestion sur mesure d’abord, l’abonnement ensuite, puis les sites et applications pour compléter. Le tarif
          final dépend du périmètre&nbsp;: on l’établit ensemble, sans coût caché.
        </p>
      </Revele>
      <Revele className="ta-mur__principal">
        <Ligne tarif={principal} grande />
        <p className="li-texte ta-mur__avant" data-revele="monte">
          Le sur-mesure n’est pas toujours nécessaire. Si {NOM_PRODUIT}, notre logiciel en abonnement{selonOuverture(', répond déjà à votre', ' (ouverture prochaine), couvre votre')}
          {' '}besoin, on vous le dit avant tout devis.
        </p>
      </Revele>
      <Revele className="ta-mur__encart"><div data-revele="monte">{children}</div></Revele>
      <Revele>
        <h3 className="ta-mur__suite" data-revele="monte">Pour compléter</h3>
        {points.map((p) => <Ligne key={p.name} tarif={p} />)}
        <p className="li-texte ta-mur__note" data-revele="monte">
          Chaque projet est unique. Pour un site, on vous remet un <strong>devis gratuit et détaillé sous 5 jours</strong> après
          un premier échange&nbsp;; pour un CRM/ERP, un premier chiffrage puis un audit.
        </p>
      </Revele>
    </section>
  );
}
