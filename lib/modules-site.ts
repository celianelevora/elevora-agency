/**
 * Catalogue des modules TEL QU'AFFICHÉ par le site : l'instantané de lib/modules-produit.ts (écrit par
 * scripts/extraire-modules.mjs, à ne pas modifier à la main), puis les décisions de Célian du 17/12/2026.
 *
 * - Ne sont promis nulle part : le réseau commercial (V9), le site web et la fiche Google (I2), les
 *   notifications sur téléphone (O7) et le paiement en ligne (F7). Ils sont retirés de toutes les listes,
 *   de même que les puces d'autres modules qui annoncent le paiement en ligne. Jarvis n'apparaît dans
 *   aucun module du catalogue.
 * - La facture électronique (F3) s'affiche « Bientôt disponible » tant que la plateforme partenaire
 *   (SUPER PDP) n'est pas en service, même si le serveur la met en vente : passer `F3_EN_SERVICE` à vrai
 *   le jour de son ouverture.
 */
import { DATE_CATALOGUE, FAMILLES, MODULES as CATALOGUE } from './modules-produit';
import type { FamilleModules, ModuleProduit } from './modules-produit';

export { DATE_CATALOGUE, FAMILLES };
export type { FamilleModules, ModuleProduit };

export const MODULES_NON_PROMIS: readonly string[] = ['V9', 'I2', 'O7', 'F7'];
export const F3_EN_SERVICE = false;
export const MODULES_BIENTOT: readonly string[] = F3_EN_SERVICE ? [] : ['F3'];
const PUCES_NON_PROMISES = [/paiement en ligne/i];

export const MODULES: ModuleProduit[] = CATALOGUE.filter((m) => !MODULES_NON_PROMIS.includes(m.code)).map((m) => ({
  ...m,
  enVente: m.enVente && !MODULES_BIENTOT.includes(m.code),
  puces: m.puces.filter((p) => !PUCES_NON_PROMISES.some((r) => r.test(p))),
  requiert: m.requiert.filter((c) => !MODULES_NON_PROMIS.includes(c)),
}));

/** Vrai si un module du serveur ne doit pas être proposé à l'achat sur le site (non promis ou « Bientôt disponible »). */
export const horsVenteSurLeSite = (code: string): boolean => MODULES_NON_PROMIS.includes(code) || MODULES_BIENTOT.includes(code);
