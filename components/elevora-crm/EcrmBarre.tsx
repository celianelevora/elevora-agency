'use client';

/**
 * Total toujours visible : une barre en bas d'écran tant qu'on règle son offre et que le montant de la
 * facture n'est pas à l'écran (petits écrans). Elle mène à la facture.
 */
import { useEffect, useState } from 'react';
import { FACTURE } from '@/lib/produit-demo';

interface Props {
  nom: string;
  prix: string;
  unite: string;
  /** Section qui contient les réglages, et détail vers lequel la barre mène. */
  zone?: string;
  cible?: string;
}

export default function EcrmBarre({ nom, prix, unite, zone: zoneId = 'offres', cible = 'facture' }: Props) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const zone = document.getElementById(zoneId);
    if (!zone || !('IntersectionObserver' in window)) return;
    const vus = new Set<Element>();
    let dansZone = false;
    const majour = () => setVisible(dansZone && vus.size === 0);
    const zoneObs = new IntersectionObserver(([e]) => { dansZone = e.isIntersecting; majour(); }, { rootMargin: '-25% 0px -25% 0px' });
    const totalObs = new IntersectionObserver((es) => {
      es.forEach((e) => (e.isIntersecting ? vus.add(e.target) : vus.delete(e.target)));
      majour();
    });
    zoneObs.observe(zone);
    zone.querySelectorAll('[data-total]').forEach((el) => totalObs.observe(el));
    return () => { zoneObs.disconnect(); totalObs.disconnect(); };
  }, [nom, zoneId, prix]);

  return (
    <a className={`tf-barre${visible ? ' est-la' : ''}`} href={`#${cible}`} aria-hidden={!visible} tabIndex={visible ? 0 : -1}>
      <span><b>{nom}</b><small>{unite}</small></span>
      <strong key={prix} className="cl-fondu">{prix}</strong>
      <em>{FACTURE.voir}</em>
    </a>
  );
}
