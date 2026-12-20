// Extrait du catalogue des modules du SaaS, pour l'espace produit du site.
//
// Lancement, depuis la racine du site :
//   node scripts/extraire-modules.mjs ["<chemin de config/modules.json du SaaS>"]
// Par défaut : CRM Elevora/CRM SAAS/elevora-crm-visuel-finition/config/modules.json (LECTURE SEULE, jamais modifié).
// L'étiquette de la source écrite en tête de lib/modules-produit.ts suit le chemin réellement lu.
//
// Le site est construit sans accès aux dossiers du SaaS (hébergement Infomaniak) : on garde donc un
// instantané daté dans lib/modules-produit.ts (familles, noms, phrases, puces, « en vente » ou non).
// Les PRIX ne sont pas repris : ils viennent du serveur (/public/site/catalog).
//
// Crée aussi lib/videos-modules.ts s'il manque (une adresse de vidéo VIDE par module) ; s'il existe,
// ajoute seulement les modules manquants et GARDE les adresses déjà remplies.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const RACINE = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DEFAUT = resolve(RACINE, '..', '..', 'CRM Elevora', 'CRM SAAS', 'elevora-crm-visuel-finition', 'config', 'modules.json');
const source = process.argv[2] ? resolve(process.argv[2]) : DEFAUT;
// Étiquette lisible de la source : « CRM SAAS/<copie>/config/modules.json ».
const etiquetteSource = (() => {
  const morceaux = source.split(/[\\/]/);
  const i = morceaux.lastIndexOf('CRM SAAS');
  return (i >= 0 ? morceaux.slice(i) : morceaux.slice(-3)).join('/');
})();

// Noms des familles : ceux de l'écran « Vos modules » du SaaS
// (elevora-crm-front/public/assets/js/37-saas-abonnement.js, table `familles`, lue le 16/12/2026), même ordre.
const FAMILLES = [
  ['V', 'Ventes'],
  ['F', 'Comptabilité'],
  ['P', 'Pilotage'],
  ['O', 'Organisation'],
  ['RH', 'Équipe'],
  ['IA', 'Intelligence artificielle'],
  ['I', 'Intégrations'],
  ['BA', 'Bâtiment'],
  ['EN', 'Entretien'],
  ['IM', 'Immobilier'],
  ['CA', 'Camping et hébergement'],
  ['RE', 'Réceptions et traiteur'],
  ['JU', 'Dossiers et conseil'],
  ['CO', 'Commerce'],
];

const brut = JSON.parse(readFileSync(source, 'utf8'));
const modules = Object.entries(brut).map(([code, m]) => ({
  code,
  famille: String(m.family),
  nom: String(m.name),
  phrase: String(m.phrase ?? ''),
  puces: Array.isArray(m.bullets) ? m.bullets.map(String) : [],
  enVente: m.available_to_sell === true,
  requiert: Array.isArray(m.requires) ? m.requires.map(String) : [],
}));
const inconnues = [...new Set(modules.map((m) => m.famille))].filter((f) => !FAMILLES.some(([c]) => c === f));
if (inconnues.length) throw new Error(`Familles sans nom : ${inconnues.join(', ')} (ajouter leur nom dans FAMILLES).`);
// Les puces du catalogue citent parfois un autre module par son code interne (« F7 », « IA8 ») :
// le visiteur doit lire son nom.
const noms = new Map(modules.map((m) => [m.code, m.nom]));
for (const m of modules) {
  m.puces = m.puces.map((p) =>
    p.replace(/(?:le module )?\b([A-Z]{1,2}\d{1,2})\b/g, (tout, code) => (noms.has(code) ? `le module « ${noms.get(code)} »` : tout)),
  );
}
// Ordre : famille, puis numéro du code (V2 avant V10).
const rang = (m) => FAMILLES.findIndex(([c]) => c === m.famille);
const num = (m) => Number.parseInt(m.code.replace(/^\D+/, ''), 10) || 0;
modules.sort((a, b) => rang(a) - rang(b) || num(a) - num(b));

const date = new Date().toISOString().slice(0, 10);
const enVente = modules.filter((m) => m.enVente).length;
const ts = `/**
 * Catalogue des modules de l'espace produit : INSTANTANÉ du ${date}, écrit par scripts/extraire-modules.mjs.
 * Ne pas modifier à la main : relancer le script quand le catalogue du SaaS change.
 * Source (lecture seule) : ${etiquetteSource}.
 * ${modules.length} modules, ${FAMILLES.length} familles, ${enVente} en vente (« available_to_sell »), ${modules.length - enVente} pas encore.
 * Aucun prix ici : les prix viennent du serveur (/public/site/catalog).
 */

export interface FamilleModules {
  code: string;
  nom: string;
}

export interface ModuleProduit {
  code: string;
  famille: string;
  nom: string;
  phrase: string;
  puces: string[];
  /** Vrai : le module peut être acheté. Faux : « Bientôt disponible », jamais présenté comme achetable. */
  enVente: boolean;
  /** Modules à prendre avec celui-ci (codes). */
  requiert: string[];
}

export const DATE_CATALOGUE = '${date}';

export const FAMILLES: FamilleModules[] = ${JSON.stringify(FAMILLES.map(([code, nom]) => ({ code, nom })), null, 2)};

export const MODULES: ModuleProduit[] = ${JSON.stringify(modules, null, 2)};
`;
writeFileSync(join(RACINE, 'lib', 'modules-produit.ts'), ts);

// Adresses des vidéos : créées vides, jamais écrasées.
const fichierVideos = join(RACINE, 'lib', 'videos-modules.ts');
let existantes = {};
if (existsSync(fichierVideos)) {
  existantes = (await import(pathToFileURL(fichierVideos).href)).VIDEOS_MODULES ?? {};
}
const videos = Object.fromEntries(modules.map((m) => [m.code, typeof existantes[m.code] === 'string' ? existantes[m.code] : '']));
for (const [code, url] of Object.entries(existantes)) if (!(code in videos)) videos[code] = url;
writeFileSync(
  fichierVideos,
  `/**
 * Adresse de la vidéo de présentation de chaque module (motion design, 1 minute au plus, produite plus
 * tard par Célian). VIDE aujourd'hui : le cadre affiche « Vidéo à venir ». Même vidéo sur le site et
 * dans le CRM (liste unique des corrections, F39).
 *
 * Pour brancher une vidéo : écrire son adresse (fichier de public/, par exemple '/videos/modules/v1.mp4',
 * ou adresse https du même site) en face du code du module. scripts/extraire-modules.mjs ajoute les
 * modules nouveaux et garde les adresses déjà écrites.
 */
export const VIDEOS_MODULES: Record<string, string> = ${JSON.stringify(videos, null, 2)};
`,
);
console.log(`${modules.length} modules, ${FAMILLES.length} familles, ${enVente} en vente, ${modules.length - enVente} bientôt disponibles.`);
for (const [c, n] of FAMILLES) {
  const f = modules.filter((m) => m.famille === c);
  console.log(`  ${c.padEnd(3)} ${n.padEnd(28)} ${String(f.length).padStart(2)} modules, ${f.filter((m) => m.enVente).length} en vente`);
}
