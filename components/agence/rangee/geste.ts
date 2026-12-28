/**
 * UN OBJET QUI BOUGE dans une image calculée (B4 et B6, 27/12/2026) : la grue, la maquette, le camion… Chaque pose est une vraie image de la
 * scène, avec sa perspective et son ombre (scripts/rendu/gestes.mjs). Les poses sont empilées au même endroit ; seule leur opacité change :
 * à chaque instant, la pose d'avant s'efface pendant que la suivante arrive, et leur somme reste pleine (mix-blend-mode: plus-lighter).
 * `avancer(p)` : de 0 (l'image fixe) à 1 (le bout du geste). Rien n'est chargé avant `charger()`.
 */
import PLANS from './gestes.json';

export type NomGeste = keyof typeof PLANS;
interface Plan { zone: number[]; poses: number; colonnes: number; case: number[]; bord: number; boucle?: boolean; instants?: number[] }

export interface Planche { avancer: (p: number) => void; /** cacher ou montrer toute la pile, sans toucher aux poses */ montrer: (oui: boolean) => void; retirer: () => void }

export const zoneDe = (nom: NomGeste) => (PLANS[nom] as Plan).zone;

/** Découpe la planche en poses, une feuille chacune. `large` : la largeur que la case aura à l'écran, en points. */
async function decouper(nom: NomGeste, large: number): Promise<HTMLCanvasElement[]> {
  const { poses, colonnes, case: [cl, ch], bord } = PLANS[nom] as Plan, moyen = large <= (cl / 2) * 1.15, k = moyen ? 0.5 : 1;
  const reponse = await fetch(`/agence/gestes/${nom}${moyen ? '-moyen' : ''}.avif`); if (!reponse.ok) throw new Error(nom);
  const image = await createImageBitmap(await reponse.blob()); // décodée à côté du fil principal : l'agrandissement ne saccade pas
  const l = (cl - 2 * bord) * k, h = (ch - 2 * bord) * k, feuilles: HTMLCanvasElement[] = [];
  for (let i = 0; i < poses; i++) {
    const c = document.createElement('canvas'); c.width = l; c.height = h; c.style.opacity = '0';
    c.getContext('2d')?.drawImage(image, ((i % colonnes) * cl + bord) * k, (Math.floor(i / colonnes) * ch + bord) * k, l, h, 0, 0, l, h);
    feuilles.push(c);
    if (i % 2) await new Promise((r) => setTimeout(r, 8)); // deux par image affichée : la page reste fluide pendant la découpe
  }
  image.close();
  return feuilles;
}

/** Pose les feuilles dans `cadre` (vide, à la place de la case). */
export async function charger(nom: NomGeste, cadre: HTMLElement, large: number): Promise<Planche> {
  const { poses, boucle, instants } = PLANS[nom] as Plan, feuilles = await decouper(nom, large);
  cadre.replaceChildren(...feuilles);
  let visibles: number[] = [];
  const avancer = (p: number) => {
    const q = boucle ? p - Math.floor(p) : Math.min(1, Math.max(0, p)); let i: number, f: number;
    if (instants) { i = 0; while (i < poses - 2 && instants[i + 1] <= q) i++; f = (q - instants[i]) / (instants[i + 1] - instants[i]); }
    else { const e = q * (boucle ? poses : poses - 1); i = Math.min(boucle ? poses - 1 : poses - 2, Math.floor(e)); f = e - i; }
    const j = (i + 1) % poses; // en boucle, la dernière pose rejoint la première
    for (const v of visibles) if (v !== i && v !== j) feuilles[v].style.opacity = '0';
    feuilles[i].style.opacity = (1 - f).toFixed(3); feuilles[j].style.opacity = f.toFixed(3); visibles = [i, j];
  };
  avancer(0);
  return { avancer, montrer: (oui) => { cadre.style.opacity = oui ? '1' : '0'; }, retirer: () => cadre.replaceChildren() };
}
