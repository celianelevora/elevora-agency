/**
 * Pages par métier de l'espace produit : adresses, famille du catalogue et règle de disponibilité.
 * Les textes sont dans lib/produit-textes.ts (METIERS_TEXTES), les modules dans lib/modules-produit.ts.
 *
 * Fichier SANS import d'exécution (`import type` seulement) : il est aussi chargé par `node` dans les contrôles.
 */
import type { ModuleProduit } from './modules-produit';
import type { Catalog } from './elevora-crm/types';

export interface Metier {
  /** Adresse : /elevora-crm/metiers/<slug>. */
  slug: string;
  /** Code de la famille métier dans le catalogue des modules. */
  famille: string;
}

export const METIERS: readonly Metier[] = [
  { slug: 'batiment', famille: 'BA' },
  { slug: 'entretien', famille: 'EN' },
  { slug: 'immobilier', famille: 'IM' },
  { slug: 'camping-hebergement', famille: 'CA' },
  { slug: 'traiteur-reception', famille: 'RE' },
  { slug: 'dossiers-juridique', famille: 'JU' },
  { slug: 'commerce', famille: 'CO' },
];

/**
 * Modules montrés sur la page d'un métier : ceux de sa famille, puis les modules d'autres familles
 * qu'ils demandent (« à prendre avec », en chaîne), d'après le catalogue. Rien n'est choisi à la main.
 */
export function modulesDuMetier(famille: string, modules: readonly ModuleProduit[]): { propres: ModuleProduit[]; prerequis: ModuleProduit[] } {
  const propres = modules.filter((m) => m.famille === famille);
  const demandes = new Set<string>();
  const aVoir = propres.flatMap((m) => m.requiert);
  while (aVoir.length > 0) {
    const code = aVoir.pop() as string;
    if (demandes.has(code)) continue;
    demandes.add(code);
    aVoir.push(...(modules.find((m) => m.code === code)?.requiert ?? []));
  }
  return { propres, prerequis: modules.filter((m) => m.famille !== famille && demandes.has(m.code)) };
}

/**
 * Ce qui est achetable vient du SERVEUR : un module est disponible si le catalogue public le liste.
 * L'instantané (`enVente`) ne sert que si le serveur ne répond pas ou ne publie aucune grille.
 */
export function estDisponible(
  module: Pick<ModuleProduit, 'code' | 'enVente'>,
  catalog: Pick<Catalog, 'modules'> | null,
): boolean {
  return catalog && catalog.modules.length > 0 ? catalog.modules.some((m) => m.code === module.code) : module.enVente;
}
