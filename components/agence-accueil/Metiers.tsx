'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';

const TVA = 1.2;
const euros = (n: number) => new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(n).replace(/\u202f/g, '\u00a0') + '\u00a0€';
type Metier = {
  cle: string;
  nom: string;
  texte: string;
  prix: { avant?: string; ht: [number] | [number, number] } | string;
  liens: { href: string; texte: string; ht?: number }[];
};

const METIERS: Metier[] = [
  {
    cle: 'main',
    nom: 'Outils de gestion',
    texte: 'CRM, facturation, suivi des clients, équipe, opérations. L’outil qui suit votre façon de travailler, sans fonction inutile.',
    prix: { ht: [2000, 17500] },
    liens: [{ href: '/services/crm-outil-de-gestion', texte: 'CRM/ERP sur mesure' }],
  },
  {
    cle: 'oeil',
    nom: 'Sites web',
    texte: 'Ce que vos clients voient de vous avant de vous appeler. Rapide, lisible, et pensé pour qu’ils vous écrivent.',
    prix: { avant: 'dès', ht: [500] },
    liens: [
      { href: '/services/landing-page', texte: 'Page unique', ht: 500 },
      { href: '/services/site-vitrine', texte: 'Site vitrine', ht: 625 },
      { href: '/services/site-ecommerce', texte: 'Boutique en ligne', ht: 1700 },
    ],
  },
  {
    cle: 'drape',
    nom: 'Applications',
    texte: 'Web et mobile, quand aucun logiciel du marché ne fait ce que vous avez en tête.',
    prix: 'prix fixé après étude',
    liens: [{ href: '/services/application-web-mobile', texte: 'Application web et mobile' }],
  },
  {
    cle: 'couronne',
    nom: 'Identité visuelle',
    texte: 'Une image pensée pour votre métier, vos clients et votre ton. Elle accompagne l’outil ou le site que nous construisons.',
    prix: 'prix selon le projet',
    liens: [{ href: '/tarifs', texte: 'Tous les tarifs' }],
  },
];

function Prix({ prix }: { prix: Metier['prix'] }) {
  if (typeof prix === 'string') return <p className="ga-metier__prix">{prix}</p>;
  const [a, b] = prix.ht;
  const suite = (x: number, y?: number) => (y ? `de ${euros(x).replace('\u00a0€', '')} à ${euros(y)}` : `${prix.avant} ${euros(x)}`);
  return (
    <p className="ga-metier__prix">
      {suite(a, b)} HT
      <small>{suite(a * TVA, b && b * TVA)} TTC</small>
    </p>
  );
}

/** 03, nos métiers : quatre lignes à lire, et le détail de la statue qui répond à celle qu'on regarde. */
export default function Metiers() {
  const [actif, setActif] = useState(0);
  return (
    <section className="ga-metiers ga-sombre" aria-labelledby="ga-metiers-titre">
      <div className="ga-metiers__corps">
        <h2 id="ga-metiers-titre">
          Quatre métiers, <br />
          une même main.
        </h2>
        <ul className="ga-metiers__liste">
          {METIERS.map((m, i) => (
            <li key={m.cle} className="ga-metier" data-actif={i === actif || undefined} onPointerEnter={() => setActif(i)} onFocus={() => setActif(i)}>
              <Image className="ga-metier__vignette" src={`/agence/statue-${m.cle}.webp`} alt="" width={760} height={1040} sizes="(max-width: 1023px) 100vw, 1px" loading="lazy" />
              <h3>{m.nom}</h3>
              <Prix prix={m.prix} />
              <div className="ga-metier__texte">
                <p className="ga-texte">{m.texte}</p>
                <ul className="ga-metier__liens">
                  {m.liens.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className="ga-lien">
                        {l.texte}
                      </Link>
                      {l.ht && (
                        <span>
                          dès {euros(l.ht)} HT
                          <small>dès {euros(l.ht * TVA)} TTC</small>
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <div className="ga-metiers__tableau" aria-hidden="true">
        <div>
          {METIERS.map((m, i) => (
            <Image key={m.cle} src={`/agence/statue-${m.cle}.webp`} alt="" width={760} height={1040} sizes="(max-width: 1023px) 1px, 608px" loading="lazy" data-actif={i === actif || undefined} />
          ))}
        </div>
      </div>
    </section>
  );
}
