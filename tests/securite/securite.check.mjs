// Contrôles de sécurité du site : en-têtes, fichiers interdits, formulaire de contact, réponses du SaaS.
// Lancement : npm run build, puis node tests/securite/securite.check.mjs  (Node 24 ; affiche « OK » en fin de course).
//
// Le script démarre lui-même le site construit (port 3137, ou PORT_ESSAI), avec une fausse clé d'envoi.
// Aucun e-mail réel ne part : faux-courrier.cjs coupe les services réels et range les messages dans un fichier.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  cleanLine, cleanText, contentKind, isAllowedOrigin, isValidEmail, mailtoHref, nameForThirdParty, normalise, safeAttachmentName,
  textForThirdParty,
} from '../../lib/contact-securite.ts';
import { champsManquants, phraseManquants } from '../../lib/contact-champs.ts';
import { getClientIp, rateLimit } from '../../lib/rate-limit.ts';
import { DEMO_CATALOG, demoQuote } from '../../lib/elevora-crm/demo-data.ts';
import { parseCatalog, parseQuote } from '../../lib/elevora-crm/parse.ts';

const ICI = dirname(fileURLToPath(import.meta.url));
const ROOT = join(ICI, '..', '..');
const PORT = Number(process.env.PORT_ESSAI || 3137);
const BASE = `http://localhost:${PORT}`;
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

// --- 1. Règles du formulaire, sans serveur ---------------------------------

await ok(() => {
  for (const e of ['jean.dupont@exemple.fr', "o'neil+devis@mail.co.uk", 'élodie@société.fr', 'a_b%c@xn--caf-dma.xn--p1ai']) assert.ok(isValidEmail(e), e);
  for (const e of [
    'a@b.co?bcc=x%40y.example', 'a@b.co?subject=x', 'a@b.co&bcc=x@y.fr', 'Nom<victime@domaine.fr>', 'a@b.fr,c@d.fr', 'a@b.fr;c@d.fr',
    'a b@c.fr', 'a@b', 'a@@b.fr', 'a@b..fr', 'a@-b.fr', 'a@b.f', `${'a'.repeat(65)}@b.fr`, 'a@b.fr\r\nBcc: x@y.fr',
  ]) assert.ok(!isValidEmail(e), e);
  assert.equal(mailtoHref('a+b@exemple.fr'), 'mailto:a%2Bb@exemple.fr');
}, 'adresses e-mail');

await ok(() => {
  assert.equal(cleanLine('Objet\r\nBcc: x@y.fr‮ fin '), 'Objet Bcc: x@y.fr  fin');
  assert.equal(cleanText('a\r\nb\rc\td\u0000e'), 'a\nb\nc\tde');
  assert.equal(nameForThirdParty('Jean-Pierre'), 'Jean-Pierre');
  assert.equal(nameForThirdParty("Anne-Cécile d'Arc"), "Anne-Cécile d'Arc");
  for (const v of ['https://x.example', 'www.x.example', 'Cliquez sur x.example', 'a@b.fr', '<b>x</b>', 'x'.repeat(41)]) assert.equal(nameForThirdParty(v), '', v);
  assert.equal(textForThirdParty('Devis pour mon site'), 'Devis pour mon site');
  for (const v of ['voir https://x.example', 'compte.example/login', 'www。x。example', 'appelez le 06 12 34 56 78', 'ｗｗｗ．x．example', 'y'.repeat(121)]) {
    assert.equal(textForThirdParty(v), '', v);
  }
}, 'textes nettoyés');

await ok(() => {
  const r = normalise([['first_name', 'A'], ['inconnu', 'x'.repeat(9999)], ['features', 'Blog'], ['features', 'CRM']]);
  assert.ok(r.ok && !r.bot);
  assert.deepEqual([r.data, r.features], [{ first_name: 'A' }, ['Blog', 'CRM']]);
  assert.deepEqual(normalise([['message', 'a'], ['message', 'b']]), { ok: false, error: 'invalid' });
  assert.deepEqual(normalise([['message', ['a'.repeat(6000)]]]), { ok: false, error: 'invalid' });
  assert.deepEqual(normalise([['first_name', { toString: 1 }]]), { ok: false, error: 'invalid' });
  assert.deepEqual(normalise([['message', 'a'.repeat(5001)]]), { ok: false, error: 'too_long' });
  assert.ok(normalise([['message', 'a\r\n'.repeat(2500)]]).ok, '5 000 caractères comptés comme le navigateur');
  for (const v of ['x', ['', ''], 1, true, { a: 1 }]) assert.deepEqual(normalise([['confirm_field', v]]), { ok: true, bot: true }, JSON.stringify(v));
  assert.equal(normalise([['confirm_field', '']]).bot, false);
}, 'champs attendus seulement');

await ok(() => {
  const vide = { first_name: 'Test', last_name: ' ', email: 'essai@exemple.fr', message: 'Bonjour' };
  const manquants = champsManquants('contact_simple', (nom) => vide[nom]);
  assert.deepEqual(manquants.map(([nom]) => nom), ['last_name', 'subject']);
  assert.equal(phraseManquants(manquants), 'Il manque 2 réponses\u00A0: «\u00A0Nom\u00A0», «\u00A0Objet de la demande\u00A0».');
  assert.equal(phraseManquants(manquants.slice(0, 1)), 'Il manque une réponse\u00A0: «\u00A0Nom\u00A0».');
  assert.deepEqual(champsManquants('contact_simple', () => 'x'), []);
}, 'champs oubliés nommés comme sur la page');

await ok(() => {
  const pdf = new TextEncoder().encode('%PDF-1.7 essai');
  const exe = new Uint8Array([0x4d, 0x5a, 0x90, 0, 3, 0, 0, 0]);
  assert.equal(safeAttachmentName('cahier des charges.pdf', 'application/pdf', pdf), 'cahier des charges.pdf');
  assert.equal(safeAttachmentName('../../x/.cache.PDF', 'application/pdf', pdf), 'cache.pdf');
  assert.equal(safeAttachmentName('facture.exe', 'application/pdf', exe), null);
  assert.equal(safeAttachmentName('facture.pdf', 'application/pdf', exe), null);
  assert.equal(safeAttachmentName('facture.exe', 'application/pdf', pdf), null);
  assert.equal(safeAttachmentName('note.txt', 'text/plain', exe), null);
  assert.equal(safeAttachmentName('page.html', 'text/html', pdf), null);
  assert.equal(safeAttachmentName('logo.png', 'image/png', new Uint8Array([0x89, 0x50, 0x4e, 0x47, 13, 10, 26, 10])), 'logo.png');
}, 'pièce jointe');

await ok(() => {
  assert.equal(contentKind('multipart/form-data; boundary=x'), 'multipart');
  assert.equal(contentKind('text/plain'), null);
  assert.equal(contentKind(null), null);
  const h = 'elevora-agency.com';
  assert.ok(isAllowedOrigin('https://elevora-agency.com', h, null, true));
  assert.ok(isAllowedOrigin('https://abc.preview.hosting-ik.com', 'interne', 'same-origin', true));
  assert.ok(isAllowedOrigin('https://test.elevora-agency.com', 'test.elevora-agency.com', null, true));
  assert.ok(!isAllowedOrigin('https://pirate.hosting-ik.com', h, 'cross-site', true));
  assert.ok(!isAllowedOrigin('https://pirate.hosting-ik.com', h, null, true));
  assert.ok(!isAllowedOrigin('https://evil.example', h, 'same-site', true));
  assert.ok(!isAllowedOrigin('http://192.168.1.5:3000', h, null, true));
  assert.ok(isAllowedOrigin('http://192.168.1.5:3000', h, null, false));
}, 'origine');

await ok(() => {
  const req = (xff) => new Request('http://x/', { headers: xff === null ? {} : { 'x-forwarded-for': xff } });
  assert.equal(getClientIp(req('1.2.3.4, 198.51.100.7'), 1), '198.51.100.7', 'la fin fait foi');
  assert.equal(getClientIp(req('198.51.100.7, 10.0.0.2'), 2), '198.51.100.7');
  assert.equal(getClientIp(req('::ffff:198.51.100.7'), 1), '198.51.100.7');
  assert.equal(getClientIp(req('198.51.100.7:5123'), 1), '198.51.100.7');
  assert.equal(getClientIp(req('2001:db8:1:2:aaaa::1'), 1), getClientIp(req('2001:DB8:0001:2:bbbb:cccc:dddd:eeee'), 1), 'un abonné IPv6 = un compteur');
  assert.notEqual(getClientIp(req('2001:db8:1:2::1'), 1), getClientIp(req('2001:db8:1:3::1'), 1));
  assert.equal(getClientIp(req('pas une adresse'), 1), 'unknown');
  assert.equal(getClientIp(req(null), 1), 'unknown');
  // Mémoire bornée : un afflux de clés ne chasse pas les compteurs d'ensemble.
  assert.ok(rateLimit('ensemble', { limit: 1, windowMs: 60_000, fixed: true }).allowed);
  for (let i = 0; i < 12_000; i++) rateLimit(`visiteur:${i}`, { limit: 5, windowMs: 60_000 });
  assert.ok(!rateLimit('ensemble', { limit: 1, windowMs: 60_000, fixed: true }).allowed);
}, 'adresse du visiteur et compteurs');

// Lot 44, W4 : les plafonds vivent dans la mémoire d'un processus. Dans ce processus, deux consommateurs partagent la même enveloppe ;
// la note du fichier dit où cela s'arrête.
await ok(() => {
  const plafond = { limit: 2, windowMs: 60_000, fixed: true };
  const consommateurA = () => rateLimit('lot44:commun', plafond);
  const consommateurB = () => rateLimit('lot44:commun', plafond);
  assert.deepEqual([consommateurA().allowed, consommateurB().allowed, consommateurA().allowed, consommateurB().allowed], [true, true, false, false]);
  const note = readFileSync(join(ROOT, 'lib/rate-limit.ts'), 'utf8').split('*/')[0];
  for (const mot of [/plusieurs instances/, /redémarrage/, /24 heures/, /10 000/]) assert.match(note, mot);
}, 'lot 44 : portée des plafonds du formulaire');

// --- 2. Réponses du SaaS mal formées ou malveillantes ------------------------

await ok(() => {
  const C = () => structuredClone(DEMO_CATALOG);
  assert.ok(parseCatalog(C()), 'le jeu d\'exemple reste accepté');
  const refus = (label, change) => {
    const c = C();
    change(c);
    assert.equal(parseCatalog(c), null, label);
  };
  refus('forfait vide', (c) => { c.offers.at(-1).enterprise_bundle = {}; });
  refus('total non entier', (c) => { c.offers.at(-1).enterprise_bundle = { included_seats: 2, extra_seat_monthly_ht_cents: 1, totals: { 2: { ht_cents: 1.5, ttc_cents: 2 } } }; });
  refus('curseur géant', (c) => { c.slider.positions = Array.from({ length: 20_000 }, (_, i) => i); });
  refus('montant aberrant', (c) => { c.offers[0].monthly_price_ht_cents = 1e15; });
  refus('libellé géant', (c) => { c.offers[0].label = 'x'.repeat(100_000); });
  refus('offre recommandée objet', (c) => { c.steps[0].recommended_by_features_offer = { essentiel: {} }; });
  const c = C();
  c.modules = [{ code: 'X', name: {}, description: '', monthly_ht_cents: 1, requires: [], pricing_mode: 'monthly' }];
  assert.deepEqual(parseCatalog(c).modules, []);

  const Q = () => structuredClone(demoQuote({ selectedOffer: 'composition', modules: ['F1'] }));
  assert.ok(parseQuote(Q()));
  const devisRefuse = (label, change) => {
    const q = Q();
    change(q);
    assert.equal(parseQuote(q), null, label);
  };
  devisRefuse('remise non entière', (q) => { q.lines[0].discount_basis_points = 12.5; });
  devisRefuse('nom objet', (q) => { q.lines[0].name = {}; });
  devisRefuse('choix absent', (q) => { q.choice = {}; });
  devisRefuse('reçu avec une adresse', (q) => { q.receipt = 'a/../b'; });
  assert.deepEqual(parseQuote({ ...Q(), usage: [] }).usage, {});
  assert.deepEqual(parseQuote({ ...Q(), usage: { IA1: {} } }).usage, {});
}, 'réponses du SaaS');

// --- 3. Le site construit ----------------------------------------------------

assert.ok(existsSync(join(ROOT, process.env.NEXT_DIST_DIR || '.next', 'BUILD_ID')), 'lancer d\'abord « npm run build »');

const libre = await new Promise((resolve) => {
  const s = createServer();
  s.once('error', () => resolve(false));
  s.listen(PORT, () => s.close(() => resolve(true)));
});
assert.ok(libre, `le port ${PORT} est déjà pris : arrêter l'autre serveur ou choisir PORT_ESSAI`);

const dossier = mkdtempSync(join(tmpdir(), 'elevora-securite-'));
const BOITE = join(dossier, 'boite.jsonl');
writeFileSync(BOITE, '');
const prechargement = join(ICI, 'faux-courrier.cjs').replace(/\\/g, '/');
let journal = '';
const serveur = spawn(process.execPath, [join(ROOT, 'node_modules', 'next', 'dist', 'bin', 'next'), 'start', '-p', String(PORT)], {
  cwd: ROOT,
  env: {
    ...process.env,
    NEXT_TELEMETRY_DISABLED: '1',
    RESEND_API_KEY: 're_fausse_cle_d_essai',
    RESEND_BASE_URL: 'http://boite.invalid',
    BOITE_ESSAI: BOITE,
    TRUSTED_PROXY_HOPS: '1',
    NODE_OPTIONS: `--require "${prechargement}"`,
  },
  stdio: ['ignore', 'pipe', 'pipe'],
});
serveur.stdout.on('data', (d) => { journal += d; });
serveur.stderr.on('data', (d) => { journal += d; });
const arreter = () => { if (serveur.exitCode === null) serveur.kill(); };
process.on('exit', arreter);

const courriers = () => readFileSync(BOITE, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l).corps);
const vider = () => writeFileSync(BOITE, '');

try {
  for (let i = 0; ; i++) {
    assert.ok(serveur.exitCode === null && i < 120, `le serveur n'a pas démarré\n${journal}`);
    try {
      await fetch(`${BASE}/robots.txt`);
      break;
    } catch {
      await new Promise((r) => setTimeout(r, 500));
    }
  }

  // Toutes les pages du plan du site, plus les pages hors plan, la page introuvable et l'API.
  const plan = await (await fetch(`${BASE}/sitemap.xml`)).text();
  const pages = [...plan.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  assert.ok(pages.length > 10, 'plan du site lu');

  await ok(async () => {
    for (const chemin of [...pages, '/seuil', '/robots.txt', '/sitemap.xml', '/adresse-inexistante', '/api/contact']) {
      const r = await fetch(BASE + chemin, { redirect: 'manual' });
      const h = (nom) => r.headers.get(nom) ?? '';
      const csp = h('content-security-policy');
      for (const regle of [
        "default-src 'self'", "script-src 'self' 'unsafe-inline';", "script-src-attr 'none'", "frame-src 'none'", "object-src 'none'",
        "base-uri 'self'", "form-action 'self'", "frame-ancestors 'none'", "connect-src 'self' https://",
      ]) assert.ok(csp.includes(regle), `${chemin} : CSP sans « ${regle} »`);
      assert.ok(!csp.includes('unsafe-eval') && !csp.includes('*'), `${chemin} : CSP trop large`);
      assert.match(h('strict-transport-security'), /max-age=(\d{8,}); includeSubDomains/, chemin);
      assert.equal(h('x-frame-options'), 'DENY', chemin);
      assert.equal(h('x-content-type-options'), 'nosniff', chemin);
      assert.equal(h('referrer-policy'), 'strict-origin-when-cross-origin', chemin);
      assert.match(h('permissions-policy'), /camera=\(\), microphone=\(\), geolocation=\(\)/, chemin);
      assert.equal(h('cross-origin-opener-policy'), 'same-origin', chemin);
      assert.equal(h('x-powered-by'), '', chemin);
      await r.arrayBuffer();
    }
  }, 'en-têtes de chaque page');

  await ok(async () => {
    for (const chemin of [
      '/.env', '/.env.local', '/.env.example', '/.git/config', '/package.json', '/next.config.js', '/tsconfig.tsbuildinfo',
      '/docs/SECURITY-AUDIT.md', '/tests/securite/securite.check.mjs', '/app/api/contact/route.ts', '/server/app/api/contact/route.js',
    ]) assert.equal((await fetch(BASE + chemin)).status, 404, chemin);
    const parts = [join(ROOT, process.env.NEXT_DIST_DIR || '.next', 'static')];
    while (parts.length) {
      const d = parts.pop();
      for (const e of readdirSync(d, { withFileTypes: true })) {
        const p = join(d, e.name);
        if (e.isDirectory()) parts.push(p);
        else {
          assert.ok(!e.name.endsWith('.map'), `carte de source publiée : ${e.name}`);
          if (e.name.endsWith('.js')) assert.ok(!/RESEND_API_KEY|re_[A-Za-z0-9]{20,}|mouvement-debug/.test(readFileSync(p, 'utf8')), `contenu interdit dans ${e.name}`);
        }
      }
    }
    for (const u of ['//attaquant.example', '/%2F%2Fattaquant.example', '/%5Cattaquant.example', '/realisations?next=https://attaquant.example']) {
      const r = await fetch(BASE + u, { redirect: 'manual' });
      const cible = r.headers.get('location');
      if (cible) assert.equal(new URL(cible, BASE).host, `localhost:${PORT}`, u);
    }
  }, 'rien d\'interne n\'est servi, aucune redirection ouverte');

  await ok(async () => {
    for (const chemin of ['/contact', '/demarrer-un-projet']) {
      const html = await (await fetch(BASE + chemin)).text();
      const formulaire = html.match(/<form[^>]*>/)?.[0] ?? '';
      assert.match(formulaire, /method="post"/i, `${chemin} : sans JavaScript, rien ne doit passer dans l'adresse`);
      assert.match(formulaire, /action="\/api\/contact"/i, chemin);
      assert.ok(/name="email"[^>]*maxLength="200"/i.test(html) || /maxLength="200"[^>]*name="email"/i.test(html), `${chemin} : longueur de l'e-mail`);
    }
  }, 'formulaires');

  // --- Attaques du formulaire : chaque essai vient d'une adresse différente (vue par le proxy). ---
  let adresse = 0;
  const bon = { form_type: 'contact_simple', first_name: 'Test', last_name: 'Essai', email: 'essai@exemple.fr', subject: 'Objet', message: 'Bonjour', rgpd: 'on' };
  const envoyer = (corps, entetes = {}) => fetch(`${BASE}/api/contact`, {
    method: 'POST',
    headers: { 'x-forwarded-for': `198.51.100.${++adresse}`, ...(typeof corps === 'string' ? { 'content-type': 'application/json' } : {}), ...entetes },
    body: corps,
  });
  const json = (champs, entetes) => envoyer(JSON.stringify(champs), entetes);
  const multipart = (champs) => {
    const f = new FormData();
    for (const [k, v] of champs) Array.isArray(v) ? f.append(k, v[0], v[1]) : f.append(k, v);
    return envoyer(f);
  };

  await ok(async () => {
    vider();
    assert.equal((await json(bon)).status, 200);
    assert.equal((await multipart(Object.entries(bon))).status, 200);
    const [interne, confirmation] = courriers();
    assert.equal(interne.to, 'contact@elevora-agency.com');
    assert.equal(confirmation.to, bon.email);
    for (const texte of ['Merci, Test.', 'Votre demande', '>Objet</div>']) assert.ok(confirmation.html.includes(texte), `confirmation d'une demande normale sans « ${texte} »`);
  }, 'demande normale');

  await ok(async () => {
    const statuts = [];
    for (let i = 0; i < 7; i++) statuts.push((await json(bon, { 'x-forwarded-for': `10.0.${i}.1, 203.0.113.9` })).status);
    assert.deepEqual(statuts, [200, 200, 200, 200, 200, 429, 429], 'adresse inventée en tête d\'en-tête');
  }, 'plafond par adresse');

  await ok(async () => {
    const meme = { 'x-forwarded-for': '203.0.113.20' };
    for (let i = 0; i < 6; i++) {
      const r = await json({ ...bon, last_name: '' }, meme);
      assert.deepEqual([r.status, (await r.json()).error], [400, 'Il manque une réponse\u00A0: «\u00A0Nom\u00A0».']);
    }
    assert.equal((await json(bon, meme)).status, 200, 'six oublis ne bloquent pas l’envoi complet');
    const statuts = [];
    for (let i = 0; i < 31; i++) statuts.push((await json({ ...bon, last_name: '' }, { 'x-forwarded-for': '203.0.113.21' })).status);
    assert.deepEqual([statuts[29], statuts[30]], [400, 429], 'les requêtes incomplètes restent plafonnées');
  }, 'un champ oublié ne compte pas dans les cinq envois');

  await ok(async () => {
    for (const [attendu, reponse] of [
      [415, envoyer('x', { 'content-type': 'text/plain' })],
      [400, envoyer('null')],
      [400, envoyer('{illisible')],
      [400, envoyer('[]')],
      [400, json({ ...bon, first_name: { toString: 1 } })],
      [400, json({ ...bon, message: ['a'.repeat(100_000)] })],
      [400, multipart([...Object.entries(bon), ...Array.from({ length: 50 }, () => ['message', 'a'.repeat(5000)])])],
      [400, json({ ...bon, email: 'a@b.co?bcc=espion%40attaquant.example' })],
      [400, json({ ...bon, email: 'Elevora<victime@exemple.fr>' })],
      [400, json({ ...bon, rgpd: '' })],
      [413, envoyer(JSON.stringify({ ...bon, message: 'a'.repeat(3_000_000) }))],
      [413, multipart([...Object.entries(bon), ['attachment', [new Blob([new Uint8Array(7_000_000)], { type: 'application/pdf' }), 'gros.pdf']]])],
      [403, json(bon, { origin: 'https://evil.example' })],
      [403, json(bon, { origin: 'https://pirate.hosting-ik.com', 'sec-fetch-site': 'cross-site' })],
      [405, fetch(`${BASE}/api/contact`)],
    ]) {
      const r = await reponse;
      const texte = await r.text();
      assert.equal(r.status, attendu, texte);
      assert.ok(!/ at |node_modules|\.ts:|stack/i.test(texte), `message trop bavard : ${texte}`);
    }
  }, 'demandes refusées');

  await ok(async () => {
    vider();
    for (const champ of ['x', ['', ''], true]) assert.equal((await json({ ...bon, confirm_field: champ })).status, 200);
    assert.equal((await multipart([...Object.entries(bon), ['confirm_field', 'x'], ['confirm_field', 'x']])).status, 200);
    assert.equal(courriers().length, 0, 'e-mail parti malgré le pot de miel');
  }, 'pot de miel');

  await ok(async () => {
    vider();
    const piege = '</div><a href="https://attaquant.example/x">Cliquez</a>';
    assert.equal((await json({ ...bon, email: 'tiers@exemple.fr', first_name: piege, subject: 'Objet\r\nBcc: espion@attaquant.example', message: piege })).status, 200);
    const [interne, confirmation] = courriers();
    assert.ok(!interne.html.includes('<a href="https://attaquant.example'), 'HTML du visiteur interprété');
    assert.ok(!/[\r\n]/.test(interne.subject), 'retour à la ligne dans l\'objet');
    assert.ok(!confirmation.html.includes('attaquant.example') && !confirmation.subject.includes('attaquant'), 'la confirmation relaie le texte du visiteur');
  }, 'injection dans les e-mails');

  await ok(async () => {
    vider();
    const exe = new Blob([new Uint8Array([0x4d, 0x5a, 0x90, 0, 3, 0, 0, 0])], { type: 'application/pdf' });
    assert.equal((await multipart([...Object.entries(bon), ['attachment', [exe, 'facture.exe']]])).status, 200);
    assert.equal(courriers()[0].attachments, undefined, 'programme joint');
    assert.ok(courriers()[0].html.includes('Pièce jointe non transmise') && courriers()[0].html.includes('facture.exe'), 'fichier écarté sans le dire');
    vider();
    const pdf = new Blob(['%PDF-1.7 essai'], { type: 'application/pdf' });
    assert.equal((await multipart([...Object.entries(bon), ['attachment', [pdf, 'devis.pdf']]])).status, 200);
    assert.equal(courriers()[0].attachments[0].filename, 'devis.pdf');
    assert.ok(!courriers()[0].html.includes('Pièce jointe non transmise'));
  }, 'pièce jointe jointe seulement si elle est conforme');

  await ok(async () => {
    vider();
    for (let i = 0; i < 6; i++) assert.equal((await json({ ...bon, email: 'Meme@exemple.fr' })).status, 200);
    assert.equal(courriers().filter((c) => c.to !== 'contact@elevora-agency.com').length, 3, 'confirmations au même destinataire');
    assert.equal(courriers().filter((c) => c.to === 'contact@elevora-agency.com').length, 6, 'les demandes arrivent toutes');
  }, 'pas de bombardement d\'un tiers');

  await ok(async () => {
    const projet = { form_type: 'start_project', first_name: 'Test', last_name: 'Essai', email: 'projet@exemple.fr', project_type: 'Site vitrine', description: 'Essai', objective: 'Essai', rgpd: 'on' };
    for (const sansNumero of [{}, { phone: '', phone_country_code: '33', phone_full: '+33 ' }]) {
      vider();
      assert.equal((await json({ ...projet, ...sansNumero })).status, 200, 'projet accepté sans téléphone');
      assert.ok(!courriers()[0].html.includes('>Téléphone</div>'), 'aucun faux numéro dans le mail');
    }
    vider();
    assert.equal((await json({ ...projet, phone: '600000000', phone_full: '+33 600000000' })).status, 200);
    assert.ok(courriers()[0].html.includes('>Téléphone</div>') && courriers()[0].html.includes('+33 600000000'), 'numéro saisi transmis');
    assert.ok(!readFileSync(join(ROOT, 'components', 'StartProjectForm.tsx'), 'utf8').includes('<PhoneInput name="phone" required'), 'téléphone facultatif sur la page');
  }, 'téléphone facultatif');
} finally {
  arreter();
  rmSync(dossier, { recursive: true, force: true });
}

console.log(`${n} groupes de contrôles`);
console.log('OK');
process.exit(0);
