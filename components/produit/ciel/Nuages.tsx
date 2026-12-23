/**
 * Les nuages de la scène d'ouverture, posés très doux dans une section du ciel. Décor pur : cachés aux
 * lecteurs d'écran, chargés à l'approche (loading="lazy"), immobiles avec « réduire les animations ».
 */
import a from '@/components/accueil/donnees/nuage-a.webp';
import b from '@/components/accueil/donnees/nuage-b.webp';
import c from '@/components/accueil/donnees/nuage-c.webp';

const IMAGES = { a, b, c };

export interface Nuage {
  forme: keyof typeof IMAGES;
  /** Position et taille (CSS) : top, left, right, bottom, width, opacity. */
  style: React.CSSProperties;
}

export default function Nuages({ liste }: { liste: Nuage[] }) {
  return (
    <>
      {liste.map((n, i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={i} className={`cl-nuage${i % 2 ? ' cl-nuage--2' : ''}`} src={IMAGES[n.forme].src} width={IMAGES[n.forme].width} height={IMAGES[n.forme].height} alt="" aria-hidden="true" loading="lazy" decoding="async" style={n.style} />
      ))}
    </>
  );
}
