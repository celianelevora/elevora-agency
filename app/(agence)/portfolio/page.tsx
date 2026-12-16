import type { Metadata } from 'next';
import Image from 'next/image';
import Hero from '@/components/Hero';
import { ScrollTiltedGrid, type ScrollTiltedGridItem } from '@/components/ui/scroll-tilted-grid';
import { StaggerText } from '@/components/ui/stagger-text';
import { BlurFade } from '@/components/ui/blur-fade';
import StructuredData from '@/components/StructuredData';
import { breadcrumbSchema } from '@/lib/seo';
import Revele from '@/components/mouvement/Revele';

/** Generation de tuiles colorees pour la grille Inspirations (charte V2) */
const gradientSVG = (color1: string, color2: string, label: string) => {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 300 400' preserveAspectRatio='xMidYMid slice'>
    <defs>
      <linearGradient id='g' x1='0%25' y1='0%25' x2='100%25' y2='100%25'>
        <stop offset='0%25' stop-color='${color1}'/>
        <stop offset='100%25' stop-color='${color2}'/>
      </linearGradient>
    </defs>
    <rect width='300' height='400' fill='url(%23g)'/>
    <text x='50%25' y='52%25' text-anchor='middle' font-family='Noto Serif Display, Georgia, serif' font-style='italic' font-size='18' fill='rgba(255,255,255,0.92)' letter-spacing='0.5'>${label}</text>
    <line x1='30%25' y1='58%25' x2='70%25' y2='58%25' stroke='rgba(255,255,255,0.5)' stroke-width='0.5'/>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${svg.replace(/\n/g, '').replace(/\s+/g, ' ')}`;
};

// Charte V2 : Bleu / Framboise / Nuit / Gris
const GRID_ITEMS: ScrollTiltedGridItem[] = [
  // Grille 2 colonnes -> chaque RANGÉE = une famille de couleur (charte graphique).
  // Rangée 1 : les bleus
  { src: gradientSVG('%231B4F8A', '%230D2B50', 'Bleu Klein'), caption: 'La signature' },
  { src: gradientSVG('%232B6CC4', '%231B4F8A', 'Bleu clair'), caption: "L'éclat" },
  // Rangée 2 : les roses / framboise
  { src: gradientSVG('%23C9266A', '%238A1245', 'Framboise'), caption: "L'accent" },
  { src: gradientSVG('%23E8527E', '%23C9266A', 'Rose framboise'), caption: 'La douceur' },
  // Rangée 3 : les nuits / sombres
  { src: gradientSVG('%231A1A2E', '%230D0D1A', 'Nuit'), caption: 'Le contraste' },
  { src: gradientSVG('%230D2B50', '%231A1A2E', 'Nuit profonde'), caption: 'La profondeur' },
  // Rangée 4 : les neutres / gris
  { src: gradientSVG('%23EAE9EE', '%23B8B8B8', 'Gris perle'), caption: 'Le fond' },
  { src: gradientSVG('%23383838', '%237A7A7A', 'Gris foncé'), caption: "L'équilibre" },
];

export const metadata: Metadata = {
  title: { absolute: 'Portfolio Elevora — réalisations : sites & outils sur mesure' },
  description:
    "Découvrez les projets livrés par Elevora : sites vitrines, e-commerce, refontes premium et CRM sur mesure. Des preuves concrètes, documentées avec honnêteté.",
  alternates: { canonical: '/portfolio' },
  openGraph: {
    title: 'Portfolio Elevora — réalisations : sites & outils sur mesure',
    description:
      "Découvrez les projets livrés par Elevora : sites vitrines, e-commerce, refontes premium et CRM sur mesure. Des preuves concrètes, documentées avec honnêteté.",
    url: 'https://elevora-agency.com/portfolio',
    type: 'website',
  },
};

type Project = {
  slug: string;
  name: string;
  tag: string;
  year: string;
  type: 'Site' | 'Outil métier';
  mission: string;
  status: 'Livré' | 'En développement';
  intro: string;
  bullets: string[];
  highlights: { label: string; value: string }[];
  cover: string;
  details?: string[];
  bg: string;
  reversed?: boolean;
};

const PROJECTS: Project[] = [
  {
    slug: 'horizon',
    name: 'Horizon',
    tag: 'Coach en développement personnel · Belgique',
    year: '2026',
    type: 'Site',
    mission: 'Site + espace client sur mesure',
    status: 'Livré',
    intro:
      "Premier client signé par Elevora : la plateforme du coach Robin Wilmotte (horizon-coach.be). Univers chaleureux entièrement dessiné pour la marque — brun profond, illustrations au trait, soleil levant — et bien plus qu'une vitrine : un véritable espace client avec réservation de séances en ligne et paiement sécurisé.",
    bullets: [
      'Parcours d’accompagnement (Sérénité, Essentiel) présentés comme des chemins guidés',
      'Bilans découverte réservables directement en ligne',
      'Espace client : réservation de séances, suivi du parcours',
      'Paiement sécurisé Stripe, factures et créneaux synchronisés',
      'Illustrations au trait sur mesure, animées au fil du scroll',
    ],
    highlights: [
      { label: 'Pages', value: '8' },
      { label: 'Mission', value: 'Site + espace client' },
      { label: 'Modules', value: 'Réservation + Stripe' },
    ],
    cover: '/projets/horizon-cover.jpg',
    details: ['/projets/horizon-parcours.jpg'],
    bg: '#3B2A28',
    reversed: true,
  },
  {
    slug: 'lily-berry',
    name: 'Lily Berry',
    tag: 'Nail Artist · Nantes',
    year: '2026',
    type: 'Site',
    mission: 'Site vitrine complet',
    status: 'Livré',
    intro:
      "Site vitrine kawaii pour une prothésiste ongulaire nantaise, pensé pour transformer ses visiteuses en rendez-vous fermes. Univers visuel cocon (couleurs pastel, photos rondes, micro-illustrations fraise) totalement personnalisé, et un système de cartes cadeaux qui ouvre un nouveau canal de vente.",
    bullets: [
      "Page d'accueil chaleureuse avec présentation \"Moi c'est Lily\"",
      "Catalogue détaillé des prestations avec photos avant/après",
      'Grille tarifaire claire (3 niveaux par prestation)',
      'Module de cartes cadeaux personnalisables',
      'Section Press On avec livraison France métropolitaine',
    ],
    highlights: [
      { label: 'Pages', value: '6' },
      { label: 'Mission', value: 'Vitrine + cartes cadeaux' },
      { label: 'Délai', value: '5 semaines' },
    ],
    cover: '/projets/lily-berry.png',
    details: ['/projets/lily-berry-prestations.jpg', '/projets/lily-berry-tarifs.jpg'],
    bg: '#FFE7EC',
  },
  {
    slug: 'mace-freddy',
    name: 'Garage Macé Freddy',
    tag: 'Garage automobile · Saint-Nazaire',
    year: '2026',
    type: 'Site',
    mission: 'Site vitrine local',
    status: 'Livré',
    intro:
      "Site sombre et impactant pour un garage indépendant agréé assurances de l'agglomération nazairienne. Direction artistique radicale (fond noir, accent orange, photo grand format) avec la photo au premier plan. L'appel direct et la note Google sont mis en avant dès le hero.",
    bullets: [
      'Hero immersif avec photo grand format du mécanicien',
      'Bouton d\'appel direct toujours visible (mobile-first)',
      'Affichage de la note Google et du nombre d\'avis',
      "Section périmètre d'intervention (agglomération)",
      'Formulaire devis rapide pour intervention sur assurance',
    ],
    highlights: [
      { label: 'Pages', value: '4' },
      { label: 'Mission', value: 'Vitrine locale' },
      { label: 'Délai', value: '4 semaines' },
    ],
    cover: '/projets/mace-freddy-cover.jpg',
    bg: '#0B0B0F',
    reversed: true,
  },
  {
    slug: 'lala-k',
    name: 'Lala·K Beauty',
    tag: 'Institut & soins coréens · Paris',
    year: '2026',
    type: 'Site',
    mission: 'Refonte premium',
    status: 'Livré',
    intro:
      "Refonte premium pour un institut parisien spécialisé en soins coréens (K-Beauty, Hydrafacial, Peau de verre). DA bordeaux profond + or, typographie Cochin italique, galerie immersive avec cartes inclinées 3D pour révéler l'institut en images. Mise en scène d'une technologie phare unique par carrousel élégant.",
    bullets: [
      "Hero éditorial \"Vos soins signature\" avec mosaïque verticale",
      "Carrousel \"Technicité & technologie\" (K-Beauty / Hydrafacial / Peau de verre)",
      "Galerie immersive \"L'institut en images\" avec cartes 3D",
      "Diagnostic 20 MP mis en avant (4 lumières spécialisées)",
      'Système de prise de rendez-vous intégré',
    ],
    highlights: [
      { label: 'Pages', value: '8' },
      { label: 'Mission', value: 'Refonte premium' },
      { label: 'Délai', value: '8 semaines' },
    ],
    cover: '/projets/lala-k-cover.jpg',
    details: ['/projets/lala-k-soins.jpg', '/projets/lala-k-coreenne.jpg'],
    bg: '#1A0A0F',
  },
  {
    slug: 'embaleo',
    name: 'Embaléo',
    tag: "CRM gestion d'entrepôt · Loire-Atlantique",
    year: '2026',
    type: 'Outil métier',
    mission: 'CRM sur mesure',
    status: 'Livré',
    intro:
      "Outil métier complet pour piloter un entrepôt en temps réel : commandes du jour, picking en cours, expéditions, taux d'erreur, classement opérateurs, heatmap d'activité. Conçu pour remplacer trois logiciels qui ne se parlaient pas. Interface dense mais lisible, alertes critiques toujours visibles, KPIs hebdo exportables PDF.",
    bullets: [
      "Tableau de bord temps réel (commandes, picking, expéditions)",
      "Suivi opérateurs avec scoring de performance individuel",
      "Heatmap d'activité picking par jour et créneau horaire",
      "Top 10 SKUs avec alertes ruptures stock en rouge",
      'Rapports hebdomadaires PDF et personnalisables',
      "Alertes critiques (retard, rupture, incident matériel)",
    ],
    highlights: [
      { label: 'Type', value: 'Web app interne' },
      { label: 'Mission', value: 'CRM/WMS sur mesure' },
      { label: 'Délai', value: '14 semaines' },
    ],
    cover: '/projets/embaleo-cover.jpg',
    details: ['/projets/embaleo-detail.jpg'],
    bg: '#0F1729',
    reversed: true,
  },
];

export default function PortfolioPage() {
  return (
    <>
      <StructuredData data={[breadcrumbSchema([{ name: 'Accueil', path: '/' }, { name: 'Portfolio', path: '/portfolio' }])]} />
      <Hero
        title={`Nos projets.<br><span class="italic">Sans filtre.</span>`}
        lead="Voici les projets que nous avons livrés et ceux en cours. Sites vitrines, refontes premium, outils métier — chaque cas est documenté avec honnêteté : ce qu'on a fait, dans quel délai, pour quoi faire."
      />

      <section className="reali-projects">
        <div className="reali-projects-bg" aria-hidden="true" />
        <div className="container">
          {PROJECTS.map((p, idx) => (
            <article
              key={p.slug}
              data-project={p.slug}
              className={`reali-project ${p.reversed ? 'is-reversed' : ''}`}
              style={{ ['--p-bg' as any]: p.bg }}
            >
              <Revele className="reali-project-media">
                <div className="reali-project-cover" data-revele="image">
                  <Image
                    src={p.cover}
                    alt={`${p.name} — ${p.tag}, projet réalisé par Elevora`}
                    fill
                    sizes="(max-width: 980px) 100vw, 50vw"
                    priority={idx === 0}
                    quality={82}
                  />
                </div>
                {p.details && p.details.length > 0 && (
                  <div className="reali-project-details" data-revele="monte">
                    {p.details.map((src, i) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img key={i} src={src} alt={`${p.name} — détail ${i + 1} du projet réalisé par Elevora`} loading="lazy" decoding="async" />
                    ))}
                  </div>
                )}
              </Revele>

              <Revele className="reali-project-content">
                <div className="reali-project-meta" data-revele="monte">
                  <span className="tag">{p.type}</span>
                  <span className="tag">{p.year}</span>

                </div>
                <span className="reali-project-tagline" data-revele="monte">{p.tag}</span>
                <h2 className="reali-project-name"><StaggerText text={p.name} /></h2>
                <BlurFade inView delay={0.08}>
                  <p className="reali-project-intro">{p.intro}</p>
                </BlurFade>

                <BlurFade inView delay={0.16}>
                  <ul className="reali-project-bullets">
                    {p.bullets.map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>
                </BlurFade>

                <div className="reali-project-highlights">
                  {p.highlights.map((h) => (
                    <div key={h.label} className="reali-project-highlight" data-revele="monte">
                      <span className="reali-project-highlight-label">{h.label}</span>
                      <span className="reali-project-highlight-value">{h.value}</span>
                    </div>
                  ))}
                </div>
              </Revele>
            </article>
          ))}
        </div>
      </section>

      {/* INSPIRATIONS : sur fond charte V2 */}
      <section className="inspirations-section">
        <div className="inspirations-bg" aria-hidden="true" />
        <div className="container inspirations-head">
          <span className="eyebrow inspirations-eyebrow">Notre univers</span>
          <h2 className="inspirations-title">
            <StaggerText text="Inspirations &" /><br />
            <span className="italic"><StaggerText text="références." /></span>
          </h2>
          <BlurFade inView delay={0.1}>
            <p className="inspirations-lead">
              Une sélection visuelle de l'univers dans lequel on évolue :
              couleurs, formes, ambiances qui nourrissent nos créations.
            </p>
          </BlurFade>
        </div>

        <ScrollTiltedGrid
          items={GRID_ITEMS}
          maxWidth="2xl"
          gap={10}
          aspectRatio="3/4"
          rounded="12px"
        />
      </section>

      {/* BANNIERE FINALE : image statue grand format remplace l'ancien CTA */}
      <section className="reali-cta-banner" aria-label="Démarrer un projet">
        <div className="reali-cta-banner-bg" aria-hidden="true" />
        <div className="reali-cta-banner-inner">
          <Revele className="reali-cta-banner-content">
            <h2 className="reali-cta-banner-title">
              <StaggerText text="Le prochain projet," /><br />
              <span className="italic"><StaggerText text="c'est le vôtre ?" /></span>
            </h2>
            <BlurFade inView delay={0.1}>
              <p className="reali-cta-banner-lead">
                Premier échange gratuit. On comprend votre besoin et on vous dit honnêtement si on peut vous aider.
              </p>
            </BlurFade>
            <a href="/demarrer-un-projet" className="reali-cta-banner-link" data-revele="monte">
              Démarrer un projet
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </a>
          </Revele>
        </div>
      </section>
    </>
  );
}
