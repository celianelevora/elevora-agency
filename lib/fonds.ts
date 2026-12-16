/**
 * MANIFESTE UNIQUE des fonds des pages nouvelles (espace produit et seuil), décision de Célian
 * du 16/12/2026 : aucune image n'est générée pour l'instant. Chaque fond existe sous son nom
 * définitif dans `public/fonds/`, en version PROVISOIRE (dégradés de la charte, fabriqués par
 * `scripts/fonds-provisoires.mjs`). Plus tard, ChatGPT fait la vraie image aux dimensions exactes
 * et la dépose SOUS LE MÊME NOM : rien d'autre à changer dans le code.
 *
 * Tout fond des pages nouvelles passe par ce fichier (variables CSS `--fond-<clé>`).
 * La liste pour ChatGPT (`docs/images-a-faire-par-chatgpt.md`) est écrite d'après lui par le script.
 *
 * Fichier SANS import et en TypeScript « effaçable » : il est aussi lu par `node` (script).
 *
 * ÉTAT AU 16/12/2026 (soir) : FONDS DE TRAVAIL. À la demande de Célian (« prépare quand même les fonds,
 * qu'on se donne une idée claire »), les dégradés provisoires sont remplacés par des compositions
 * faites avec sharp à partir des visuels du site d'origine (statues, colonnes, arches, amphore,
 * escalier, marbre) : `scripts/fonds-travail.mjs`, qui écrit la source de chaque fond. Les dégradés
 * sont gardés dans `docs/archives/fonds-provisoires-2026-12-16/`. Le principe ne change pas : ChatGPT
 * (ou Célian) dépose plus tard la vraie image sous le même nom, et aucun script ne l'écrase (marque
 * EXIF « elevora-fond-travail » ou « elevora-fond-provisoire » sur les fichiers remplaçables).
 */

/** Rectangle en fractions de l'image (0 à 1) : x et y depuis le coin haut gauche. */
export interface Zone {
  x: number;
  y: number;
  l: number;
  h: number;
}

export interface Fond {
  /** Identifiant : nom du fichier sans extension, variable CSS `--fond-<cle>`. */
  cle: string;
  /** Où le fond est posé (page et section). */
  usage: string;
  /** Scène claire (gris perle, halos bleu et framboise, marbre suggéré) ou sombre (nuit vers bleu nuit). */
  scene: 'claire' | 'sombre';
  ordinateur: { largeur: number; hauteur: number; poidsMaxKo: number };
  mobile: { largeur: number; hauteur: number; poidsMaxKo: number };
  /** Zone laissée libre pour le texte (aucun sujet, aucun contraste fort dedans). */
  zoneTexte: { ordinateur: Zone; mobile: Zone; consigne: string };
  /** Texte à donner à ChatGPT pour la vraie image. */
  prompt: string;
  /** Emplacement de `docs/images-a-generer-elevora-crm.md` repris ici, s'il y en a un. */
  reprend?: string;
}

/** Dossier public des fonds et suffixe de la version téléphone. */
export const DOSSIER_FONDS = '/fonds';
export const SUFFIXE_MOBILE = '-mobile';
/** Largeur sous laquelle la version téléphone est servie (même seuil que le menu burger). */
export const LARGEUR_MOBILE_MAX = 767;

/** Style commun, rappelé en tête de chaque prompt (celui du site, charte Elevora). */
export const STYLE_COMMUN =
  "Style du site elevora-agency.com (« Musée digital ») : statues antiques grecques en marbre blanc, marbre veiné, " +
  "lumière douce bleue (#2B6CC4) et rose framboise (#E8527E) en reflets irisés, grain photographique fin, beaucoup d'air. " +
  "Scènes claires : fond gris perle (#EAE9EE). Scènes sombres : nuit #0D0D1A vers bleu nuit #0D2B50. " +
  "Espace produit : la même matière, traversée de fragments d'interface abstraits (cartes, courbes, lignes de tableau) " +
  "sans aucun texte lisible. Jamais de noir pur, jamais de blanc pur en fond, aucune couleur hors du bleu, du framboise, " +
  "de la nuit et du gris. Aucun texte, aucun logo, aucune marque, aucun visage réel ni personne identifiable.";

/** En-tête d'une page claire du produit : mêmes formats et même zone de texte pour toutes. */
const ENTETE_PAGE: Pick<Fond, 'scene' | 'ordinateur' | 'mobile' | 'zoneTexte'> = {
  scene: 'claire',
  ordinateur: { largeur: 2560, hauteur: 1000, poidsMaxKo: 300 },
  mobile: { largeur: 1080, hauteur: 1400, poidsMaxKo: 200 },
  zoneTexte: {
    ordinateur: { x: 0, y: 0, l: 0.6, h: 1 },
    mobile: { x: 0, y: 0, l: 1, h: 0.72 },
    consigne: "Ordinateur : les 60 % de gauche restent presque unis. Téléphone : sujet en bas, pâle.",
  },
};
const RESTE_CLAIR = "Le reste : marbre gris perle très clair presque uni (#EAE9EE). Lumière de musée douce, grain fin.";

export const FONDS: readonly Fond[] = [
  {
    cle: 'produit-accueil-entete',
    usage: "Espace produit, page /elevora-crm : en-tête (titre, sous-titre, bouton d'essai).",
    scene: 'claire',
    ordinateur: { largeur: 2560, hauteur: 1280, poidsMaxKo: 350 },
    mobile: { largeur: 1080, hauteur: 1600, poidsMaxKo: 220 },
    zoneTexte: {
      ordinateur: { x: 0, y: 0, l: 0.58, h: 1 },
      mobile: { x: 0, y: 0, l: 1, h: 0.66 },
      consigne: "Ordinateur : les 58 % de gauche restent presque unis (grand titre sombre). Téléphone : les deux tiers du haut restent presque unis, le sujet est en bas.",
    },
    prompt:
      "Buste de statue grecque en marbre blanc, de trois quarts, tourné vers la gauche, placé dans le tiers droit de l'image et coupé " +
      "au niveau des épaules ; reflets irisés bleu et rose sur les cheveux et la joue ; quelques fragments d'interface très fins et " +
      "translucides (une carte, une courbe, deux lignes de tableau, sans texte lisible) traversent le marbre comme des éclats de verre. " +
      "Le reste de l'image : marbre gris perle très clair (#EAE9EE), presque uni, pour poser un grand titre sombre. Lumière douce " +
      "venant de la gauche, aucune ombre dure. Haut et bas fondus dans #EAE9EE sur 15 % de la hauteur. Éditorial, photographique, calme.",
    reprend: "1. En-tête (ancien fichier prévu : public/elevora-crm-entete.webp, 2560 x 1280)",
  },
  {
    cle: 'produit-fond-page',
    usage: "Espace produit, page /elevora-crm/tarifs : fond derrière les offres, le curseur, les cartes et le tableau.",
    scene: 'claire',
    ordinateur: { largeur: 1920, hauteur: 4000, poidsMaxKo: 450 },
    mobile: { largeur: 1080, hauteur: 3200, poidsMaxKo: 300 },
    zoneTexte: {
      ordinateur: { x: 0.06, y: 0.02, l: 0.88, h: 0.96 },
      mobile: { x: 0.04, y: 0.02, l: 0.92, h: 0.96 },
      consigne: "Des cartes claires et du texte sombre sont posés sur toute la largeur : contraste très faible partout.",
    },
    prompt:
      "Grande texture verticale de marbre blanc rosé, veines grises très fines, voiles de soie translucide qui ondulent en diagonale, " +
      "halos de lumière rose pâle à gauche et bleu lavande à droite ; colonnes antiques à peine visibles sur les bords, très pâles ; " +
      "par endroits, de fines lignes de grille d'interface presque invisibles. Couleur moyenne #EAE9EE, contraste très faible partout. " +
      "Le dernier quart du bas se fond progressivement en #EAE9EE uni.",
    reprend: "2. Fond de page (ancien fichier prévu : public/elevora-crm-fond.webp, 1920 x 4000)",
  },
  {
    cle: 'produit-questionnaire',
    usage: "Espace produit, page /elevora-crm/tarifs : section « Quelle offre pour moi ? ».",
    scene: 'claire',
    ordinateur: { largeur: 1800, hauteur: 1100, poidsMaxKo: 250 },
    mobile: { largeur: 1080, hauteur: 1350, poidsMaxKo: 180 },
    zoneTexte: {
      ordinateur: { x: 0, y: 0, l: 0.55, h: 1 },
      mobile: { x: 0, y: 0, l: 1, h: 0.7 },
      consigne: "Ordinateur : la moitié gauche reste presque unie (questions et réponses). Téléphone : le sujet est en bas, très pâle.",
    },
    prompt:
      "Statue grecque féminine en marbre blanc, en pied, la main droite levée comme pour indiquer un chemin, placée dans le quart droit " +
      "de l'image ; arche et colonne ionique pâles derrière ; deux ou trois cartes d'interface translucides, sans texte, flottent près " +
      "de sa main ; lumière lavande et rose douce. Toute la moitié gauche est un marbre gris perle très clair presque uni (#EAE9EE). " +
      "Bords de l'image fondus dans #EAE9EE.",
    reprend: "3. Questionnaire (ancien fichier prévu : public/elevora-crm-questionnaire.webp, 1800 x 1100)",
  },
  {
    cle: 'produit-fin',
    usage: "Espace produit, fin des pages /elevora-crm, /modules et /tarifs : « Prêt à essayer ? » et bouton d'essai.",
    scene: 'sombre',
    ordinateur: { largeur: 2400, hauteur: 900, poidsMaxKo: 300 },
    mobile: { largeur: 1080, hauteur: 1350, poidsMaxKo: 200 },
    zoneTexte: {
      ordinateur: { x: 0, y: 0, l: 0.55, h: 1 },
      mobile: { x: 0, y: 0, l: 1, h: 0.7 },
      consigne: "Ordinateur : la moitié gauche reste sombre et unie (titre clair, bouton framboise). Téléphone : sujet en bas.",
    },
    prompt:
      "Scène sombre bleu nuit (#0D0D1A vers #0D2B50), marbre sombre veiné très discret ; dans le tiers droit, une colonne antique et un " +
      "grand arc de lumière fine, où se dessinent quelques lignes d'interface lumineuses sans texte ; halo rose framboise (#C9266A) en bas " +
      "à droite et halo bleu (#2B6CC4) en haut. La moitié gauche reste sombre et unie. Un voile sombre sera posé par-dessus : l'image peut être riche.",
    reprend: "4. Fin de page (ancien fichier prévu : public/elevora-crm-fin.webp, 2400 x 900)",
  },
  {
    cle: 'produit-modules-entete',
    usage: "Espace produit, page /elevora-crm/modules : en-tête (titre et familles de modules).",
    scene: 'claire',
    ordinateur: { largeur: 2560, hauteur: 1000, poidsMaxKo: 300 },
    mobile: { largeur: 1080, hauteur: 1400, poidsMaxKo: 200 },
    zoneTexte: {
      ordinateur: { x: 0, y: 0, l: 0.6, h: 1 },
      mobile: { x: 0, y: 0, l: 1, h: 0.72 },
      consigne: "Ordinateur : les 60 % de gauche restent presque unis. Téléphone : sujet en bas, pâle.",
    },
    prompt:
      "Main de statue grecque en marbre blanc, posée comme sur un clavier invisible, dans le tiers droit de l'image ; autour d'elle, une " +
      "grille de petites tuiles d'interface translucides (des modules), sans texte, rangées avec précision, certaines éclairées en bleu, " +
      "une seule en framboise. Le reste : marbre gris perle très clair presque uni (#EAE9EE). Lumière de musée douce, grain fin.",
  },
  {
    cle: 'produit-tarifs-entete',
    usage: "Espace produit, page /elevora-crm/tarifs : en-tête (titre de la page des tarifs).",
    scene: 'claire',
    ordinateur: { largeur: 2560, hauteur: 1000, poidsMaxKo: 300 },
    mobile: { largeur: 1080, hauteur: 1400, poidsMaxKo: 200 },
    zoneTexte: {
      ordinateur: { x: 0, y: 0, l: 0.6, h: 1 },
      mobile: { x: 0, y: 0, l: 1, h: 0.72 },
      consigne: "Ordinateur : les 60 % de gauche restent presque unis. Téléphone : sujet en bas, pâle.",
    },
    prompt:
      "Balance antique en bronze clair et marbre blanc, très épurée, dans le tiers droit de l'image ; ses plateaux sont deux fines cartes " +
      "d'interface translucides, sans texte, en équilibre ; reflets bleu et rose sur le métal. Le reste : marbre gris perle très clair " +
      "presque uni (#EAE9EE). Calme, précis, lumineux. Aucun chiffre, aucun symbole monétaire.",
  },
  {
    cle: 'produit-metiers',
    usage: "Espace produit, page /elevora-crm : section sombre « les métiers servis ».",
    scene: 'sombre',
    ordinateur: { largeur: 2400, hauteur: 1400, poidsMaxKo: 320 },
    mobile: { largeur: 1080, hauteur: 1920, poidsMaxKo: 240 },
    zoneTexte: {
      ordinateur: { x: 0.04, y: 0.08, l: 0.92, h: 0.84 },
      mobile: { x: 0.04, y: 0.04, l: 0.92, h: 0.92 },
      consigne: "Une liste de métiers en texte clair est posée sur presque toute la surface : la lumière reste sur les bords.",
    },
    prompt:
      "Scène sombre de musée la nuit (#0D0D1A vers #0D2B50) : une galerie de socles en marbre sombre, chacun portant un petit objet de " +
      "métier stylisé en marbre (une truelle, une clé, un rabot, une feuille d'olivier, un trousseau, une tente, une cloche de service, " +
      "une balance, un panier, une roue), éclairés de côté par des halos bleus (#2B6CC4) et un seul halo framboise (#C9266A). Les objets " +
      "restent petits et sur les bords ; le centre est sombre et uni pour du texte clair.",
  },
  {
    cle: 'seuil-agence',
    usage: "Page d'aperçu /seuil : porte « L'agence » (le monde de la matière).",
    scene: 'sombre',
    ordinateur: { largeur: 1440, hauteur: 1800, poidsMaxKo: 280 },
    mobile: { largeur: 1080, hauteur: 1350, poidsMaxKo: 200 },
    zoneTexte: {
      ordinateur: { x: 0.08, y: 0.52, l: 0.84, h: 0.42 },
      mobile: { x: 0.06, y: 0.45, l: 0.88, h: 0.5 },
      consigne: "La moitié du bas reste sombre et unie (titre, phrase, bouton). Le sujet occupe le haut.",
    },
    prompt:
      "Statue grecque en marbre blanc, buste de face légèrement tourné, dans la moitié haute de l'image, éclairée comme dans un musée la " +
      "nuit : contre-jour bleu (#2B6CC4) d'un côté, rose framboise (#E8527E) de l'autre ; marbre veiné, poussière de lumière, grain fin. " +
      "Fond nuit #0D0D1A vers #0D2B50. La moitié basse est sombre et unie. Pure matière : aucune interface.",
  },
  {
    cle: 'seuil-produit',
    usage: "Page d'aperçu /seuil : porte « le produit » (le monde de l'interface).",
    scene: 'claire',
    ordinateur: { largeur: 1440, hauteur: 1800, poidsMaxKo: 280 },
    mobile: { largeur: 1080, hauteur: 1350, poidsMaxKo: 200 },
    zoneTexte: {
      ordinateur: { x: 0.08, y: 0.52, l: 0.84, h: 0.42 },
      mobile: { x: 0.06, y: 0.45, l: 0.88, h: 0.5 },
      consigne: "La moitié du bas reste gris perle presque uni (titre sombre, phrase, bouton). Le sujet occupe le haut.",
    },
    prompt:
      "La même statue grecque que la porte « L'agence », même cadrage, mais en lumière du jour sur fond gris perle (#EAE9EE) : son marbre " +
      "est traversé et partiellement remplacé par des fragments d'interface nets et translucides (cartes, calendrier, courbe, lignes de " +
      "facture), sans aucun texte lisible ; reflets bleus, un seul accent framboise. La moitié basse est gris perle presque uni.",
  },
  // Pages par métier et page Sécurité (16/12/2026). Ajoutés EN FIN de liste : les provisoires précédents ne changent pas.
  {
    cle: 'produit-metiers-entete',
    usage: 'Espace produit, page /elevora-crm/metiers : en-tête (titre de la liste des métiers).',
    ...ENTETE_PAGE,
    prompt:
      "Trois mains de statues grecques en marbre blanc, dans le tiers droit de l'image, tenant chacune un objet de métier en marbre " +
      "(une truelle, une clé, un rameau d'olivier), reliées par de fines lignes d'interface translucides, sans texte ; reflets bleus, " +
      "un seul accent framboise. " + RESTE_CLAIR,
  },
  {
    cle: 'produit-metier-batiment',
    usage: 'Espace produit, page /elevora-crm/metiers/batiment : en-tête.',
    ...ENTETE_PAGE,
    prompt:
      "Chapiteau antique en marbre blanc posé sur des blocs taillés, avec un fil à plomb et une truelle en marbre, dans le tiers droit " +
      "de l'image ; des cotes et un plan d'interface très fins, sans texte ni chiffre, s'y superposent ; reflets bleus, un seul accent " +
      "framboise. " + RESTE_CLAIR,
  },
  {
    cle: 'produit-metier-entretien',
    usage: 'Espace produit, page /elevora-crm/metiers/entretien : en-tête.',
    ...ENTETE_PAGE,
    prompt:
      "Buste de statue grecque couronné de feuilles, entouré de branches de laurier et d'olivier, dans le tiers droit de l'image ; un " +
      "cercle de fines cartes d'interface sans texte évoque les saisons ; reflets bleus, un seul accent framboise. " + RESTE_CLAIR,
  },
  {
    cle: 'produit-metier-immobilier',
    usage: 'Espace produit, page /elevora-crm/metiers/immobilier : en-tête.',
    ...ENTETE_PAGE,
    prompt:
      "Façade de temple grec en modèle réduit, en marbre blanc, et une grande clé antique, dans le tiers droit de l'image ; des fiches " +
      "d'interface translucides sans texte flottent devant les colonnes ; reflets bleus, un seul accent framboise. " + RESTE_CLAIR,
  },
  {
    cle: 'produit-metier-camping-hebergement',
    usage: 'Espace produit, page /elevora-crm/metiers/camping-hebergement : en-tête.',
    ...ENTETE_PAGE,
    prompt:
      "Statue grecque voyageuse, drapée, près d'un pin parasol et d'une arche claire, dans le tiers droit de l'image ; une grille de " +
      "calendrier translucide, sans texte ni chiffre, traverse le marbre ; reflets bleus, un seul accent framboise. " + RESTE_CLAIR,
  },
  {
    cle: 'produit-metier-traiteur-reception',
    usage: 'Espace produit, page /elevora-crm/metiers/traiteur-reception : en-tête.',
    ...ENTETE_PAGE,
    prompt:
      "Amphore, coupe et grappe de raisin en marbre blanc, disposées comme une table de réception antique, dans le tiers droit de " +
      "l'image ; quelques cartes d'interface fines et translucides, sans texte, autour ; reflets bleus, un seul accent framboise. " +
      RESTE_CLAIR,
  },
  {
    cle: 'produit-metier-dossiers-juridique',
    usage: 'Espace produit, page /elevora-crm/metiers/dossiers-juridique : en-tête.',
    ...ENTETE_PAGE,
    prompt:
      "Rouleaux et tablettes antiques en marbre blanc près d'une balance, dans le tiers droit de l'image ; des feuillets d'interface " +
      "translucides sans texte se rangent en pile nette ; reflets bleus, un seul accent framboise. " + RESTE_CLAIR,
  },
  {
    cle: 'produit-metier-commerce',
    usage: 'Espace produit, page /elevora-crm/metiers/commerce : en-tête.',
    ...ENTETE_PAGE,
    prompt:
      "Panier et jarres en marbre blanc sur un comptoir antique, dans le tiers droit de l'image ; des cartes d'interface translucides " +
      "sans texte ni prix s'alignent au-dessus ; reflets bleus, un seul accent framboise. " + RESTE_CLAIR,
  },
  {
    cle: 'produit-securite-entete',
    usage: 'Espace produit, page /elevora-crm/securite : en-tête.',
    ...ENTETE_PAGE,
    prompt:
      "Statue grecque d'Athéna casquée, de trois quarts, tenant un bouclier rond en marbre blanc, dans le tiers droit de l'image ; des " +
      "anneaux d'interface fins et translucides, sans texte, entourent le bouclier ; aucun cadenas, aucun logo ; reflets bleus, un seul " +
      "accent framboise. " + RESTE_CLAIR,
  },
];

/**
 * LE SEUIL et LE PASSAGE (motion design du 16/12/2026). Tant que les fonds « seuil-agence » et
 * « seuil-produit » ci-dessus sont provisoires (dégradés), la statue de l'ouverture de l'accueil
 * (dernière image de sa séquence) sert aux deux moitiés du seuil et au rideau de matière du passage :
 * une même statue, coupée en deux. Quand ChatGPT a déposé les vraies images sous ces deux noms,
 * passer SEUIL_IMAGES_DEFINITIVES à true : la moitié « matière » prend seuil-agence et la moitié
 * « interface » prend seuil-produit (les fragments d'interface dessinés en HTML restent par-dessus).
 */
export const SEUIL_IMAGES_DEFINITIVES = false;
export const STATUE_SEUIL = { src: '/scrub-frames/f_122.webp', largeur: 1916, hauteur: 1080 };

/** Adresse publique d'un fond. */
export function fondUrl(cle: string, format: 'ordinateur' | 'mobile' = 'ordinateur'): string {
  return `${DOSSIER_FONDS}/${cle}${format === 'mobile' ? SUFFIXE_MOBILE : ''}.webp`;
}

/**
 * Variables CSS de tous les fonds (`--fond-<cle>: url(…)`), version téléphone sous 768 px.
 * Injectées une fois par la mise en page de l'espace produit et par le seuil.
 */
export function fondsCssVariables(): string {
  const desk = FONDS.map((f) => `--fond-${f.cle}: url('${fondUrl(f.cle)}');`).join(' ');
  const mob = FONDS.map((f) => `--fond-${f.cle}: url('${fondUrl(f.cle, 'mobile')}');`).join(' ');
  return `:root { ${desk} }\n@media (max-width: ${LARGEUR_MOBILE_MAX}px) { :root { ${mob} } }`;
}
