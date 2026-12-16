/**
 * Textes NOUVEAUX de l'espace produit et du seuil (16/12/2026), écrits par Claude faute de texte
 * validé dans le livret v2 : TOUS « À VALIDER PAR CÉLIAN » avant publication. Les textes validés
 * du livret restent dans lib/elevora-crm/copy.ts et sont recopiés tels quels.
 * Aucun prix, aucun pourcentage de remise, aucun plafond ici : ils viennent du serveur.
 * Les nombres de modules sont COMPTÉS dans l'instantané du catalogue (lib/modules-produit.ts).
 */
import { DUREE_ESSAI_JOURS, NOM_PRODUIT } from './produit';

/** Remplit `{clé}` dans un texte. */
export function remplir(texte: string, valeurs: Record<string, string | number>): string {
  return texte.replace(/\{(\w+)\}/g, (m, k: string) => (k in valeurs ? String(valeurs[k]) : m));
}

export const ENTETE_PRODUIT = {
  liens: { presentation: 'Présentation', modules: 'Modules', tarifs: 'Tarifs', questions: 'Questions' },
  essai: 'Essayer gratuitement', // consigne du 15/12, § 3.3 : appel à l'action du produit
};

export const ACCUEIL = {
  capturesIntitule: 'Démonstration',
  capturesTitre: `${NOM_PRODUIT}, écran par écran`,
  capturesTexte: 'Les quatre écrans que vous ouvrirez le plus souvent.',
  modulesIntitule: 'Modules',
  modulesTitre: 'Commencez simple, ajoutez des modules',
  modulesTexte: 'Ajoutez seulement ce dont votre activité a besoin, module par module. Ceux qui sont en préparation sont marqués comme tels.',
  modulesChiffres: { enVente: 'modules disponibles', bientot: 'en préparation', familles: 'familles' },
  modulesBouton: 'Voir les modules',
  metiersIntitule: 'Métiers',
  metiersLien: 'Voir les modules par métier',
  prixAvant: 'Dès ', // suivi du prix d'entrée lu sur le serveur (texte du livret 2.1 : « dès … par mois »)
  prixApres: ' par mois.',
};

export const TARIFS = {
  seoTitre: `Tarifs ${NOM_PRODUIT} : offres, modules à la carte et essai gratuit`,
  seoDescription: `Les offres de ${NOM_PRODUIT} pour indépendants et entreprises, la composition module par module et l’essai gratuit de ${DUREE_ESSAI_JOURS} jours avec carte bancaire, sans débit.`,
  intitule: 'Tarifs',
  titreDebut: 'Offres et ',
  titreFin: 'tarifs',
  intro: 'Réglez le volume de devis par IA, comparez les offres et, si vous le souhaitez, composez vos modules un par un.',
  questionsAvant: 'Une question sur les prix, l’essai ou la résiliation ? ',
  questionsLien: 'Voir les questions fréquentes',
};

export const MODULES_PAGE = {
  seoTitre: `Modules ${NOM_PRODUIT} : ventes, comptabilité, pilotage, IA et métiers`,
  seoDescription: '{total} modules en {familles} familles, présentés un par un : ce que fait chaque module, ceux qui sont disponibles aujourd’hui et ceux qui arrivent.',
  intitule: 'Modules',
  titreDebut: 'Les modules, ',
  titreFin: 'famille par famille',
  intro: '{total} modules en {familles} familles. {enVente} sont disponibles aujourd’hui ; les autres sont en préparation et marqués « Bientôt disponible ».',
  prixAvant: 'Les prix sont sur la ',
  prixLien: 'page Tarifs',
  prixApres: '.',
  sommaire: 'Familles de modules',
  compte: '{n} modules',
  compteUn: '1 module',
  disponible: 'Disponible',
  bientot: 'Bientôt disponible',
  detail: 'Détail et vidéo',
  requiert: 'À prendre avec : ',
};

export const SEUIL = {
  seoTitre: 'Elevora : l’agence ou le produit',
  titre: 'Dans quel univers entrez-vous ?',
  agence: {
    intitule: 'Sur mesure',
    titre: 'L’agence',
    phrase: 'Vous voulez un site, un outil sur mesure ou une application.',
    bouton: 'Entrer dans l’agence',
  },
  produit: {
    intitule: 'En abonnement',
    titre: NOM_PRODUIT,
    phrase: 'Vous voulez gérer votre activité dès aujourd’hui.',
    // bouton : texte du livret 2.2 (« Découvrir {NOM_PRODUIT} »), repris de copy.ts
  },
  dernier: 'Votre dernier choix',
};

export const PIED_PRODUIT = {
  versAgence: 'L’agence Elevora',
};
