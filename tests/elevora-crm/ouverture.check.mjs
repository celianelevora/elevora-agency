// Contrôle de l'état « logiciel pas encore ouvert » sur le site CONSTRUIT (lib/elevora-crm/ouverture.ts, CRM_OUVERT).
//   node tests/elevora-crm/ouverture.check.mjs            (après npm run build ; NEXT_DIST_DIR pour un autre dossier)
// Fermé : aucune page construite ne contient de lien vers /signup ni vers l'application, aucune offre « en stock », aucun appel à essayer.
// Dans les deux états : les textes légaux du logiciel sont entiers et publiés.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const DIST = join(ROOT, process.env.NEXT_DIST_DIR || '.next');
const lire = (p) => readFileSync(join(ROOT, p), 'utf8').replace(/\r\n/g, '\n');
const reglage = lire('lib/elevora-crm/ouverture.ts').match(/^export const CRM_OUVERT: boolean = (true|false);$/m);
assert.ok(reglage, 'le réglage CRM_OUVERT est lisible');
const OUVERT = reglage[1] === 'true';

assert.ok(existsSync(join(DIST, 'BUILD_ID')), 'construisez d’abord le site : npm run build');
const pages = new Map();
const parcourir = (d) => {
  for (const e of readdirSync(d, { withFileTypes: true })) {
    const p = join(d, e.name);
    if (e.isDirectory()) parcourir(p);
    else if (/\.(html|body)$/.test(e.name)) pages.set(relative(join(DIST, 'server', 'app'), p).replace(/\\/g, '/'), readFileSync(p, 'utf8'));
  }
};
parcourir(join(DIST, 'server', 'app'));
assert.ok(pages.has('elevora-crm.html') && pages.has('elevora-crm/tarifs.html') && pages.size > 25, `pages construites trouvées (${pages.size})`);

let n = 0;
const ecarts = [];
const ok = (test, nom) => {
  try { test(); n++; } catch (e) { ecarts.push(`✗ [${nom}] ${e.message}`); }
};
const decoder = (s) => s.replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const visible = (html) => decoder(html.replace(/<(script|style)\b[\s\S]*?<\/\1>/g, ' ').replace(/<!-- -->/g, '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ');
const liens = (html) => [...html.matchAll(/<(?:a|area|form)\b[^>]*?\s(?:href|action)="([^"]*)"/g)].map((m) => decoder(m[1]));

if (OUVERT) console.log('CRM_OUVERT = true : contrôle de l’état fermé sans objet');
else {
  ok(() => {
    for (const [nom, html] of pages) {
      const fautifs = liens(html).filter((h) => /\/signup\b|\/login\b|\/connexion\b|\/register\b|\/quote-request\b/.test(h));
      assert.deepEqual(fautifs, [], `${nom} : lien vers l’inscription ou la connexion`);
      assert.ok(!/app\.elevora-agency\.com\/(signup|login)/.test(html), `${nom} : adresse d’inscription présente`);
    }
  }, 'aucun lien vers /signup');

  ok(() => {
    for (const [nom, html] of pages) {
      const vers = liens(html).filter((h) => h.includes('app.elevora-agency.com'));
      assert.deepEqual(vers, [], `${nom} : lien vers l’application, pas encore en ligne`);
    }
  }, 'aucun lien vers l’application');

  ok(() => {
    for (const [nom, html] of pages) {
      assert.ok(!html.includes('schema.org/InStock'), `${nom} : offre annoncée en stock`);
      const texte = visible(html);
      const vu = texte.match(/Essayer (gratuitement|l.Essentiel|Croissance|Pilotage)|Disponible (à partir|aujourd)|authentification est disponible|disponibles (aujourd|maintenant|dès maintenant)|[Ll]e premier mois( [^.]{0,40})? est offert|Votre premier mois est offert/);
      assert.ok(!vu, `${nom} : « ${vu?.[0]} » alors que le logiciel n’est pas ouvert`);
    }
  }, 'rien n’est annoncé comme disponible');

  ok(() => {
    for (const nom of ['elevora-crm.html', 'elevora-crm/tarifs.html', 'elevora-crm/securite.html', 'elevora-crm/metiers.html']) {
      assert.ok(pages.get(nom).includes('Être prévenu de l’ouverture'), `${nom} : bouton « Être prévenu de l’ouverture » absent`);
    }
    assert.ok(visible(pages.get('elevora-crm.html')).includes('Ouverture prochaine'), 'accueil du logiciel : « Ouverture prochaine »');
  }, 'ouverture prochaine annoncée');

  ok(() => {
    assert.match(visible(pages.get('elevora-crm/conditions.html')), /Ces conditions s’appliquent à l’ouverture d’Elevora CRM\./);
  }, 'conditions : valables à l’ouverture');
}

// Décision du 28/12/2026 : la base du logiciel est à Zurich. « Paris » reste permis pour une adresse ou une heure.
ok(() => {
  for (const [nom, html] of pages) {
    const vu = visible(html).match(/(hébergée?s? à|base(?: de données)?(?: est)? à|région de|[Dd]onnées à) Paris|Paris, Union européenne/);
    assert.ok(!vu, `${nom} : « ${vu?.[0]} », la base est à Zurich`);
  }
}, 'lieu de la base');

ok(() => {
  const accueil = pages.get('elevora-crm.html');
  assert.ok(liens(accueil).includes('/elevora-crm/confidentialite'), 'l’accueil du logiciel renvoie à sa politique de confidentialité');
  const texte = visible(accueil);
  for (const mot of ['Google Agenda', 'Google Meet', 'déconnecter']) assert.ok(texte.includes(mot), `accueil : « ${mot} »`);
}, 'accueil : compte Google décrit');

ok(() => {
  const source = process.env.ELEVORA_CRM_SOURCE || join(ROOT, '..', '..', 'CRM Elevora', 'CRM SAAS', 'elevora-crm-union');
  const catalogue = existsSync(source) ? readFileSync(join(source, 'config', 'legal_documents.php'), 'utf8') : null;
  if (!catalogue) console.log('Dépôt du SaaS absent : version courante des textes non vérifiée');
  const sansSignes = (s) => s.replace(/\*\*|`|\*|\s+/g, '');
  for (const [fichier, document] of [['confidentialite', 'privacy'], ['conditions', 'cgu']]) {
    const t = JSON.parse(lire(`content/logiciel/${fichier}.json`));
    assert.equal(t.document, document);
    assert.equal(createHash('sha256').update(t.texte, 'utf8').digest('hex'), t.sha256, `${fichier} : texte modifié à la main`);
    if (catalogue) assert.ok(catalogue.includes(`'current' => '${t.version}'`) && catalogue.includes(t.sha256), `${fichier} : relancer scripts/textes-logiciel.mjs, le SaaS a changé de version`);
    const page = pages.get(`elevora-crm/${fichier}.html`);
    assert.ok(page, `${fichier} : page construite`);
    const rendu = sansSignes(visible(page));
    // Chaque ligne du texte source se retrouve dans la page, mot pour mot.
    for (const ligne of t.texte.split('\n')) {
      if (!ligne.trim() || /^(---|\|[-| :]+\|$)/.test(ligne)) continue;
      const morceaux = ligne.startsWith('|') ? ligne.split('|') : [ligne.replace(/^(#{1,3} |> ?|- )/, '')];
      for (const m of morceaux) assert.ok(rendu.includes(sansSignes(m)), `${fichier} : ligne absente de la page : ${m.slice(0, 80)}`);
    }
    assert.ok(!/\*\*|\|---/.test(visible(page)), `${fichier} : signes de mise en forme visibles`);
  }
  assert.match(visible(pages.get('elevora-crm/confidentialite.html')), /Limited Use/, 'déclaration d’usage limité');
}, 'textes légaux du logiciel');

console.log(`${n} groupes de contrôles sans écart sur ${n + ecarts.length}`);
if (ecarts.length) {
  console.log(ecarts.join('\n'));
  process.exit(1);
}
console.log('OK');
