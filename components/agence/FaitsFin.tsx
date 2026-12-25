'use client';

/** La petite ligne sous le bouton de fin : ce que disait l'ancien appel final de la page, sinon les faits communs. */
import { usePathname } from 'next/navigation';

const FAITS =
  'Premier échange gratuit et sans engagement. Pour un site, devis ferme sous 5 jours ; pour un CRM/ERP, un premier chiffrage puis un audit.';
const PAR_PAGE: Record<string, string> = {
  '/methode': '30 minutes en visio ou en café à Nantes. Vous nous racontez votre projet, on vous dit ce qu’on en pense. Aucun engagement.',
  '/agence': 'En visio ou autour d’un café à Nantes. On vous écoute, on vous dit ce qu’on en pense.',
  '/portfolio': 'Premier échange gratuit. On comprend votre besoin et on vous dit honnêtement si on peut vous aider.',
  '/tarifs':
    'Pas sûr du périmètre idéal ? On en discute lors d’un premier échange gratuit et sans engagement, puis on vous remet un devis détaillé sous 5 jours pour un site, ou un premier chiffrage avant l’audit pour un CRM/ERP.',
  '/services/crm-outil-de-gestion':
    'Premier échange gratuit. Racontez-nous comment vous travaillez aujourd’hui, on vous donne un premier chiffrage sous 5 jours, puis on audite votre besoin.',
};

export default function FaitsFin() {
  const chemin = usePathname();
  return <p className="fin-agence__faits">{PAR_PAGE[chemin] ?? FAITS}</p>;
}
