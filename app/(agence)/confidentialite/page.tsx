/* ============================================================================
   Texte mis à jour le 28/10/2026 d'après la fiche des faits du CRM
   (dépôt du CRM : docs/fiche-des-faits.md). Il décrit ce que le CRM et le site
   font réellement. Aucune validation juridique n'a eu lieu. Ne pas publier
   avant la livraison finale du CRM et l'accord de Célian.
   Région de la base (Irlande) : confirmée par Célian le 28/10/2026.
   Réserves restantes : mode réel de la purge automatique (à confirmer dans
   Paramètres › Durées de conservation) et phrase sur l'entraînement des modèles
   d'Anthropic (conditions commerciales publiées, à revérifier à chaque version).
   Mise à jour du 08/11/2026 (version 2.1) : données de connexion (12 mois), résumé IA
   des fiches de candidat et d'agent (fonction coupée par défaut), import de fichiers,
   suivi de la vente additionnelle. Décisions de Célian du 08/11/2026 : ni copie des fichiers
   vers la Suisse, ni Brevo, ni Swiss Backup pour le moment (absents de cette page). Bases légales à confirmer : journal des
   connexions, résumé IA des fiches, vente additionnelle, import de fichiers (trace de
   5 ans ; durée d'un prospect importé sans contact comptée depuis la date d'import).
   Pastilles de nouveautés du menu (date de dernière visite par rubrique) : à mentionner
   seulement si cela se révèle utile. Les lignes sur l'import et la vente
   additionnelle valent après la livraison finale du CRM. Mode réel de la purge :
   confirmé par Célian le 27/10/2026 (à revérifier dans Paramètres).
   Mise à jour du 21/12/2026 (version 2.2, décision de Célian) : phrase de fait sur le stockage local et la requête de lecture
   des prix vers app.elevora-agency.com (sans cookie ; l'adresse IP y arrive).
   Mise à jour du 22/12/2026 (version 2.3) : troisième repère de stockage, l'écran d'ouverture déjà vu.
   Mise à jour du 24/12/2026 (version 2.4) : le repère de session ne sert plus à l'accueil, seulement à la page d'aperçu /seuil.
   Mise à jour du 27/12/2026 (version 2.5) : six informations de stockage, comme dans la politique de cookies
   (questionnaire des Tarifs et musique du portfolio ajoutés).
   Mise à jour du 28/12/2026 (version 2.6) : tant qu'Elevora CRM n'est pas ouvert, la requête de lecture des prix n'a pas lieu.
   ============================================================================ */
import type { Metadata } from 'next';
import { metaPage } from '@/lib/seo';
import { selonOuverture } from '@/lib/elevora-crm/ouverture';
import LegalLayout from '@/components/LegalLayout';

export const metadata: Metadata = {
  ...metaPage({
    path: '/confidentialite',
    title: 'Politique de confidentialité — Elevora',
    description:
      "Politique de confidentialité d'Elevora : données traitées, prestataires, transferts, intelligence artificielle, durées de conservation et vos droits.",
  }),
  robots: { index: true, follow: true },
};

const TOC = [
  { id: 'responsable', label: 'Responsable de traitement' },
  { id: 'donnees', label: 'Données collectées' },
  { id: 'finalites', label: 'Finalités & bases légales' },
  { id: 'destinataires', label: 'Destinataires & sous-traitants' },
  { id: 'transferts', label: 'Transferts hors UE' },
  { id: 'ia', label: 'Intelligence artificielle' },
  { id: 'duree', label: 'Durées de conservation' },
  { id: 'securite', label: 'Sécurité des données' },
  { id: 'droits', label: 'Vos droits' },
  { id: 'clients', label: 'Données traitées pour nos clients' },
  { id: 'mineurs', label: 'Données des mineurs' },
  { id: 'modifications', label: 'Modifications' },
];

export default function ConfidentialitePage() {
  return (
    <LegalLayout
      fil={{ name: 'Confidentialité', path: '/confidentialite' }}
      title={`Politique de <span class="italic">confidentialité</span>`}
      intro="La société Elevora attache une importance particulière à la protection de votre vie privée et de vos données personnelles. La présente politique détaille la manière dont nous collectons, utilisons, partageons et protégeons vos données dans le respect du Règlement (UE) 2016/679 (RGPD) et de la loi Informatique et Libertés."
      lastUpdate="28 décembre 2026"
      version="2.6"
      toc={TOC}
    >
      <section id="responsable" className="legal-section">
        <span className="legal-section-num">01</span>
        <h2>Responsable de traitement</h2>
        <p>Le responsable du traitement des données collectées via le site elevora-agency.com et de celles que nous traitons pour notre propre compte (prospection, relation client, recrutement, agents commerciaux) est :</p>
        <p><strong>Elevora</strong>, société par actions simplifiée au capital de 102 €, immatriculée au Registre du Commerce et des Sociétés de Nantes sous le numéro <strong>105 274 112</strong>, dont le siège social est situé au 96 rue des Sports, 44840 Les Sorinières (France), représentée par son Président, Célian Soulet Lapetina.</p>
        <p>Pour toute question relative au traitement de vos données : <a href="mailto:contact@elevora-agency.com">contact@elevora-agency.com</a>.</p>
        <div className="legal-note">
          <div>
            <strong>Pas de DPO désigné, un référent</strong>
            Elevora n'a pas désigné de Délégué à la Protection des Données (DPO) dans la mesure où son activité ne relève pas des cas prévus à l'article 37 du RGPD. Un référent pour les données personnelles est désigné : le Président de la société. Toutes les demandes relatives à vos droits lui sont adressées à l'adresse ci-dessus.
          </div>
        </div>
      </section>

      <section id="donnees" className="legal-section">
        <span className="legal-section-num">02</span>
        <h2>Données personnelles collectées</h2>
        <p>Nous collectons et traitons uniquement les données nécessaires aux finalités décrites ci-après. Nous ne cherchons pas à collecter de données sensibles au sens de l'article 9 du RGPD (santé, opinions politiques, religieuses, orientation sexuelle, etc.) : merci de ne pas en inscrire dans les champs libres de nos formulaires.</p>

        <h3>2.1 Données collectées via le formulaire de contact</h3>
        <p>Lorsque vous utilisez le formulaire de contact présent sur notre site, nous collectons les informations suivantes :</p>
        <ul>
          <li><strong>Nom et prénom</strong> (obligatoire)</li>
          <li><strong>Adresse email</strong> (obligatoire)</li>
          <li>Numéro de téléphone (facultatif)</li>
          <li>Nom de l'entreprise (facultatif)</li>
          <li><strong>Contenu du message</strong> (obligatoire)</li>
          <li>Pièce jointe (facultative, 5 Mo au plus)</li>
        </ul>
        <p>Le message est transmis par e-mail à la boîte de contact d'Elevora, par notre prestataire d'envoi (voir « Destinataires & sous-traitants »). Il n'est pas enregistré automatiquement dans notre base de données.</p>

        <h3>2.2 Données collectées via le formulaire de demande de devis</h3>
        <p>Lorsque vous sollicitez un devis pour l'une de nos prestations, nous collectons en complément :</p>
        <ul>
          <li>Type de projet envisagé (site vitrine, e-commerce, refonte, etc.)</li>
          <li>Description du projet et besoins exprimés</li>
          <li>Budget indicatif et délai souhaité (facultatif)</li>
          <li>Toute information complémentaire que vous souhaitez nous transmettre</li>
        </ul>

        <h3>2.3 Données techniques de connexion</h3>
        <p>Lors de votre navigation, des données techniques sont collectées par notre hébergeur dans le cadre de la sécurisation du site : adresse IP, type et version du navigateur, système d'exploitation, pages consultées, date et heure de connexion. Ces données sont conservées dans les journaux d'accès de l'hébergeur pour une durée limitée, qu'il fixe.</p>
        <p>Le site ne dépose aucun cookie. Il garde seulement dans votre navigateur six informations techniques au plus (le dernier monde consulté et le fait d'avoir déjà vu l'écran d'ouverture, en stockage local ; si vous réglez la musique du portfolio, ce réglage et son volume, en stockage local ; et deux repères de session, écrits seulement si vous ouvrez le questionnaire détaillé des Tarifs ou la page d'aperçu /seuil), jamais envoyées à nos serveurs ; le détail est dans la <a href="/cookies">politique de cookies</a>. {selonOuverture(
          "Les pages du monde produit (Elevora CRM) demandent par ailleurs à l'application (app.elevora-agency.com) les prix publics, par une simple requête de lecture, sans cookie ni identifiant : comme toute requête, elle fait parvenir à l'application votre adresse IP et le type de votre navigateur.",
          "Elevora CRM n'est pas encore ouvert : ses pages n'interrogent pas l'application, et les prix affichés viennent du site lui-même.",
        )}</p>

        <h3>2.4 Données issues de notre activité et de notre outil de gestion (CRM)</h3>
        <p>Pour exercer notre activité, nous utilisons un outil de gestion (CRM) dans lequel nous enregistrons, selon votre relation avec nous :</p>
        <ul>
          <li><strong>Professionnels prospectés ou apporteurs d'affaires potentiels</strong> : identité, fonction, coordonnées professionnelles, entreprise, SIRET, informations publiques lues sur leur site, leurs avis ou leurs réseaux pour personnaliser un message, historique des échanges et notes.</li>
          <li><strong>Clients et utilisateurs de l'espace client</strong> : identité, coordonnées, SIRET et TVA, IBAN du client, devis, contrats, factures, documents, messages et demandes de support, suivi commercial d'une vente complémentaire. Pour une signature électronique, nous conservons le nom saisi, le tracé, la date, l'adresse IP, le navigateur et l'empreinte du document signé, à titre de preuve.</li>
          <li><strong>Candidats, agents commerciaux et apporteurs d'affaires</strong> : identité, coordonnées, profil professionnel, notes d'entretien ; pour les agents sous contrat, SIRET, IBAN, BIC, date de naissance, contrat, relevés de commission et indicateurs d'activité. Si la fonction est activée, un résumé factuel de votre fiche peut être rédigé par intelligence artificielle (voir « Intelligence artificielle »).</li>
          <li><strong>Utilisateurs de l'outil</strong> : nom, e-mail, mot de passe (conservé uniquement sous forme chiffrée irréversible), appareils mémorisés, adresse IP et actions réalisées (journal d'activité), journal des connexions (date, résultat, type d'appareil, système, navigateur, adresse IP, appareils reconnus).</li>
          <li><strong>Personnes figurant dans un fichier que nous importons</strong> (prospects, clients) : les données du fichier et la trace de l'import (nom du fichier, déclaration de la base légale et de l'information des personnes, bilan chiffré). Le contenu du fichier est effacé à la fin du traitement. Nous vous informons de l'origine de vos données dans le premier message que nous vous adressons, et au plus tard dans le mois.</li>
          <li><strong>Participants à des réunions en visioconférence</strong> : nom, propos transcrits et résumé, lorsque la transcription de la réunion est activée.</li>
          <li><strong>Contreparties de mouvements bancaires</strong> : nom et IBAN de la contrepartie, libellé du mouvement, pour la comptabilité et le rapprochement des paiements.</li>
        </ul>
        <div className="legal-note">
          <div>
            <strong>Champs obligatoires</strong>
            Les champs marqués comme obligatoires dans nos formulaires sont indispensables pour traiter votre demande. À défaut, nous ne serions pas en mesure d'y donner suite.
          </div>
        </div>
      </section>

      <section id="finalites" className="legal-section">
        <span className="legal-section-num">03</span>
        <h2>Finalités & bases légales des traitements</h2>
        <p>Chaque traitement de données mis en œuvre par Elevora poursuit une finalité déterminée et repose sur l'une des bases légales prévues à l'article 6 du RGPD :</p>
        <table>
          <thead>
            <tr><th>Finalité</th><th>Base légale</th><th>Données</th></tr>
          </thead>
          <tbody>
            <tr><td>Répondre à une demande de contact</td><td>Mesures précontractuelles (art. 6.1.b) ; intérêt légitime pour une simple demande d'information</td><td>Nom, email, téléphone, message</td></tr>
            <tr><td>Établir un devis et formuler une proposition</td><td>Mesures précontractuelles (art. 6.1.b)</td><td>Identité, coordonnées, données projet</td></tr>
            <tr><td>Gérer la relation client (contrat, signature électronique, facturation, support, espace client)</td><td>Exécution d'un contrat (art. 6.1.b)</td><td>Identité, coordonnées pro, données contractuelles, preuves de signature</td></tr>
            <tr><td>Respect d'obligations comptables et fiscales</td><td>Obligation légale (art. 6.1.c)</td><td>Données de facturation, mouvements bancaires</td></tr>
            <tr><td>Sécurité du site et de l'outil de gestion, prévention des abus, journal d'activité</td><td>Intérêt légitime (art. 6.1.f)</td><td>Adresse IP, données de connexion, actions</td></tr>
            <tr><td>Prospection commerciale B2B et recherche d'apporteurs d'affaires</td><td>Intérêt légitime (art. 6.1.f) — droit d'opposition garanti</td><td>Email pro, identité, informations professionnelles publiques</td></tr>
            <tr><td>Recrutement d'agents commerciaux</td><td>Intérêt légitime (art. 6.1.f) ; mesures précontractuelles</td><td>Identité, coordonnées, profil, notes d'entretien</td></tr>
            <tr><td>Contrat, suivi et rémunération des agents et apporteurs</td><td>Exécution d'un contrat ; obligation légale pour les pièces comptables</td><td>Identité, coordonnées, données bancaires, relevés</td></tr>
            <tr><td>Compte rendu des réunions en visioconférence</td><td>Intérêt légitime (art. 6.1.f)</td><td>Participants, propos transcrits, résumé</td></tr>
            <tr><td>Envoi d'e-mails de service, de relances et de notifications</td><td>Exécution d'un contrat ; intérêt légitime pour la prospection et les relances, avec lien de désinscription</td><td>Adresse e-mail, nom, contenu du message</td></tr>
            <tr><td>Agenda et réunions (compte Google de l'utilisateur)</td><td>Intérêt légitime ; consentement de l'utilisateur à la connexion de son compte</td><td>Événements, invités</td></tr>
            <tr><td>Traiter les demandes d'exercice des droits et les violations de données</td><td>Obligation légale (art. 6.1.c)</td><td>Identité du demandeur, nature de la demande</td></tr>
            <tr><td>Sécurité des comptes : journal des connexions et des appareils, limite d'appareils, alerte de nouvel appareil</td><td>Intérêt légitime (art. 6.1.f)</td><td>Date, résultat, type d'appareil, système, navigateur, adresse IP</td></tr>
            <tr><td>Aider un administrateur à relire une fiche de candidat ou d'agent (résumé factuel par intelligence artificielle, si la fonction est activée)</td><td>Intérêt légitime (art. 6.1.f)</td><td>Étapes, dates, notes et échanges de la fiche, sans nom ni coordonnées</td></tr>
            <tr><td>Suivi commercial de la vente d'un produit complémentaire à un client</td><td>Intérêt légitime (art. 6.1.f)</td><td>Produit proposé, résultat, valeur et montant saisis</td></tr>
          </tbody>
        </table>
      </section>

      <section id="destinataires" className="legal-section">
        <span className="legal-section-num">04</span>
        <h2>Destinataires & sous-traitants</h2>
        <p>Vos données sont traitées par le personnel habilité de la société Elevora (associés, et agents commerciaux pour leurs propres prospects) dans la stricte limite des finalités décrites ci-dessus. Elles ne sont <strong>en aucun cas vendues, louées ou cédées</strong> à des tiers à des fins commerciales.</p>
        <p>Pour fournir nos services, nous faisons appel aux prestataires techniques suivants (sous-traitants au sens de l'article 28 du RGPD pour les données dont Elevora est responsable) :</p>
        <table>
          <thead>
            <tr><th>Prestataire</th><th>Rôle</th><th>Localisation</th></tr>
          </thead>
          <tbody>
            <tr><td>Infomaniak Network SA</td><td>Hébergement du site et de l'application de gestion (CRM) ; sauvegarde de l'hébergement</td><td>Suisse (décision d'adéquation)</td></tr>
            <tr><td>Supabase Pte. Ltd. (Singapour)</td><td>Base de données et stockage des fichiers du CRM (clients, prospects, candidats, agents, documents, journaux)</td><td>Stockage en Irlande (UE) ; société contractante à Singapour ; accès de support et sous-traitants ultérieurs possibles hors UE</td></tr>
            <tr><td>Plus Five Five, Inc. (Resend)</td><td>Envoi des e-mails : messages des formulaires du site, codes de connexion, alertes de nouvel appareil, devis, factures, relances, notifications</td><td>États-Unis (compte, journaux) ; envoi depuis l'Irlande</td></tr>
            <tr><td>Anthropic Ireland, Limited (facturation par Anthropic, PBC)</td><td>Fonctions d'intelligence artificielle du CRM (voir « Intelligence artificielle »)</td><td>États-Unis (traitement des requêtes)</td></tr>
            <tr><td>Google</td><td>Agenda, visioconférence Meet et transcriptions, sélecteur de fichiers Drive, avec le compte Google de l'utilisateur</td><td>Selon le service, États-Unis possibles</td></tr>
            <tr><td>Olinda SAS (Qonto)</td><td>Compte bancaire professionnel ; lecture des mouvements pour la comptabilité (accès en lecture seule)</td><td>UE (France)</td></tr>
            <tr><td>Services de notification des navigateurs (Google, Mozilla, Apple, Microsoft)</td><td>Acheminement des notifications sur l'appareil de l'utilisateur</td><td>Selon le navigateur</td></tr>
            <tr><td>Meta (Instagram) et agentCo</td><td>Plateformes sur lesquelles nous écrivons à des professionnels (premiers contacts) ou publions une annonce de recrutement ; Elevora y agit comme simple utilisatrice</td><td>Selon la plateforme</td></tr>
          </tbody>
        </table>
        <p>Pour compléter automatiquement une adresse, l'interface de l'outil de gestion interroge le service public <strong>geo.api.gouv.fr</strong> (data.gouv.fr, France) avec le texte saisi par l'utilisateur. Lors d'un import depuis Google Drive, le navigateur charge au premier clic les scripts de Google (accounts.google.com, apis.google.com).</p>
        <p>Nous pouvons également communiquer vos données à des <strong>autorités administratives ou judiciaires</strong> lorsqu'une obligation légale l'impose, ainsi qu'à nos conseils.</p>
      </section>

      <section id="transferts" className="legal-section">
        <span className="legal-section-num">05</span>
        <h2>Transferts de données hors Union européenne</h2>
        <p>Vos données ne sont pas toutes hébergées en Europe. L'application est hébergée en Suisse, pays reconnu comme offrant un niveau de protection adéquat par la Commission européenne ; la base de données et les fichiers du CRM sont stockés en Irlande.</p>
        <p>Certains de nos prestataires sont établis ou accèdent aux données hors de l'Union européenne : <strong>Resend</strong> (compte et journaux aux États-Unis), <strong>Anthropic</strong> (traitement des requêtes d'intelligence artificielle aux États-Unis), <strong>Google</strong> (selon le service) et <strong>Supabase</strong> (société contractante à Singapour, sous-traitants ultérieurs notamment aux États-Unis).</p>
        <p>Ces transferts sont encadrés conformément aux articles 44 à 49 du RGPD : <strong>clauses contractuelles types</strong> de la Commission européenne intégrées aux accords de traitement de ces prestataires et, lorsque le prestataire y est certifié, <strong>cadre de protection des données UE-États-Unis</strong>. Vous pouvez nous demander les garanties applicables à l'adresse de contact.</p>
      </section>

      <section id="ia" className="legal-section">
        <span className="legal-section-num">06</span>
        <h2>Intelligence artificielle</h2>
        <p>Notre outil de gestion comporte des fonctions d'intelligence artificielle générative fournies par Anthropic (modèles Claude) : rédaction et correction de documents commerciaux, résumés de dossiers, de réunions et d'échanges, analyse d'un besoin exprimé, rapports d'activité chiffrés, mentions personnalisées d'une facture (seul le message de l'équipe est envoyé) et, si la fonction est activée, résumé factuel d'une fiche de candidat ou d'agent.</p>
        <ul>
          <li><strong>Données concernées</strong> : selon la fonction, des extraits de dossiers (fiches de clients ou de prospects, échanges, notes, documents, transcriptions de réunions) sont envoyés à Anthropic au moment où la fonction s'exécute. Certaines analyses se lancent automatiquement (par exemple le résumé d'une réunion transcrite).</li>
          <li><strong>Pas de décision automatique</strong> : l'intelligence artificielle propose, une personne décide. Elle ne prend aucune décision produisant un effet juridique ou significatif à votre égard et n'est pas utilisée pour noter ou classer des candidats ou des agents.</li>
          <li><strong>Transparence</strong> : les contenus qu'elle produit sont signalés « Généré par IA » et relus avant usage.</li>
          <li><strong>Rapports sur l'activité des agents</strong> : un rapport chiffré de l'activité des agents commerciaux, sous pseudonyme (« Agent 1 », « Agent 2 »…), peut être rédigé pour les administrateurs. Il décrit des faits chiffrés, sans jugement ni classement.</li>
          <li><strong>Fiches de candidats et d'agents</strong> : à la demande d'un administrateur seulement, et si la fonction est activée (elle est éteinte par défaut), l'intelligence artificielle peut rédiger un résumé factuel de la fiche : une liste de faits datés tirés des étapes, des dates, des notes et des échanges, chaque phrase renvoyant au passage dont elle vient. Votre nom est remplacé par « la personne » ; votre adresse e-mail, votre téléphone, votre date de naissance, vos données bancaires et vos commissions ne sont pas envoyés. Le résumé ne note, ne classe et ne recommande personne ; une personne le relit et décide.</li>
          <li><strong>Prestataire</strong> : Anthropic, dans le cadre de son offre commerciale ; selon les conditions publiées par Anthropic pour cette offre, les contenus envoyés ne servent pas à entraîner ses modèles.</li>
        </ul>
        <p>L'espace client n'utilise pas d'intelligence artificielle.</p>
      </section>

      <section id="duree" className="legal-section">
        <span className="legal-section-num">07</span>
        <h2>Durées de conservation</h2>
        <p>Les données sont conservées pour une durée n'excédant pas celle nécessaire aux finalités pour lesquelles elles sont traitées. La dernière colonne dit comment la durée est appliquée : <strong>suppression automatique</strong> par notre outil, ou <strong>signalement</strong> (nous sommes alertés au terme et supprimons à la main).</p>
        <table>
          <thead>
            <tr><th>Donnée</th><th>Durée de conservation</th><th>Application</th></tr>
          </thead>
          <tbody>
            <tr><td>Demandes de contact et de devis reçues par e-mail</td><td>3 ans à compter du dernier échange</td><td>La boîte de réception n'a pas de suppression automatique : elle est vidée à la main, au moins une fois par an</td></tr>
            <tr><td>Prospects non devenus clients</td><td>3 ans à compter du dernier contact de la personne elle-même</td><td>Suppression automatique. Une personne opposée à la prospection : sa fiche est supprimée et seule l'empreinte de son adresse est gardée pour ne plus la contacter</td></tr>
            <tr><td>Fiche client, contacts, échanges, fichiers</td><td>5 ans après la fin de la relation</td><td>Signalement, puis suppression ou clôture par un administrateur</td></tr>
            <tr><td>Factures, avoirs, contrats signés et avenants, preuves de signature</td><td>10 ans (art. L. 123-22 C. com.)</td><td>Conservés, jamais supprimés automatiquement</td></tr>
            <tr><td>Mouvements bancaires</td><td>10 ans</td><td>Au terme, le nom, l'IBAN et le libellé de la contrepartie sont effacés ; le montant, la date et la TVA restent</td></tr>
            <tr><td>Candidats non retenus</td><td>24 mois après le dernier contact</td><td>Anonymisation automatique</td></tr>
            <tr><td>Agents commerciaux et apporteurs (fiche, contrat)</td><td>5 ans après la fin du contrat ; pièces de commission : 10 ans</td><td>Signalement, puis suppression par un administrateur</td></tr>
            <tr><td>Journal d'activité</td><td>Adresse IP : 12 mois. Autres informations : 5 ans, ou 10 ans lorsqu'elles concernent une facture, un contrat ou une signature</td><td>Effacement automatique</td></tr>
            <tr><td>Journal des e-mails envoyés</td><td>24 mois</td><td>Effacement automatique</td></tr>
            <tr><td>Notifications</td><td>90 jours après lecture ; 12 mois si jamais lues</td><td>Effacement automatique</td></tr>
            <tr><td>Transcriptions de réunions (texte intégral)</td><td>90 jours (7 jours si elles ne sont rattachées à aucune fiche)</td><td>Effacement automatique ; les résumés suivent la fiche</td></tr>
            <tr><td>Journal des appels d'intelligence artificielle (sans contenu)</td><td>12 mois</td><td>Effacement automatique</td></tr>
            <tr><td>Demandes d'exercice des droits</td><td>5 ans après la réponse</td><td>Effacement automatique</td></tr>
            <tr><td>Journaux d'accès de l'hébergeur</td><td>Durée limitée fixée par l'hébergeur</td><td>Hébergeur</td></tr>
            <tr><td>Journal des connexions et des appareils</td><td>12 mois</td><td>Effacement automatique ; un appareil retiré est effacé ensuite</td></tr>
            <tr><td>Contenu d'un fichier importé</td><td>24 heures au plus</td><td>Effacement automatique à la fin du traitement</td></tr>
            <tr><td>Trace d'un import (nom du fichier, déclaration, bilan chiffré)</td><td>5 ans</td><td>Effacement automatique</td></tr>
            <tr><td>Résumé factuel d'une fiche de candidat ou d'agent</td><td>Celle de la fiche</td><td>Il s'efface avec la fiche</td></tr>
          </tbody>
        </table>
      </section>

      <section id="securite" className="legal-section">
        <span className="legal-section-num">08</span>
        <h2>Sécurité des données</h2>
        <p>Elevora met en œuvre les <strong>mesures techniques et organisationnelles appropriées</strong> pour garantir la sécurité, l'intégrité et la confidentialité de vos données personnelles, notamment :</p>
        <ul>
          <li>Chiffrement des échanges via protocole HTTPS (TLS)</li>
          <li>Accès aux données limité au personnel habilité et, dans l'outil de gestion, par rôle (administrateur, membre, agent, client)</li>
          <li>Mots de passe stockés sous forme chiffrée irréversible, double authentification à la connexion (code envoyé par e-mail ou application d'authentification) et verrouillage progressif après des essais ratés</li>
          <li>Journal d'activité en ajout seul, enregistrant les actions importantes</li>
          <li>Journal des connexions et des appareils, limite de trois appareils pour les comptes qui ne sont pas administrateurs, alerte à la personne concernée à chaque nouvel appareil et lien « Ce n'est pas moi » qui suspend le compte</li>
          <li>Documents signés protégés : un devis, un contrat, une facture ou un avenant signé ne peut plus être supprimé, même par un administrateur ; ses preuves de signature sont conservées 10 ans</li>
          <li>Chiffrement des jetons de connexion aux services Google et des secrets de l'authentification à deux facteurs</li>
          <li>Sauvegardes régulières de la base de données par notre prestataire</li>
          <li>Sensibilisation continue du personnel aux enjeux RGPD</li>
        </ul>
      </section>

      <section id="droits" className="legal-section">
        <span className="legal-section-num">09</span>
        <h2>Vos droits</h2>
        <p>Conformément au RGPD et à la loi Informatique et Libertés, vous disposez des droits suivants sur vos données personnelles :</p>
        <ul>
          <li><strong>Droit d'accès</strong> (art. 15 RGPD) — obtenir confirmation et copie de vos données</li>
          <li><strong>Droit de rectification</strong> (art. 16) — corriger des données inexactes</li>
          <li><strong>Droit à l'effacement</strong> (art. 17) — supprimer vos données (« droit à l'oubli »), sauf celles que la loi nous oblige à conserver (factures, contrats signés : 10 ans)</li>
          <li><strong>Droit à la limitation</strong> (art. 18) — geler temporairement l'usage commercial de vos données</li>
          <li><strong>Droit à la portabilité</strong> (art. 20) — récupérer vos données dans un format structuré</li>
          <li><strong>Droit d'opposition</strong> (art. 21) — vous opposer à un traitement ; pour la prospection commerciale, l'opposition est immédiate et sans condition</li>
          <li><strong>Droit de retirer votre consentement</strong> à tout moment</li>
          <li><strong>Droit d'introduire une réclamation auprès de la CNIL</strong></li>
        </ul>
        <p>Pour exercer vos droits, écrivez-nous à <a href="mailto:contact@elevora-agency.com">contact@elevora-agency.com</a> en justifiant de votre identité si nous avons un doute raisonnable. Chaque message commercial que nous envoyons contient aussi un lien de désinscription. Nous nous engageons à vous répondre dans un délai d'un mois, prolongeable de deux mois pour une demande complexe, auquel cas nous vous en informerons.</p>
      </section>

      <section id="clients" className="legal-section">
        <span className="legal-section-num">10</span>
        <h2>Données traitées pour le compte de nos clients</h2>
        <p>Lorsque nous hébergeons et maintenons un outil de gestion pour un client, ce client est responsable de traitement des données qu'il y enregistre (ses propres clients, prospects, salariés) et Elevora agit en qualité de sous-traitant, selon un accord de sous-traitance conclu avec lui. Si vous êtes concerné par ces données, adressez votre demande au client concerné : si elle nous parvient, nous la lui transmettons sans y répondre à sa place.</p>
      </section>

      <section id="mineurs" className="legal-section">
        <span className="legal-section-num">11</span>
        <h2>Données des mineurs</h2>
        <p>Nos services s'adressent <strong>exclusivement à des professionnels majeurs</strong>. Nous ne collectons pas sciemment de données personnelles de mineurs de moins de 16 ans. Si vous estimez qu'un mineur nous a transmis des données, contactez-nous immédiatement pour leur suppression.</p>
      </section>

      <section id="modifications" className="legal-section">
        <span className="legal-section-num">12</span>
        <h2>Modifications de cette politique</h2>
        <p>Elevora se réserve le droit de modifier la présente politique à tout moment, notamment pour se conformer à toute évolution réglementaire, jurisprudentielle, éditoriale ou technique. Les modifications entreront en vigueur dès leur publication sur cette page.</p>
        <p>Nous vous invitons à consulter régulièrement la version la plus récente.</p>
      </section>
    </LegalLayout>
  );
}
