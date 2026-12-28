import "./globals.css";
import type { Metadata } from "next";
import localFont from "next/font/local";
import Preloader from "@/components/Preloader";
import StructuredData from "@/components/StructuredData";
import PassageCommun from "@/components/mouvement/PassageCommun";
import PassageUnivers from "@/components/mouvement/PassageUnivers";
import { organizationSchema, websiteSchema, localBusinessSchema } from "@/lib/seo";

// POLICES — charte Elevora 2026 (« Trois polices, trois rôles »).
// • TITRES éditoriaux & logotype : Noto Serif Display Light (300).
// • CORPS / interface : Montserrat.
// Les fichiers sont dans app/polices (licence SIL OFL, fichiers variables « latin » d'origine) : aucun appel à Google, ni
// en ligne ni à la construction. Avec next/font/google, une construction webpack pouvait perdre la police des titres
// quand Google répondait différemment à ses deux passes (constaté le 28/12/2026).
// La variable des titres garde le nom --font-playfair pour rester compatible
// avec tous les usages déjà en place dans le projet (globals.css, composants).
const playfair = localFont({
  src: [
    { path: "./polices/noto-serif-display-latin-normal.woff2", weight: "300 600", style: "normal" },
    { path: "./polices/noto-serif-display-latin-italic.woff2", weight: "300 600", style: "italic" },
  ],
  adjustFontFallback: "Times New Roman",
  variable: "--font-playfair",
  display: "swap",
});

const montserrat = localFont({
  src: [
    { path: "./polices/montserrat-latin-normal.woff2", weight: "300 700", style: "normal" },
    { path: "./polices/montserrat-latin-italic.woff2", weight: "300 700", style: "italic" },
  ],
  variable: "--font-montserrat",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://elevora-agency.com"),
  title: {
    default: "Elevora — Agence digitale à Nantes",
    template: "%s — Elevora",
  },
  description: "Elevora, agence digitale nantaise. CRM/ERP et outils de gestion sur mesure, complétés par des sites web, pour indépendants et PME.",
  keywords: ["agence web Nantes", "CRM sur mesure", "outils de gestion", "création site internet", "développement web"],
  authors: [{ name: "Elevora" }],
  creator: "Elevora",
  publisher: "Elevora",
  // Pas de canonique ici : chaque page déclare la sienne (sinon la page introuvable héritait de celle de l'accueil).
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    title: "Elevora — Agence digitale à Nantes",
    description: "Outils de gestion sur mesure et sites web.",
    siteName: "Elevora",
    locale: "fr_FR",
    type: "website",
    // Image OG statique 1200x630 servie depuis /public (plus d'edge runtime
    // ni de génération dynamique @vercel/og — évite le SIGABRT au build Infomaniak).
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Elevora — Agence digitale à Nantes",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Elevora — Agence digitale à Nantes",
    description: "Outils de gestion sur mesure et sites web.",
    images: ["/og-image.png"],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // data-scroll-behavior : Next coupe le défilement doux pendant les changements de page (le passage
    // d'un monde à l'autre replace la page sans glisser). suppressHydrationWarning : le petit script
    // ci-dessous pose data-univers sur <html> avant l'affichage.
    <html lang="fr" className={`${playfair.variable} ${montserrat.variable}`} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        {/* Dernier univers choisi (stockage local « elevora-univers », sans traceur) : lu AVANT l'affichage
            pour que le seuil propose ce monde en premier, sans décalage. Valeurs contrôlées.
            « elevora-ouverture » : l'écran d'ouverture n'est montré qu'à la première visite. data-chargement : page
            chargée directement (retiré au premier changement de page, voir components/Preloader.tsx). */}
        <script dangerouslySetInnerHTML={{ __html: "var h=document.documentElement;h.setAttribute('data-chargement','direct');try{var v=localStorage.getItem('elevora-univers');if(v==='agence'||v==='produit')h.setAttribute('data-univers',v);if(localStorage.getItem('elevora-ouverture')==='1')h.setAttribute('data-ouverture','vue')}catch(e){}" }} />
      </head>
      {/* Plus aucun <link> de police externe : Noto Serif Display et Montserrat
          sont self-hostées par next/font (zéro requête Fontshare/Google au runtime). */}
      <body>
        <a href="#main-content" className="skip-link">Aller au contenu principal</a>
        <StructuredData data={[organizationSchema, websiteSchema, localBusinessSchema]} />
        {/* Sans JavaScript, on ne sait pas si la visite est la première : on ne montre pas l'écran d'ouverture. */}
        <noscript dangerouslySetInnerHTML={{ __html: '<style>.elv-preloader{display:none!important}</style>' }} />
        <Preloader />
        {/* Deux univers (consigne du 15/12/2026, § 3) : l'en-tête, le contenu principal et le pied
            de page viennent de la mise en page de chaque univers : app/(agence)/layout.tsx pour
            l'agence, app/elevora-crm/layout.tsx pour le produit. Aucune adresse ne change. */}
        {children}
        {/* Slot pour pages qui veulent rendre du contenu APRES le footer
            (ex. /tarifs avec sa CTA "Discutons de votre projet" deplacee sous
            le footer). Voir composant <PostFooterPortal>. */}
        <div id="post-footer-slot" />
        {/* Le passage d'un monde à l'autre (transition signature, 16/12/2026) : invisible au repos. */}
        <PassageUnivers />
        {/* D'une page à l'autre, partout ailleurs : un passage court (24/12/2026). */}
        <PassageCommun />
      </body>
    </html>
  );
}
