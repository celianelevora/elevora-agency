/**
 * L'image d'un lieu, posée derrière une pièce : elle suit la page (rien de fixe, rien en 3D), à l'échelle --li-image.
 * Dans un <picture> : sinon React ferait charger les images de cette page depuis toute page qui a un lien vers elle
 * (Next prépare la page suivante, et ses images prioritaires avec).
 * `bord` : le côté de la pièce auquel elle est accrochée. `vite` : la première vue seulement, le reste attend l'approche.
 */
interface Props {
  src: string;
  largeur: number;
  hauteur: number;
  bord?: 'haut' | 'bas';
  /** Largeurs plus petites disponibles : « image-1600.webp » à côté de « image.webp ». */
  tailles?: readonly number[];
  vite?: boolean;
  className?: string;
}

export default function Fond({ src, largeur, hauteur, bord = 'haut', tailles = [], vite, className = '' }: Props) {
  const srcSet = [...tailles.map((l) => `${src.replace(/\.webp$/, `-${l}.webp`)} ${l}w`), `${src} ${largeur}w`].join(', ');
  return (
    <picture className="li-cadre">
      <img
        className={`li-fond li-fond--${bord} ${className}`} alt="" aria-hidden="true" decoding="async"
        src={src} srcSet={tailles.length ? srcSet : undefined} sizes={tailles.length ? 'max(100vw, 150vh)' : undefined}
        width={largeur} height={hauteur} loading={vite ? 'eager' : 'lazy'} fetchPriority={vite ? 'high' : undefined}
      />
    </picture>
  );
}
