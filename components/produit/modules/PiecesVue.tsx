/**
 * La fenêtre démontée de la page Modules : le socle (barre du logiciel et emplacements vides) et cinq pièces, chacune
 * un vrai écran en petit, à sa hauteur (--h). Rendu par le serveur ; VueEclatee.tsx referme l'ensemble au défilement.
 */
import type { ReactNode } from 'react';
import a from '@/components/accueil/donnees/nuage-a.webp';
import b from '@/components/accueil/donnees/nuage-b.webp';
import Icone from '@/components/produit/ciel/icones';
import { formatEuros } from '@/lib/elevora-crm/format';
import { DEMO, FACTURES } from '@/lib/produit-demo';
import { JOUR, MENU_JOUR, PAGE_MODULES } from '@/lib/produit-journee';

const TON = { payee: ['vert', 'Payée'], retard: ['rouge', 'En retard'], attente: ['gris', 'À échéance'] } as const;

export default function PiecesVue({ kpis, nomDe }: { kpis: ReactNode; nomDe: (code: string) => string }) {
  const jeudi = [
    { h: '9 h', nom: 'Pose', client: 'Les Épis Dorés' },
    { h: '10 h 30', nom: 'Visite', client: 'Pharmacie Castelune' },
    { h: '14 h', nom: 'Métré', client: 'Librairie Orvaline' },
  ];
  const pieces = [
    { cle: 'kpi', code: 'P1', ancre: 'chiffres', corps: kpis },
    {
      cle: 'agenda', code: 'V3', ancre: 'agenda',
      corps: <div className="cl-carte"><p className="cl-carte__t">Mercredi 20 janvier</p>{jeudi.map((r) => <p key={r.h} className="mv-ligne"><time>{r.h}</time><span><b>{r.nom}</b><small>{r.client}</small></span></p>)}</div>,
    },
    {
      cle: 'facture', code: 'F1', ancre: 'facture',
      corps: <div className="cl-carte"><p className="cl-carte__t">Factures</p>{FACTURES.map((f) => <p key={f.numero} className="mv-ligne mv-ligne--f"><span><b>{f.client}</b><small>{formatEuros(f.ttcCents)}</small></span><i className={`cl-puce cl-puce--${TON[f.etat][0]}`}>{TON[f.etat][1]}</i></p>)}</div>,
    },
    {
      cle: 'pipeline', code: 'V1', ancre: 'pipeline',
      corps: <div className="cl-carte mv-pipe">{JOUR.affaires.slice(0, 3).map((c) => <div key={c.etape}><p>{c.etape}</p><div><b>{c.cartes[0][0]}</b><small>{formatEuros(c.cartes[0][2])}</small></div></div>)}</div>,
    },
    {
      cle: 'signature', code: 'V4', ancre: 'signature',
      corps: <div className="cl-carte mv-sign"><p className="cl-carte__t">Devis signé</p><svg viewBox="0 0 170 46" aria-hidden="true"><path d="M4 34c10-22 20-30 24-26s-10 30-6 30 16-26 22-26-4 20 2 20 12-16 18-16 0 14 6 14 14-10 24-12 20 6 44-6" /></svg><small>Nadia Courtil, 14 h 10</small></div>,
    },
  ];
  return (
    <div className="mv__plan" role="group" aria-label={PAGE_MODULES.vueLabel}>
      <div className="mv__ombre" aria-hidden="true" />
      <div className="cl-fen mv__socle" aria-hidden="true">
        <div className="cl-barre">
          <p className="cl-barre__soc">{DEMO.societe}</p>
          <p className="cl-barre__qui"><i className="cl-av">CV</i><span><b>{DEMO.personne}</b><small>{DEMO.role}</small></span></p>
          {MENU_JOUR.map((g) => (
            <div key={g.groupe}>
              <p className="cl-barre__grp"><i style={{ background: g.couleur }} />{g.groupe}</p>
              {g.liens.map(([icone, nom], i) => <p key={nom} className={`mj-lien${g.groupe === 'Pilotage' && i === 0 ? ' est-ici' : ''}`}><Icone nom={icone} />{nom}</p>)}
            </div>
          ))}
        </div>
      </div>
      {pieces.map((p) => <i key={p.cle} className={`mv__place mv--${p.cle}`} aria-hidden="true" />)}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="mv__nuage mv__nuage--1" src={a.src} width={a.width} height={a.height} alt="" aria-hidden="true" />
      {pieces.map((p) => (
        <a key={p.cle} href={`#moment-${p.ancre}`} className={`mv__piece mv--${p.cle}`} aria-label={nomDe(p.code)}>
          <div className="mv__pose">
            <div className="mv__leve">
              {p.corps}
              <span className="mv__nom">{nomDe(p.code)}</span>
            </div>
          </div>
        </a>
      ))}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="mv__nuage mv__nuage--2" src={b.src} width={b.width} height={b.height} alt="" aria-hidden="true" />
    </div>
  );
}
