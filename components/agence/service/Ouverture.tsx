/**
 * PAGE DE SERVICE, premier temps : ce que c'est.
 * Le titre et l'action sur une même bande, puis un seul grand visuel (`children`) qui passe de la nuit au jour.
 * Ce passage est le seul de la page : tout ce qui suit reste au clair, sans bande noire ni coupe.
 * Même composant pour les prochaines pages de service : seuls les mots et le visuel changent.
 */
import Link from 'next/link';
import type { ReactNode } from 'react';
import Mots from '@/components/mouvement/Mots';
import Revele from '@/components/mouvement/Revele';
import BoutonRose from '@/components/agence/BoutonRose';
import Fond from '@/components/agence/lieux/Fond';

interface Props {
  /** Le titre de la page (seul h1), une entrée par ligne voulue sur grand écran. */
  titre: readonly string[];
  chapeau: string;
  action: { href: string; texte: string };
  /** Lien discret à côté du bouton : un seul bouton par écran. */
  lien?: { href: string; texte: string };
  /** Le grand visuel, et la petite ligne posée dessous. */
  children: ReactNode;
  legende?: string;
}

export default function Ouverture({ titre, chapeau, action, lien, children, legende }: Props) {
  return (
    <section className="sv-ouverture">
      <picture className="sv-ouverture__ciel" aria-hidden="true">
        <source media="(max-width: 767px)" srcSet="/agence/temple/ciel-nuit-debout.webp" width={780} height={1688} />
        <img src="/agence/temple/ciel-nuit.webp" alt="" width={1920} height={1080} decoding="async" />
      </picture>
      <Fond src="/agence/lieux/crm-rebord.webp" largeur={2752} hauteur={325} bord="bas" tailles={[1600]} className="sv-ouverture__rebord" />
      <Revele className="sv-ouverture__bande">
        <h1 data-revele="lignes">
          {titre.map((ligne, i) => (
            <span key={ligne} className="sv-ligne">
              <Mots texte={ligne} />
              {i < titre.length - 1 && ' '}
            </span>
          ))}
        </h1>
        <div className="sv-ouverture__suite">
          <p className="sv-texte" data-revele="monte">{chapeau}</p>
          <p className="sv-actions" data-revele="monte">
            <BoutonRose href={action.href}>{action.texte}</BoutonRose>
            {lien && <Link href={lien.href} className="sv-lien">{lien.texte}</Link>}
          </p>
        </div>
      </Revele>
      <Revele as="figure" className="sv-ouverture__visuel">
        <div data-revele="monte">{children}</div>
        {legende && <figcaption>{legende}</figcaption>}
      </Revele>
    </section>
  );
}
