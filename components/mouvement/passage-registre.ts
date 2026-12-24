/**
 * Petit registre partagé entre la transition de passage (PassageUnivers) et le seuil.
 * Le seuil, tant qu'il est affiché, déclare un « prélude » : le geste qu'il joue lui-même quand on
 * choisit une porte (la coupe qui balaie l'écran). Le passage attend la fin du prélude, puis pose son
 * rideau déjà fermé et change de page : aucun raccord visible.
 */
export type Univers = 'agence' | 'produit';
export type Prelude = (vers: Univers) => Promise<void>;

/** Clé du stockage local : dernier univers choisi (préférence technique, aucun traceur). */
export const CLE_UNIVERS = 'elevora-univers';

let prelude: Prelude | null = null;

export function definirPrelude(p: Prelude): () => void {
  prelude = p;
  return () => {
    if (prelude === p) prelude = null;
  };
}

export function obtenirPrelude(): Prelude | null {
  return prelude;
}

/** Univers d'une adresse : l'espace produit vit sous /elevora-crm, tout le reste est l'agence. */
export function universDe(chemin: string): Univers | 'seuil' {
  if (chemin === '/seuil' || chemin.startsWith('/seuil/')) return 'seuil';
  return chemin === '/elevora-crm' || chemin.startsWith('/elevora-crm/') ? 'produit' : 'agence';
}

/** Les deux accueils partagent la même scène (components/accueil/CoquilleAccueil.tsx) : entre eux, pas de rideau. */
export function estAccueil(chemin: string): boolean {
  return chemin === '/' || chemin === '/elevora-crm';
}

/** Le visiteur vient de choisir l'agence depuis le logiciel : son accueil s'ouvre en entier, pas scindé. */
let choisie = false;
export const marquerArrivee = (v: boolean) => {
  choisie = v;
};
export const arriveeChoisie = () => choisie;

/**
 * Le balayage (PassageUnivers) prêté à l'accueil : l'écran est couvert, `changer` s'exécute dessous (page déjà
 * remontée en haut), puis l'autre univers se découvre.
 */
export type Balayage = (vers: Univers, chemin: string, changer: () => void) => void;
let balayage: Balayage | null = null;
export function definirBalayage(b: Balayage): () => void {
  balayage = b;
  return () => {
    if (balayage === b) balayage = null;
  };
}
export const obtenirBalayage = () => balayage;

/**
 * Retour et avance du navigateur. Un accueil quitté scène ouverte prend plusieurs écrans de plus qu'à son arrivée : il
 * retrouve cette place d'emblée (CoquilleAccueil), sinon la hauteur de lecture rendue par le navigateur tombe à côté.
 */
export type SceneQuittee = { scene: 'anime' | 'sans3d' | ''; haut: number; y: number; adresse: string };
let quittee: SceneQuittee | null = null;
let auRetour = false;
export const noterScene = (s: SceneQuittee) => {
  quittee = s;
};
export const marquerRetour = (v: boolean) => {
  auRetour = v;
};
/** La scène telle qu'on l'avait quittée, seulement pendant un retour ou une avance du navigateur. */
export const sceneAuRetour = () => (auRetour ? quittee : null);

/** Au clic, un défilement encore en cours s'arrête : il se reporterait sur la page d'arrivée (ancre ou haut de page manqués). */
export const figerDefilement = () => window.scrollTo({ top: window.scrollY, behavior: 'instant' });

/** L'écran est-il couvert par le balayage ? */
export const couvert = () => document.documentElement.hasAttribute('data-passage');

export function memoriserUnivers(u: Univers) {
  try {
    window.localStorage.setItem(CLE_UNIVERS, u);
  } catch {
    /* stockage refusé : rien à faire */
  }
}

/** Relit le dernier univers et le pose sur <html> (data-univers), comme le script de app/layout.tsx. */
export function lireUnivers(): Univers | null {
  let v: string | null = null;
  try {
    v = window.localStorage.getItem(CLE_UNIVERS);
  } catch {
    /* stockage refusé */
  }
  const u = v === 'agence' || v === 'produit' ? v : null;
  if (u) document.documentElement.setAttribute('data-univers', u);
  else document.documentElement.removeAttribute('data-univers');
  return u;
}
