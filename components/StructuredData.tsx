/**
 * StructuredData — rend un ou plusieurs blocs JSON-LD Schema.org.
 * Composant serveur, sans JS client. Le contenu provient exclusivement de
 * `lib/seo.ts` (données publiques d'entreprise), jamais d'entrée utilisateur.
 * Certaines pages du produit reprennent aussi des libellés du SaaS : tout « < » est écrit \u003c
 * (même valeur une fois lue), pour qu'un texte ne puisse jamais fermer la balise <script>.
 */

interface StructuredDataProps {
  data: Record<string, unknown> | Record<string, unknown>[];
}

export default function StructuredData({ data }: StructuredDataProps) {
  const blocks = Array.isArray(data) ? data : [data];
  return (
    <>
      {blocks.map((block, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(block).replace(/</g, '\\u003c') }}
        />
      ))}
    </>
  );
}
