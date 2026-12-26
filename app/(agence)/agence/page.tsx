import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import StructuredData from '@/components/StructuredData';
import Fond from '@/components/agence/lieux/Fond';
import Mots from '@/components/mouvement/Mots';
import Revele from '@/components/mouvement/Revele';
import { breadcrumbSchema, metaPage } from '@/lib/seo';
import { NOM_PRODUIT } from '@/lib/produit';
import '@/components/agence/lieux/lieux.css';
import '@/components/agence/equipe/equipe.css';

export const metadata: Metadata = metaPage({
  path: '/agence',
  title: "L'agence Elevora : équipe web nantaise & artisanale",
  description:
    'Découvrez Elevora, trois personnes et une conviction : le web artisanal existe encore. Une équipe nantaise, ses valeurs et sa façon de bâtir vos projets.',
});

const FOUNDERS = [
  {
    photo: '/celian-soulet.jpg',
    prenom: 'Célian',
    nom: 'Soulet Lapetina',
    role: 'Président',
    tag: 'Relations grands comptes',
    hoverTagline: "Le visage d'Elevora.",
    description:
      "Le visage d'Elevora. Célian gère les relations avec les PME et les structures qui ont besoin d'un interlocuteur qui comprend leurs enjeux, pas juste leur brief. Diplomate dans l'âme, il traduit les ambitions en projets concrets.",
    linkedin: 'https://www.linkedin.com/in/c%C3%A9lian-soulet-lapetina/',
  },
  {
    photo: '/raphael-chain.jpg',
    prenom: 'Raphaël',
    nom: 'Chain',
    role: 'Directeur Général',
    tag: 'Réseaux & petites structures',
    hoverTagline: "L'énergie qui ne se simule pas.",
    description:
      "Raphaël est celui qui va chercher les clients là où ils sont. Il accompagne indépendants et petites entreprises, de la première prise de contact jusqu'à la livraison, avec une énergie qui ne se simule pas.",
    linkedin: 'https://www.linkedin.com/in/rapha%C3%ABl-chain/',
  },
  {
    photo: '/paloma-morio.jpg',
    prenom: 'Paloma',
    nom: 'Morio',
    role: 'Directrice Générale',
    tag: 'Création web & réseau',
    hoverTagline: 'Pose les questions que les autres oublient.',
    description:
      "Paloma conçoit. Sites web, identités, parcours utilisateur : elle pose les questions que les autres oublient de poser. Elle développe aussi le réseau d'Elevora avec une précision qu'on aurait tort de sous-estimer.",
  },
];

const APPROACH = [
  {
    num: '01',
    title: 'Comprendre',
    desc: 'On démarre par écouter, pas par proposer. Votre métier, vos clients, ce qui marche, ce qui coince. Cadrage écrit, devis ferme, zéro flou.',
  },
  {
    num: '02',
    title: 'Construire',
    desc: 'Design sur mesure, code propre, performance mesurée. Validation à chaque étape, pas de surprise à la livraison.',
  },
  {
    num: '03',
    title: 'Accompagner',
    desc: 'Votre outil ou votre site est en ligne ? Le vrai travail commence. Formation, suivi 30 jours offert, évolutions à la demande.',
  },
];

const CONCERNS = [
  {
    title: 'Être trouvé sur Google.',
    desc: 'Architecture SEO pensée dès la maquette : structure sémantique, balisage Schema.org, sitemap, méta optimisées, vitesse. Pas de magie, du technique propre.',
    dedans: 'Référencement : Next.js SSR, Schema.org, Search Console',
  },
  {
    title: 'Des pages qui chargent vite.',
    desc: 'Images optimisées automatiquement, code minifié, hébergement européen rapide.',
    dedans: 'Performance : Core Web Vitals, images WebP, CDN',
  },
  {
    title: 'Vos données, et celles de vos clients.',
    desc: 'Sites chez un hébergeur certifié ISO 27001 (Infomaniak, Suisse), HTTPS systématique, mentions légales et politique de cookies conformes, sauvegardes quotidiennes.',
    dedans: 'Sécurité et RGPD : hébergeur ISO 27001, SSL',
  },
  {
    title: 'Aussi beau sur iPhone que sur 4K.',
    desc: 'Mobile-first, testé sur tous les formats. Le mobile est notre référence de départ, pas une adaptation après coup.',
    dedans: 'Mobile et responsive : mobile-first, breakpoints, tactile',
  },
  {
    title: 'Un site qui vous ressemble.',
    desc: 'Pas de template. Identité visuelle pensée pour votre métier, vos clients, votre ton. Maquettes validées avant la première ligne de code.',
    dedans: 'Design et identité : maquettes haute-fidélité, sur-mesure, direction artistique',
  },
  {
    title: 'Savoir ce qui fonctionne.',
    desc: "Un tableau de bord clair, suivi des conversions. Vous savez d'où viennent vos clients, et pourquoi ils restent.",
    dedans: 'Mesure et pilotage : Plausible, conversions, tableau de bord',
  },
];

const VALUES = [
  { roman: 'I.', title: 'Transparence radicale', desc: "On dit ce qu'on fait. On dit ce qu'on ne fait pas. On dit combien ça coûte avant de commencer. On dit quand on s'est planté." },
  { roman: 'II.', title: 'Sobriété technique', desc: "La techno qui sert votre projet, pas celle qui flatte notre CV. Code simple, performant, maintenable par n'importe quel autre développeur." },
  { roman: 'III.', title: 'Présence après livraison', desc: "Le projet n'est pas fini quand le site est en ligne. Il est fini quand vous savez l'utiliser et qu'il vous rapporte des clients." },
];

/* `nombre` entier : il compte jusqu'à sa valeur à l'approche (la page servie porte déjà la valeur finale). */
const ECO_STATS = [
  { nombre: '100', suite: '%', label: 'Énergie renouvelable', sub: '60% hydraulique + 40% certifié' },
  { nombre: '200', suite: '%', label: 'Compensation CO₂', sub: 'Certifié myclimate depuis 10+ ans' },
  { nombre: '1.06', suite: '', label: 'PUE datacenter', sub: 'Moyenne européenne : 1.8' },
  { nombre: '15', suite: ' ans', label: 'Durée de vie serveurs', sub: 'Refroidissement par air extérieur' },
];

/* Les images de chaque pièce : scripts/rendu/lieux-agence.mjs. Une petite (1600) pour les écrans moyens. */
const image = (nom: string, hauteur: number) => ({ src: `/agence/lieux/agence-${nom}.webp`, largeur: 2752, hauteur, tailles: [1600], bord: 'bas' as const });

export default function AgencePage() {
  return (
    <div className="li eq">
      <StructuredData data={breadcrumbSchema([{ name: 'Accueil', path: '/' }, { name: "L'agence", path: '/agence' }])} />

      {/* 1. L'atelier */}
      <section className="li-piece li-accueil eq-piece eq-ouverture">
        <Fond {...image('atelier', 1559)} vite />
        <Revele>
          <h1 data-revele="lignes">
            <Mots texte="Trois personnes. Une " />
            <em className="li-accent"><Mots texte="obsession" /></em>
            <Mots texte=" commune." />
          </h1>
          <p className="li-texte" data-revele="monte">
            Elevora est née d&apos;une conviction simple : le web artisanal, rigoureux et accessible, ça devrait être la norme, pas l&apos;exception. On a décidé de le faire exister.
          </p>
        </Revele>
      </section>

      {/* 2. La carrière */}
      <section className="li-piece eq-piece eq-origine">
        <Fond {...image('carriere', 1514)} />
        <Revele>
          <h2 data-revele="lignes">
            <Mots texte="D’où vient " />
            <em className="li-accent"><Mots texte="Elevora." /></em>
          </h2>
          <p className="eq-promesse" data-revele="monte">On s&apos;engage sur trois choses : un devis clair, un planning tenu, un interlocuteur joignable.</p>
          <div className="eq-histoire">
            <div data-revele="monte">
              <p className="li-texte">En mai 2026, à Nantes, on a créé Elevora. Pas pour révolutionner le marché : pour faire simplement ce qu&apos;on s&apos;engage à faire, avec des vrais gens derrière chaque projet. Légère, directe, joignable.</p>
              <p className="li-texte">On est jeunes, assumés, et motivés par quelque chose que les grosses structures ont souvent perdu : l&apos;envie que chaque client reparte avec quelque chose de bien fait.</p>
            </div>
            <div data-revele="monte">
              <p className="li-texte">Elevora est une agence numérique française basée dans la région de Nantes et Saint-Nazaire. Nous concevons des sites, des CRM et des outils de gestion sur mesure pour des artisans, des indépendants et des entreprises. {NOM_PRODUIT} est le même savoir-faire, proposé en abonnement.</p>
            </div>
          </div>
        </Revele>
      </section>

      {/* 3. La machine */}
      <section className="li-piece eq-piece li-sombre eq-fondateurs">
        <Fond {...image('machine', 1543)} />
        <Revele>
          <h2 data-revele="lignes">
            <Mots texte="Ceux qui font " />
            <em className="li-accent"><Mots texte="tourner la machine." /></em>
          </h2>
        </Revele>
        <Revele className="eq-trois">
          {FOUNDERS.map((f) => (
            <article key={f.prenom} data-revele="monte">
              <div className="eq-photo">
                <Image src={f.photo} alt={`${f.prenom} ${f.nom}, ${f.role} d'Elevora`} fill sizes="(max-width: 900px) 100vw, 22vw" />
                <p className="eq-survol" aria-hidden="true">{f.hoverTagline}</p>
              </div>
              <h3>{f.prenom}</h3>
              <p className="eq-role">{f.nom}, {f.role}<br />{f.tag}</p>
              <p className="li-texte">{f.description}</p>
              {f.linkedin && (
                <a className="eq-lien" href={f.linkedin} target="_blank" rel="noopener noreferrer">
                  LinkedIn<span className="sr-only"> de {f.prenom} (nouvel onglet)</span>
                </a>
              )}
            </article>
          ))}
        </Revele>
      </section>

      {/* 4. Trois temps */}
      <section className="li-piece eq-piece eq-temps">
        <Fond {...image('temps', 1345)} />
        <Revele>
          <div className="eq-tete">
            <h2 data-revele="lignes">
              <Mots texte="Trois temps, " />
              <em className="li-accent"><Mots texte="une exigence." /></em>
            </h2>
            <Link href="/methode">Voir notre méthode complète</Link>
          </div>
          <ol>
            {APPROACH.map((a) => (
              <li key={a.num} data-revele="monte">
                <span className="eq-num">{a.num}</span>
                <h3>{a.title}</h3>
                <p className="li-texte">{a.desc}</p>
              </li>
            ))}
          </ol>
        </Revele>
      </section>

      {/* 5. Le cloître */}
      <section className="li-piece eq-piece eq-reponses">
        <Fond {...image('cloitre', 1538)} />
        <Revele>
          <h2 data-revele="lignes">
            <Mots texte="On a une réponse " />
            <em className="li-accent"><Mots texte="à chacune." /></em>
          </h2>
        </Revele>
        <p className="li-texte">Chaque client arrive avec ses questions. Référencement, sécurité, vitesse, design, données : voici ce qu&apos;on intègre dans tous nos projets, quel que soit votre métier.</p>
        <Revele className="eq-six">
          {CONCERNS.map((c) => (
            <div key={c.title} data-revele="monte">
              <h3>{c.title}</h3>
              <p className="li-texte">{c.desc}</p>
              <p className="eq-dedans">{c.dedans}</p>
            </div>
          ))}
        </Revele>
      </section>

      {/* 6. La rotonde */}
      <section className="li-piece eq-piece li-sombre eq-valeurs">
        <Fond {...image('plomb', 1514)} />
        <Revele>
          <h2 data-revele="lignes">
            <Mots texte="Trois valeurs " />
            <em className="li-accent"><Mots texte="non négociables." /></em>
          </h2>
        </Revele>
        <Revele>
          <ol>
            {VALUES.map((v) => (
              <li key={v.roman} data-revele="monte">
                <span className="eq-num">{v.roman}</span>
                <h3>{v.title}</h3>
                <p className="li-texte">{v.desc}</p>
              </li>
            ))}
          </ol>
        </Revele>
      </section>

      {/* 7. L'orangerie */}
      <section className="li-piece eq-piece eq-hebergement">
        <Fond {...image('orangerie', 1689)} />
        <Revele>
          <h2 data-revele="lignes">
            <Mots texte="Vos sites tournent sur des datacenters " />
            <em className="li-accent"><Mots texte="en Suisse." /></em>
          </h2>
          <dl className="eq-chiffres">
            {ECO_STATS.map((s) => (
              <div key={s.label} data-revele="monte">
                <dt>{/^\d+$/.test(s.nombre) ? <span data-revele="compte">{s.nombre}</span> : s.nombre}{s.suite}</dt>
                <dd>{s.label}<small>{s.sub}</small></dd>
              </div>
            ))}
          </dl>
          <div className="eq-recit">
            <div data-revele="monte">
              <p className="li-texte">On a choisi Infomaniak pour héberger nos sites. Pas pour suivre une tendance : parce que leurs engagements sont vérifiables, certifiés, et concrets.</p>
              <p className="li-texte">Toujours selon Infomaniak : leur nouveau datacenter D4 revalorise 100% de sa chaleur pour chauffer 6 000 logements à Genève.</p>
            </div>
            <div data-revele="monte">
              <p className="li-texte">Selon Infomaniak : datacenters en Suisse, alimentés à 100% en énergie renouvelable (hydraulique et solaire). Refroidis par air extérieur depuis 2013, zéro climatisation. Serveurs utilisés 15 ans avant remplacement. Compensation CO₂ à 200% via myclimate.</p>
              <a className="li-texte" href="https://www.infomaniak.com/fr/ecologie" target="_blank" rel="noopener noreferrer">
                Voir les engagements d&apos;Infomaniak<span className="sr-only"> (nouvel onglet)</span>
              </a>
            </div>
          </div>
        </Revele>
      </section>
    </div>
  );
}
