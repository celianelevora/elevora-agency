'use client';

/**
 * Le menu qui grandit (S15) : à droite les modules famille par famille, à gauche la barre du CRM qui les
 * reçoit. La démonstration est chargée à l'approche ; avant cela et sans JavaScript, la liste complète
 * (rendue par le serveur, `children`) reste lisible. Aucun prix ici.
 */
import { useRef, type ReactNode } from 'react';
import { useApproche } from '@/components/produit/ciel/use-approche';
import type { PropsMenu } from './MenuModulesDemo';

export default function MenuModules({ children, ...props }: PropsMenu & { children: ReactNode }) {
  const boite = useRef<HTMLDivElement>(null);
  const Demo = useApproche(boite, () => import('./MenuModulesDemo'));
  return (
    <div ref={boite} className="mm-boite">
      {Demo ? <Demo {...props} /> : children}
    </div>
  );
}
