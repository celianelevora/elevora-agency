// Recopie, sans rien réécrire, la politique de confidentialité et les conditions d'utilisation DU LOGICIEL depuis le dépôt du SaaS
// (lecture seule) vers content/logiciel/*.json, publiés par /elevora-crm/confidentialite et /elevora-crm/conditions.
// La version courante est lue dans config/legal_documents.php du SaaS et l'empreinte du texte est vérifiée : au moindre écart, rien n'est écrit.
//
//   node scripts/textes-logiciel.mjs                          recopie
//   node scripts/textes-logiciel.mjs --publication=AAAA-MM-JJ recopie et note la date de mise en ligne (affichée sur les deux pages)
//   ELEVORA_CRM_SOURCE=<dossier du SaaS>                      autre copie du SaaS
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE = process.env.ELEVORA_CRM_SOURCE || join(ROOT, '..', '..', 'CRM Elevora', 'CRM SAAS', 'elevora-crm-union');
const PAGES = { privacy: 'confidentialite', cgu: 'conditions' };

const date = process.argv.find((a) => a.startsWith('--publication='))?.slice('--publication='.length);
if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('--publication attend AAAA-MM-JJ');

const catalogue = readFileSync(join(SOURCE, 'config', 'legal_documents.php'), 'utf8').replace(/\r\n/g, '\n');
const textes = Object.entries(PAGES).map(([document, fichier]) => {
  const bloc = catalogue.match(new RegExp(`\\n    '${document}' => \\[([\\s\\S]*?)\\n    \\],`))?.[1];
  const version = bloc?.match(/'current' => '([^']+)'/)?.[1];
  const entree = version && bloc.match(new RegExp(`'${version}' => \\['date' => '([\\d-]+)', 'sha256' => '([0-9a-f]+)'`));
  if (!entree) throw new Error(`${document} : version courante introuvable dans config/legal_documents.php`);
  const source = join(SOURCE, 'resources', 'legal', `${document}-${version}.md`);
  const texte = readFileSync(source, 'utf8').replace(/\r\n/g, '\n');
  const sha256 = createHash('sha256').update(texte, 'utf8').digest('hex');
  if (sha256 !== entree[2]) throw new Error(`${document} ${version} : le texte ne correspond pas à l'empreinte du catalogue`);
  const sortie = join(ROOT, 'content', 'logiciel', `${fichier}.json`);
  const avant = existsSync(sortie) ? JSON.parse(readFileSync(sortie, 'utf8')) : null;
  const publication = date ?? (avant?.sha256 === sha256 ? avant.publication : null) ?? null;
  return { sortie, contenu: { document, version, date: entree[1], sha256, publication, texte } };
});

for (const { sortie, contenu } of textes) {
  mkdirSync(dirname(sortie), { recursive: true });
  writeFileSync(sortie, `${JSON.stringify(contenu, null, 2)}\n`);
  console.log(`${contenu.document} ${contenu.version} : ${contenu.texte.length} caractères`);
}
