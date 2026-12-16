// Contrôles de la page Elevora CRM (fiches 10 et 11, adaptées : les prix viennent du serveur du SaaS).
// Lancement : node --experimental-strip-types tests/elevora-crm/elevora-crm.check.mjs
// (Node 22.6 ou plus ; Node 24 lit le TypeScript sans option). Affiche « OK » en fin de course.
//
// Le dépôt du site n'a pas de banc de tests : ce script suit la forme demandée par la fiche 10
// (module ES, node:assert/strict). Les montants attendus sont ceux de la fiche 10 (section 8)
// et du compte rendu du 08/12/2026, vérifiés sur le jeu de réponses d'exemple, qui imite le serveur.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { formatEuros, formatPercent } from '../../lib/elevora-crm/format.ts';
import { normalizeApiBase, quoteApiUrl, quoteRequestUrl, signupFallback, signupWithReceipt } from '../../lib/elevora-crm/links.ts';
import {
  answersCode, cardPrice, clampSeats, enterpriseOffer, enterpriseTotal, entryPrice, featuresOffer, includedVolume,
  individualOffers, positionAtLeast, stepFor, volumeForCard,
} from '../../lib/elevora-crm/state.ts';
import { DEMO_CATALOG, DemoChooseOffer, demoQuote } from '../../lib/elevora-crm/demo-data.ts';
import { parseCatalog, parseQuote } from '../../lib/elevora-crm/parse.ts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const C = DEMO_CATALOG;
const BASE = 'https://app.elevora-agency.com';
let n = 0;
const ok = (fn, label) => { fn(); n++; if (process.env.VERBOSE) console.log('  ✓', label); };

// 1. Montants en euros (fiche 10, règle 8).
ok(() => {
  const cases = [[1500, '15 €'], [1250, '12,50 €'], [7080, '70,80 €'], [70800, '708 €'], [1234500, '12 345 €'], [123456, '1 234,56 €'], [0, '0 €']];
  for (const [c, s] of cases) assert.equal(formatEuros(c), s, `formatEuros(${c})`);
  assert.throws(() => formatEuros(1.5), RangeError);
  assert.throws(() => formatEuros(-1), RangeError);
  assert.equal(formatPercent(1500), '15 %');
  assert.equal(formatPercent(1250), '12,5 %');
  assert.equal(formatPercent(0), '0 %');
}, 'formatEuros, formatPercent');

// 2. Liens vers l'application : jamais de « ? », le choix passe dans le fragment.
ok(() => {
  assert.equal(signupWithReceipt(BASE, 'abc.def'), `${BASE}/signup#devis=abc.def`);
  assert.equal(signupFallback(BASE), `${BASE}/signup`);
  assert.equal(signupFallback(BASE, 'croissance'), `${BASE}/signup#offer=croissance`);
  assert.equal(signupFallback(BASE, 'entreprise', 3), `${BASE}/signup#offer=entreprise&seats=3`);
  assert.equal(quoteRequestUrl(BASE), `${BASE}/quote-request`);
  for (const u of [signupWithReceipt(BASE, 'x'), signupFallback(BASE, 'pilotage'), signupFallback(BASE, 'entreprise', 2), quoteRequestUrl(BASE)]) assert.ok(!u.includes('?'), u);
  assert.equal(quoteApiUrl(BASE, { selectedOffer: 'croissance', volume: 50, answers: '110' }), `${BASE}/public/site/quote?selected_offer=croissance&volume=50&answers=110`);
  assert.equal(normalizeApiBase(undefined), BASE);
  assert.equal(normalizeApiBase('http://app.elevora-agency.com'), BASE, 'http refusé hors localhost');
  assert.equal(normalizeApiBase('https://user:pw@evil.example'), BASE, 'identifiants refusés');
  assert.equal(normalizeApiBase('pas une adresse'), BASE);
  assert.equal(normalizeApiBase('https://staging.elevora-agency.com/'), 'https://staging.elevora-agency.com');
  assert.equal(normalizeApiBase('http://localhost:8080'), 'http://localhost:8080');
}, 'liens');

// 3. Jeu d'exemple : prix mensuels de la fiche 10 (section 8) lus dans les étapes du catalogue.
ok(() => {
  assert.ok(parseCatalog(C), 'le jeu d\'exemple passe le contrôle de forme');
  const at = (v, offer) => stepFor(C, v).offers.find((o) => o.offer === offer);
  const expect = [[10, 'essentiel', 1250, 1500], [20, 'essentiel', 1750, 2100], [40, 'essentiel', 2750, 3300], [50, 'croissance', 3250, 3900],
    [75, 'croissance', 4500, 5400], [90, 'croissance', 5250, 6300], [100, 'pilotage', 5750, 6900], [150, 'pilotage', 8250, 9900], [200, 'pilotage', 10750, 12900]];
  for (const [v, o, ht, ttc] of expect) {
    assert.deepEqual(cardPrice(at(v, o), 'monthly'), { ht, ttc }, `${o} à ${v}`);
    assert.equal(at(v, o).yearly_price_ht_cents, ht * 10, `annuel = 10 mois (${o} à ${v})`);
  }
  assert.deepEqual(cardPrice(at(20, 'essentiel'), 'yearly'), { ht: 17500, ttc: 21000 });
  assert.deepEqual(entryPrice(C), { ht: 1250, ttc: 1500 });
}, 'prix des cartes');

// 4. États des cartes (fiche 10 : volumes 20, 75 et 150) et carte « sur devis » au maximum.
ok(() => {
  const view = (v) => stepFor(C, v).offers.map((c) => {
    const start = C.offers.find((o) => o.offer === c.offer).ai_volume;
    const threshold = c.position === 'above' ? c.range_start : c.position === 'below' ? c.range_end : null;
    return [c.offer, c.position, includedVolume(v, start), threshold];
  });
  assert.deepEqual(view(20), [['essentiel', 'proposed', 20, null], ['croissance', 'above', 50, 50], ['pilotage', 'above', 100, 100]]);
  assert.deepEqual(view(75), [['essentiel', 'below', 75, 49], ['croissance', 'proposed', 75, null], ['pilotage', 'above', 100, 100]]);
  assert.deepEqual(view(150), [['essentiel', 'below', 150, 49], ['croissance', 'below', 150, 99], ['pilotage', 'proposed', 150, null]]);
  for (const s of C.steps) {
    assert.equal(s.offers.filter((o) => o.position === 'proposed').length, 1, `une seule offre proposée à ${s.volume}`);
    assert.equal(s.quote_card, s.volume === C.slider.max);
    // L'offre proposée n'est jamais plus chère qu'une autre au même volume.
    const p = s.offers.find((o) => o.offer === s.proposed_offer).monthly_price_ht_cents;
    for (const o of s.offers) assert.ok(p <= o.monthly_price_ht_cents, `offre proposée la moins chère à ${s.volume}`);
  }
}, 'cartes');

// 5. Questionnaire : offre des fonctions (table du plan) puis recommandation lue dans le catalogue (fiche 10, règle 5).
ok(() => {
  const ordered = individualOffers(C).map((o) => o.offer);
  const offerIfYes = ['croissance', 'croissance', 'pilotage'];
  const recommend = (answers, volume) => {
    const feat = featuresOffer(answers, offerIfYes, ordered);
    const rec = stepFor(C, volume).recommended_by_features_offer[feat];
    const start = C.offers.find((o) => o.offer === rec).ai_volume;
    return [rec, volume < start ? positionAtLeast(C.slider.positions, start) : volume];
  };
  const F = false, T = true;
  assert.deepEqual(recommend([F, F, F], 20), ['essentiel', 20]);
  assert.deepEqual(recommend([T, F, F], 20), ['croissance', 50]);
  assert.deepEqual(recommend([F, T, F], 20), ['croissance', 50]);
  assert.deepEqual(recommend([F, F, T], 20), ['pilotage', 100]);
  assert.deepEqual(recommend([F, F, F], 150), ['pilotage', 150]);
  assert.deepEqual(recommend([T, F, F], 75), ['croissance', 75]);
  assert.deepEqual(recommend([T, F, T], 10), ['pilotage', 100]);
  assert.equal(answersCode([null, null, null]), '');
  assert.equal(answersCode([true, null, false]), '100');
  assert.equal(answersCode([true, true, false]), '110');
}, 'questionnaire');

// 6. Licences Entreprise : 99 € TTC (82,50 € HT) pour 2, puis 20 € HT par licence (décision du 09/12).
ok(() => {
  const ent = enterpriseOffer(C);
  assert.deepEqual(enterpriseTotal(ent, 2), { ht: 8250, ttc: 9900 });
  assert.deepEqual(enterpriseTotal(ent, 5), { ht: 14250, ttc: 17100 });
  assert.equal(ent.ai_documents_per_license, 100);
  for (const [raw, want] of [['1', 2], ['51', 50], ['', 2], ['abc', 2], ['2.7', 2], [' 7 ', 7], [3, 3]]) assert.equal(clampSeats(raw, 2, 50), want, `licences ${raw}`);
}, 'Entreprise');

// 7. Devis de démonstration = exemples du compte rendu du 08/12/2026 ; bornes du serveur.
ok(() => {
  const q = demoQuote({ selectedOffer: '', volume: 20, answers: '110' });
  assert.equal(q.recommended_offer, 'croissance');
  assert.deepEqual([q.choice.offer, q.choice.volume, q.ht_cents, q.vat_cents, q.ttc_cents], ['croissance', 50, 3250, 650, 3900]);
  const comp = demoQuote({ selectedOffer: 'composition', modules: ['F1'] });
  assert.deepEqual([comp.ht_cents, comp.vat_cents, comp.ttc_cents], [1900, 380, 2280]);
  const ent = demoQuote({ selectedOffer: 'entreprise', seats: 5 });
  assert.deepEqual(ent.lines.map((l) => [l.code, l.quantity, l.monthly_cents]), [['entreprise', 1, 8250], ['seats', 3, 6000]]);
  assert.throws(() => demoQuote({ selectedOffer: 'essentiel', volume: 150 }), DemoChooseOffer, 'volume au-delà de la plage refusé');
  assert.throws(() => demoQuote({ selectedOffer: 'entreprise', seats: 1 }), DemoChooseOffer);
  // Volume envoyé pour une carte grisée : ramené dans la plage de l'offre (le serveur refuse au-delà).
  const below = stepFor(C, 150).offers.find((o) => o.offer === 'essentiel');
  assert.equal(volumeForCard(below, 150), 49);
  assert.doesNotThrow(() => demoQuote({ selectedOffer: 'essentiel', volume: volumeForCard(below, 150) }));
}, 'devis de démonstration');

// 8. Contrôle de forme : réponses inattendues refusées, reçu limité à des caractères sûrs.
ok(() => {
  assert.equal(parseCatalog(null), null);
  assert.equal(parseCatalog({ ...C, steps: C.steps.slice(1) }), null, 'étapes et positions incohérentes');
  assert.equal(parseCatalog({ ...C, offers: [{ ...C.offers[0], monthly_price_ht_cents: '12,50' }] }), null);
  const q = demoQuote({ selectedOffer: 'essentiel', volume: 10 });
  assert.ok(parseQuote(q));
  assert.equal(parseQuote({ ...q, receipt: 'abc"><script>' }), null);
  assert.equal(parseQuote({ ...q, ttc_cents: -1 }), null);
}, 'contrôle de forme');

// 9. Fichiers livrés : aucun prix, quota ou durée d'essai d'avant, aucun marqueur « [si … ] » restant,
//    aucun montant écrit en dur hors du jeu d'exemple, aucun affichage du prix du document supplémentaire.
ok(() => {
  const files = [];
  const walk = (d) => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (/\.(tsx?|mjs)$/.test(f)) files.push(p); } };
  for (const d of ['app/elevora-crm', 'components/elevora-crm', 'lib/elevora-crm']) walk(join(ROOT, d));
  files.push(join(ROOT, 'components/CrmTarifCard.tsx'), join(ROOT, 'components/CrmCrossLink.tsx'));
  for (const f of files) {
    const src = readFileSync(f, 'utf8');
    const demo = f.endsWith('demo-data.ts');
    // Les commentaires citent l'ancien texte du livret : on ne contrôle que le code et les chaînes.
    const code = src.replace(/\/\*[\s\S]*?\*\//g, '').split('\n').filter((l) => !l.trim().startsWith('//')).join('\n');
    for (const bad of ['15 € HT', '29 € HT', '49 € HT', '490 € HT', '300 documents', '20 documents par mois', 'pendant 14 jours', 'sans carte bancaire', '[si en service]', '[si branchée]', '[tant que non branchée]']) {
      assert.ok(!code.includes(bad), `${f} contient « ${bad} »`);
    }
    if (!demo) {
      assert.ok(!/\b(1250|3250|5750|8250|12500|32500|57500)\b/.test(code), `${f} : montant en dur`);
      assert.ok(!/extra_?document|EXTRA\./i.test(code), `${f} : prix du document supplémentaire`);
    }
  }
  // Dans les composants, la ligne « documents » d'un devis (prix des documents en plus) n'est jamais affichée.
  const shown = readdirSync(join(ROOT, 'components/elevora-crm')).map((f) => readFileSync(join(ROOT, 'components/elevora-crm', f), 'utf8')).join('\n');
  assert.ok(!/q\.lines\.map/.test(readFileSync(join(ROOT, 'components/elevora-crm/EcrmQuestionnaire.tsx'), 'utf8')), 'le questionnaire n\'affiche pas les lignes du devis');
  assert.ok(shown.includes("selectedOffer: 'composition'"), 'seule la composition affiche des lignes');
}, 'contenu des fichiers');

// 10. Intégrations (fiche 11) : menu, carte Tarifs, encart, plan du site, CSP.
ok(() => {
  const read = (p) => readFileSync(join(ROOT, p), 'utf8');
  const header = read('components/Header.tsx');
  // Deux univers (16/12/2026) : le lien du menu de bureau est remplacé par le commutateur d'univers,
  // présent trois fois (bureau, pastille téléphone, tiroir) ; le tiroir garde son lien juste après Tarifs.
  const code = header.split('\n').filter((l) => !/^\s*(\/\/|\{\/\*|<Link href="\/elevora-crm" className=\{`hdr-link)/.test(l)).join('\n');
  assert.equal((code.match(/<CommutateurUnivers actuel="agence"/g) || []).length, 3, 'commutateur : bureau, pastille téléphone, tiroir');
  const tiroir = code.slice(code.indexOf('hdr-mobile-drawer'));
  assert.ok(tiroir.indexOf('>Tarifs</Link>') > 0 && tiroir.indexOf('>Tarifs</Link>') < tiroir.indexOf('href="/elevora-crm" className="drawer-link"'), 'tiroir : juste après Tarifs');
  assert.ok(tiroir.includes('>{NOM_PRODUIT}</Link>'), 'tiroir : nom du produit en constante');
  const tarifs = read('app/(agence)/tarifs/page.tsx');
  assert.ok(tarifs.includes('import CrmTarifCard from "@/components/CrmTarifCard";') && tarifs.includes('<CrmTarifCard />'));
  const crm = read('app/(agence)/services/crm-outil-de-gestion/CrmClient.tsx');
  assert.ok(crm.indexOf('<CrmCrossLink />') > 0 && crm.indexOf('<CrmCrossLink />') < crm.indexOf('{/* 7 — CTA'), 'encart avant l\'appel final');
  assert.ok(read('app/sitemap.ts').includes("{ url: '/elevora-crm', priority: 0.9, changeFrequency: 'monthly' as const }"));
  const cfg = read('next.config.js');
  assert.ok(/connect-src 'self' \$\{crmApiOrigin\}/.test(cfg), 'API du SaaS autorisée en connect-src');
  const card = read('components/CrmTarifCard.tsx');
  assert.ok(card.includes('entryPrice(catalog)') && card.includes('href="/elevora-crm"'));
  assert.ok(!card.includes("'use client'"));
  const xlink = read('components/CrmCrossLink.tsx');
  assert.ok(xlink.includes('<aside className="crm-xlink" aria-label={NOM_PRODUIT}>') && xlink.includes('href="/elevora-crm"'));
  const page = read('app/elevora-crm/page.tsx');
  assert.ok(page.includes("canonical: PATH") && page.includes("const PATH = '/elevora-crm'"));
}, 'intégrations');

console.log(`${n} groupes de contrôles`);
console.log('OK');
