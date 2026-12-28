/** @type {import('next').NextConfig} */

const isDev = process.env.NODE_ENV !== 'production';

// Content-Security-Policy adaptée au projet :
// - script/style 'unsafe-inline' : Next (scripts d'hydratation) + styles inline
//   omniprésents (Framer Motion, GSAP, style={{…}}). 'unsafe-eval' + ws: uniquement
//   en dev pour ne pas casser le HMR.
// - Polices (Noto Serif Display + Montserrat, charte 2026) : self-hostées via
//   next/font → servies en 'self', AUCUNE origine externe nécessaire.
//   Resend est appelé côté SERVEUR → pas besoin en connect-src.
// Elevora CRM (page /elevora-crm) : lecture des prix publics sur l'API du SaaS.
// Seule cette origine est ajoutée à connect-src (lectures GET, sans cookie).
const crmApiOrigin = (() => {
  try {
    const url = new URL(process.env.NEXT_PUBLIC_CRM_API_BASE || 'https://app.elevora-agency.com');
    return url.protocol === 'https:' || url.hostname === 'localhost' ? url.origin : 'https://app.elevora-agency.com';
  } catch {
    return 'https://app.elevora-agency.com';
  }
})();

const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
  // Aucun gestionnaire écrit dans le HTML (onclick=, onerror=…) : un HTML injecté ne pourrait rien lancer par là.
  "script-src-attr 'none'",
  // Le site n'intègre aucun cadre.
  "frame-src 'none'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "media-src 'self'",
  `connect-src 'self' ${crmApiOrigin}${isDev ? ' ws:' : ''}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  'upgrade-insecure-requests',
].join('; ');

const securityHeaders = [
  { key: 'Content-Security-Policy', value: csp },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    // Capacités que le site n'utilise pas. Les noms inconnus des navigateurs (browsing-topics, interest-cohort,
    // retirés) ne protégeaient rien et ajoutaient un avertissement en console sur chaque page.
    value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), serial=(), bluetooth=(), midi=(), display-capture=()',
  },
  // Une page ouverte depuis un autre site ne garde aucune prise sur la nôtre.
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  { key: 'X-DNS-Prefetch-Control', value: 'on' },
];

const nextConfig = {
  reactStrictMode: true,
  // Le typage est vérifié sur le PC avant chaque envoi : le serveur, à mémoire limitée, ne le refait pas.
  typescript: { ignoreBuildErrors: true },
  // Construire ailleurs sans toucher au dossier qu'un serveur d'essai est en train de servir (NEXT_DIST_DIR=.next-essai).
  distDir: process.env.NEXT_DIST_DIR || '.next',
  // Supprime l'en-tête X-Powered-By (ne révèle plus la stack Next.js).
  poweredByHeader: false,
  // Optimisation d'images next/image : WebP uniquement.
  // On N'active PAS l'AVIF : il compresse un peu mieux mais s'encode ~2x plus
  // lentement, et sur l'hébergement Infomaniak (1 seul CPU) chaque image
  // ré-optimisée à la volée au 1er chargement devient lente. Le WebP offre le
  // meilleur compromis poids/vitesse d'encodage sur ce serveur.
  // minimumCacheTTL long : les images optimisées sont immuables -> cache 30 j.
  images: {
    formats: ['image/webp'],
    // Next 16 : seules les qualités listées ici sont acceptées (75 par défaut).
    // 82 sert aux couvertures de la page Réalisations ; sans cette ligne, elles
    // seraient ramenées à 75 sans prévenir.
    qualities: [75, 82],
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },
  // BUILD INFOMANIAK — anti-SIGABRT.
  // La génération statique de Next 14 parallélise le rendu des pages sur
  // plusieurs workers. Sur un hébergement à mémoire contrainte (Infomaniak),
  // ces workers font un abort() natif (signal SIGABRT, exit code null) dès
  // « Generating static pages ». On force un rendu séquentiel mono-worker :
  // le pic mémoire s'effondre et le build passe de façon déterministe.
  experimental: {
    workerThreads: false,
    cpus: 1,
  },
  // SEO — Search Console.
  // 1) www → apex en 308 : évite le contenu dupliqué « sans URL canonique »
  //    si le sous-domaine www pointe vers ce même site.
  async redirects() {
    return [
      // 16/12/2026 : « Réalisations » est devenue « Portfolio » (redirection 301).
      { source: '/realisations', destination: '/portfolio', statusCode: 301 },
      // Anciennes adresses de services : sur le site en ligne, elles répondaient 308 sans en-tête Location (renvoi par
      // JavaScript seulement). Redirigées ici, avant les pages, avec une vraie 301.
      { source: '/services/sites-web', destination: '/services/site-vitrine', statusCode: 301 },
      { source: '/services/outils-de-gestion', destination: '/services/crm-outil-de-gestion', statusCode: 301 },
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'www.elevora-agency.com' }],
        destination: 'https://elevora-agency.com/:path*',
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: securityHeaders,
      },
      // Le voyage du portfolio (26/12/2026) : les noms de ses fichiers portent une empreinte, ils ne changent jamais de contenu.
      { source: '/portfolio-voyage/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
      // 2) Le domaine de PRÉPRODUCTION sert exactement le même contenu que la
      //    prod → Google le voit comme un doublon. X-Robots-Tag: noindex
      //    uniquement quand la requête arrive par test.elevora-agency.com.
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'test.elevora-agency.com' }],
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
    ];
  },
};

module.exports = nextConfig;
