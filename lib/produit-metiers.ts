/**
 * Pages Métiers (refonte du 23/12/2026, direction : « le papier de votre journée »).
 * - reperes : ce qui est écrit sur le papier du métier (components/produit/metiers/Papiers.tsx, même numéro) et le module
 *   qui le reprendra. La disponibilité n'est JAMAIS écrite ici : elle se lit dans le catalogue.
 * - ecran : le même logiciel avec les mots du métier. Entreprises et clients inventés, montants en centimes hors taxes.
 * - deja : ce que font les modules généraux pour ce métier. La page n'affiche que ceux qui sont disponibles ; les phrases
 *   reprennent les fonctions du catalogue, sans rien y ajouter.
 */
import { selonOuverture } from './elevora-crm/ouverture';

export interface Repere { codes: string[]; titre: string; texte: string }
export interface EcranDuMetier {
  societe: string; personne: string; initiales: string; client: string; objet: string;
  lignes: { texte: string; detail: string; cents: number }[];
  semaine: { jour: string; heure: string; quoi: string; qui: string }[];
}
export interface DonneesMetier { papier: string; reperes: Repere[]; ecran: EcranDuMetier; deja: { code: string; texte: string }[] }

export const PAGE_METIERS = {
  papiersLabel: 'Les métiers, chacun avec son papier',
  memeDebut: 'Le même logiciel, ',
  memeFin: 'avec vos mots',
  memeTexte: selonOuverture('Clients, agenda, devis et factures servent à tous les métiers, dès aujourd’hui. Choisissez le vôtre : l’écran change de vocabulaire, pas de principe.', 'Clients, agenda, devis et factures serviront à tous les métiers, dès l’ouverture. Choisissez le vôtre : l’écran change de vocabulaire, pas de principe.'),
  memeChoix: 'Votre métier',
  exemple: 'Exemples : entreprises, clients et montants inventés.',
  papierExemple: 'Document d’exemple, noms et montants inventés.',
  repereSurPapier: 'Repère {n} sur le papier',
  aujourdhuiDebut: 'Dès ',
  aujourdhuiFin: selonOuverture('aujourd’hui', 'l’ouverture'),
  aujourdhuiTexte: selonOuverture('Ces modules servent à tous les métiers. Ils sont disponibles maintenant.', 'Ces modules servent à tous les métiers. Ils seront disponibles à l’ouverture.'),
  devis: 'Nouveau devis',
  pour: 'Pour',
  totalHt: 'Total HT',
  semaine: 'Cette semaine',
  famille: 'Comptabilité',
  modulesTexte: 'Ouvrez une ligne pour voir ce que fera le module.',
  modulesTexteDispo: 'Ouvrez une ligne pour voir ce que fait le module.',
} as const;

export const DONNEES_METIERS: Record<string, DonneesMetier> = {
  'batiment': {
    papier: 'Fiche de chantier',
    reperes: [
      { codes: ['BA1'], titre: 'L’avancement, lot par lot', texte: 'La charpente est finie, la couverture commence. Chaque lot a son avancement, avec les photos du jour.' },
      { codes: ['BA6'], titre: 'La pluie de mardi', texte: 'Un jour d’arrêt se note. Le planning se décale et le message au client est prêt à partir.' },
      { codes: ['BA2'], titre: 'La situation du mois', texte: 'Ce qui est fait se facture, l’acompte se déduit au prorata. Plus de calcul à la main le dimanche soir.' },
      { codes: ['BA7'], titre: 'La retenue de garantie', texte: 'Elle est suivie jusqu’à sa date de libération, avec une relance le moment venu.' },
    ],
    ecran: {
      societe: 'Maçonnerie Tréval', personne: 'Yann Tréval', initiales: 'YT', client: 'Mme Courtil', objet: 'Extension de 32 m²',
      lignes: [
        { texte: 'Fondations et dalle', detail: 'Terrassement, ferraillage, coulage', cents: 864000 },
        { texte: 'Élévation des murs', detail: '58 m², enduit compris', cents: 1131000 },
        { texte: 'Évacuation des gravats', detail: 'Deux bennes', cents: 92000 },
      ],
      semaine: [
        { jour: 'Lun.', heure: '8 h', quoi: 'Coulage de la dalle', qui: 'Chantier Courtil' },
        { jour: 'Mer.', heure: '14 h', quoi: 'Visite de chiffrage', qui: 'M. Abelard' },
        { jour: 'Ven.', heure: '11 h', quoi: 'Réunion de chantier', qui: 'Chantier Courtil' },
      ],
    },
    deja: [
      { code: 'IA1', texte: 'Décrivez les travaux, l’IA propose les lignes. Vous relisez avant tout envoi.' },
      { code: 'V4', texte: 'Le client signe le devis en ligne, vous voyez quand il l’ouvre.' },
      { code: 'F1', texte: 'Acomptes, soldes et avoirs, avec les relances de paiement.' },
      { code: 'F4', texte: 'Le ticket du négoce rejoint la dépense, avec sa TVA récupérable.' },
    ],
  },
  'entretien': {
    papier: 'Carnet de passages',
    reperes: [
      { codes: ['EN1'], titre: 'Chaque prestation à sa saison', texte: 'La tonte revient au printemps, le ramassage à l’automne. Le calendrier suit la fréquence du contrat.' },
      { codes: ['EN2'], titre: 'La note laissée après le passage', texte: 'Le client reçoit le compte rendu. Une haie à reprendre devient une proposition de travaux.' },
      { codes: ['EN4'], titre: 'Le prix de l’an prochain', texte: 'Le nouveau prix se calcule avec votre indice et votre taux, et le message au client se prépare.' },
      { codes: ['EN3'], titre: 'L’attestation de fin d’année', texte: 'Les sommes payées par chaque client sont réunies pour les services à la personne.' },
    ],
    ecran: {
      societe: 'Les Jardins d’Orsenne', personne: 'Inès Marbeuf', initiales: 'IM', client: 'M. Delcroze', objet: 'Entretien du jardin, année 2027',
      lignes: [
        { texte: 'Tonte et bordures', detail: '14 passages, de mars à octobre', cents: 98000 },
        { texte: 'Taille des haies', detail: 'Deux fois dans l’année, 40 m', cents: 52000 },
        { texte: 'Ramassage des feuilles', detail: 'Trois passages en automne', cents: 27000 },
      ],
      semaine: [
        { jour: 'Lun.', heure: '9 h', quoi: 'Taille d’hiver', qui: 'M. Delcroze' },
        { jour: 'Mar.', heure: '14 h', quoi: 'Premier rendez-vous', qui: 'Résidence Alméria' },
        { jour: 'Jeu.', heure: '8 h 30', quoi: 'Élagage', qui: 'Mme Sorlin' },
      ],
    },
    deja: [
      { code: 'F2', texte: 'La facture mensuelle d’un contrat part à la date prévue.' },
      { code: 'V3', texte: 'Vos clients choisissent un créneau libre, un rappel part avant la visite.' },
      { code: 'F1', texte: 'Devis et factures à vos couleurs, numérotés, relancés.' },
      { code: 'IA3', texte: 'Entre deux jardins, dictez votre note au lieu de la taper.' },
    ],
  },
  'immobilier': {
    papier: 'Registre des mandats',
    reperes: [
      { codes: ['IM6'], titre: 'Un numéro, jamais de trou', texte: 'Le registre se numérote en continu et s’exporte.' },
      { codes: ['IM7'], titre: 'Le prix barré', texte: 'Chaque baisse laisse une trace, avec son avenant et l’écart jusqu’au prix de vente.' },
      { codes: ['IM4', 'IM2'], titre: 'Les visites de samedi', texte: 'Les acquéreurs dont la recherche correspond, un créneau proposé, un bon de visite et un compte rendu.' },
      { codes: ['IM5'], titre: 'Le compromis du 12', texte: 'Offre, compromis, conditions, acte : un rappel arrive avant chaque échéance.' },
    ],
    ecran: {
      societe: 'Agence Vauclair', personne: 'Hugo Castaing', initiales: 'HC', client: 'M. et Mme Lestrade', objet: 'Prestations de mise en vente',
      lignes: [
        { texte: 'Reportage photo', detail: 'Maison de 118 m², extérieurs compris', cents: 29000 },
        { texte: 'Plan à l’échelle', detail: 'Deux niveaux', cents: 18000 },
        { texte: 'Visite filmée', detail: 'Montage compris', cents: 34000 },
      ],
      semaine: [
        { jour: 'Mar.', heure: '10 h', quoi: 'Estimation', qui: 'M. et Mme Lestrade' },
        { jour: 'Jeu.', heure: '17 h 30', quoi: 'Point vendeur', qui: 'Mme Aubanel' },
        { jour: 'Sam.', heure: '11 h', quoi: 'Visite', qui: 'Appartement, rue des Tilleuls' },
      ],
    },
    deja: [
      { code: 'V1', texte: 'Vendeurs et acquéreurs avancent dans un pipeline, avec vos propres étapes.' },
      { code: 'V2', texte: 'La demande laissée sur votre site devient une fiche, et vous êtes prévenu.' },
      { code: 'V3', texte: 'Un vendeur réserve seul son rendez-vous d’estimation.' },
      { code: 'P2', texte: 'Chaque affaire compte selon sa probabilité : vous voyez ce qui devrait rentrer.' },
    ],
  },
  'camping-hebergement': {
    papier: 'Planning des emplacements',
    reperes: [
      { codes: ['CA1'], titre: 'Le tableau du bureau d’accueil', texte: 'Tout le parc sur un calendrier : option, confirmation, arrivée, départ.' },
      { codes: ['CA3'], titre: '« Solde à recevoir »', texte: 'Acompte à la confirmation, solde avant l’arrivée, avec les relances.' },
      { codes: ['CA5'], titre: 'Le ménage entre deux séjours', texte: 'Les départs du jour deviennent une liste de ménage, arrivées en tête.' },
      { codes: ['CA4', 'CA2'], titre: 'Les nuitées, à la saison près', texte: 'Le tarif suit la date, et la taxe de séjour se regroupe chaque mois pour la déclaration.' },
    ],
    ecran: {
      societe: 'Camping des Ormeraies', personne: 'Lucie Fontanel', initiales: 'LF', client: 'Club de marche Le Sentier', objet: 'Séjour de groupe, 3 nuits',
      lignes: [
        { texte: 'Quatre mobil-homes', detail: '3 nuits, 22 personnes', cents: 118800 },
        { texte: 'Location de draps', detail: '22 parures', cents: 19800 },
        { texte: 'Salle commune', detail: 'Deux soirées', cents: 16000 },
      ],
      semaine: [
        { jour: 'Mar.', heure: '10 h', quoi: 'Visite du site', qui: 'Club Le Sentier' },
        { jour: 'Mer.', heure: '9 h', quoi: 'Rendez-vous paysagiste', qui: 'Allée des Pins' },
        { jour: 'Ven.', heure: '15 h', quoi: 'Appel de confirmation', qui: 'Famille Oberlin' },
      ],
    },
    deja: [
      { code: 'V2', texte: 'La demande de séjour laissée sur votre site devient une fiche client.' },
      { code: 'F1', texte: 'Un devis de groupe, puis l’acompte et le solde, facturés sans ressaisie.' },
      { code: 'F4', texte: 'Chaque achat de la saison garde son justificatif.' },
      { code: 'P1', texte: 'Facturé, encaissé, impayé : trois chiffres à jour.' },
    ],
  },
  'traiteur-reception': {
    papier: 'Fiche de réception',
    reperes: [
      { codes: ['RE1'], titre: 'Une date, un lieu, un état', texte: 'Sous option ou confirmé, chaque événement a sa fiche pour l’équipe.' },
      { codes: ['RE2', 'RE5'], titre: '120 invités, puis 134', texte: 'Le devis se calcule par invité, puis s’ajuste au nombre définitif, avant la date limite.' },
      { codes: ['RE6'], titre: 'Les allergies à ne pas oublier', texte: 'Les contraintes de chaque événement sont notées, et la cuisine les retrouve dans ses alertes.' },
      { codes: ['RE7', 'RE4'], titre: 'Combien produire, avec qui', texte: 'Les quantités par plat et le nombre de serveurs partent du nombre d’invités.' },
    ],
    ecran: {
      societe: 'Maison Cardelle', personne: 'Élodie Cardelle', initiales: 'EC', client: 'Sarah et Thomas', objet: 'Mariage du 19 juin, 120 invités',
      lignes: [
        { texte: 'Vin d’honneur', detail: '8 pièces par invité', cents: 216000 },
        { texte: 'Dîner servi à table', detail: 'Menu Verger, 120 couverts', cents: 696000 },
        { texte: 'Service et mise en place', detail: 'Huit personnes, jusqu’à 1 h', cents: 224000 },
      ],
      semaine: [
        { jour: 'Mar.', heure: '18 h', quoi: 'Dégustation', qui: 'Sarah et Thomas' },
        { jour: 'Jeu.', heure: '10 h', quoi: 'Repérage du lieu', qui: 'Domaine de Vaussière' },
        { jour: 'Ven.', heure: '9 h', quoi: 'Point fournisseurs', qui: 'Maison Cardelle' },
      ],
    },
    deja: [
      { code: 'V3', texte: 'Les futurs mariés réservent leur dégustation en ligne.' },
      { code: 'IA1', texte: 'Décrivez la réception, l’IA propose les lignes du devis. Vous relisez.' },
      { code: 'V4', texte: 'Le devis se signe en ligne, avec sa preuve à télécharger.' },
      { code: 'F1', texte: 'Acompte, solde, avoir : chaque facture garde sa numérotation.' },
    ],
  },
  'dossiers-juridique': {
    papier: 'Chemise de dossier',
    reperes: [
      { codes: ['JU1'], titre: 'La pièce qui manque', texte: 'Pièces, échéances et référent sont dans le dossier, avec un rappel avant chaque date.' },
      { codes: ['JU2'], titre: 'Vingt minutes au téléphone', texte: 'Le temps noté est chiffré, à reporter sur la facture : au forfait, au temps passé ou au résultat.' },
      { codes: ['JU3'], titre: 'Le tampon « confidentiel »', texte: 'L’accès se règle dossier par dossier, et chaque consultation est journalisée.' },
      { codes: ['JU4'], titre: 'Le nom de la partie adverse', texte: 'Avant d’accepter un dossier, une recherche dans tous les autres.' },
    ],
    ecran: {
      societe: 'Cabinet Verlhac', personne: 'Claire Verlhac', initiales: 'CV', client: 'SARL Ormont', objet: 'Bail commercial, relecture et négociation',
      lignes: [
        { texte: 'Analyse du bail', detail: 'Forfait, note de synthèse comprise', cents: 90000 },
        { texte: 'Négociation avec le bailleur', detail: 'Six heures', cents: 132000 },
        { texte: 'Rédaction de l’avenant', detail: 'Deux versions', cents: 45000 },
      ],
      semaine: [
        { jour: 'Lun.', heure: '14 h', quoi: 'Premier rendez-vous', qui: 'Mme Perrault' },
        { jour: 'Mer.', heure: '11 h', quoi: 'Point de dossier', qui: 'SARL Ormont' },
        { jour: 'Jeu.', heure: '16 h', quoi: 'Relecture', qui: 'Avenant Ormont' },
      ],
    },
    deja: [
      { code: 'V3', texte: 'Un premier rendez-vous se prend en ligne, avec un rappel.' },
      { code: 'V4', texte: 'La proposition d’honoraires est signée en ligne, puis figée.' },
      { code: 'F2', texte: 'L’abonnement mensuel d’un client se facture tout seul.' },
      { code: 'O8', texte: 'Le journal des connexions se consulte, et les sessions ouvertes se limitent par membre.' },
    ],
  },
  'commerce': {
    papier: 'Carnet de commandes',
    reperes: [
      { codes: ['CO1'], titre: 'Prise, prête, retirée', texte: 'La commande suit son état, avec un bon de commande et un bon de retrait.' },
      { codes: ['CO3'], titre: 'Le gâteau sur mesure', texte: 'Un délai de préparation, un acompte, et la commande fournisseur liée.' },
      { codes: ['CO2'], titre: 'Samedi, 11 h', texte: 'Les retraits se répartissent selon votre capacité. Si c’est plein, un créneau voisin est proposé.' },
      { codes: ['CO6'], titre: '« Reste 3 »', texte: 'Entrées et sorties par article, et une alerte quand il faut recommander.' },
    ],
    ecran: {
      societe: 'Pâtisserie Astrée', personne: 'Malo Guéret', initiales: 'MG', client: 'Mairie de Vallombre', objet: 'Buffet sucré du 6 février',
      lignes: [
        { texte: 'Pièces à partager', detail: 'Douze entremets, trois parfums', cents: 42000 },
        { texte: 'Mignardises', detail: '180 pièces', cents: 27000 },
        { texte: 'Livraison et installation', detail: 'Avant 17 h', cents: 6000 },
      ],
      semaine: [
        { jour: 'Mar.', heure: '9 h 30', quoi: 'Rendez-vous dégustation', qui: 'Mairie de Vallombre' },
        { jour: 'Jeu.', heure: '15 h', quoi: 'Représentant farine', qui: 'Moulin d’Escale' },
        { jour: 'Sam.', heure: '8 h', quoi: 'Gâteau des Lemoine', qui: 'À remettre à 11 h' },
      ],
    },
    deja: [
      { code: 'V2', texte: 'La demande d’un buffet arrive depuis votre site et prévient la bonne personne.' },
      { code: 'F1', texte: 'Devis, acompte et facture pour vos clients professionnels.' },
      { code: 'F4', texte: 'Farine, fleurs, emballages : chaque dépense garde son justificatif.' },
      { code: 'IA5', texte: 'Demandez « Qui n’a pas payé ? », Bulle répond à partir de vos données.' },
    ],
  },
};
