/* ============================================================================
   À RELIRE PAR UN JURISTE AVANT TOUT USAGE COMMERCIAL.
   Aligné le 28/10/2026 sur les décisions de Célian (docs/decisions-a-valider.md,
   dépôt du CRM) : paiement à 15 jours, échéancier du devis (30 % / 70 % en
   standard), retours de phase sous 5 jours ouvrés et recette finale sous 7 jours
   ouvrés, plafond de responsabilité = sommes versées au titre du contrat.
   Non publié : part avec la livraison du Brief 7, après relecture juridique.
   29/10/2026 (version 2.1) : ajout de l'article 10 (projet CRM, abonnement annuel,
   définition d'un utilisateur) et de l'article 11 (remise des accès à l'arrêt de
   l'abonnement, continuité si Elevora cesse son activité). Les crochets [ ] sont
   des points non tranchés. Vérifier avec le juriste : clauses de résiliation en cas
   de procédure collective (art. L. 622-13 du Code de commerce).
   ============================================================================ */
import type { Metadata } from 'next';
import LegalLayout from '@/components/LegalLayout';

export const metadata: Metadata = {
  title: { absolute: 'Conditions générales de vente — Elevora' },
  description:
    "Conditions générales de vente d'Elevora : devis, prix, paiement, exécution des prestations numériques, obligations, responsabilité et droit applicable.",
  alternates: { canonical: '/cgv' },
  openGraph: {
    title: 'Conditions générales de vente — Elevora',
    description:
      "Conditions générales de vente d'Elevora : devis, prix, paiement, exécution des prestations numériques, obligations, responsabilité et droit applicable.",
    url: 'https://elevora-agency.com/cgv',
    type: 'website',
  },
  robots: { index: true, follow: true },
};

const TOC = [
  { id: 'objet', label: 'Objet' },
  { id: 'devis', label: 'Devis et commande' },
  { id: 'prix', label: 'Prix et modalités de paiement' },
  { id: 'execution', label: 'Exécution des prestations' },
  { id: 'obligations', label: 'Obligations du client' },
  { id: 'propriete', label: 'Propriété intellectuelle' },
  { id: 'confidentialite', label: 'Confidentialité' },
  { id: 'responsabilite', label: 'Responsabilité' },
  { id: 'resiliation', label: 'Résiliation' },
  { id: 'crm', label: 'Projet CRM et abonnement annuel' },
  { id: 'fin-abonnement', label: "Fin de l'abonnement et continuité" },
  { id: 'litiges', label: 'Litiges & droit applicable' },
];

export default function CGVPage() {
  return (
    <LegalLayout
      title={`Conditions <span class="italic">générales de vente</span>`}
      intro="Les présentes conditions générales de vente (CGV) régissent les relations contractuelles entre la société Elevora et tout client professionnel souhaitant bénéficier de ses prestations de services numériques."
      lastUpdate="29 octobre 2026"
      version="2.1"
      toc={TOC}
    >
      <section id="objet" className="legal-section">
        <span className="legal-section-num">01</span>
        <h2>Objet et champ d'application</h2>
        <p>Les présentes CGV ont pour objet de définir les conditions dans lesquelles la société Elevora, SAS au capital de 102 €, immatriculée au RCS de Nantes sous le numéro <strong>105 274 112</strong>, fournit à ses clients professionnels des prestations de <strong>conception, développement, hébergement et maintenance</strong> de sites internet, applications web, outils métier et autres services numériques connexes.</p>
        <p>Toute commande passée auprès d'Elevora implique l'<strong>acceptation pleine et entière</strong> des présentes CGV par le client. Elles prévalent sur tout autre document, sauf dérogation expresse, formelle et écrite acceptée par Elevora.</p>
        <p>Les présentes CGV s'adressent <strong>exclusivement à des clients professionnels</strong> (commerçants, artisans, sociétés, professions libérales, associations, collectivités) agissant pour les besoins de leur activité professionnelle.</p>
      </section>

      <section id="devis" className="legal-section">
        <span className="legal-section-num">02</span>
        <h2>Devis, commande et conclusion du contrat</h2>
        <h3>2.1 Devis</h3>
        <p>Toute prestation fait l'objet d'un <strong>devis détaillé</strong> établi gratuitement par Elevora, comprenant la description précise des prestations, le calendrier prévisionnel, le prix forfaitaire ou unitaire, ainsi que les conditions de paiement.</p>
        <p>Le devis est <strong>valable pendant 30 jours</strong> à compter de sa date d'émission, sauf mention contraire.</p>

        <h3>2.2 Commande</h3>
        <p>La commande devient ferme et définitive à la <strong>signature du devis</strong> par le client (signature manuscrite, électronique ou acceptation par email valant signature), accompagnée du versement de l'acompte prévu.</p>

        <h3>2.3 Modifications</h3>
        <p>Toute modification, addition ou suppression demandée par le client après la signature du devis fera l'objet d'un <strong>avenant écrit</strong>, pouvant entraîner une révision du prix et/ou des délais.</p>
      </section>

      <section id="prix" className="legal-section">
        <span className="legal-section-num">03</span>
        <h2>Prix et modalités de paiement</h2>
        <h3>3.1 Prix</h3>
        <p>Les prix sont indiqués <strong>en euros hors taxes (HT)</strong>. La TVA applicable est ajoutée au moment de la facturation au taux en vigueur.</p>

        <h3>3.2 Modalités de paiement</h3>
        <p><strong>L'échéancier figurant au devis signé fait foi.</strong> À défaut d'échéancier différent au devis, les modalités de paiement standard sont les suivantes :</p>
        <ul>
          <li><strong>Acompte de 30 %</strong> à la signature du devis ;</li>
          <li><strong>Solde de 70 %</strong> à la livraison finale et la mise en ligne.</li>
        </ul>
        <p>Les paiements s'effectuent par virement bancaire ou tout autre moyen accepté par Elevora. Aucun escompte n'est accordé en cas de paiement anticipé.</p>

        <h3>3.3 Délais de paiement</h3>
        <p>Les factures sont payables par virement dans un délai de <strong>15 jours calendaires</strong> à compter de leur date d'émission, sauf accord contraire écrit.</p>

        <h3>3.4 Pénalités de retard</h3>
        <p>Conformément à l'article L. 441-10 du Code de commerce, tout retard de paiement entraîne de plein droit, sans mise en demeure préalable :</p>
        <ul>
          <li>l'application d'<strong>intérêts de retard</strong> calculés au taux d'intérêt appliqué par la Banque centrale européenne à son opération de refinancement la plus récente, majoré de 10 points de pourcentage ;</li>
          <li>une <strong>indemnité forfaitaire pour frais de recouvrement de 40 €</strong> par facture (art. D. 441-5 C. com.) ;</li>
          <li>la possibilité pour Elevora de <strong>suspendre toute prestation en cours</strong> sans préavis ni indemnité.</li>
        </ul>
      </section>

      <section id="execution" className="legal-section">
        <span className="legal-section-num">04</span>
        <h2>Exécution des prestations</h2>
        <h3>4.1 Délais</h3>
        <p>Les délais d'exécution mentionnés au devis sont donnés à titre <strong>indicatif</strong> et ne constituent pas un engagement de résultat absolu. Tout retard imputable au client (validation, transmission d'éléments, paiement) entraînera un report équivalent.</p>

        <h3>4.2 Obligation de moyens</h3>
        <p>Elevora est tenue à une <strong>obligation de moyens</strong> dans l'exécution de ses prestations. Elle s'engage à mettre en œuvre tout le savoir-faire et toute la diligence nécessaires pour fournir une prestation de qualité conforme aux règles de l'art.</p>

        <h3>4.3 Recette et livraison</h3>
        <p>La livraison s'effectue selon les modalités définies au devis. Pendant la réalisation, le client transmet ses retours à chaque livraison intermédiaire dans un délai de <strong>5 jours ouvrés</strong>. À la livraison finale, il dispose d'un <strong>délai de 7 jours ouvrés</strong> à compter de la livraison pour notifier toute réserve par écrit. Passé ce délai, la prestation est réputée acceptée sans réserve.</p>
      </section>

      <section id="obligations" className="legal-section">
        <span className="legal-section-num">05</span>
        <h2>Obligations du client</h2>
        <p>Le client s'engage à :</p>
        <ul>
          <li>fournir à Elevora, dans les délais convenus, l'ensemble des <strong>éléments nécessaires à l'exécution</strong> des prestations (textes, images, logos, accès, identifiants) ;</li>
          <li>garantir que les éléments transmis sont <strong>libres de tout droit</strong> ou qu'il dispose des autorisations nécessaires à leur utilisation ;</li>
          <li>désigner un <strong>interlocuteur unique</strong>, habilité à prendre toutes décisions relatives au projet ;</li>
          <li>respecter <strong>scrupuleusement</strong> les échéances de paiement convenues ;</li>
          <li>collaborer activement et de bonne foi avec Elevora tout au long du projet.</li>
        </ul>
        <div className="legal-note">
          <div>
            <strong>Garantie d'éviction</strong>
            Le client garantit Elevora contre toute action en contrefaçon, en concurrence déloyale ou pour atteinte aux droits de la personnalité qui pourrait être intentée du fait des éléments fournis par lui.
          </div>
        </div>
      </section>

      <section id="propriete" className="legal-section">
        <span className="legal-section-num">06</span>
        <h2>Propriété intellectuelle</h2>
        <h3>6.1 Cession des droits</h3>
        <p>Sous réserve du <strong>paiement intégral du prix</strong>, Elevora cède au client, à titre exclusif et pour la durée légale de protection des droits d'auteur, les droits patrimoniaux d'exploitation portant sur les livrables finaux (sites, applications, identité visuelle, codes sources).</p>

        <h3>6.2 Éléments préexistants</h3>
        <p>Les outils, méthodologies, bibliothèques, frameworks et savoir-faire préexistants utilisés par Elevora dans le cadre de la prestation <strong>restent sa propriété exclusive</strong>. Le client bénéficie d'un droit d'usage non exclusif pour les seuls besoins du projet livré.</p>

        <h3>6.3 Référence commerciale</h3>
        <p>Sauf demande contraire écrite du client, Elevora se réserve le droit de mentionner les prestations réalisées à titre de <strong>référence commerciale</strong> (portfolio, communication, presse).</p>
      </section>

      <section id="confidentialite" className="legal-section">
        <span className="legal-section-num">07</span>
        <h2>Confidentialité</h2>
        <p>Chacune des parties s'engage à conserver <strong>strictement confidentielles</strong> toutes les informations à caractère commercial, technique, stratégique ou personnel dont elle aurait connaissance dans le cadre de l'exécution du contrat.</p>
        <p>Cette obligation de confidentialité s'applique pendant toute la durée du contrat et persiste <strong>pendant 5 ans</strong> après son terme, à l'exception des informations entrées dans le domaine public sans manquement contractuel.</p>
      </section>

      <section id="responsabilite" className="legal-section">
        <span className="legal-section-num">08</span>
        <h2>Responsabilité</h2>
        <p>La responsabilité d'Elevora ne pourra être engagée que pour les <strong>dommages directs</strong> résultant d'une faute prouvée dans l'exécution de ses obligations. Sont expressément exclus de toute indemnisation les dommages indirects (perte de chiffre d'affaires, perte de clientèle, atteinte à l'image, etc.).</p>
        <p>En tout état de cause, la responsabilité cumulée d'Elevora au titre de l'exécution du contrat est <strong>plafonnée au montant total des sommes effectivement versées par le client</strong> au titre du contrat.</p>
        <p>Elevora ne saurait être tenue responsable des dommages résultant :</p>
        <ul>
          <li>d'un cas de <strong>force majeure</strong> au sens de l'article 1218 du Code civil ;</li>
          <li>d'une <strong>faute ou négligence du client</strong> ou d'un tiers ;</li>
          <li>d'un <strong>dysfonctionnement</strong> d'un service tiers utilisé par le client (hébergeur tiers, fournisseur, API).</li>
        </ul>
      </section>

      <section id="resiliation" className="legal-section">
        <span className="legal-section-num">09</span>
        <h2>Résiliation</h2>
        <h3>9.1 Résiliation pour manquement</h3>
        <p>En cas de <strong>manquement grave</strong> de l'une des parties à ses obligations, l'autre partie pourra résilier le contrat de plein droit, après mise en demeure restée sans effet pendant <strong>30 jours</strong>.</p>

        <h3>9.2 Conséquences</h3>
        <p>En cas de résiliation imputable au client, les sommes déjà versées restent <strong>définitivement acquises</strong> à Elevora à titre de dommages et intérêts. Les prestations en cours seront facturées au prorata des travaux réalisés.</p>
      </section>

      <section id="crm" className="legal-section">
        <span className="legal-section-num">10</span>
        <h2>Projet CRM, abonnement annuel et utilisateurs</h2>
        <h3>10.1 Offre</h3>
        <p>Le CRM est vendu sous la forme d'un <strong>projet CRM</strong>, réalisé sur devis, auquel s'ajoute un <strong>abonnement annuel</strong>. Le projet CRM (conception, développement et installation dédiée) est payé selon l'article 3. L'abonnement annuel couvre l'hébergement, la maintenance corrective et de sécurité, les sauvegardes et le support, dans les conditions du contrat CRM signé avec le client. Il est payable d'avance à chaque date anniversaire de la livraison validée.</p>

        <h3>10.2 Utilisateur</h3>
        <p>Est un <strong>utilisateur</strong> toute personne physique à qui le client a donné un profil de connexion personnel au CRM, quel que soit son rôle (administrateur, membre de l'équipe, agent commercial ou apporteur disposant d'un compte). Ne sont pas des utilisateurs les clients, prospects, contacts et candidats dont les fiches sont enregistrées dans le CRM, ni leurs propres clients lorsqu'ils consultent un espace client.</p>
        <p>Le nombre d'utilisateurs n'est pas plafonné et n'influe pas sur le prix, sauf stipulation expresse du devis. Chaque profil est personnel : le partage d'identifiants est interdit.</p>

        <h3>10.3 Contrat CRM</h3>
        <p>Pour chaque projet CRM, un contrat précise l'hébergement, la maintenance, le support, la protection des données personnelles (accord de sous-traitance) et la restitution des données. En cas de contradiction avec les présentes CGV, le contrat CRM prévaut pour le CRM.</p>
      </section>

      <section id="fin-abonnement" className="legal-section">
        <span className="legal-section-num">11</span>
        <h2>Fin de l'abonnement, remise des accès et continuité</h2>
        <h3>11.1 Remise des accès à l'arrêt de l'abonnement</h3>
        <p>Lorsque l'abonnement annuel n'est pas renouvelé, est résilié ou prend fin pour toute autre cause, Elevora remet au client, sur sa demande et au plus tard dans les <strong>[30] jours</strong> de la fin de l'abonnement :</p>
        <ul>
          <li>l'<strong>export complet de ses données</strong>, dans des formats ouverts ;</li>
          <li>le <strong>code source</strong> du CRM et la documentation de déploiement ;</li>
          <li>les <strong>accès d'administration</strong> : transfert du projet de base de données à l'organisation que le client désigne, identifiants de l'hébergement, clés et secrets de l'installation.</li>
        </ul>
        <p>À la remise, Elevora révoque ses propres accès et fait remplacer les clés et mots de passe qu'elle détenait, puis le confirme par écrit. Elle ne coupe le CRM qu'après la restitution des données. La remise est gratuite ; l'assistance à la migration vers un autre prestataire est facturée au tarif horaire en vigueur.</p>

        <h3>11.2 Ce que le client conserve</h3>
        <p>Sous réserve du paiement intégral du prix du projet CRM, le client conserve son droit d'utiliser, de modifier et de faire maintenir le CRM par le prestataire de son choix. À compter du transfert des accès, Elevora n'assure plus l'hébergement, la maintenance ni le support.</p>

        <h3>11.3 Cessation d'activité d'Elevora</h3>
        <p>En cas de cessation d'activité, de dissolution, de liquidation ou d'ouverture d'une procédure collective d'Elevora, le client doit pouvoir reprendre seul ou faire reprendre l'exploitation de son CRM. À cette fin, Elevora s'engage à :</p>
        <ul>
          <li>remettre au client, à la livraison puis à <strong>chaque date anniversaire</strong>, un <strong>dossier de continuité</strong> à jour : export complet, code source, documentation de déploiement, liste des services et des comptes utilisés ;</li>
          <li>[désigner un <strong>tiers dépositaire</strong> qui détient les accès d'administration et les remet au client dès la survenance de l'un des événements ci-dessus ;]</li>
          <li>informer sans délai les clients de la survenance de l'un de ces événements.</li>
        </ul>
      </section>

      <section id="litiges" className="legal-section">
        <span className="legal-section-num">12</span>
        <h2>Litiges, droit applicable et juridiction compétente</h2>
        <p>Les présentes CGV sont régies par le <strong>droit français</strong>.</p>
        <p>En cas de litige, les parties s'efforceront de rechercher une <strong>solution amiable</strong> dans un délai raisonnable. À défaut d'accord amiable, <strong>tout litige sera de la compétence exclusive du Tribunal de commerce de Nantes</strong>, nonobstant pluralité de défendeurs ou appel en garantie.</p>
        <div className="legal-info">
          <strong>Information précontractuelle</strong> — Conformément à l'article L. 441-1 du Code de commerce, les présentes CGV constituent le socle unique de la négociation commerciale avec les acheteurs professionnels. Tout client peut en obtenir communication sur simple demande.
        </div>
      </section>
    </LegalLayout>
  );
}
