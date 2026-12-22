import Link from 'next/link';
import Image from 'next/image';
import { Mail, Phone, Clock, MapPin, Server, Instagram, Linkedin } from 'lucide-react';
import { CROSS_LINK } from '@/lib/elevora-crm/copy';
import { ACCUEIL_AGENCE, ACCUEIL_PRODUIT } from '@/lib/produit';
import { PIED_PRODUIT } from '@/lib/produit-textes';
import { CRM_API_BASE } from '@/lib/elevora-crm/api';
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

const contactInfo = [
  { icon: Mail, text: 'contact@elevora-agency.com', href: 'mailto:contact@elevora-agency.com' },
  { icon: Phone, text: '07 78 43 57 21', href: 'tel:+33778435721' },
  { icon: MapPin, text: 'Nantes, France', href: '#', isAddress: true },
];

/**
 * Pied de page PRINCIPAL, partagé par les deux univers (consigne § 3.2), avec un bloc par univers :
 * un lien vers l'autre univers sous la description. Dans l'espace produit, la ligne d'hébergement
 * précise qu'il s'agit du SITE (les données du produit sont hébergées ailleurs : voir sa FAQ).
 */
export default function Footer({ univers = 'agence' }: { univers?: 'agence' | 'produit' }) {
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
              {univers === 'produit' ? 'Ce site est hébergé en Suisse par Infomaniak' : 'Hébergé en Suisse par Infomaniak'}
            </div>
            <p className="site-footer-univers">
              {univers === 'produit' ? (
                <Link href={ACCUEIL_AGENCE} prefetch={false}>{PIED_PRODUIT.versAgence}</Link>
              ) : (
                <Link href={ACCUEIL_PRODUIT} prefetch={false}>{CROSS_LINK.link}</Link>
              )}
            </p>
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
                  <li key={text}><Link href={href}>{text}</Link></li>
                ))}
              </ul>
            </div>

            <div className="site-footer-col">
              <p className="site-footer-col-title">Contact</p>
              <ul>
                {contactInfo.map(({ icon: Icon, text, href, isAddress }) => (
                  <li key={text}>
                    <a href={href} className="site-footer-contact">
                      <Icon className="ic" size={15} />
                      {isAddress ? (
                        <address>{text}</address>
                      ) : (
                        <span>{text}</span>
                      )}
                    </a>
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

        <div className="site-footer-bottom">
          <p>© 2026 Elevora · Agence digitale à Nantes</p>
          <div className="site-footer-legal">
            <Link href="/mentions-legales">Mentions légales</Link>
            <Link href="/confidentialite">Confidentialité</Link>
            {univers === 'produit' ? (
              <>
                {/* Espace produit : les CGV et les CGU du service sont celles de l'application (21/12/2026), pas celles de l'agence. */}
                <a href={`${CRM_API_BASE}/legal/cgv`}>CGV</a>
                <a href={`${CRM_API_BASE}/legal/cgu`}>CGU</a>
              </>
            ) : (
              <Link href="/cgv">CGV</Link>
            )}
            <Link href="/cookies">Cookies</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
