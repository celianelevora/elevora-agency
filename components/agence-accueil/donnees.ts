import { DUREE_ESSAI_JOURS, NOM_PRODUIT, QUE_NOM_PRODUIT } from '@/lib/produit';
import { selonOuverture } from '@/lib/elevora-crm/ouverture';

/** Un nombre ne se sépare jamais de son unité en fin de ligne. */
const lier = (t: string) => t.replace(/(\d) (?=\d{3}\b|%|€|jours\b|semaines\b)/g, '$1\u00a0').replace(/€ HT/g, '€\u00a0HT');

/** Les questions de l'accueil : la page les affiche et les donne aux moteurs de recherche, mot pour mot. */
export const QUESTIONS = [
  {
    question: 'Combien de temps faut-il pour créer mon site ?',
    answer:
      'Comptez 2 à 4 semaines pour une landing, 4 à 8 semaines pour un site vitrine complet, et 6 à 12 semaines pour un outil de gestion sur mesure. Tout dépend du nombre de pages, des fonctionnalités et de votre réactivité sur les retours. On vous donne un planning précis dès le démarrage.',
  },
  {
    question: 'Est-ce que je pourrai modifier mon site moi-même ?',
    answer:
      'Oui. On vous livre un site que vous pouvez gérer en autonomie, et on vous forme à son utilisation. Pour les modifications plus techniques, on reste disponibles via un accompagnement à la demande, sans engagement.',
  },
  {
    question: 'Combien coûte un CRM/ERP sur mesure ?',
    answer:
      `À partir de 5 000 € HT, après un audit de votre besoin. Le sur-mesure n’est pas toujours nécessaire : si ${NOM_PRODUIT}, notre logiciel en abonnement${selonOuverture(', vous suffit', ' (ouverture prochaine), couvre votre besoin')}, on vous le dit avant tout devis.`,
  },
  {
    question: `Qu’est-ce ${QUE_NOM_PRODUIT} ?`,
    answer: `${NOM_PRODUIT} réunit le suivi de vos clients, vos devis, vos factures et vos relances de paiement. ${selonOuverture('Le premier mois est offert', 'Ouverture prochaine : le premier mois sera offert')} : ${DUREE_ESSAI_JOURS} jours, sans carte bancaire.`,
  },
  {
    question: 'Combien coûte un site avec Elevora ?',
    answer:
      'Nos sites démarrent à 500 € HT pour une landing page, 625 € HT pour un site vitrine et 1 700 € HT pour une boutique en ligne. Les applications sur mesure font l’objet d’un devis. Le tarif final dépend du périmètre : on le cadre ensemble, sans coût caché.',
  },
  {
    question: 'Proposez-vous un paiement en plusieurs fois ?',
    answer:
      'Oui. Par défaut, 30 % à la signature du devis et le solde à la livraison\u00a0; le devis peut prévoir un autre échéancier. Pour un site, aucun abonnement imposé.',
  },
  {
    question: 'Que se passe-t-il après la mise en ligne ?',
    answer:
      'On ne disparaît pas une fois le site livré : suivi gratuit pendant 30 jours pour les ajustements et corrections, puis maintenance ou évolutions à la demande, sans engagement.',
  },
  {
    question: 'Travaillez-vous avec des entreprises hors de Nantes ?',
    answer:
      'Bien sûr. On est basés à Nantes mais on accompagne des indépendants et PME partout en France. Tout se gère à distance, avec des points réguliers en visio.',
  },
].map((q) => ({ ...q, answer: lier(q.answer) }));
