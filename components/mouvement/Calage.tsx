'use client';

/**
 * LA FIN DE PAGE DE L'AGENCE (calage.css) : la dernière partie attend, écran plein, que la brume du pied l'ait couverte.
 * Ce composant ne fait que mesurer la page. Le défilement reste entièrement au visiteur : rien ne l'emmène d'une partie à
 * l'autre (Célian, 27/12/2026 : « C'est au client de scroll jusqu'à la bonne catégorie »).
 */
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import './calage.css';

export default function Calage() {
  const chemin = usePathname();

  useEffect(() => {
    const racine = document.querySelector<HTMLElement>('.page-enter > .li:not(:has(~ .li))');
    if (!racine) return;
    const mesurer = () => racine.style.setProperty('--li-h', `${racine.offsetHeight}px`);
    mesurer();
    const taille = new ResizeObserver(mesurer);
    taille.observe(racine);
    return () => { taille.disconnect(); racine.style.removeProperty('--li-h'); };
  }, [chemin]);

  return null;
}
