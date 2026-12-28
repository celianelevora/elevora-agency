/* ============================================================================
   Texte mis à jour le 28/10/2026 d'après la fiche des faits du CRM
   (dépôt du CRM : docs/fiche-des-faits.md) : le site affiche un bandeau,
   ne dépose aucun cookie, et enregistre le choix dans le localStorage.
   Aucune validation juridique n'a eu lieu. Ne pas publier avant la
   livraison finale du CRM et l'accord de Célian.
   Mise à jour du 08/11/2026 (version 2.1) : cookie qui reconnaît un appareil
   (journal des connexions, limite d'appareils, alerte de nouvel appareil).
   Mise à jour du 21/12/2026 (version 2.3) : relue contre ce que le site dépose
   vraiment (aucun cookie, trois clés de stockage, une requête GET sans cookie
   vers l'application) ; bandeau d'information et durées alignés. Anciens textes
   dans docs/textes-retires-2026-12-21.md.
   Mise à jour du 21/12/2026 (version 2.4, décisions de Célian) : bandeau retiré (aucun cookie, donc rien à
   accepter ni refuser), la clé du choix n'est plus écrite ; la section « espaces connectés » renvoie vers
   la politique de cookies de l'application au lieu de décrire les cookies du CRM interne.
   Mise à jour du 21/12/2026 (version 2.5, lot 26, décision de Célian) : les espaces client et partenaire (agents commerciaux)
   du CRM interne servent encore ; la description de leurs cookies (session, appareil mémorisé 30 jours, reconnaissance
   90 jours, stockage local) est remise au point 4, d'après docs/textes-retires-2026-12-21.md. Le renvoi vers l'application reste.
   Mise à jour du 22/12/2026 (version 2.6) : troisième clé de stockage, « elevora-ouverture » (écran d'ouverture montré une seule fois).
   Mise à jour du 24/12/2026 (version 2.7) : « elevora-seuil-vu » n'est plus écrite par l'accueil, seulement par la page d'aperçu /seuil.
   Mise à jour du 24/12/2026 (version 2.8) : clé de session « elevora-questionnaire » (questionnaire détaillé des Tarifs).
   Mise à jour du 27/12/2026 (version 2.9) : les deux clés de la musique du portfolio (« elevora-musique » et
   « elevora-musique-volume »), oubliées jusque-là ; le même nombre, six, aux points 2.1, 3 et 5.
   Mise à jour du 28/12/2026 (version 3.0) : tant qu'Elevora CRM n'est pas ouvert (lib/elevora-crm/ouverture.ts), ni requête de prix
   ni lien vers l'application ; la mémoire « elevora-creations-vues » du portfolio est nommée, et dite désactivée.
   ============================================================================ */
import type { Metadata } from 'next';
import { metaPage } from '@/lib/seo';
import LegalLayout from '@/components/LegalLayout';
import { CRM_API_BASE } from '@/lib/elevora-crm/api';
import { selonOuverture } from '@/lib/elevora-crm/ouverture';

export const metadata: Metadata = {
  ...metaPage({
    path: '/cookies',
    title: 'Politique de cookies — Elevora',
    description:
      "Politique de cookies d'Elevora : cookies utilisés sur elevora-agency.com, consentement, durée de conservation et paramétrage de votre navigateur.",
  }),
  robots: { index: true, follow: true },
};

const TOC = [
  { id: 'definition', label: 'Définition' },
  { id: 'cookies-utilises', label: 'Cookies utilisés sur le site' },
  { id: 'consentement', label: 'Consentement' },
  { id: 'espaces', label: 'Application et espaces connectés' },
  { id: 'duree', label: 'Durée de conservation' },
  { id: 'navigateur', label: 'Paramétrage du navigateur' },
  { id: 'evolution', label: 'Évolution de la politique' },
];

export default function CookiesPage() {
  return (
    <LegalLayout
      fil={{ name: 'Cookies', path: '/cookies' }}
      title={`Politique de <span class="italic">cookies</span>`}
      intro="La présente politique a pour objet d'informer les utilisateurs du site elevora-agency.com sur l'utilisation des cookies et autres traceurs, conformément à l'article 82 de la loi Informatique et Libertés et aux lignes directrices de la CNIL du 17 septembre 2020."
      lastUpdate="28 décembre 2026"
      version="3.0"
      toc={TOC}
    >
      <section id="definition" className="legal-section">
        <span className="legal-section-num">01</span>
        <h2>Qu'est-ce qu'un cookie ?</h2>
        <p>Un cookie est un <strong>petit fichier texte déposé sur votre terminal</strong> (ordinateur, smartphone, tablette) lors de la consultation d'un site internet. Il permet au site de reconnaître votre terminal lors de visites ultérieures et de mémoriser certaines informations relatives à votre navigation.</p>
        <p>Les cookies peuvent poursuivre différentes finalités : assurer le bon fonctionnement technique du site, mémoriser vos préférences, mesurer son audience, vous proposer des contenus personnalisés, partager des contenus sur les réseaux sociaux, etc.</p>
        <p>Le terme « cookie » est utilisé ici au sens large : il recouvre tout traceur déposé ou lu lors de la consultation du site, qu'il s'agisse d'un <strong>cookie HTTP</strong>, de stockage local (<em>localStorage</em>, <em>sessionStorage</em>), de <strong>pixel invisible</strong> (<em>pixel tracking</em>), d'empreinte de terminal (<em>fingerprinting</em>) ou de toute technologie équivalente.</p>
      </section>

      <section id="cookies-utilises" className="legal-section">
        <span className="legal-section-num">02</span>
        <h2>Cookies utilisés sur le site elevora-agency.com</h2>
        <p>À la date de la dernière mise à jour de la présente politique, <strong>le site elevora-agency.com ne dépose aucun cookie sur votre appareil</strong>. <strong>Aucun cookie publicitaire, de mesure d'audience, de réseau social ou de tracking comportemental n'est déposé.</strong></p>

        <h3>2.1 Information enregistrée sur votre appareil</h3>
        <p><strong>Aucun bandeau n'est affiché sur ce site, parce qu'aucun cookie n'y est déposé.</strong> Le site garde seulement dans votre navigateur six informations techniques, sans cookie et sans jamais les envoyer à nos serveurs : le dernier monde choisi, agence ou produit (clé « elevora-univers », stockage local, sans date d'expiration, jusqu'à ce que vous effaciez les données du site), un repère qui évite de vous montrer à nouveau l'écran d'ouverture (clé « elevora-ouverture », stockage local, même durée), et un repère de session, écrit seulement si vous ouvrez la page d'aperçu elevora-agency.com/seuil, qui sert à y rejouer en plus court l'animation d'entrée (clé « elevora-seuil-vu », stockage de session, jusqu'à la fermeture de l'onglet). La quatrième n'est écrite que si vous ouvrez le questionnaire détaillé de la page Tarifs : vos choix cochés, pour le reprendre après un rechargement de la page (clé « elevora-questionnaire », stockage de session, jusqu'à la fermeture de l'onglet). Les deux dernières ne sont écrites que si vous réglez la musique du portfolio : votre choix de la couper ou de la remettre (clé « elevora-musique ») et le volume choisi (clé « elevora-musique-volume »), en stockage local, jusqu'à ce que vous effaciez les données du site.</p>
        <p>Avant le 21 décembre 2026, le site affichait un bandeau et enregistrait votre choix (clé « elevora-cookie-consent »). Le bandeau est retiré : le site n'écrit plus cette clé et ne la lit plus. Si elle subsiste sur votre appareil, vous pouvez l'effacer avec les données du site.</p>
        <p>Le portfolio prévoit aussi un repère des créations déjà visitées (clé « elevora-creations-vues ») : il est désactivé aujourd'hui et rien n'est écrit sur votre appareil.</p>
        <p>{selonOuverture(
          "Les pages du monde produit (Elevora CRM) demandent à l'application (app.elevora-agency.com) les prix publics : une simple lecture, sans cookie ni identifiant (le serveur reçoit, comme toute requête, votre adresse IP et le type de navigateur).",
          "Elevora CRM n'est pas encore ouvert : ses pages n'interrogent pas l'application, et les prix affichés viennent du site lui-même.",
        )} Le site ne charge aucune police, aucun script, aucune vidéo ni aucune image d'un autre service : polices et médias sont servis par elevora-agency.com.</p>
        <table>
          <thead>
            <tr><th>Information</th><th>Finalité</th><th>Durée</th><th>Émetteur</th></tr>
          </thead>
          <tbody>
            <tr><td>Clé « elevora-univers » (stockage local)</td><td>Proposer en premier le dernier monde choisi</td><td>Jusqu'à effacement par vous</td><td>elevora-agency.com</td></tr>
            <tr><td>Clé « elevora-ouverture » (stockage local)</td><td>Ne montrer l'écran d'ouverture qu'à la première visite</td><td>Jusqu'à effacement par vous</td><td>elevora-agency.com</td></tr>
            <tr><td>Clé « elevora-seuil-vu » (stockage de session)</td><td>Rejouer en plus court l'animation d'entrée déjà vue, sur la page d'aperçu /seuil seulement</td><td>Jusqu'à la fermeture de l'onglet</td><td>elevora-agency.com</td></tr>
            <tr><td>Clé « elevora-questionnaire » (stockage de session)</td><td>Reprendre le questionnaire détaillé de la page Tarifs après un rechargement</td><td>Jusqu'à la fermeture de l'onglet</td><td>elevora-agency.com</td></tr>
            <tr><td>Clé « elevora-musique » (stockage local)</td><td>Garder la musique du portfolio coupée ou remise, selon votre choix</td><td>Jusqu'à effacement par vous</td><td>elevora-agency.com</td></tr>
            <tr><td>Clé « elevora-musique-volume » (stockage local)</td><td>Retrouver le volume choisi pour la musique du portfolio</td><td>Jusqu'à effacement par vous</td><td>elevora-agency.com</td></tr>
          </tbody>
        </table>

        <h3>2.2 Cookies non utilisés actuellement</h3>
        <p>Nous n'utilisons pas, à ce jour :</p>
        <ul>
          <li>de cookies de <strong>mesure d'audience</strong> (Google Analytics, Matomo, Plausible, etc.) ;</li>
          <li>de cookies <strong>publicitaires</strong> ou de <strong>retargeting</strong> ;</li>
          <li>de cookies de <strong>réseaux sociaux</strong> (Facebook Pixel, LinkedIn Insight, etc.) ;</li>
          <li>de cookies de <strong>tracking comportemental</strong>.</li>
        </ul>
        <p>Si ces pratiques venaient à évoluer, la présente politique serait mise à jour et un mécanisme de recueil du consentement conforme aux exigences de la CNIL serait alors mis en place.</p>
      </section>

      <section id="consentement" className="legal-section">
        <span className="legal-section-num">03</span>
        <h2>Consentement</h2>
        <p>Aucun bandeau n'est affiché : le site ne dépose aucun cookie, il n'y a donc rien à accepter ni à refuser. Les six informations de stockage décrites au point 2.1 sont des préférences techniques, jamais envoyées à nos serveurs.</p>
        <p>Si nous venions à déposer des cookies non exemptés (mesure d'audience non-exemptée, publicité, réseaux sociaux), nous mettrions en place un mécanisme de consentement conforme aux lignes directrices de la CNIL : information préalable claire, choix granulaire, refus aussi simple que l'acceptation, conservation de la preuve du consentement.</p>
      </section>

      <section id="espaces" className="legal-section">
        <span className="legal-section-num">04</span>
        <h2>Application Elevora CRM et espaces connectés</h2>
        <p>Le présent site ne dépose aucun cookie. En revanche, lorsque vous vous connectez à l'un des espaces décrits ci-dessous, cet espace utilise ses propres traceurs, déposés par lui, à son adresse, et non par le présent site.</p>

        <h3>4.1 Application Elevora CRM</h3>
        {selonOuverture(
          <p>L'application Elevora CRM (app.elevora-agency.com) décrit ses traceurs dans sa propre politique de cookies : <a href={`${CRM_API_BASE}/legal/cookies`}>consulter la politique de cookies de l'application</a>.</p>,
          <p>L'application Elevora CRM n'est pas encore ouverte. Elle décrira ses traceurs dans sa propre politique de cookies, consultable à l'ouverture.</p>,
        )}

        <h3>4.2 Espaces client et partenaire (CRM interne)</h3>
        <p>Lorsque vous vous connectez à l'un de nos espaces du CRM interne (outil de gestion de l'équipe, <strong>espace client</strong>, <strong>espace partenaire</strong> des agents commerciaux), des traceurs <strong>strictement nécessaires</strong> sont utilisés, exemptés de consentement :</p>
        <table>
          <thead>
            <tr><th>Traceur</th><th>Finalité</th><th>Durée</th><th>Émetteur</th></tr>
          </thead>
          <tbody>
            <tr><td>Cookie de session</td><td>Maintenir votre connexion et protéger vos requêtes (jeton CSRF)</td><td>Session de navigation (8 heures d'inactivité au plus côté serveur)</td><td>L'adresse de l'espace consulté</td></tr>
            <tr><td>Cookie d'appareil mémorisé</td><td>Ne pas redemander le code de vérification sur un appareil connu</td><td>30 jours</td><td>L'adresse de l'espace consulté</td></tr>
            <tr><td>Cookie de reconnaissance de l'appareil</td><td>Reconnaître votre navigateur pour limiter le nombre d'appareils d'un compte et vous alerter lorsqu'un nouvel appareil se connecte (jeton aléatoire : seule son empreinte est gardée)</td><td>90 jours, renouvelés à chaque connexion (réglage de l'installation)</td><td>L'adresse de l'espace consulté</td></tr>
            <tr><td>Stockage local du navigateur</td><td>Préférences d'affichage : thème clair ou sombre, filtres, volets ouverts, préférences d'animation</td><td>Jusqu'à effacement par vous</td><td>L'adresse de l'espace consulté</td></tr>
          </tbody>
        </table>
        <p>Chaque espace a ses propres traceurs, qui ne sont pas partagés avec les deux autres. Aucun cookie publicitaire ni de mesure d'audience n'y est utilisé.</p>
      </section>

      <section id="duree" className="legal-section">
        <span className="legal-section-num">05</span>
        <h2>Durée de conservation des cookies</h2>
        <p>Le site elevora-agency.com ne dépose aucun cookie. Les six informations de stockage décrites au point 2.1 restent dans votre navigateur jusqu'à ce que vous les effaciez (les deux clés de session, jusqu'à la fermeture de l'onglet) ; elles ne sont jamais envoyées à nos serveurs. Les durées des traceurs de l'application figurent dans sa politique de cookies (point 4.1).</p>
        <p>Pour les cookies des espaces client et partenaire (point 4.2), la durée de vie est <strong>limitée à 13 mois maximum</strong>, conformément aux recommandations de la CNIL : les durées réelles sont indiquées dans le tableau du point 4.2, et au-delà de la durée prévue le cookie expire automatiquement.</p>
      </section>

      <section id="navigateur" className="legal-section">
        <span className="legal-section-num">06</span>
        <h2>Paramétrage de votre navigateur</h2>
        <p>Vous pouvez à tout moment <strong>paramétrer votre navigateur</strong> pour qu'il vous avertisse de l'enregistrement d'un cookie, le refuse, ou pour effacer les cookies déjà installés. Voici les liens vers les pages d'aide des principaux navigateurs :</p>
        <ul>
          <li><strong>Chrome</strong> : <a href="https://support.google.com/chrome/answer/95647" target="_blank" rel="noopener noreferrer">support.google.com/chrome</a></li>
          <li><strong>Firefox</strong> : <a href="https://support.mozilla.org/fr/kb/protection-renforcee-contre-pistage-firefox-ordinateur" target="_blank" rel="noopener noreferrer">support.mozilla.org</a></li>
          <li><strong>Safari</strong> : <a href="https://support.apple.com/fr-fr/guide/safari/sfri11471/mac" target="_blank" rel="noopener noreferrer">support.apple.com</a></li>
          <li><strong>Edge</strong> : <a href="https://support.microsoft.com/fr-fr/microsoft-edge/" target="_blank" rel="noopener noreferrer">support.microsoft.com</a></li>
        </ul>
        <div className="legal-note">
          <div>
            <strong>Conséquences du refus</strong>
            Le site vitrine ne dépose aucun cookie : le refuser n'a pas de conséquence. Le refus des traceurs strictement nécessaires de l'application et des espaces client et partenaire empêche en revanche de s'y connecter ou de rester connecté.
          </div>
        </div>
      </section>

      <section id="evolution" className="legal-section">
        <span className="legal-section-num">07</span>
        <h2>Évolution de cette politique</h2>
        <p>La présente politique de cookies peut être mise à jour à tout moment pour tenir compte de l'évolution réglementaire, jurisprudentielle, éditoriale ou technique. Toute évolution sera publiée sur cette page avec une mise à jour de la date de dernière révision.</p>
        <p>Pour toute question, contactez-nous à <a href="mailto:contact@elevora-agency.com">contact@elevora-agency.com</a>.</p>
      </section>
    </LegalLayout>
  );
}
