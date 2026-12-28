// Contrôles de référencement sur le site construit : titres, descriptions, canoniques, image de partage, données
// structurées, liens, plan du site, robots, redirections, page introuvable, llms.txt.
// Lancement : npm run build, puis node tests/seo/seo.check.mjs  (Node 24 ; affiche « OK » en fin de course).
// Le script démarre lui-même le site construit (port 3137, ou PORT_ESSAI) et l'arrête en finissant.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const PORT = Number(process.env.PORT_ESSAI || 3137);
const BASE = `http://localhost:${PORT}`;
const SITE = 'https://elevora-agency.com';
const TITRE_MAX = 60;
const DESCRIPTION_MIN = 70;
const DESCRIPTION_MAX = 160;

let n = 0;
const ok = async (fn, label) => {
  try {
    await fn();
  } catch (e) {
    e.message = `${label} : ${e.message}`;
    throw e;
  }
  n++;
  if (process.env.VERBOSE) console.log('  ✓', label);
};

// --- Lecture du HTML (sans dépendance) -----------------------------------------------------------
const ENTITES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const decode = (s) =>
  s.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (m, e) => {
    if (e[0] === '#') return String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : Number(e.slice(1)));
    return ENTITES[e] ?? m;
  });
const attributs = (balise) => Object.fromEntries([...balise.matchAll(/([\w:-]+)="([^"]*)"/g)].map((m) => [m[1].toLowerCase(), decode(m[2])]));
const balises = (html, nom) => [...html.matchAll(new RegExp(`<${nom}\\b[^>]*>`, 'gi'))].map((m) => attributs(m[0]));

function lire(html) {
  const tete = html.slice(0, html.indexOf('</head>'));
  const metas = balises(html, 'meta');
  const meta = (cle, val) => metas.filter((m) => m[cle] === val).map((m) => m.content);
  const corps = html.replace(/<(script|style|noscript)\b[\s\S]*?<\/\1>/gi, ' ');
  return {
    titres: [...tete.matchAll(/<title>([^<]*)<\/title>/g)].map((m) => decode(m[1])),
    descriptions: meta('name', 'description'),
    robots: meta('name', 'robots').join(','),
    canoniques: balises(html, 'link').filter((l) => l.rel === 'canonical').map((l) => l.href),
    og: Object.fromEntries(metas.filter((m) => m.property?.startsWith('og:')).map((m) => [m.property.slice(3), m.content])),
    twitter: Object.fromEntries(metas.filter((m) => m.name?.startsWith('twitter:')).map((m) => [m.name.slice(8), m.content])),
    h1: (corps.match(/<h1\b/gi) || []).length,
    ld: [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1])),
    ids: new Set([...corps.matchAll(/\sid="([^"]+)"/g)].map((m) => decode(m[1]))),
    liens: [...corps.matchAll(/<a\b[^>]*>/gi)].map((m) => attributs(m[0]).href).filter(Boolean),
    images: balises(corps, 'img'),
    // Texte sans aucune espace : sert à comparer un texte balisé à ce qui est réellement écrit dans la page.
    colle: decode(corps.replace(/<[^>]+>/g, '')).replace(/\s+/g, ''),
  };
}
const coller = (s) => s.replace(/\s+/g, '');
const chaines = (valeur, sortie = []) => {
  if (typeof valeur === 'string') sortie.push(valeur);
  else if (valeur && typeof valeur === 'object') Object.values(valeur).forEach((v) => chaines(v, sortie));
  return sortie;
};
const cheminDe = (url) => url.replace(SITE, '') || '/';

// --- Site construit --------------------------------------------------------------------------------
assert.ok(existsSync(join(ROOT, process.env.NEXT_DIST_DIR || '.next', 'BUILD_ID')), 'construisez d’abord le site : npm run build');
const libre = await new Promise((resolve) => {
  const s = createServer();
  s.once('error', () => resolve(false));
  s.listen(PORT, () => s.close(() => resolve(true)));
});
assert.ok(libre, `le port ${PORT} est pris : arrêtez l'autre serveur ou indiquez PORT_ESSAI`);
const serveur = spawn(process.execPath, [join(ROOT, 'node_modules', 'next', 'dist', 'bin', 'next'), 'start', '-p', String(PORT)], {
  cwd: ROOT,
  env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1' },
  stdio: ['ignore', 'ignore', 'inherit'],
});
const arreter = () => { if (serveur.exitCode === null) serveur.kill(); };
process.on('exit', arreter);

// Une connexion par requête : sur un PC chargé, les calculs entre deux requêtes dépassent parfois les 6 s au bout desquelles
// le serveur ferme une connexion gardée ouverte, et la requête suivante tombait en « fetch failed » (ECONNRESET).
const demander = (chemin, options) => fetch(BASE + chemin, { redirect: 'manual', headers: { connection: 'close' }, ...options });
for (let i = 0; ; i++) {
  try {
    await demander('/robots.txt');
    break;
  } catch (e) {
    if (i > 100) throw e;
    await new Promise((r) => setTimeout(r, 200));
  }
}

try {
  const plan = await (await demander('/sitemap.xml')).text();
  const adresses = [...plan.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => decode(m[1]));
  const chemins = adresses.map(cheminDe);
  const pages = new Map();
  for (const chemin of chemins) {
    const r = await demander(chemin);
    pages.set(chemin, { statut: r.status, ...lire(await r.text()) });
  }

  await ok(() => {
    assert.ok(adresses.length >= 25, `plan du site trop court (${adresses.length})`);
    assert.equal(new Set(adresses).size, adresses.length, 'adresse en double');
    for (const a of adresses) assert.ok(a.startsWith(`${SITE}/`), a);
    assert.ok(!plan.includes('<lastmod>'), 'pas de date de modification inventée');
    assert.ok(!chemins.includes('/seuil'), 'le seuil n’est pas dans le plan');
    for (const [c, p] of pages) assert.equal(p.statut, 200, `${c} répond ${p.statut}`);
  }, 'plan du site');

  await ok(() => {
    for (const [c, p] of pages) {
      assert.equal(p.titres.length, 1, `${c} : un seul <title>`);
      assert.ok(p.titres[0].length >= 15 && p.titres[0].length <= TITRE_MAX, `${c} : titre de ${p.titres[0].length} caractères (${p.titres[0]})`);
      assert.equal(p.descriptions.length, 1, `${c} : une seule description`);
      const d = p.descriptions[0].length;
      assert.ok(d >= DESCRIPTION_MIN && d <= DESCRIPTION_MAX, `${c} : description de ${d} caractères`);
    }
    for (const champ of ['titres', 'descriptions']) {
      const valeurs = [...pages.values()].map((p) => p[champ][0]);
      assert.equal(new Set(valeurs).size, valeurs.length, `${champ} en double`);
    }
  }, 'titres et descriptions');

  await ok(() => {
    for (const [c, p] of pages) {
      const canonique = c === '/' ? SITE : SITE + c;
      assert.equal(p.canoniques.length, 1, `${c} : une canonique`);
      assert.equal(p.canoniques[0].replace(/\/$/, ''), canonique, `${c} : canonique`);
      assert.ok(!/noindex/.test(p.robots), `${c} : ne doit pas être en noindex`);
      assert.equal(p.h1, 1, `${c} : ${p.h1} titres h1`);
    }
  }, 'canonique, indexation, titre principal');

  await ok(async () => {
    for (const [c, p] of pages) {
      for (const k of ['title', 'description', 'url', 'image', 'site_name', 'locale', 'type']) assert.ok(p.og[k], `${c} : og:${k} absent`);
      assert.equal(p.og.url.replace(/\/$/, ''), p.canoniques[0].replace(/\/$/, ''), `${c} : og:url`);
      assert.equal(p.og.title, p.titres[0], `${c} : og:title différent du titre`);
      assert.equal(p.og.description, p.descriptions[0], `${c} : og:description différente`);
      assert.equal(p.twitter.card, 'summary_large_image', `${c} : carte Twitter`);
      assert.equal(p.twitter.title, p.titres[0], `${c} : twitter:title`);
      assert.ok(p.twitter.image, `${c} : twitter:image absent`);
      assert.equal((await demander(cheminDe(p.og.image))).status, 200, `${c} : image de partage introuvable`);
    }
    const png = readFileSync(join(ROOT, 'public', 'og-image.png'));
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630], 'image de partage 1200 x 630');
  }, 'partage sur les réseaux');

  // 24/12/2026 : les avis sont retirés, l'accueil ne les annonce plus et aucun tableau d'avis n'est rempli.
  await ok(() => {
    const accueil = pages.get('/');
    assert.ok(!accueil.ids.has('temoignages') && !/Ilsnousfontconfiance|Cequ.endisentnosclients/i.test(accueil.colle), 'section d’avis encore annoncée');
    for (const f of ['TestimonialsSection.tsx', 'Testimonials.tsx']) {
      assert.ok(/const (testimonials|TESTIMONIALS): [^=]+= \[\];/.test(readFileSync(join(ROOT, 'components', f), 'utf8')), `${f} : le tableau d’avis doit rester vide`);
    }
  }, 'aucun avis client');

  await ok(async () => {
    const connus = new Set(['Organization', 'WebSite', 'ProfessionalService', 'BreadcrumbList', 'Service', 'FAQPage', 'HowTo', 'VideoObject', 'SoftwareApplication', 'ItemList']);
    const vues = new Map();
    for (const [c, p] of pages) {
      const types = p.ld.map((b) => b['@type']);
      for (const t of types) assert.ok(connus.has(t), `${c} : type inattendu ${t}`);
      for (const t of ['Organization', 'WebSite', 'ProfessionalService']) assert.ok(types.includes(t), `${c} : ${t} absent`);
      if (c !== '/') assert.ok(types.includes('BreadcrumbList'), `${c} : fil d’Ariane absent`);
      for (const b of p.ld) {
        for (const s of chaines(b)) {
          // Élision : seuls les textes écrits pour les moteurs sont contrôlés. Un texte affiché dans la page est validé par Célian et balisé tel quel.
          if (!p.colle.includes(coller(s))) assert.ok(!/\b(de|que) [ÉE]levora/i.test(s), `${c} : élision manquante dans « ${s.slice(0, 60)} »`);
          if (s.startsWith(SITE)) vues.set(cheminDe(s).split('#')[0] || '/', c);
        }
        if (b['@type'] === 'BreadcrumbList') {
          b.itemListElement.forEach((e, i) => {
            assert.equal(e.position, i + 1, `${c} : ordre du fil d’Ariane`);
            assert.ok(chemins.includes(cheminDe(e.item)), `${c} : étape hors plan (${e.item})`);
          });
          assert.equal(cheminDe(b.itemListElement.at(-1).item), c, `${c} : le fil d’Ariane finit ailleurs`);
        }
        if (b['@type'] === 'FAQPage') {
          for (const q of b.mainEntity) {
            assert.ok(p.colle.includes(coller(q.name)), `${c} : question absente de la page (${q.name})`);
            assert.ok(p.colle.includes(coller(q.acceptedAnswer.text)), `${c} : réponse balisée mais absente de la page (${q.name})`);
          }
        }
        if (b['@type'] === 'SoftwareApplication' && b.offers) {
          for (const o of b.offers) {
            assert.equal(o.priceCurrency, 'EUR');
            assert.ok(p.colle.includes(`${Number(o.price).toLocaleString('fr-FR', { minimumFractionDigits: Number.isInteger(Number(o.price)) ? 0 : 2, maximumFractionDigits: 2 }).replace(/\s/g, '')}€`), `${c} : prix balisé mais non affiché (${o.price} €)`);
          }
        }
      }
    }
    for (const [chemin, page] of vues) assert.equal((await demander(chemin)).status, 200, `adresse des données structurées cassée : ${chemin} (vue sur ${page})`);
    const organisation = pages.get('/').ld.find((b) => b['@type'] === 'Organization');
    const mentions = pages.get('/mentions-legales').colle;
    assert.ok(mentions.includes(coller(`${organisation.address.postalCode} ${organisation.address.addressLocality}`)), 'adresse balisée différente des mentions légales');
    assert.ok(!JSON.stringify(pages.get('/').ld).includes('aggregateRating'), 'aucune note inventée');
    const horaires = pages.get('/').ld.find((b) => b['@type'] === 'ProfessionalService').openingHoursSpecification;
    assert.deepEqual([horaires.dayOfWeek.length, horaires.opens, horaires.closes], [6, '08:00', '20:00'], 'horaires balisés');
    assert.ok(pages.get('/contact').colle.includes(coller('Du lundi au samedi, 8 h à 20 h')), 'horaires balisés mais non affichés');
  }, 'données structurées');

  await ok(async () => {
    const entrants = new Map(chemins.map((c) => [c, new Set()]));
    const cibles = new Map();
    for (const [c, p] of pages) {
      for (const lien of p.liens) {
        if (!lien.startsWith('/') && !lien.startsWith('#')) continue;
        const [chemin, ancre] = (lien.startsWith('#') ? c + lien : lien).split('#');
        const propre = chemin.split('?')[0] || '/';
        if (ancre) cibles.set(`${propre}#${ancre}`, c);
        else cibles.set(propre, c);
        if (entrants.has(propre) && propre !== c) entrants.get(propre).add(c);
      }
    }
    for (const [cible, origine] of cibles) {
      const [chemin, ancre] = cible.split('#');
      if (pages.has(chemin)) {
        if (ancre) assert.ok(pages.get(chemin).ids.has(ancre), `ancre absente : ${cible} (depuis ${origine})`);
      } else {
        assert.equal((await demander(chemin)).status, 200, `lien interne cassé ou redirigé : ${chemin} (depuis ${origine})`);
      }
    }
    for (const [c, set] of entrants) assert.ok(c === '/' || set.size >= 5, `${c} : ${set.size} page(s) seulement pointent vers elle`);
  }, 'liens internes');

  await ok(async () => {
    const sources = new Set();
    for (const [c, p] of pages) {
      for (const img of p.images) {
        assert.ok('alt' in img, `${c} : image sans attribut alt (${img.src})`);
        if (img.src?.startsWith('/')) sources.add(img.src);
      }
    }
    for (const s of sources) assert.equal((await demander(s)).status, 200, `image cassée : ${s}`);
  }, 'images');

  await ok(async () => {
    const r = await (await demander('/robots.txt')).text();
    assert.ok(r.includes(`Sitemap: ${SITE}/sitemap.xml`), 'plan du site non déclaré');
    assert.ok(!/^Host:/im.test(r), 'ligne Host inutile');
    assert.ok(r.includes('Disallow: /api/'), '/api/ doit être écarté');
    assert.ok(!/^Disallow: \/$/im.test(r), 'tout le site est écarté');
    for (const robot of ['OAI-SearchBot', 'ClaudeBot', 'PerplexityBot', 'Google-Extended']) assert.ok(r.includes(`User-Agent: ${robot}`), `${robot} non déclaré`);
  }, 'robots');

  await ok(async () => {
    const attendus = [
      ['/realisations', '/portfolio'],
      ['/services/sites-web', '/services/site-vitrine'],
      ['/services/outils-de-gestion', '/services/crm-outil-de-gestion'],
    ];
    for (const [de, vers] of attendus) {
      const r = await demander(de);
      assert.equal(r.status, 301, `${de} : ${r.status}`);
      assert.equal(r.headers.get('location'), vers, `${de} : destination`);
      assert.equal((await demander(vers)).status, 200, vers);
    }
  }, 'redirections des anciennes adresses');

  await ok(async () => {
    const r = await demander('/adresse-inexistante');
    const p = lire(await r.text());
    assert.equal(r.status, 404);
    assert.ok(/noindex/.test(p.robots), 'noindex');
    assert.equal(p.canoniques.length, 0, 'une page introuvable ne désigne aucune adresse canonique');
    const seuil = lire(await (await demander('/seuil')).text());
    assert.ok(/noindex/.test(seuil.robots), '/seuil en noindex');
  }, 'page introuvable et seuil');

  await ok(async () => {
    const r = await demander('/llms.txt');
    assert.equal(r.status, 200);
    assert.match(r.headers.get('content-type') || '', /^text\/plain/);
    const texte = await r.text();
    const liens = [...texte.matchAll(/\]\((https:\/\/[^)]+)\)/g)].map((m) => cheminDe(m[1]));
    assert.ok(liens.length >= 15, 'trop peu de liens');
    for (const c of liens) assert.equal((await demander(c)).status, 200, `llms.txt : ${c}`);
    assert.ok(!/\b(de|que) [ÉE]levora/i.test(texte), 'élision manquante');
  }, 'llms.txt');

  await ok(() => {
    const formulaire = readFileSync(join(ROOT, 'components', 'StartProjectForm.tsx'), 'utf8');
    assert.ok(/accept="[^"]*\.pdf/.test(formulaire) && !/accept="[^"]*\.zip/.test(formulaire), 'le formulaire ne propose pas un format qu’il ne transmet pas');
  }, 'formats du formulaire');
} finally {
  arreter();
}

console.log(`${n} groupes de contrôles`);
console.log('OK');
process.exit(0);
