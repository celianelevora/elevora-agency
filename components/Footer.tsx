import Link from 'next/link';
import Image from 'next/image';
import { Mail, Phone, Clock, MapPin, Server, Instagram, Linkedin } from 'lucide-react';
import { DOCUMENTS_SERVICE, PAGES_LEGALES_SITE } from '@/lib/documents-service';
import { NOM_PRODUIT, PAGES_PRODUIT } from '@/lib/produit';
import { PIED_PAGE } from '@/lib/produit-textes';
import { CRM_API_BASE } from '@/lib/elevora-crm/api';
import { signupFallback } from '@/lib/elevora-crm/links';
import { CRM_OUVERT, lienEssai } from '@/lib/elevora-crm/ouverture';
import { SITE } from '@/lib/seo';

const crmLink = { text: 'CRM/ERP sur mesure', href: '/services/crm-outil-de-gestion' };

const complementLinks = [
  { text: 'Site vitrine', href: '/services/site-vitrine' },
  { text: 'Site e-commerce', href: '/services/site-ecommerce' },
  { text: 'Landing page', href: '/services/landing-page' },
  { text: 'Application web & mobile', href: '/services/application-web-mobile' },
];

const agenceLinks = [
  { text: 'À propos', href: '/agence' },
  { text: 'Méthode', href: '/methode' },
  { text: 'Portfolio', href: '/portfolio' },
  { text: 'Tarifs', href: '/tarifs' },
  { text: 'Nos engagements', href: '/#engagements' },
  { text: 'Contact', href: '/contact' },
  { text: 'Démarrer un projet', href: '/demarrer-un-projet' },
];

const produitLinks = [
  { text: PIED_PAGE.presentation, href: PAGES_PRODUIT.accueil },
  { text: PIED_PAGE.modules, href: PAGES_PRODUIT.modules },
  { text: PIED_PAGE.metiers, href: PAGES_PRODUIT.metiers },
  { text: PIED_PAGE.tarifs, href: PAGES_PRODUIT.tarifs },
  { text: PIED_PAGE.securite, href: PAGES_PRODUIT.securite },
  { text: PIED_PAGE.questions, href: PAGES_PRODUIT.questions },
];

/** Documents du site et de l'agence. Ceux du service en ligne ont leur propre ligne (DOCUMENTS_SERVICE). */
const documentsAgence = [
  { text: 'Mentions légales', href: '/mentions-legales' },
  { text: 'Confidentialité', href: '/confidentialite' },
  { text: 'Conditions de vente', href: '/cgv' },
  { text: 'Cookies', href: '/cookies' },
];

const contactInfo = [
  { icon: Mail, text: 'contact@elevora-agency.com', href: 'mailto:contact@elevora-agency.com' },
  { icon: Phone, text: '07 78 43 57 21', href: 'tel:+33778435721' },
  { icon: MapPin, text: 'Nantes, France', href: null },
];

/**
 * LE pied de page, le même sur toutes les pages (retour de Célian du 23/12/2026 : « garder le noir, le même
 * partout »). Il réunit les deux univers : une colonne pour le logiciel, puis les services et l'agence. Les
 * documents de l'agence et ceux du service en ligne sont sur deux lignes nommées : les conditions de vente du
 * service sont celles de l'application, jamais celles de l'agence (décision du 21/12/2026).
 */
export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div className="site-footer-grid">
          {/* Colonne marque */}
          <div className="site-footer-brand">
            <Link href="/" className="site-footer-logo" prefetch={false}>
              <Image
                src="/logo-elevora-full.png"
                alt="Logo Elevora, agence web et outils de gestion à Nantes"
                width={150}
                height={150}
                className="site-footer-logo-img"
                style={{ height: 'auto' }}
                loading="lazy"
              />
            </Link>
            <p className="site-footer-desc">
              Agence digitale nantaise. CRM/ERP et outils de gestion sur mesure,
              complétés par des sites web, pour les indépendants et les PME.
            </p>
            <div className="site-footer-server">
              <Server className="ic" size={14} />
              Site hébergé en Suisse par Infomaniak
            </div>
            <div className="site-footer-socials">
              <a
                href="https://www.instagram.com/elevora_agency_/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram Elevora"
                className="site-footer-social"
              >
                <Instagram size={18} />
              </a>
              <a
                href="https://www.linkedin.com/company/116063923/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn Elevora"
                className="site-footer-social"
              >
                <Linkedin size={18} />
              </a>
            </div>
          </div>

          {/* Colonnes liens */}
          <div className="site-footer-cols">
            <div className="site-footer-col">
              <p className="site-footer-col-title">{NOM_PRODUIT}</p>
              <ul>
                {produitLinks.map(({ text, href }) => (
                  <li key={text}><Link href={href} prefetch={false}>{text}</Link></li>
                ))}
                <li><a href={lienEssai(signupFallback(CRM_API_BASE))}>{PIED_PAGE.essai}</a></li>
              </ul>
            </div>

            <div className="site-footer-col">
              <p className="site-footer-col-title">Services</p>
              <ul>
                <li><Link href={crmLink.href}>{crmLink.text}</Link></li>
              </ul>
              <p className="site-footer-col-title site-footer-col-sous-titre">Compléments</p>
              <ul>
                {complementLinks.map(({ text, href }) => (
                  <li key={text}><Link href={href}>{text}</Link></li>
                ))}
              </ul>
            </div>

            <div className="site-footer-col">
              <p className="site-footer-col-title">Agence</p>
              <ul>
                {agenceLinks.map(({ text, href }) => (
                  // /portfolio est une route servie telle quelle : lien ordinaire
                  <li key={text}>{href === '/portfolio' ? <a href={href}>{text}</a> : <Link href={href}>{text}</Link>}</li>
                ))}
              </ul>
            </div>

            <div className="site-footer-col">
              <p className="site-footer-col-title">Contact</p>
              <ul>
                {contactInfo.map(({ icon: Icon, text, href }) => (
                  <li key={text}>
                    {href ? (
                      <a href={href} className="site-footer-contact">
                        <Icon className="ic" size={15} />
                        <span>{text.includes('@') ? <>{text.split('@')[0]}@<wbr />{text.split('@')[1]}</> : text}</span>
                      </a>
                    ) : (
                      <address className="site-footer-contact">
                        <Icon className="ic" size={15} />
                        <span>{text}</span>
                      </address>
                    )}
                  </li>
                ))}
                <li>
                  <p className="site-footer-contact">
                    <Clock className="ic" size={15} />
                    <span>{SITE.hours.display}</span>
                  </p>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="site-footer-docs">
          <nav aria-label={PIED_PAGE.documentsAgence}>
            <p className="site-footer-docs-title">{PIED_PAGE.documentsAgence}</p>
            <ul>
              {documentsAgence.map(({ text, href }) => (
                <li key={href}><Link href={href} prefetch={false}>{text}</Link></li>
              ))}
            </ul>
          </nav>
          <nav aria-label={PIED_PAGE.documentsService}>
            <p className="site-footer-docs-title">{PIED_PAGE.documentsService}</p>
            <ul>
              {/* Conditions et confidentialité : la copie publiée par le site. Les autres sont sur l'application, absentes tant qu'elle est fermée. */}
              {DOCUMENTS_SERVICE.map(([chemin, titre, court]) => (CRM_OUVERT || PAGES_LEGALES_SITE[chemin]) && (
                <li key={chemin}><a href={PAGES_LEGALES_SITE[chemin] ?? `${CRM_API_BASE}/legal/${chemin}`} title={titre}>{court}</a></li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="site-footer-bottom">
          <p>© 2026 Elevora · Agence digitale à Nantes</p>
        </div>
      </div>
    </footer>
  );
}
