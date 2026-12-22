import type { MetadataRoute } from 'next';

// Robots des moteurs de réponse (ils citent les sites) et robots d'entraînement des modèles : tous autorisés comme les autres.
// Ils sont nommés pour que ce choix soit visible : pour refuser l'entraînement sans disparaître des réponses, mettre
// `disallow: '/'` sur le groupe ENTRAINEMENT seulement (GPTBot, ClaudeBot, Google-Extended, Applebot-Extended).
const RECHERCHE_IA = ['OAI-SearchBot', 'ChatGPT-User', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User'];
const ENTRAINEMENT = ['GPTBot', 'ClaudeBot', 'Google-Extended', 'Applebot-Extended'];

export default function robots(): MetadataRoute.Robots {
  const regle = (userAgent: string | string[]) => ({ userAgent, allow: '/', disallow: ['/api/'] });
  return {
    rules: [regle('*'), regle(RECHERCHE_IA), regle(ENTRAINEMENT)],
    sitemap: 'https://elevora-agency.com/sitemap.xml',
  };
}
