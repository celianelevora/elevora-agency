// Contrôles de la page Elevora CRM (fiches 10 et 11, adaptées : les prix viennent du serveur du SaaS).
// Lancement : node --experimental-strip-types tests/elevora-crm/elevora-crm.check.mjs
// (Node 22.6 ou plus ; Node 24 lit le TypeScript sans option). Affiche « OK » en fin de course, ou la liste de tous les écarts (code de sortie 1).
//
// Le dépôt du site n'a pas de banc de tests : ce script suit la forme demandée par la fiche 10
// (module ES, node:assert/strict). Les montants attendus sont ceux de la fiche 10 (section 8)
// et du compte rendu du 08/12/2026, vérifiés sur le jeu de réponses d'exemple, qui imite le serveur.
import strict from 'node:assert/strict';
import { existsSync, readFileSync as lireBrut, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { formatEuros, formatPercent } from '../../lib/elevora-crm/format.ts';
import { lostSelection, normalizeApiBase, quoteApiUrl, quoteRequestUrl, signupFallback, signupWithReceipt } from '../../lib/elevora-crm/links.ts';
import {
  answersCode, cardPrice, clampSeats, enterpriseExtraSeat, enterpriseOffer, enterpriseTotal, entryPrice, featuresOffer, includedVolume,
  individualOffers, positionAtLeast, stepFor, volumeForCard,
} from '../../lib/elevora-crm/state.ts';
import { DEMO_CATALOG, DemoChooseOffer, demoQuote } from '../../lib/elevora-crm/demo-data.ts';
import { parseCatalog, parseQuote } from '../../lib/elevora-crm/parse.ts';
import { GRILLE_V3, TAILLES_V3, catalogueGrilleV3, entrepriseAnnuelHtCents, entrepriseHtCents, minimumALaCarteHtCents, modeModuleIa, ttcCents } from '../../lib/elevora-crm/grille-v3.ts';
import { DUREE_ESSAI_JOURS, JOURS_EFFACEMENT_APRES_ESSAI } from '../../lib/produit.ts';
import { BESOINS, ETAPES, QUESTIONS, besoinsDe, choixVisibles, conseiller, estRepondue, etapeComplete, liste, precisionDe, premiereIncomplete, reponsesUtiles } from '../../lib/elevora-crm/questionnaire-long.ts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const C = DEMO_CATALOG;
const BASE = 'https://app.elevora-agency.com';
// Les textes sont lus avec des fins de ligne Unix : sous Windows, git écrit « \r\n » et les motifs sur plusieurs lignes échouaient à tort.
const readFileSync = (f, code) => { const t = lireBrut(f, code); return typeof t === 'string' ? t.replace(/\r\n/g, '\n') : t; };

// Un écart ne coupe plus la suite : chacun est noté, tous les contrôles passent, la liste sort à la fin et le code de sortie vaut 1.
// Seule limite : une erreur du contrôle lui-même (motif introuvable, fichier absent) arrête son groupe, et c'est écrit dans la liste.
let n = 0, groupe = 'hors groupe';
const ecarts = [], etiquettes = new Map();
const noter = (e, arret) => {
  // le premier appel vu dans la pile est l'enveloppe ci-dessous : la ligne utile est la suivante
  const lignes = [...String(e?.stack ?? '').matchAll(/elevora-crm\.check\.mjs:(\d+)/g)].map((m) => +m[1]);
  const [titre, ...detail] = String(e?.message ?? e).trim().split('\n');
  const motif = [titre, ...detail.filter((l) => /^[+-] /.test(l) && !/actual|expected/.test(l)).slice(0, 12)].join('\n      ');
  ecarts.push({ ligne: lignes[arret ? 0 : 1] ?? '?', groupe, motif: arret ? `${motif}\n      (la fin de ce groupe n’a pas pu être contrôlée)` : motif });
};
// Dans la fonction donnée à `throws` ou `doesNotThrow`, une assertion doit vraiment lever : elle n'est pas notée.
let essai = 0;
const assert = new Proxy(strict, {
  get: (o, nom) => (typeof o[nom] !== 'function' || nom === 'AssertionError' ? o[nom] : (...a) => {
    if (essai) return o[nom](...a);
    const sousEssai = nom === 'throws' || nom === 'doesNotThrow';
    if (sousEssai) essai++;
    try { return o[nom](...a); } catch (e) { noter(e, false); } finally { if (sousEssai) essai--; }
  }),
});
const ok = (fn, label) => {
  const avant = ecarts.length;
  groupe = label;
  try { fn(); } catch (e) { noter(e, true); }
  groupe = 'hors groupe';
  etiquettes.set(label, ecarts.length === avant);
  if (ecarts.length === avant) n++;
  if (process.env.VERBOSE) console.log(ecarts.length === avant ? '  ✓' : '  ✗', label);
};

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
  // 21/12/2026 (décision de Célian) : volumes de départ 10, 25 et 50 ; mêmes prix de base, même prix du document en plus (0,50 € HT).
  const expect = [[10, 'essentiel', 1250, 1500], [20, 'essentiel', 1750, 2100], [40, 'essentiel', 2750, 3300], [25, 'croissance', 3250, 3900],
    [50, 'croissance', 4500, 5400], [75, 'croissance', 5750, 6900], [90, 'croissance', 6500, 7800], [50, 'pilotage', 5750, 6900],
    [100, 'pilotage', 8250, 9900], [150, 'pilotage', 10750, 12900], [200, 'pilotage', 13250, 15900]];
  for (const [v, o, ht, ttc] of expect) {
    assert.deepEqual(cardPrice(at(v, o), 'monthly'), { ht, ttc }, `${o} à ${v}`);
    assert.equal(at(v, o).yearly_price_ht_cents, ht * 11, `annuel = 11 mois (${o} à ${v})`);
  }
  assert.deepEqual(cardPrice(at(20, 'essentiel'), 'yearly'), { ht: 19250, ttc: 23100 });
  assert.deepEqual(entryPrice(C), { ht: 1250, ttc: 1500 });
}, 'prix des cartes');

// 4. États des cartes (fiche 10 : volumes 20, 75 et 150) et carte « sur devis » au maximum.
ok(() => {
  const view = (v) => stepFor(C, v).offers.map((c) => {
    const start = C.offers.find((o) => o.offer === c.offer).ai_volume;
    const threshold = c.position === 'above' ? c.range_start : c.position === 'below' ? c.range_end : null;
    return [c.offer, c.position, includedVolume(v, start), threshold];
  });
  assert.deepEqual(view(20), [['essentiel', 'proposed', 20, null], ['croissance', 'above', 25, 25], ['pilotage', 'above', 50, 50]]);
  assert.deepEqual(view(30), [['essentiel', 'below', 30, 24], ['croissance', 'proposed', 30, null], ['pilotage', 'above', 50, 50]]);
  assert.deepEqual(view(75), [['essentiel', 'below', 75, 24], ['croissance', 'below', 75, 49], ['pilotage', 'proposed', 75, null]]);
  assert.deepEqual(view(150), [['essentiel', 'below', 150, 24], ['croissance', 'below', 150, 49], ['pilotage', 'proposed', 150, null]]);
  for (const s of C.steps) {
    assert.equal(s.offers.filter((o) => o.position === 'proposed').length, 1, `une seule offre proposée à ${s.volume}`);
    assert.equal(s.quote_card, s.volume === C.slider.max);
    // 21/12/2026 : avec les volumes de départ 10, 25 et 50, l'offre proposée n'est plus toujours la moins chère à volume égal
    // (Essentiel à 25 documents coûte moins que Croissance), mais une offre « en dessous » ne peut pas vendre ce volume : sa plage s'arrête avant.
    // On contrôle donc que le volume est dans la plage de l'offre proposée, hors plage des autres, et que la proposée coûte moins
    // que toute offre « au-dessus » (qui prend son propre volume de départ).
    const proposee = s.offers.find((o) => o.offer === s.proposed_offer);
    assert.ok(proposee.range_start <= s.volume && s.volume <= proposee.range_end, `volume dans la plage de l'offre proposée à ${s.volume}`);
    for (const o of s.offers) {
      if (o.position === 'above') assert.ok(s.volume < o.range_start && proposee.monthly_price_ht_cents <= o.monthly_price_ht_cents, `offre proposée moins chère que celles du dessus à ${s.volume}`);
      if (o.position === 'below') assert.ok(s.volume > o.range_end, `offre du dessous hors plage à ${s.volume}`);
    }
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
  assert.deepEqual(recommend([T, F, F], 20), ['croissance', 25]);
  assert.deepEqual(recommend([F, T, F], 20), ['croissance', 25]);
  assert.deepEqual(recommend([F, F, T], 20), ['pilotage', 50]);
  assert.deepEqual(recommend([F, F, F], 150), ['pilotage', 150]);
  assert.deepEqual(recommend([T, F, F], 30), ['croissance', 30]);
  assert.deepEqual(recommend([T, F, F], 75), ['pilotage', 75]);
  assert.deepEqual(recommend([T, F, T], 10), ['pilotage', 50]);
  assert.equal(answersCode([null, null, null]), '');
  assert.equal(answersCode([true, null, false]), '100');
  assert.equal(answersCode([true, true, false]), '110');
}, 'questionnaire');

// 6. Licences Entreprise : 99 € HT pour 2 (décision du 17/12, avant : 99 € TTC), puis 20 € HT par licence (décision du 09/12).
ok(() => {
  const ent = enterpriseOffer(C);
  assert.deepEqual(enterpriseTotal(ent, 2), { ht: 9900, ttc: 11880 });
  assert.deepEqual(enterpriseTotal(ent, 5), { ht: 15900, ttc: 19080 });
  // 21/12/2026 : le prix annuel existe aussi (11 mois payés, comme les trois autres offres).
  assert.deepEqual(enterpriseTotal(ent, 2, 'yearly'), { ht: 108900, ttc: 130680 }, 'total annuel publié par le jeu d’exemple');
  assert.deepEqual(enterpriseTotal(ent, 5, 'yearly'), { ht: 174900, ttc: 209880 });
  assert.equal(ent.ai_documents_per_license, 100);
  for (const [raw, want] of [['1', 2], ['51', 50], ['', 2], ['abc', 2], ['2.7', 2], [' 7 ', 7], [3, 3]]) assert.equal(clampSeats(raw, 2, 50), want, `licences ${raw}`);
}, 'Entreprise');

// 7. Devis de démonstration = exemples du compte rendu du 08/12/2026 ; bornes du serveur.
ok(() => {
  const q = demoQuote({ selectedOffer: '', volume: 20, answers: '110' });
  assert.equal(q.recommended_offer, 'croissance');
  assert.deepEqual([q.choice.offer, q.choice.volume, q.ht_cents, q.vat_cents, q.ttc_cents], ['croissance', 25, 3250, 650, 3900]);
  const comp = demoQuote({ selectedOffer: 'composition', modules: ['F1'] });
  assert.deepEqual([comp.ht_cents, comp.vat_cents, comp.ttc_cents], [1900, 380, 2280]);
  const ent = demoQuote({ selectedOffer: 'entreprise', seats: 5 });
  assert.deepEqual(ent.lines.map((l) => [l.code, l.quantity, l.monthly_cents]), [['entreprise', 1, 9900], ['seats', 3, 6000]]);
  assert.throws(() => demoQuote({ selectedOffer: 'essentiel', volume: 150 }), DemoChooseOffer, 'volume au-delà de la plage refusé');
  assert.throws(() => demoQuote({ selectedOffer: 'entreprise', seats: 1 }), DemoChooseOffer);
  // Volume envoyé pour une carte grisée : ramené dans la plage de l'offre (le serveur refuse au-delà).
  const below = stepFor(C, 150).offers.find((o) => o.offer === 'essentiel');
  assert.equal(volumeForCard(below, 150), 24);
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
    // grille-v3.ts : la grille v3 écrite dans le site (repli S6), relue contre le SaaS au groupe 15.
    const demo = f.endsWith('demo-data.ts') || f.endsWith('grille-v3.ts');
    // Les commentaires citent l'ancien texte du livret : on ne contrôle que le code et les chaînes.
    const code = src.replace(/\/\*[\s\S]*?\*\//g, '').split('\n').filter((l) => !l.trim().startsWith('//')).join('\n');
    for (const bad of ['15 € HT', '29 € HT', '49 € HT', '490 € HT', '300 documents', '20 documents par mois', 'pendant 14 jours', 'avec carte bancaire', 'sans débit', 'Carte bancaire à l’inscription', '[si en service]', '[si branchée]', '[tant que non branchée]']) {
      assert.ok(!code.includes(bad), `${f} contient « ${bad} »`);
    }
    if (!demo) {
      assert.ok(!/\b(1250|3250|5750|8250|9900|12500|32500|57500|13750|35750|63250|108900)\b/.test(code), `${f} : montant en dur`);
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
  // L'appel final est le pied commun, posé par la mise en page après le contenu : l'encart, dans la page, le précède.
  // Commentaires retirés avant lecture : un pied mis en commentaire ne compte pas.
  const nu = (p) => read(p).replace(/\/\*[\s\S]*?\*\//g, '');
  assert.ok(crm.includes('<CrmCrossLink />'), 'encart présent dans la page');
  const miseEnPage = nu('app/(agence)/layout.tsx');
  const contenu = miseEnPage.indexOf('{children}'), appel = miseEnPage.indexOf('<FinAgence />');
  assert.ok(contenu > 0 && appel > contenu, 'la page se termine par l\'appel final commun');
  assert.ok(miseEnPage.includes('import FinAgence from "@/components/agence/FinAgence";'), 'appel final commun : le bon composant');
  assert.ok(/<BoutonRose[^>]*href="\/demarrer-un-projet"/.test(nu('components/agence/FinAgence.tsx')), 'appel final : le bouton mène au démarrage de projet');
  assert.ok(read('app/sitemap.ts').includes("{ url: '/elevora-crm', priority: 0.9, changeFrequency: 'monthly' as const }"));
  const cfg = read('next.config.js');
  assert.ok(/connect-src 'self' \$\{crmApiOrigin\}/.test(cfg), 'API du SaaS autorisée en connect-src');
  const card = read('components/CrmTarifCard.tsx');
  assert.ok(card.includes('entryPrice(catalog)') && card.includes('href="/elevora-crm"'));
  assert.ok(!card.includes("'use client'"));
  const xlink = read('components/CrmCrossLink.tsx');
  assert.ok(xlink.includes('<aside className="crm-xlink" aria-label={NOM_PRODUIT}>') && xlink.includes('href="/elevora-crm"'));
  const page = read('app/(accueils)/elevora-crm/page.tsx');
  assert.ok(page.includes("canonical: PATH") && page.includes("const PATH = '/elevora-crm'"));
}, 'intégrations');

// 11. Deux univers (16/12/2026) : nom du produit en constante, aucun prix en dur, modules hors vente jamais
//     achetables, fonds tous déclarés dans le manifeste, seuil non indexé et absent du plan du site.
ok(() => {
  const read = (p) => readFileSync(join(ROOT, p), 'utf8');
  const strip = (src) => src.replace(/\/\*[\s\S]*?\*\//g, '').split('\n').filter((l) => !l.trim().startsWith('//') && !l.trim().startsWith('*') && !l.trim().startsWith('{/*')).join('\n');
  const nouveaux = [
    'app/(accueils)/elevora-crm/page.tsx', 'app/elevora-crm/layout.tsx', 'app/elevora-crm/modules/page.tsx', 'app/elevora-crm/tarifs/page.tsx', 'app/elevora-crm/tarifs/equipes/page.tsx', 'components/elevora-crm/EcrmBascule.tsx',
    'app/seuil/page.tsx', 'components/CommutateurUnivers.tsx', 'components/produit/ProduitHeader.tsx', 'components/Footer.tsx', 'components/elevora-crm/EcrmFinal.tsx',
    'components/produit/VideoModule.tsx', 'lib/produit-textes.ts', 'lib/produit-seo.ts',
    'app/elevora-crm/metiers/page.tsx', 'app/elevora-crm/metiers/[metier]/page.tsx', 'app/elevora-crm/securite/page.tsx',
    'components/produit/CarteModule.tsx', 'components/produit/BlocSurMesure.tsx', 'lib/metiers-produit.ts',
  ];
  for (const f of nouveaux) {
    const code = strip(read(f));
    assert.ok(!code.includes('Elevora CRM'), `${f} : nom du produit écrit en dur (utiliser NOM_PRODUIT)`);
    assert.ok(!/\d[\d\s  ]*(,\d+)?\s?(€|euros?\b)/.test(code), `${f} : montant écrit en dur`);
    assert.ok(!/[-−]\s?\d+\s?%|\b\d+\s?%\s+de\s+remise|plafond/i.test(code), `${f} : remise ou plafond écrit en dur`);
  }
  const { MODULES, FAMILLES } = { MODULES: JSON.parse(read('lib/modules-produit.ts').split('export const MODULES: ModuleProduit[] = ')[1].replace(/;\s*$/, '')), FAMILLES: null };
  assert.ok(MODULES.length > 0 && MODULES.every((m) => typeof m.enVente === 'boolean'), 'instantané des modules');
  const page = read('app/elevora-crm/modules/page.tsx');
  assert.ok(page.includes("m.enVente ? MODULES_PAGE.disponible : MODULES_PAGE.bientot"), 'état « Bientôt disponible » pour les modules hors vente');
  assert.ok(page.includes('<VideoModule src={VIDEOS_MODULES[m.code]}'), 'un cadre vidéo par module');
  const videos = read('lib/videos-modules.ts');
  for (const m of MODULES) assert.ok(new RegExp(`"${m.code}":`).test(videos), `adresse de vidéo prévue pour ${m.code}`);
  // Fonds : toute variable --fond-<clé> utilisée existe dans le manifeste.
  const manifeste = read('lib/fonds.ts');
  const cles = [...manifeste.matchAll(/cle: '([a-z0-9-]+)'/g)].map((x) => x[1]);
  const styles = ['app/elevora-crm/produit.css', 'app/seuil/seuil.css', 'components/elevora-crm/styles.ts'].map(read).join('\n');
  for (const [, cle] of styles.matchAll(/var\(--fond-([a-z0-9-]+)\)/g)) assert.ok(cles.includes(cle), `fond inconnu du manifeste : ${cle}`);
  assert.ok(!/url\('\/(fond-tarifs-master|faq-fond|reali-cta-bg|tarifs-bg-cta)/.test(strip(read('components/elevora-crm/styles.ts'))), 'les 4 emplacements passent par le manifeste');
  // Seuil : non indexé, hors plan du site.
  const seuil = read('app/seuil/page.tsx');
  assert.ok(/robots: \{ index: false, follow: false/.test(seuil), 'seuil non indexé');
  assert.ok(!read('app/sitemap.ts').includes("url: '/seuil'"), 'seuil absent du plan du site');
  assert.ok(read('app/sitemap.ts').includes("url: '/elevora-crm/modules'") && read('app/sitemap.ts').includes("url: '/elevora-crm/tarifs'"));
  // Commutateur dans l'en-tête du produit.
  assert.ok((read('components/produit/ProduitHeader.tsx').match(/<CommutateurUnivers actuel="produit"/g) || []).length === 3, 'commutateur : bureau, pastille téléphone, tiroir');
}, 'deux univers');

// 12. Pages par métier et page Sécurité (16/12/2026).
const metiers = await import('../../lib/metiers-produit.ts');
const textes = readFileSync(join(ROOT, 'lib/produit-textes.ts'), 'utf8');
ok(() => {
  const read = (p) => readFileSync(join(ROOT, p), 'utf8');
  const { METIERS, modulesDuMetier, estDisponible } = metiers;
  const MODULES = JSON.parse(read('lib/modules-produit.ts').split('export const MODULES: ModuleProduit[] = ')[1].replace(/;\s*$/, ''));
  assert.deepEqual(METIERS.map((m) => m.famille), ['BA', 'EN', 'IM', 'CA', 'RE', 'JU', 'CO'], 'les 7 familles métier');
  assert.equal(new Set(METIERS.map((m) => m.slug)).size, METIERS.length, 'adresses uniques');
  const fonds = read('lib/fonds.ts');
  const css = read('app/elevora-crm/produit.css');
  for (const m of METIERS) {
    assert.ok(/^[a-z-]+$/.test(m.slug), m.slug);
    assert.ok(textes.includes(`'${m.slug}': {`), `texte du métier ${m.slug}`);
    assert.ok(fonds.includes(`cle: 'produit-metier-${m.slug}'`), `fond du métier ${m.slug}`);
    assert.ok(css.includes(`var(--fond-produit-metier-${m.slug})`), `fond posé : ${m.slug}`);
    const { propres, prerequis } = modulesDuMetier(m.famille, MODULES);
    assert.ok(propres.length > 0 && propres.every((x) => x.famille === m.famille));
    assert.ok(prerequis.every((x) => x.famille !== m.famille), 'prérequis hors famille');
    const tous = new Set([...propres, ...prerequis].map((x) => x.code));
    for (const x of [...propres, ...prerequis]) for (const r of x.requiert) assert.ok(tous.has(r), `${x.code} : ${r} manque`);
  }
  // Disponibilité : le serveur fait foi ; l'instantané ne sert que s'il ne répond pas.
  const liste = (...codes) => ({ modules: codes.map((code) => ({ code })) });
  assert.equal(estDisponible({ code: 'BA1', enVente: false }, liste('F1')), false);
  assert.equal(estDisponible({ code: 'BA1', enVente: false }, liste('F1', 'BA1')), true);
  assert.equal(estDisponible({ code: 'F1', enVente: true }, liste('V1')), false);
  assert.equal(estDisponible({ code: 'F1', enVente: true }, null), true);
  assert.equal(estDisponible({ code: 'BA1', enVente: false }, null), false);
  assert.equal(estDisponible({ code: 'F1', enVente: true }, liste()), true);
  // Aucun total ni prix sur les pages métier.
  for (const f of ['app/elevora-crm/metiers/page.tsx', 'app/elevora-crm/metiers/[metier]/page.tsx', 'components/produit/CarteModule.tsx']) {
    assert.ok(!/formatEuros|_cents|requestQuote/.test(read(f)), `${f} : aucun montant`);
  }
}, 'métiers');

ok(() => {
  const read = (p) => readFileSync(join(ROOT, p), 'utf8');
  const securite = textes.slice(textes.indexOf('export const SECURITE'), textes.indexOf('// Fin de SECURITE'));
  assert.ok(securite.length > 1000, 'textes de la page Sécurité');
  const code = securite.split('\n').filter((l) => !l.trim().startsWith('//')).join('\n');
  assert.ok(!/certifi|ISO ?27|HDS|SecNumCloud|99,\d|taux de disponibilité|chiffrées? au repos|disques? chiffrés?/i.test(code), 'aucune promesse non prouvée');
  // 28/12/2026 : la base de production passe de Paris à Zurich (décision de Célian).
  assert.ok(code.includes('La base de données est à Zurich, en Suisse') && !code.includes('Paris'), 'la base de données est à Zurich, en Suisse');
  assert.ok(read('lib/elevora-crm/copy.ts').includes('SECURITY_PAGE_URL: string | null = PAGES_PRODUIT.securite'), 'lien Sécurité du bloc de confiance');
  // Devis CRM sur mesure : le formulaire existant, aucune nouvelle route d'envoi.
  assert.ok(read('components/elevora-crm/EcrmEnterprise.tsx').includes('href="/demarrer-un-projet"'));
  assert.ok(read('components/produit/BlocSurMesure.tsx').includes('href="/demarrer-un-projet"'));
  assert.ok(read('components/Footer.tsx').includes("'/demarrer-un-projet'"), 'pied de page unique : lien vers le formulaire de projet');
  assert.deepEqual(readdirSync(join(ROOT, 'app/api')), ['contact'], 'aucune nouvelle route');
  const plan = read('app/sitemap.ts');
  assert.ok(plan.includes("url: '/elevora-crm/metiers'") && plan.includes("url: '/elevora-crm/securite'") && plan.includes('METIERS.map'));
  const entete = read('components/produit/ProduitHeader.tsx');
  assert.ok(entete.includes('PAGES_PRODUIT.metiers') && entete.includes('PAGES_PRODUIT.securite'), 'menu');
}, 'sécurité, devis, plan du site');

// 14. Décisions de Célian des 17 et 20/12/2026 (S1 bis, S9, S10) : Jarvis (IA6) ni affiché ni achetable, Bulle (IA5) à une seule offre
//     « Lire et agir », facture électronique présentée avec SUPER PDP et jamais vendue avant son raccordement, « Démarrer un projet »
//     à la place de « Sur devis », remises de l'exemple identiques à la grille v3 du SaaS.
ok(() => {
  const read = (p) => readFileSync(join(ROOT, p), 'utf8');
  const site = read('lib/modules-site.ts');
  assert.match(site, /MODULES_NON_PROMIS: readonly string\[\] = \[[^\]]*'IA6'[^\]]*\]/, 'IA6 non promis');
  const textes = site.slice(site.indexOf('export const TEXTES_SITE'), site.indexOf('export const MODULES:'));
  const ia5 = textes.slice(textes.indexOf('IA5:'), textes.indexOf('F3:'));
  assert.ok(ia5.includes('Une seule offre, Lire et agir'), 'Bulle : une seule offre');
  assert.ok(!/['"]Lire\.|Lire ou|Bulle Lire[^ ]| 9 ?€/.test(ia5.replace(/Lire et agir/g, '')), 'aucune offre « Lire » seule');
  assert.ok(!/\d[\d\s  ]*(,\d+)?\s?(€|euros?\b)/.test(textes), 'aucun prix en dur dans les textes des modules');
  assert.ok(site.includes("puces: (TEXTES_SITE[m.code]?.puces ?? m.puces)"), 'les puces du site remplacent celles de l’instantané');
  assert.ok(/\.\.\.\(TEXTES_SITE\[m\.code\] \?\? \{\}\)/.test(site), 'nom et phrase du site');
  const api = read('lib/elevora-crm/api.ts');
  assert.ok(api.includes('TEXTES_SITE[m.code] ? { ...m, name: TEXTES_SITE[m.code].nom, description: TEXTES_SITE[m.code].phrase } : m'), 'texte du site aussi dans le configurateur');
  const f3 = textes.slice(textes.indexOf('F3:'));
  assert.ok(f3.includes('SUPER PDP') && f3.includes('représentant légal') && f3.includes('si vous n’avez pas déjà de plateforme'), 'F3 selon SUPER PDP');
  assert.ok(site.includes('export const F3_EN_SERVICE = false;') && site.includes("MODULES_BIENTOT: readonly string[] = F3_EN_SERVICE ? [] : ['F3']"), 'F3 non vendu avant raccordement');
  const copy = read('lib/elevora-crm/copy.ts');
  const faq = copy.slice(copy.indexOf("q: 'Et la facture électronique ?'"), copy.indexOf('remplace-t-il mon comptable'));
  assert.ok((faq.match(/SUPER PDP/g) || []).length >= 4 && faq.includes('Le module n\'est pas vendu tant que ce raccordement n\'est pas en service.'), 'FAQ selon SUPER PDP');
  assert.ok(!faq.includes('votre plateforme de réception ne change pas.'), 'la réception chez SUPER PDP est proposée');
  for (const f of ['app/(agence)/services/application-web-mobile/AppClient.tsx']) {
    assert.ok(!/>Sur devis</.test(read(f)) && read(f).includes('>Démarrer un projet</span></Link>'), f);
  }
  // 26/12/2026 : sur CRM/ERP, sous le prix, « Discuter de mon outil » et « Démarrer un projet » disaient la même chose. Consigne de relecture du
  //   25/12 au soir : le bouton rose reste, le second lien devient « Voir tous les tarifs ». « Démarrer un projet » reste sur la page par le pied commun.
  const crmErp = 'app/(agence)/services/crm-outil-de-gestion/CrmClient.tsx';
  assert.ok(!/>Sur devis</.test(read(crmErp)), `${crmErp} : jamais « Sur devis »`);
  assert.ok(/<Link href="\/tarifs"[^>]*>Voir tous les tarifs<\/Link>/.test(read(crmErp)), `${crmErp} : lien « Voir tous les tarifs »`);
  assert.ok(/<BoutonRose [^>]*href="\/demarrer-un-projet">Démarrer un projet<\/BoutonRose>/.test(read('components/agence/FinAgence.tsx')) && read('app/(agence)/layout.tsx').includes('<FinAgence />'), 'pied commun des pages de l’agence : « Démarrer un projet »');
  assert.ok(read('app/(agence)/tarifs/page.tsx').includes('amount: "Démarrer un projet",'), 'Tarifs : Démarrer un projet');
  // 20/12/2026 : la carte « CRM/ERP sur mesure » et la FAQ du produit parlent d'un projet de l'agence : plus de « sur devis ».
  //   Seule la carte du configurateur au-delà du volume maximum (quoteCard) garde « Sur devis » (vrai devis du SaaS).
  const copyCode = copy.replace(/\/\*[\s\S]*?\*\//g, '').split('\n').filter((l) => !l.trim().startsWith('//')).join('\n');
  assert.deepEqual(copyCode.match(/sur devis/gi), ['Sur devis'], '« Sur devis » seulement sur la carte du volume maximum');
  assert.ok(/quoteCard: \{\s*title: 'Sur devis'/.test(copyCode), 'la carte du volume maximum garde « Sur devis »');
  const sur = copyCode.slice(copyCode.indexOf('custom: {'), copyCode.indexOf('tradesTitle'));
  assert.ok(sur.includes("button: 'Démarrer un projet'"), 'carte CRM/ERP sur mesure : Démarrer un projet');
  // Descriptions pour les moteurs de recherche des projets de l'agence (20/12/2026) : plus de « sur devis ».
  for (const f of ['app/(agence)/tarifs/page.tsx', 'app/(agence)/services/application-web-mobile/page.tsx', 'app/(agence)/services/crm-outil-de-gestion/page.tsx']) {
    const code = read(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/\{\/\*[\s\S]*?\*\/\}/g, '').split('\n').filter((l) => !l.trim().startsWith('//')).join('\n');
    assert.ok(!/sur devis/i.test(code), `${f} : « sur devis » dans les métadonnées`);
  }
  const demo = read('lib/elevora-crm/demo-data.ts');
  assert.ok(demo.includes('{ from: 6, bp: 1000 },\n  { from: 11, bp: 1500 },\n  { from: 21, bp: 2500 },\n  { from: 31, bp: 3000 },'), 'remises de la grille v3');
}, 'décisions des 17 et 20/12');

// 15. S6 (20/12/2026) : la grille v3 écrite dans le site (repli quand le serveur ne répond pas) est IDENTIQUE à celle du SaaS.
//     Source relue à chaque lancement : la copie du SaaS (`ELEVORA_CRM_DIR`, par défaut elevora-crm-visuel-finition, lecture seule).
//     Sans cette copie, le contrôle échoue : il ne se saute jamais.
ok(() => {
  const crm = process.env.ELEVORA_CRM_DIR || join(ROOT, '..', '..', 'CRM Elevora', 'CRM SAAS', 'elevora-crm-visuel-finition');
  const lire = (p) => {
    try {
      return readFileSync(join(crm, p), 'utf8');
    } catch {
      throw new Error(`Grille du SaaS introuvable : ${join(crm, p)} (indiquer la copie du SaaS dans ELEVORA_CRM_DIR)`);
    }
  };
  // a. Modules, remises, Entreprise : config/module-pricing-v3.json.
  const v3 = JSON.parse(lire('config/module-pricing-v3.json'));
  const g = GRILLE_V3.modules;
  assert.equal(g.statut, v3.classification_status);
  assert.equal(g.socleMensuelHtCents, v3.core_monthly_cents, 'socle');
  assert.deepEqual({ ...g.parTaille }, v3.module_monthly_cents, 'prix par taille');
  assert.deepEqual(g.remises.map((r) => ({ from: r.aPartirDe, basis_points: r.pointsDeBase })), v3.discounts, 'remises par tranche');
  assert.equal(g.surMesureAuDela, v3.custom_after_modules);
  assert.equal(GRILLE_V3.entreprise.mensuelHtCents, v3.enterprise_monthly_cents, 'Entreprise');
  assert.equal(GRILLE_V3.entreprise.licencesIncluses, v3.included_seats, 'licences incluses');
  assert.equal(GRILLE_V3.entreprise.licenceSupplementaireHtCents, v3.extra_seat_monthly_cents, 'licence en plus');
  // a bis. S9 (21/12/2026) : durée de l'essai lue dans le serveur (une seule valeur, sans carte bancaire) ; le site n'en a pas d'autre.
  const abo = lire('config/subscriptions.php');
  const essaiServeur = [...abo.matchAll(/'trial_days'\s*=>\s*(\d+)/g)].map((m) => +m[1]);
  assert.deepEqual(essaiServeur, [DUREE_ESSAI_JOURS], 'durée de l’essai = trial_days du serveur');
  assert.ok(/sans carte/i.test(abo), 'le serveur dit : essai sans carte');
  const sansCarte = lire(join('migrations', '202612091402_open_cardless_trials.sql'));
  assert.ok(/drop function app\.trial_account_bind_card/.test(sansCarte), 'migration : plus de carte liée à l’essai');
  // « mois offert » au singulier : le paiement annuel (21/12/2026) et le « premier mois offert » (l'essai, 27/12/2026), rien d'autre.
  const sansAnnuelOffert = readFileSync(join(ROOT, 'lib/elevora-crm/copy.ts'), 'utf8')
    .replace('annuel avec 1 mois offert.', '').replace('Annuel (1 mois offert)', '').replace('à l\'année, avec 1 mois offert, comme', '')
    .replace(/premier mois (est )?offert/gi, '').replace(/le mois offert d[’']un/gi, '');
  assert.ok(!/\bmois offert\b/i.test(sansAnnuelOffert), 'aucun autre « mois offert » que le premier et l’annuel');
  // a ter. Lot 25 (21/12/2026, décision de Célian) : après la fin de l'essai, le compte passe en lecture seule puis est effacé
  //        `trial_end_delete_after_days` jours après la fin de l'essai (e-mail de rappel avant). La FAQ le dit, avec ce nombre-là.
  const effacementServeur = [...abo.matchAll(/'trial_end_delete_after_days'\s*=>\s*(\d+)/g)].map((m) => +m[1]);
  assert.deepEqual(effacementServeur, [JOURS_EFFACEMENT_APRES_ESSAI], 'effacement après l’essai = trial_end_delete_after_days du serveur');
  const copie = readFileSync(join(ROOT, 'lib/elevora-crm/copy.ts'), 'utf8');
  const faqEssai = copie.match(/Que se passe-t-il à la fin de l\\'essai[\s\S]{0,1400}?a: `([^`]*)`/);
  assert.ok(faqEssai, 'FAQ « fin de l’essai » trouvée');
  const jours = [...faqEssai[1].replace(/\$\{JOURS_EFFACEMENT_APRES_ESSAI\}/g, String(JOURS_EFFACEMENT_APRES_ESSAI)).matchAll(/(\d+) jours après la fin de l’essai/g)].map((m) => +m[1]);
  assert.deepEqual(jours, [effacementServeur[0]], 'la FAQ dit « ' + effacementServeur[0] + ' jours après la fin de l’essai » (= trial_end_delete_after_days)');
  assert.ok(/e-mail de rappel/.test(faqEssai[1]) && /lecture seule/.test(faqEssai[1]), 'FAQ : lecture seule et e-mail de rappel');
  assert.ok(!/ni suppression automatique/.test(copie), 'FAQ : plus de « ni suppression automatique »');
  // b. Offres, document supplémentaire, curseur, TVA : l'ÉTAT FINAL écrit par les migrations (27/12/2026). La grille en dur de
  //    202611251802 a ensuite été corrigée par deux migrations, relues à la lettre : volumes de départ et position 25 du curseur
  //    (202612211651), puis 11 mois payés en annuel (202612220802).
  const migrations = readdirSync(join(crm, 'migrations')).filter((f) => f.endsWith('.sql')).sort();
  const sql = (f) => lire(join('migrations', f));
  const vol = sql('202611251802_fill_volume_pricing.sql');
  const row = vol.match(/values \((\d+), true, (\d+), (\d+), (\d+), (\d+), (\d+), '\{([\d,]+)\}'::integer\[\], (\d+)\)/);
  assert.ok(row, 'configuration du curseur lisible');
  const [, , extraM, , , min, max, positions, tva] = row;
  const volumes = sql('202612211651_ai_quote_volumes.sql');
  const cas = volumes.match(/case offer_code when 'croissance' then (\d+) when 'pilotage' then (\d+) else base_ai_volume end,\s+base_monthly_price_cents, base_yearly_price_cents\s+from app\.plan_prices/);
  assert.ok(cas, 'migration des volumes : nouveaux volumes, prix repris tels quels');
  const ajout = volumes.match(/current_grid\.slider_positions \|\| array\[(\d+)\]/);
  assert.ok(ajout, 'migration des volumes : position ajoutée au curseur');
  assert.ok(volumes.includes('current_grid.yearly_paid_months, current_grid.min_ai_volume, current_grid.max_ai_volume'), 'migration des volumes : mois et bornes repris');
  const annuel = sql('202612220802_one_month_free.sql');
  const mois = annuel.match(/(\d+), current_grid\.min_ai_volume, current_grid\.max_ai_volume,\s+current_grid\.slider_positions,/);
  const offreAnnuelle = annuel.match(/select new_version, offer_code, base_ai_volume,\s+base_monthly_price_cents, base_monthly_price_cents \* (\d+)\s+from app\.plan_prices/);
  const documentAnnuel = annuel.match(/current_grid\.extra_document_monthly_price_cents, current_grid\.extra_document_monthly_price_cents \* (\d+),/);
  assert.ok(mois && offreAnnuelle && documentAnnuel, 'migration du mois offert : mois payés, offres et document annuels, volumes et curseur repris');
  const NOUVEAUX = { croissance: +cas[1], pilotage: +cas[2] };
  const offresSaaS = [...vol.matchAll(/set base_ai_volume = (\d+), base_monthly_price_cents = (\d+), base_yearly_price_cents = (\d+),[^;]*where code = '(\w+)'/g)]
    .map(([, v, m, , code]) => ({ code, volumeDepart: NOUVEAUX[code] ?? +v, mensuelHtCents: +m, annuelHtCents: +m * +offreAnnuelle[1] }));
  assert.deepEqual([+mois[1], +offreAnnuelle[1], +documentAnnuel[1]], [11, 11, 11], 'SaaS : 11 mois payés en annuel partout');
  assert.equal(GRILLE_V3.moisPayesEnAnnuel, +mois[1], '11 mois payés en annuel, décidés le 21/12');
  assert.deepEqual(
    [GRILLE_V3.documentSupplementaire.mensuelHtCents, GRILLE_V3.documentSupplementaire.annuelHtCents, GRILLE_V3.curseur.min, GRILLE_V3.curseur.max, GRILLE_V3.tvaPointsDeBase],
    [+extraM, +extraM * +documentAnnuel[1], +min, +max, +tva],
    'document supplémentaire, bornes, TVA',
  );
  assert.deepEqual(GRILLE_V3.offres.map(({ code, volumeDepart, mensuelHtCents, annuelHtCents }) => ({ code, volumeDepart, mensuelHtCents, annuelHtCents })), offresSaaS, 'offres du curseur : codes, volumes de départ et prix');
  assert.deepEqual(offresSaaS.map((o) => o.volumeDepart), [10, 25, 50], 'volumes de départ décidés le 21/12');
  const positionsSaaS = [...new Set([...positions.split(',').map(Number), +ajout[1]])].sort((a, b) => a - b);
  assert.deepEqual([...GRILLE_V3.curseur.positions], positionsSaaS, 'positions du curseur');
  assert.ok(positionsSaaS.includes(25), 'position 25 au curseur');
  // Aucune autre migration n'écrit des prix en dur (une nouvelle version passe par la publication du back-office). Une migration
  // nouvelle qui écrit la grille fait échouer le contrôle tant qu'elle n'a pas été relue ici.
  assert.deepEqual(migrations.filter((f) => /insert into app\.(pricing_config|plan_prices)\b/i.test(sql(f))), [
    '202611251802_fill_volume_pricing.sql', '202611251900_create_plan_prices.sql', '202611252302_pricing_publication.sql',
    '202612081001_version_module_pricing_grid.sql', '202612211651_ai_quote_volumes.sql', '202612220802_one_month_free.sql',
    '202612236002_initial_enterprise_bundle.sql',
  ], 'migrations qui écrivent la grille : toutes connues');
  const autres = migrations.filter((f) => f !== '202611251802_fill_volume_pricing.sql' && /insert into app\.pricing_config[^;]*values\s*\(\s*\d|update app\.plan_prices\s+set\s+base_|update app\.plans\s+set\s+base_/i.test(sql(f)));
  assert.deepEqual(autres, [], 'aucun autre prix d’offre écrit par une migration');
  // c. Libellés des offres.
  const labels = lire('config/labels.php');
  for (const o of [...GRILLE_V3.offres.map((x) => [x.code, x.libelle]), ['entreprise', 'Entreprise']]) assert.ok(labels.includes(`'billing.offer.${o[0]}' => '${o[1]}'`), `libellé ${o[0]}`);
  // d. Bulle, offre unique « Lire et agir » : ligne act_base et paliers act_q*, jamais changés ensuite.
  const bulle = sql('202612171845_bulle_two_offers.sql').match(/\('act_base','act',(\d+),(\d+),/);
  assert.ok(bulle, 'tarif act_base lisible');
  assert.deepEqual([GRILLE_V3.bulle.questionsParMois, GRILLE_V3.bulle.mensuelHtCents], [+bulle[1], +bulle[2]], 'Bulle Lire et agir');
  const paliersSaaS = [...sql('202612171845_bulle_two_offers.sql').matchAll(/\('act_q\d+','act',(\d+),(\d+),/g)].map(([, q, c]) => ({ questions: +q, mensuelHtCents: +c }));
  assert.equal(paliersSaaS.length, 4, 'quatre paliers de Bulle lus dans le SaaS');
  assert.deepEqual(GRILLE_V3.bulle.paliers.map((p) => ({ ...p })), paliersSaaS, 'paliers de Bulle');
  assert.deepEqual(migrations.filter((f) => /update app\.assistant_tariffs[^;]*monthly_ht_cents/i.test(sql(f))), [], 'prix de Bulle jamais réécrit');
  // e. Taille de prix des modules vendus : config/modules.json, HORS famille IA. La famille IA n'a ni taille ni prix de module
  //    (SitePricing::catalog rend size: null) : IA3 « Inclus », IA5 (Bulle) abonnement à part, les autres « À l'usage ». Elle est contrôlée à part.
  const mods = JSON.parse(lire('config/modules.json'));
  const vendusTous = Object.entries(mods).filter(([, m]) => m.available_to_sell);
  const vendus = Object.fromEntries(vendusTous.filter(([, m]) => m.family !== 'IA').map(([c, m]) => [c, m.price_size]));
  const vendusIA = vendusTous.filter(([, m]) => m.family === 'IA').map(([c]) => c);
  const comparerTailles = (tailles) => assert.deepEqual({ ...tailles }, vendus, 'tailles des modules vendus');
  comparerTailles(TAILLES_V3);
  // Contre-épreuve : un module IA compté dans une taille (le défaut d'origine : IA5 « large ») fait échouer la comparaison.
  assert.ok(vendusIA.includes('IA5'), 'le SaaS vend Bulle (IA5)');
  for (const c of vendusIA) assert.throws(() => comparerTailles({ ...TAILLES_V3, [c]: 'large' }), assert.AssertionError, `${c} compté en « large » doit échouer`);
  assert.throws(() => comparerTailles({ ...TAILLES_V3, F1: 'small' }), assert.AssertionError, 'une mauvaise taille hors IA doit échouer');
  assert.ok(!Object.keys(TAILLES_V3).some((c) => /^IA/.test(c)), 'aucune taille pour la famille IA');
  // Règle du serveur pour la famille IA, relue dans son code.
  const sitePricing = lire('src/Signup/SitePricing.php');
  assert.ok(sitePricing.includes("'size' => $module->family === 'IA' && $module->requiresVolume ? null : $size"), 'serveur : aucune taille pour l\'IA à volume');
  assert.ok(sitePricing.includes("'pricing_mode' => $module->family === 'IA' && $module->requiresVolume ? ($code === 'IA3' ? 'free' : ($code === 'IA5' ? 'subscription' : 'usage')) : 'monthly'"), 'serveur : mode de paiement de la famille IA');
  for (const c of vendusIA) assert.equal(modeModuleIa(c), c === 'IA3' ? 'free' : c === 'IA5' ? 'subscription' : c === 'IA10' ? 'monthly' : 'usage', `mode de ${c}`);
  // Planificateur automatique (IA10) : famille IA sans volume, donc un module au mois en taille moyenne (décision du 23/12/2026).
  assert.deepEqual([mods.IA10.requires_volume, mods.IA10.price_size, modeModuleIa('IA10')], [false, 'medium', 'monthly'], 'IA10 au mois');
  const ia10 = catalogueGrilleV3([{ code: 'IA10', famille: 'IA', nom: 'x', phrase: 'x', requiert: [] }]).modules[0];
  assert.deepEqual([ia10.size, ia10.monthly_ht_cents], ['medium', GRILLE_V3.modules.parTaille.medium], 'IA10 : prix du module moyen');
  // f. Le catalogue de repli a la forme et les montants du serveur : mêmes offres, étapes et curseur que le jeu d'exemple (qui imite le serveur, groupes 3 à 6).
  const instantane = JSON.parse(readFileSync(join(ROOT, 'lib/modules-produit.ts'), 'utf8').split('export const MODULES: ModuleProduit[] = ')[1].replace(/;\s*$/, ''));
  const enVente = instantane.filter((m) => m.enVente);
  for (const m of enVente.filter((x) => x.famille !== 'IA')) assert.ok(TAILLES_V3[m.code], `taille connue pour ${m.code}`);
  assert.deepEqual(enVente.filter((x) => x.famille === 'IA').map((x) => x.code).sort(), [...vendusIA].sort(), 'modules IA en vente : ceux du SaaS');
  const R = catalogueGrilleV3(enVente);
  assert.ok(parseCatalog(R), 'le repli passe le contrôle de forme');
  assert.deepEqual(R.offers, C.offers, 'offres');
  assert.deepEqual(R.steps, C.steps, 'étapes du curseur');
  assert.deepEqual(R.slider, C.slider);
  assert.equal(R.vat_rate_basis_points, C.vat_rate_basis_points);
  assert.deepEqual(entryPrice(R), { ht: 1250, ttc: 1500 });
  assert.deepEqual(enterpriseTotal(enterpriseOffer(R), 2), { ht: 9900, ttc: 11880 });
  assert.equal(entrepriseHtCents(5), 15900);
  assert.equal(ttcCents(1900), 2280);
  for (const m of R.modules) {
    assert.equal(m.monthly_ht_cents, m.family === 'IA' ? null : v3.module_monthly_cents[vendus[m.code]], `prix de ${m.code}`);
    if (m.family === 'IA') assert.deepEqual([m.size, m.pricing_mode], [null, modeModuleIa(m.code)], `${m.code} : ni taille ni prix de module`);
  }
  const bulleRepli = R.modules.find((m) => m.code === 'IA5');
  assert.ok(bulleRepli, 'Bulle est dans la grille du site');
  assert.deepEqual([bulleRepli.size, bulleRepli.monthly_ht_cents, bulleRepli.pricing_mode], [null, null, 'subscription'], 'Bulle : abonnement à part, ni taille ni prix de module');
  assert.ok(R.modules.every((m) => m.size === null || m.family !== 'IA'), 'aucun module IA avec une taille');
  // Le serveur rend IA5 : taille nulle, mode « subscription » ; son devis dit encore `IA5: "usage"` : le site lit un abonnement de toute façon.
  const bulleServeur = { code: 'IA5', name: 'Bulle', family: 'IA', size: null, description: 'x', monthly_ht_cents: null, requires: [], pricing_mode: 'subscription' };
  const cat = parseCatalog({ ...C, modules: [bulleServeur, { ...bulleServeur, code: 'IA1', pricing_mode: 'usage' }] });
  assert.ok(cat, 'catalogue avec IA5 en abonnement accepté');
  assert.deepEqual(cat.modules.map((m) => [m.code, m.size, m.monthly_ht_cents, m.pricing_mode]), [['IA5', null, null, 'subscription'], ['IA1', null, null, 'usage']]);
  assert.equal(parseCatalog({ ...C, modules: [{ ...bulleServeur, pricing_mode: 'usage' }] }).modules[0].pricing_mode, 'subscription', 'IA5 « usage » lu comme abonnement');
  assert.equal(parseQuote({ ...demoQuote({ selectedOffer: 'composition', modules: ['F1'] }), usage: { IA5: 'usage', IA1: 'usage' } }).usage.IA5, 'subscription', 'devis : IA5 lu comme abonnement');
  assert.equal(parseQuote({ ...demoQuote({ selectedOffer: 'composition', modules: ['F1'] }), usage: { IA5: 'usage', IA1: 'usage' } }).usage.IA1, 'usage');
  // Texte affiché pour Bulle : exactement la consigne du 20/12 (gabarit de copy.ts rempli avec la grille).
  const gabarit = readFileSync(join(ROOT, 'lib/elevora-crm/copy.ts'), 'utf8').match(/ {2}bulle: '([^']*)',/)[1];
  const b = GRILLE_V3.bulle;
  const palier = (p) => `${p.questions >= 1000 ? '1\u202F000' : p.questions} questions ${formatEuros(p.mensuelHtCents)}`;
  const texte = gabarit.replace('{prix}', formatEuros(b.mensuelHtCents)).replace('{questions}', String(b.questionsParMois)).replace('{offre}', b.offre).replace('{paliers}', b.paliers.map(palier).join(', '));
  assert.equal(texte.replace(/[\u00A0\u202F]/g, ' '), 'Abonnement à part : 19 € HT par mois, 200 questions (offre « Lire et agir »). Paliers en option : 400 questions 25 €, 500 questions 28 €, 750 questions 34 €, 1 000 questions 40 € HT par mois.');
  assert.ok(readFileSync(join(ROOT, 'components/elevora-crm/EcrmExplorer.tsx'), 'utf8').includes('{texteAbonnementBulle()}'), 'la page Tarifs affiche le texte de Bulle');
  assert.ok(/subscription/.test(readFileSync(join(ROOT, 'components/elevora-crm/EcrmComposer.tsx'), 'utf8')), 'la composition distingue l’abonnement de Bulle');
  assert.deepEqual(R.composition.discounts.map((d) => d.rate_percent), ['0', '10', '15', '25', '30']);
  // g. Branchement : sans réponse du serveur, la page montre la grille (plus jamais « Réessayer » seul) ; la réponse du serveur la remplace.
  const explorer = readFileSync(join(ROOT, 'components/elevora-crm/EcrmExplorer.tsx'), 'utf8');
  assert.equal((explorer.match(/\{ status: 'ready', catalog: CATALOGUE_REPLI, fallback: true \}/g) || []).length, 2, 'repli au premier rendu et après un échec');
  assert.ok(explorer.includes(".then((catalog) => setLoad({ status: 'ready', catalog }))"), 'le serveur remplace le repli');
  assert.ok(!explorer.includes(": { status: 'error' }"), 'plus d’état « Réessayer » après un échec');
  const api = readFileSync(join(ROOT, 'lib/elevora-crm/api.ts'), 'utf8');
  assert.ok(api.includes('export const CATALOGUE_REPLI: Catalog = pourLeSite(catalogueGrilleV3(MODULES_SITE.filter((m) => m.enVente)));'), 'repli limité aux modules vendus par le site');
}, 'grille v3 du site = grille du SaaS');

// 16. S4, S9, S10 (20/12/2026) : vraies captures du CRM sur l'accueil du produit (WebP 1440 et 720 px, légendes et images dans le même ordre),
//     aucun texte affiché ne cite Jarvis, aucun prix du SaaS écrit en dur hors de la grille v3 et du jeu d'exemple.
ok(() => {
  const read = (p) => readFileSync(join(ROOT, p), 'utf8');
  const copy = read('lib/elevora-crm/copy.ts');
  const ecrans = [...copy.slice(copy.indexOf('  ecrans: ['), copy.indexOf('  ecransNote:')).matchAll(/image: '(\/produit\/ecrans\/([a-z-]+)-1440\.webp)'/g)];
  assert.deepEqual(ecrans.map((e) => e[2]), ['vue-ensemble', 'pipeline', 'planning', 'facture'], 'quatre captures, dans l’ordre');
  for (const [, , nom] of ecrans) {
    for (const [w, h] of [[1440, 900], [720, 450]]) {
      const buf = readFileSync(join(ROOT, 'public/produit/ecrans', `${nom}-${w}.webp`));
      assert.equal(buf.toString('ascii', 0, 4) + buf.toString('ascii', 8, 12), 'RIFFWEBP', `${nom}-${w} : WebP`);
      // En-tête VP8 (avec perte) : largeur et hauteur sur 14 bits aux octets 26 à 29.
      assert.equal(buf.toString('ascii', 12, 16), 'VP8 ', `${nom}-${w} : WebP avec perte`);
      assert.deepEqual([buf.readUInt16LE(26) & 0x3fff, buf.readUInt16LE(28) & 0x3fff], [w, h], `${nom}-${w} : dimensions`);
      assert.ok(buf.length < 120 * 1024, `${nom}-${w} : poids web`);
    }
  }
  const page = read('app/(accueils)/elevora-crm/page.tsx');
  assert.ok(page.includes('images={TRUST.ecrans.map((e) => e.image)}') && page.includes('legendes={TRUST.ecrans.map((e) => e.legende)}'), 'captures branchées');
  assert.ok(copy.includes("ecransNote: 'Captures du produit, avec des données fictives.'"), 'données fictives annoncées');
  assert.ok(read('components/produit/EcransProduit.tsx').includes("sizes=\"(max-width: 900px) 100vw, 56vw\""), 'image adaptée à la largeur');
  // S10 : Jarvis dans aucun texte du site (commentaires et instantané du SaaS exclus ; IA6 est retiré à l'affichage, groupe 14).
  const files = [];
  const walk = (d) => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (/\.(tsx?|mjs|md|json)$/.test(f)) files.push(p); } };
  for (const d of ['app', 'components', 'lib']) walk(join(ROOT, d));
  for (const f of files.filter((x) => !x.endsWith('modules-produit.ts'))) {
    const code = readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\{\/\*[\s\S]*?\*\/\}/g, '').split('\n').filter((l) => !l.trim().startsWith('//')).join('\n');
    assert.ok(!/jarvis|copilote/i.test(code), `${f} : Jarvis cité`);
  }
  // S9 : dans l'espace produit, un montant en euros écrit en dur n'existe que dans la grille v3 (relue au groupe 15) et le jeu d'exemple.
  const produit = files.filter((f) => /[\\/](elevora-crm|produit)[\\/]|produit[^\\/]*\.ts$|modules-site\.ts$|metiers-produit\.ts$|Crm(TarifCard|CrossLink)\.tsx$/.test(f) && !/demo-data\.ts$|grille-v3\.ts$/.test(f));
  assert.ok(produit.length > 20, 'fichiers de l’espace produit trouvés');
  for (const f of produit) {
    const code = readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').split('\n').filter((l) => !l.trim().startsWith('//') && !l.trim().startsWith('*')).join('\n');
    assert.ok(!/\d[\d\s  ]*(,\d+)?\s?(€|euros?\b)/.test(code), `${f} : montant en euros écrit en dur`);
  }
}, 'captures, Jarvis, prix');

// 17. S7 (21/12/2026) : page Méthode, CLS. L'épinglage des étapes ne passe plus par ScrollTrigger (position: fixed, compté ~1 de CLS à chaque
//     début et fin d'épinglage) mais par position: sticky ; le conteneur doit rester en overflow-x: clip (hidden casserait le sticky).
ok(() => {
  const ss = readFileSync(join(ROOT, 'components/ui/story-scroll.tsx'), 'utf8');
  assert.ok(!/pin:\s*true/.test(ss), 'aucun épinglage ScrollTrigger (position: fixed)');
  assert.ok(ss.includes('section.style.position = "sticky"'), 'étapes épinglées en sticky');
  assert.ok(ss.includes('overflow-x-clip') && !ss.includes('overflow-x-hidden'), 'conteneur en overflow-x: clip');
}, 'méthode : épinglage sans position fixed');

// 18. S7 (21/12/2026) : page Cookies relue contre le code. Le site ne dépose aucun cookie ni outil de mesure ; les clés de stockage
//     décrites sont exactement celles du code. Lot 25 (21/12/2026, décision de Célian) : le bandeau est retiré (aucun cookie, rien à
//     accepter), la clé de son choix n'est plus écrite ; la page renvoie vers la politique de cookies de l'application.
ok(() => {
  const files = [];
  const walk = (d) => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (/\.(tsx?|js|mjs|css)$/.test(f)) files.push(p); } };
  for (const d of ['app', 'components', 'lib']) walk(join(ROOT, d));
  const sans = (t) => t.replace(/\/\*[\s\S]*?\*\//g, '').split('\n').filter((l) => !l.trim().startsWith('//')).join('\n');
  for (const f of files.filter((x) => !/cookies[\\/]page\.tsx$/.test(x))) {
    const code = sans(readFileSync(f, 'utf8'));
    assert.ok(!/document\.cookie|Set-Cookie|from 'next\/headers'|cookies\(\)|googletagmanager|google-analytics|gtag\(|plausible\.io|matomo\.|fbq\(|hotjar\.com|clarity\.ms/i.test(code), `${f} : cookie ou outil de mesure`);
  }
  const keys = new Set();
  for (const f of files) for (const m of readFileSync(f, 'utf8').matchAll(/(?:localStorage|sessionStorage)\.(?:getItem|setItem|removeItem)\(\s*([A-Za-z_]+|'[^']+')/g)) keys.add(m[1]);
  assert.deepEqual([...keys].sort(), ['CLE_QUESTIONNAIRE', 'CLE_UNIVERS', 'OUVERTURE', 'VU', "'elevora-ouverture'", "'elevora-univers'"].sort(), 'clés de stockage du code du site (quatre clés : plus de clé du bandeau)');
  // 27/12/2026 : le portfolio, servi tel quel, écrit aussi les deux clés de sa musique. Rien d'autre : ni session, ni cookie, ni base.
  const voyage = readdirSync(join(ROOT, 'public/portfolio-voyage')).filter((f) => f.endsWith('.js')).map((f) => readFileSync(join(ROOT, 'public/portfolio-voyage', f), 'utf8')).join('\n');
  const clesVoyage = [...new Set([...voyage.matchAll(/["'`](elevora-[a-z-]+)["'`]/g)].map((m) => m[1]))].sort();
  // 28/12/2026 : le portfolio contient aussi la mémoire des créations vues, éteinte par data-memoire="non" ; rallumée, elle devra entrer
  // dans le tableau de la page Cookies et dans le compte des informations.
  assert.deepEqual(clesVoyage, ['elevora-creations-vues', 'elevora-musique', 'elevora-musique-volume'], 'clés de stockage du portfolio');
  assert.ok(readFileSync(join(ROOT, 'app/(agence)/portfolio/page.html'), 'utf8').includes('data-memoire="non"'), 'mémoire des créations vues : désactivée');
  assert.ok(!/sessionStorage|document\.cookie|indexedDB/.test(voyage), 'portfolio : ni session, ni cookie, ni base du navigateur');
  assert.ok(readFileSync(join(ROOT, 'components/elevora-crm/EcrmQuestionnaireLong.tsx'), 'utf8').includes("const CLE_QUESTIONNAIRE = 'elevora-questionnaire';"));
  const page = readFileSync(join(ROOT, 'app/(agence)/cookies/page.tsx'), 'utf8');
  const clesDuSite = ['elevora-univers', 'elevora-ouverture', 'elevora-seuil-vu', 'elevora-questionnaire', ...clesVoyage.filter((k) => k !== 'elevora-creations-vues')];
  for (const k of ['elevora-cookie-consent', 'elevora-creations-vues', ...clesDuSite]) assert.ok(page.includes(`« ${k} »`), `clé ${k} décrite dans la page Cookies`);
  for (const k of clesDuSite) assert.ok(page.includes(`<td>Clé « ${k} » (stockage`), `clé ${k} dans le tableau de la page Cookies`);
  // Le même nombre, et le bon, dans les trois pages juridiques.
  assert.equal(clesDuSite.length, 6);
  for (const nom of ['cookies', 'confidentialite', 'mentions-legales']) {
    const texte = readFileSync(join(ROOT, 'app/(agence)', nom, 'page.tsx'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    assert.ok(/\bsix informations\b/i.test(texte), `${nom} : « six informations »`);
    assert.ok(!/\b(deux|trois|quatre|cinq|sept) informations\b/i.test(texte), `${nom} : aucun autre nombre d’informations`);
  }
  assert.ok(readFileSync(join(ROOT, 'components/mouvement/passage-registre.ts'), 'utf8').includes("CLE_UNIVERS = 'elevora-univers'"));
  assert.ok(readFileSync(join(ROOT, 'components/seuil/SeuilMouvement.tsx'), 'utf8').includes("const VU = 'elevora-seuil-vu'"));
  assert.ok(readFileSync(join(ROOT, 'components/Preloader.tsx'), 'utf8').includes('const OUVERTURE = "elevora-ouverture"'));
  // Écran d'ouverture (22/12/2026, accord de Célian ; durée d’origine remise le 28/12/2026 à sa demande) : première visite seulement ; il part en CSS, aux mêmes durées que le script.
  const styles = readFileSync(join(ROOT, 'app/globals.css'), 'utf8');
  assert.ok(styles.includes('animation:elvSort .72s cubic-bezier(.16,1,.3,1) 3s forwards') && readFileSync(join(ROOT, 'components/Preloader.tsx'), 'utf8').includes('debut: 3000, duree: 720'), 'écran d’ouverture : durées du style et du script identiques');
  assert.ok(styles.includes('html[data-ouverture="vue"] .elv-preloader{ display:none; }'), 'écran d’ouverture absent dès la deuxième visite');
  // Bandeau retiré : plus de composant, plus de rendu, plus aucune écriture de l'ancienne clé ; la page Cookies le dit en une phrase.
  assert.ok(!files.some((f) => /CookieBanner/.test(f)), 'plus de composant CookieBanner');
  assert.ok(!files.filter((f) => /\.tsx?$/.test(f)).some((f) => /CookieBanner|data-cookie-banner|setItem\(\s*['"]elevora-cookie-consent/.test(sans(readFileSync(f, 'utf8')))), 'plus de rendu du bandeau ni d’écriture de la clé de son choix');
  assert.ok(page.includes('Aucun bandeau n\'est affiché sur ce site, parce qu\'aucun cookie n\'y est déposé'), 'page Cookies : la phrase « aucun bandeau, aucun cookie »');
  assert.ok(page.includes('{`${CRM_API_BASE}/legal/cookies`}'), 'page Cookies : renvoi vers la politique de cookies de l’application (adresse lue dans la configuration du site)');
  // Lot 26 (21/12/2026, décision de Célian) : les espaces client et partenaire du CRM interne servent encore ; leurs cookies sont décrits de nouveau (point 4.2),
  // à côté du renvoi vers l'application (point 4.1). Remplace l'assertion du lot 25 (« plus la description des cookies du CRM interne »), contraire à cette décision.
  assert.ok(/Cookie de session[\s\S]{0,260}8 heures d'inactivité/.test(page), 'page Cookies : cookie de session des espaces client et partenaire');
  assert.ok(/Cookie d'appareil mémorisé[\s\S]{0,260}<td>30 jours<\/td>/.test(page), 'page Cookies : appareil mémorisé 30 jours');
  assert.ok(/Cookie de reconnaissance de l'appareil[\s\S]{0,500}<td>90 jours, renouvelés à chaque connexion/.test(page), 'page Cookies : reconnaissance 90 jours');
  assert.ok(page.includes('espace client</strong>') && page.includes('espace partenaire</strong>'), 'page Cookies : espaces client et partenaire nommés');
  assert.ok(/id="espaces"[\s\S]*4\.1 Application Elevora CRM[\s\S]*4\.2 Espaces client et partenaire/.test(page), 'page Cookies : application (4.1) puis espaces client et partenaire (4.2)');
  assert.ok(page.includes('version="3.0"') && page.includes('lastUpdate="28 décembre 2026"'), 'page Cookies : version et date de mise à jour');
  assert.ok(/stockage local[\s\S]{0,400}app\.elevora-agency\.com|app\.elevora-agency\.com[\s\S]{0,400}stockage local/.test(readFileSync(join(ROOT, 'app/(agence)/confidentialite/page.tsx'), 'utf8')), 'confidentialité : le stockage local et la requête vers l’application');
  // 23/12/2026 (retour de Célian) : un seul pied de page, le même partout. Les conditions de l'agence et celles de l'application y sont sous deux titres distincts.
  const pied = readFileSync(join(ROOT, 'components/Footer.tsx'), 'utf8');
  const documents = readFileSync(join(ROOT, 'lib/documents-service.ts'), 'utf8');
  assert.deepEqual([...documents.matchAll(/^  \['([a-z-]+)',/gm)].map((m) => m[1]), ['cgv', 'cgu', 'privacy', 'cookies', 'legal-notice', 'dpa', 'subprocessors', 'ai-notice', 'referral-rules'], 'les neuf documents de l’application');
  assert.ok(/PIED_PAGE\.documentsService[\s\S]*DOCUMENTS_SERVICE\.map[\s\S]*\$\{CRM_API_BASE\}\/legal\/\$\{chemin\}/.test(pied), 'pied de page : documents de l’application, sous leur propre titre');
  assert.ok(/documentsAgence = \[[\s\S]*'\/mentions-legales'[\s\S]*'\/confidentialite'[\s\S]*'\/cgv'[\s\S]*'\/cookies'/.test(pied), 'pied de page : documents de l’agence et du site');
  assert.ok(!/univers/.test(pied.replace(/\/\*[\s\S]*?\*\//g, '')) && !existsSync(join(ROOT, 'components/produit/ProduitFooter.tsx')), 'un seul pied de page, sans variante');
  assert.ok(!/utilise actuellement que des/.test(readFileSync(join(ROOT, 'app/(agence)/mentions-legales/page.tsx'), 'utf8')), 'mentions légales : plus de « cookies déposés »');
  assert.ok(/connect-src 'self' \$\{crmApiOrigin\}/.test(readFileSync(join(ROOT, 'next.config.js'), 'utf8')) && /img-src 'self' data: blob:/.test(readFileSync(join(ROOT, 'next.config.js'), 'utf8')), 'CSP : aucun tiers hors l’application');
}, 'page Cookies = ce que le site dépose');

// 19. Lot 30 (21/12/2026, décisions de Célian) : volumes de devis par IA 10, 25 et 50 (Entreprise inchangée, 100 par licence), prix inchangés,
//     corrections par l'IA (3 au plus, Croissance, Pilotage, Entreprise), Bulle à une seule offre « Lire et agir » à 19 € HT, aucune mention de Jarvis.
ok(() => {
  const offres = individualOffers(C);
  assert.deepEqual(offres.map((o) => [o.offer, o.ai_volume, o.monthly_price_ht_cents, o.yearly_price_ht_cents]),
    [['essentiel', 10, 1250, 13750], ['croissance', 25, 3250, 35750], ['pilotage', 50, 5750, 63250]], 'jeu d’exemple : volumes 10/25/50, prix 12,50 / 32,50 / 57,50 € HT');
  const repli = catalogueGrilleV3([]);
  assert.deepEqual(individualOffers(repli).map((o) => [o.offer, o.ai_volume, o.monthly_price_ht_cents]), [['essentiel', 10, 1250], ['croissance', 25, 3250], ['pilotage', 50, 5750]], 'grille du site');
  assert.deepEqual([enterpriseOffer(repli).monthly_price_ht_cents, enterpriseOffer(repli).ai_documents_per_license], [9900, 100], 'Entreprise : 99 € HT, 100 documents par licence');
  assert.ok(repli.slider.positions.includes(25) && repli.slider.positions.includes(50), 'le curseur a une position à 25 et à 50');
  // Textes : aucun ancien volume écrit pour Croissance ou Pilotage, la règle des corrections dite en une phrase là où le devis par IA est décrit.
  const copy = readFileSync(join(ROOT, 'lib/elevora-crm/copy.ts'), 'utf8');
  const code = copy.replace(/\/\*[\s\S]*?\*\//g, '').split('\n').filter((l) => !l.trim().startsWith('//')).join('\n');
  assert.ok(!/\b(50|100) documents/.test(code), 'aucun « 50 documents » ni « 100 documents » écrit en dur');
  assert.equal((code.match(/3 fois au plus/g) || []).length, 2, 'la règle « 3 fois au plus » : note du tableau et FAQ');
  assert.ok(code.includes('Seul le devis généré') && code.includes('sans limite'), 'seul le devis généré compte ; la main sans limite');
  assert.ok(code.includes('(3 corrections au plus)') && code.includes('(3 au plus par devis)'), 'tableau et carte Croissance : 3 corrections au plus');
  assert.ok(!/promet|garanti/i.test(code.match(/Seul le devis généré[^']*/g).join(' ')), 'aucune promesse en plus');
  // Bulle : une seule offre, 19 € HT par mois, 200 questions ; aucune offre « Lire » à part ; Jarvis absent des pages et des textes.
  assert.deepEqual([GRILLE_V3.bulle.offre, GRILLE_V3.bulle.mensuelHtCents, GRILLE_V3.bulle.questionsParMois], ['Lire et agir', 1900, 200]);
  assert.ok(!/deux offres|2 offres|offre « ?Lire »? seule/i.test(copy), 'Bulle : pas de deuxième offre');
  for (const f of ['lib/elevora-crm/copy.ts', 'lib/produit-textes.ts', 'lib/modules-site.ts']) {
    const t = readFileSync(join(ROOT, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').split('\n').filter((l) => !l.trim().startsWith('//') && !l.trim().startsWith('*')).join('\n');
    assert.ok(!/jarvis|copilote/i.test(t), `${f} : Jarvis cité`);
  }
}, 'lot 30 : volumes, corrections, offres');

// 20. Lot 35 (21/12/2026, décision de Célian) : l'offre Entreprise a, comme les trois autres, 1 mois offert en paiement annuel.
//     Même règle que les trois autres : prix annuel = prix mensuel x mois payés en annuel (11), TVA arrondie de la même façon ;
//     le bouton Mensuel / Annuel change le prix Entreprise ; aucun texte ne dit plus qu'Entreprise n'existe qu'au mois.
ok(() => {
  const e = GRILLE_V3.entreprise;
  assert.equal(e.moisPayesEnAnnuel, GRILLE_V3.moisPayesEnAnnuel, 'Entreprise : mêmes mois payés en annuel que les trois autres offres');
  // Règle : le prix annuel Entreprise se déduit comme celui des trois autres (annuel = mensuel x mois payés).
  for (const o of GRILLE_V3.offres) assert.equal(o.annuelHtCents, o.mensuelHtCents * e.moisPayesEnAnnuel, `même règle que ${o.code}`);
  assert.equal(entrepriseAnnuelHtCents(2), 108900, '2 licences : 1 089 € HT par an');
  assert.equal(entrepriseAnnuelHtCents(5), 174900, '5 licences : 1 749 € HT par an');
  assert.equal(ttcCents(entrepriseAnnuelHtCents(2)), 130680, '2 licences : 1 306,80 € TTC par an');
  // Les trois catalogues (grille du site, jeu d'exemple, réponse du serveur sans prix annuel) donnent les mêmes montants annuels.
  const repli = catalogueGrilleV3([]);
  const sansAnnuel = (cat) => {
    const ent = enterpriseOffer(cat);
    return { ...cat, offers: cat.offers.map((o) => (o === ent ? { ...o, yearly_price_ht_cents: null, yearly_price_ttc_cents: null, enterprise_bundle: { ...o.enterprise_bundle, yearly_totals: undefined } } : o)) };
  };
  for (const [nom, cat] of [['repli', repli], ['exemple', C], ['serveur sans prix annuel', sansAnnuel(repli)]]) {
    const ent = enterpriseOffer(cat);
    const regle = { monthsPaid: GRILLE_V3.entreprise.moisPayesEnAnnuel, vatBasisPoints: cat.vat_rate_basis_points };
    for (const seats of [2, 3, 5, 10, 50]) {
      const mensuel = enterpriseTotal(ent, seats);
      const annuel = enterpriseTotal(ent, seats, 'yearly', regle);
      assert.equal(mensuel.ht, entrepriseHtCents(seats), `${nom} : mensuel ${seats} licences`);
      assert.deepEqual(annuel, { ht: entrepriseAnnuelHtCents(seats), ttc: ttcCents(entrepriseAnnuelHtCents(seats)) }, `${nom} : annuel ${seats} licences`);
      assert.equal(annuel.ht, mensuel.ht * GRILLE_V3.moisPayesEnAnnuel, `${nom} : annuel = mensuel x ${GRILLE_V3.moisPayesEnAnnuel}`);
    }
    assert.equal(enterpriseTotal(ent, 99, 'yearly', regle), null, `${nom} : nombre de licences hors catalogue`);
  }
  assert.equal(enterpriseTotal(sansAnnuel(repli).offers.at(-1), 2, 'yearly'), null, 'sans règle ni total annuel publié : rien d’inventé');
  // Licence en plus : 20 € HT par mois, 220 € HT par an.
  assert.equal(enterpriseExtraSeat(enterpriseOffer(repli).enterprise_bundle), 2000);
  assert.equal(enterpriseExtraSeat(enterpriseOffer(repli).enterprise_bundle, 'yearly'), 22000);
  assert.equal(enterpriseExtraSeat(sansAnnuel(repli).offers.at(-1).enterprise_bundle, 'yearly', GRILLE_V3.entreprise.moisPayesEnAnnuel), 22000, 'sans total annuel publié : x les mois payés');
  // Le serveur peut publier ses propres totaux annuels : ils priment sur la règle du site.
  const publie = { ...enterpriseOffer(repli), enterprise_bundle: { ...enterpriseOffer(repli).enterprise_bundle, yearly_totals: { 2: { ht_cents: 1, ttc_cents: 2 } } } };
  assert.deepEqual(enterpriseTotal(publie, 2, 'yearly'), { ht: 1, ttc: 2 });
  assert.ok(parseCatalog(JSON.parse(JSON.stringify(repli))), 'le catalogue avec totaux annuels passe le contrôle de forme');
  // Textes : le bouton Annuel n'est plus un cul-de-sac pour Entreprise, aucune phrase ne dit « au mois seulement ».
  const copie = readFileSync(join(ROOT, 'lib/elevora-crm/copy.ts'), 'utf8');
  assert.ok(copie.includes("forSeatsYearly: 'par an pour {n} licences'") && copie.includes('extraSeatYearly:'), 'libellés annuels Entreprise');
  assert.ok(!/se paie au mois/.test(copie), 'plus de « se paie au mois »');
  assert.ok(copie.includes("yearly: 'Annuel (1 mois offert)'"), 'même libellé du bouton Annuel pour toutes les offres');
  assert.ok(/11 mois au lieu de 12[\s\S]{0,120}offre Entreprise/.test(copie), 'FAQ « avantage du paiement annuel » : Entreprise comprise');
  const comp = readFileSync(join(ROOT, 'components/elevora-crm/EcrmEnterprise.tsx'), 'utf8');
  assert.ok(/enterpriseTotal\(offer, seats, period, rule\)/.test(comp), 'la carte Entreprise lit le prix de la période choisie');
}, 'lot 35 : Entreprise payée à l’année');

// Lot 44, W1 : la remise d'anniversaire n'est pas posée quand un coupon est déjà en cours (PromotionEngine::anniversary) : les deux annonces le disent.
// 27/12/2026 (décision de Célian) : « (code ou parrainage) » retiré, le parrain garde les deux ; le mois gagné par le parrain est une somme hors taxes.
ok(() => {
  const copie = readFileSync(join(ROOT, 'lib/elevora-crm/copy.ts'), 'utf8');
  const annonces = copie.split('\n').filter((l) => l.includes('25 % de remise'));
  assert.equal(annonces.length, 2, 'la carte et la FAQ');
  for (const a of annonces) {
    assert.match(a, /paiement mensuel/);
    assert.match(a, /sauf si une autre remise est déjà en cours/);
    assert.doesNotMatch(a, /code ou parrainage/);
    assert.match(a, /mois offerts, au prix hors taxes de votre offre/);
    assert.match(a, /règlement du parrainage/);
  }
}, 'lot 44 : condition de la remise d’anniversaire');

// Lot 44, W2 : « 2e1 » n'est pas « 2 ». Seule une suite de chiffres est un nombre de licences ; sinon la dernière valeur validée reste.
ok(() => {
  for (const [raw, want] of [['2', 2], ['20', 20], ['50', 50], ['2e1', 10], ['2.7', 10], ['2,5', 10], ['', 10], ['-3', 10], ['0x14', 10], ['99', 50], ['1', 2]]) {
    assert.equal(clampSeats(raw, 2, 50, 10), want, `licences « ${raw} »`);
  }
  assert.equal(clampSeats('2e1', 2, 50), 2, 'sans valeur précédente : le minimum');
  const comp = readFileSync(join(ROOT, 'components/elevora-crm/EcrmEnterprise.tsx'), 'utf8');
  assert.ok(!/parseInt|parseFloat/.test(comp), 'la carte ne lit plus un préfixe du texte saisi');
  assert.ok(/clampSeats\(raw, offer\.min_seats, offer\.max_seats, seats\)/.test(comp), 'à la sortie du champ, la dernière valeur validée reste');
  assert.ok(/readSeats\(e\.target\.value\)/.test(comp), 'pendant la saisie, même lecture stricte');
}, 'lot 44 : nombre de licences lu strictement');

// Lot 44, W3 : devis indisponible, l'inscription de repli ne part plus en silence quand elle perd une partie de la sélection.
ok(() => {
  const perdu = (params, offre, seats, base) => lostSelection(params, signupFallback(BASE, offre, seats), base);
  assert.deepEqual(perdu({ selectedOffer: 'croissance', volume: 80, answers: '' }, 'croissance', undefined, 25), ['le volume de documents choisi']);
  assert.deepEqual(perdu({ selectedOffer: 'croissance', volume: 25, answers: '000' }, 'croissance', undefined, 25), [], 'volume de départ, aucune réponse « oui » : rien n’est perdu');
  assert.deepEqual(perdu({ selectedOffer: 'croissance', volume: 80, answers: '010' }, 'croissance'), ['le volume de documents choisi', 'vos réponses au questionnaire']);
  assert.deepEqual(perdu({ selectedOffer: 'composition', modules: ['a', 'b'], seats: 1 }), ['les modules choisis']);
  assert.deepEqual(perdu({ selectedOffer: 'entreprise', seats: 7 }, 'entreprise', 7), [], 'offre et licences passent dans le lien');
  assert.deepEqual(perdu({ selectedOffer: 'entreprise', seats: 7 }, 'entreprise'), ['le nombre de licences choisi']);
  const lien = readFileSync(join(ROOT, 'components/elevora-crm/EcrmTrialLink.tsx'), 'utf8');
  assert.ok(/const missing = lostSelection\(params, fallbackHref, baseVolume\);\s*if \(missing\.length\) \{/.test(lien), 'l’avertissement précède toute redirection de repli');
  assert.ok(/role="alert"/.test(lien) && /OFFERS\.lostContinue/.test(lien) && /OFFERS\.retry/.test(lien), 'annoncé, reprise et suite possibles');
  assert.ok(/fresh\(cached\) \? cached : await requestQuote\(params\)/.test(lien), 'un reçu encore valide reste utilisé');
  assert.ok(/baseVolume=\{card\.range_start\}/.test(readFileSync(join(ROOT, 'components/elevora-crm/EcrmCards.tsx'), 'utf8')), 'les cartes disent leur volume de départ');
}, 'lot 44 : repli d’inscription annoncé');

// 23/12/2026 : promesses du site vérifiées face au logiciel (CRM a67184a0) et à la liste des sous-traitants 2026-SaaS-6.
ok(() => {
  const read = (p) => readFileSync(join(ROOT, p), 'utf8');
  const copie = read('lib/elevora-crm/copy.ts');
  const securite = read('lib/produit-textes.ts');
  for (const faux of ['aucune donnée de vos fiches clients', 'Import de contacts et du catalogue', "href: '/confidentialite'"]) assert.ok(!copie.includes(faux), faux);
  for (const faux of ['hors ligne', 'en cours de confirmation', 'Cloudflare', 'ElevenLabs', 'journaux techniques nettoyés']) assert.ok(!securite.includes(faux), faux);
  assert.ok(!read('lib/produit-securite.ts').includes('hors ligne'));
  assert.ok(securite.includes('reste 90 jours dans votre compte') && securite.includes('supprimées après 30 jours'), 'durées IA : 30 et 90 jours');
  assert.ok(securite.indexOf("nom: 'Better Stack'") > securite.indexOf('compteTitre:'), 'Better Stack : aucune donnée de client');
  assert.ok(read('app/elevora-crm/securite/page.tsx').includes('{sousTraitants.antiRobot}'), 'anti-robot annoncé hébergé par Elevora');
  assert.ok(copie.includes("{ label: 'Politique de confidentialité', href: null, legal: 'privacy' }"), 'politique de confidentialité du CRM');
  assert.ok(/IN_SERVICE\.bank\s*\?\s*'Je veux relier ma banque[^']*'\s*:\s*'Je veux prévoir ma trésorerie/.test(copie), 'questionnaire : la banque suit son réglage');
  const site = read('lib/modules-site.ts');
  assert.ok(site.includes("phrase: 'Vos devis signés en ligne, avec une preuve opposable.'"), 'V4 : aucun contrat signé');
  assert.ok(site.includes('!IN_SERVICE.googleAgenda && puce.includes(') && site.includes('.map(selonService)'), 'Google Agenda : « bientôt » selon le réglage');
}, 'promesses vérifiées du 23/12');

// 24/12/2026 : avant l’annonce des 93 modules.
ok(() => {
  const read = (p) => readFileSync(join(ROOT, p), 'utf8');
  assert.ok(read('lib/modules-site.ts').includes("!IN_SERVICE.googleMeet && puce.includes('agenda et Meet')"), 'Google Meet : « bientôt » selon le réglage');
  assert.ok(read('app/elevora-crm/modules/page.tsx').includes('horsJournee.filter((m) => !metierDe(m.famille))'), '« Disponibles aussi » : familles générales seulement');
}, 'textes et bloc du 24/12');

// 24/12/2026 : l'import est ouvert dès l'ouverture (décision de Célian). Rien ne le dit plus « à venir », et le .xlsx n'est pas promis.
ok(() => {
  const read = (p) => readFileSync(join(ROOT, p), 'utf8');
  const textes = ['lib/modules-site.ts', 'lib/elevora-crm/copy.ts', 'lib/produit-demo.ts'].map(read).join('\n');
  assert.ok(!/import[^'\n]{0,40}(indisponible|à venir)|quand l’import|dès l’ouverture de l’import/i.test(textes), 'plus d’import « à venir »');
  const site = read('lib/modules-site.ts');
  assert.ok(site.includes("phrase: 'Importez vos fiches clients depuis Excel ou un autre outil, avec un fichier CSV.'"), 'I1 : import par fichier CSV');
  assert.ok(site.includes('Jusqu’à 2 000 lignes par fichier (750 Ko au plus)'), 'I1 : limites du logiciel');
  assert.ok(site.includes('Rapprochement avec vos factures : proposé, puis validé par vous') && site.includes('Aucun paiement ni virement lancé depuis le CRM/ERP'), 'F5 : validé par l’abonné, aucun paiement');
}, 'import ouvert à l’ouverture');

// 24/12/2026 : la liste des métiers ne doit plus mettre en grille la ligne « Montant » du pipeline (cartes hors des colonnes).
ok(() => {
  const css = readFileSync(join(ROOT, 'components/produit/presentation/presentation.css'), 'utf8');
  assert.ok(!/(^|[\n,}]\s*)\.mt\s*[,{]/.test(css) && css.includes('ul.mt { display: grid;'), 'règle des métiers limitée à sa liste');
}, 'pipeline : cartes visibles');

// 24/12/2026 : le rapprochement d’un virement est proposé, puis validé par l’abonné.
ok(() => {
  const scene = readFileSync(join(ROOT, 'components/accueil/moteur/ecrans/facture.js'), 'utf8');
  assert.ok(!/rapproch[ée]e? (tout )?seule?/i.test(scene) && scene.includes('<small>Virement validé par vous</small>'), 'aucun rapprochement « seul »');
}, 'rapprochement validé par l’abonné');

// 24/12/2026 : les prix s'affichent hors taxes en grand, TTC en petit, et les données structurées disent vrai.
ok(() => {
  const read = (p) => readFileSync(join(ROOT, p), 'utf8');
  const prix = read('components/elevora-crm/EcrmPrice.tsx');
  assert.ok(prix.includes('className="tf-prix__grand"><Chiffres cents={ht} muet />') && prix.includes('<small>{`soit ${formatEuros(ttc)} ${OFFERS.ttc}`}</small>'), 'cartes : HT en grand, TTC en petit');
  const seo = read('lib/produit-seo.ts');
  assert.ok(seo.includes('valueAddedTaxIncluded: false') && !seo.includes('monthly_price_ttc_cents'), 'données structurées hors taxes');
  assert.ok(!/affichés TTC|toutes taxes comprises \(TTC\), avec|euros, TTC/.test(read('lib/elevora-crm/copy.ts')), 'plus aucune phrase « prix affichés TTC »');
  assert.ok(read('components/CrmTarifCard.tsx').includes('<strong>{`${formatEuros(entry.ht)} HT`}</strong>'), 'carte de la page Tarifs de l’agence en HT');
  const questionnaire = read('components/elevora-crm/EcrmQuestionnaire.tsx');
  assert.ok(questionnaire.includes('const montant = q ? { ht: q.ht_cents, ttc: q.ttc_cents } : base;') && questionnaire.includes("quote.status === 'error' && !montant"), 'devis muet : le prix de la grille reste affiché');
}, 'prix hors taxes');

// 24/12/2026 : la fin de liste d'une carte est un texte simple, sans rien à ouvrir.
ok(() => {
  const cartes = readFileSync(join(ROOT, 'components/elevora-crm/EcrmCards.tsx'), 'utf8');
  assert.ok(!/<details|<summary/.test(cartes) && cartes.includes('<p className="tf-carte__suite">'), 'aucun volet à ouvrir sur les cartes');
  assert.ok(readFileSync(join(ROOT, 'lib/produit-demo.ts'), 'utf8').includes("suite: '{n} autres points',"), '« 4 autres points »');
}, 'carte : autres points en texte simple');

// 24/12/2026 : deux pages de tarifs de même rang, chacune avec son passage vers l'autre et ses seules offres balisées.
ok(() => {
  const read = (p) => readFileSync(join(ROOT, p), 'utf8');
  assert.ok(read('app/elevora-crm/tarifs/page.tsx').includes('<EcrmBascule actif="independants" />'), 'indépendants : passage vers les équipes');
  assert.ok(read('app/elevora-crm/tarifs/equipes/page.tsx').includes('<EcrmBascule actif="equipes" />'), 'équipes : passage vers les indépendants');
  assert.ok(read('app/elevora-crm/tarifs/equipes/page.tsx').includes("catalog !== null, 'equipes')"), 'équipes : seule l’offre Entreprise est balisée');
  assert.ok(read('app/sitemap.ts').includes("url: '/elevora-crm/tarifs/equipes'") && read('app/llms.txt/route.ts').includes('PAGES_PRODUIT.tarifsEquipes'), 'plan du site et llms.txt');
  const explorer = read('components/elevora-crm/EcrmExplorer.tsx');
  assert.ok(explorer.includes('{!equipes && catalog && step && <EcrmCards') && explorer.includes('{equipes && catalog && enterprise && <EcrmEnterprise'), 'chaque page montre ses offres');
}, 'deux pages de tarifs');

// 24/12/2026 : la composition module par module n'est plus sur la page Tarifs, le composant reste dans le code.
ok(() => {
  const read = (p) => readFileSync(join(ROOT, p), 'utf8');
  assert.ok(!read('components/elevora-crm/EcrmExplorer.tsx').includes('<EcrmComposer'), 'plus de composition sur la page');
  assert.ok(existsSync(join(ROOT, 'components/elevora-crm/EcrmComposer.tsx')), 'composant gardé');
  assert.ok(read('components/elevora-crm/EcrmExplorer.tsx').includes('{OFFERS.aLaCarte}'), 'la page dit où composer');
}, 'composition retirée de la page');

// 24/12/2026 : le nom de l'offre conseillée ressort, et la phrase qui suit reste entière.
ok(() => {
  const read = (p) => readFileSync(join(ROOT, p), 'utf8');
  assert.ok(read('components/elevora-crm/EcrmQuestionnaire.tsx').includes('<EcrmNomConseille nom={recommendedLabel} />'), 'nom mis en avant');
  assert.ok(read('components/elevora-crm/tarifs.css').includes('.tf-conseil__nom strong { display: block; font: 700'), 'nom en gras');
  const debut = /^[^.]*\. /;
  const copie = read('lib/elevora-crm/copy.ts');
  for (const nom of ['Essentiel', 'Croissance', 'Pilotage']) {
    const phrase = `Nous vous conseillons ${nom}. `;
    assert.ok(copie.includes(phrase), `phrase de ${nom}`);
    assert.equal(`${phrase}La suite.`.replace(debut, ''), 'La suite.');
  }
}, 'conseil lisible');

// 24/12/2026 : le questionnaire détaillé. Des parcours tirés au sort (graine fixe) et quelques parcours écrits.
{
  const baseDe = (c) => C.offers.find((o) => o.offer === c).ai_volume;
  const ctx = {
    bases: { essentiel: baseDe('essentiel'), croissance: baseDe('croissance'), pilotage: baseDe('pilotage') },
    offrePour: (v, min) => stepFor(C, v).recommended_by_features_offer[min] ?? min,
    documentsParLicence: enterpriseOffer(C).ai_documents_per_license,
  };
  let graine = 20261224;
  const hasard = (k) => { graine = (graine * 48271) % 2147483647; return graine % k; };
  const tirer = (fixes = {}) => {
    const r = {};
    for (const q of QUESTIONS) {
      if (q.si && !q.si(r)) continue;
      if (fixes[q.id]) { r[q.id] = fixes[q.id]; continue; }
      if (q.type === 'nombre') { r[q.id] = [String(2 + hasard(49))]; continue; }
      const choix = choixVisibles(q, r);
      if (q.type === 'unique') { r[q.id] = [choix[hasard(choix.length)].v]; continue; }
      const pris = choix.filter((c) => !c.seul && hasard(3) === 0).map((c) => c.v);
      r[q.id] = pris.length ? pris : [choix[choix.length - 1].v];
    }
    return r;
  };

  ok(() => {
    assert.equal(QUESTIONS.length, 18);
    assert.equal(QUESTIONS.filter((q) => !q.si).length, 14, 'au moins 14 questions posées à chacun');
    assert.ok(readFileSync(join(ROOT, 'lib/elevora-crm/copy.ts'), 'utf8').includes("intro: '14 questions à cocher, environ 3 minutes."), 'nombre et durée annoncés');
    for (const q of QUESTIONS) assert.ok(q.type === 'nombre' || q.choix.length >= 3, `plusieurs réponses : ${q.id}`);
  }, 'questionnaire détaillé : nombre de questions');

  const niveau = { essentiel: 0, croissance: 1, pilotage: 2 };
  const parcours = Array.from({ length: 6000 }, (_, i) => tirer(i % 2 ? { equipe: ['seul'] } : {}));
  // Une partie des parcours est très sobre, pour atteindre les petites offres.
  const sobre = { signature: ['papier'], facturation: ['ponctuel'], contact: ['bouche'], commerce: ['rien'], argent: ['encaisse'], perso: ['rien'], securite: ['rien'] };
  for (let i = 0; i < 300; i++) parcours.push(tirer({ ...sobre, equipe: ['seul'] }));

  ok(() => {
    const atteintes = new Set();
    for (const r of parcours) {
      const c = conseiller(r, ctx);
      atteintes.add(c.offre);
      const equipe = r.equipe[0] !== 'seul';
      assert.equal(c.offre === 'entreprise', equipe, 'à partir de deux personnes, Entreprise ; jamais pour une personne seule');
      if (!equipe) for (const b of besoinsDe(r)) assert.ok(niveau[BESOINS[b].offre] <= niveau[c.offre], `${c.offre} ne couvre pas « ${b} »`);
      assert.ok(c.phrases.length >= 4 && c.phrases.length <= 6, `4 à 6 phrases : ${c.phrases.length}`);
      for (const p of c.phrases) assert.ok(!/undefined|NaN|—|€|Jarvis|banque|bancaire|Google|Meet|WhatsApp|SMS|adapté à votre métier/.test(p), `phrase interdite : ${p}`);
      if (c.offre === 'essentiel') for (const p of c.phrases) assert.ok(!/signature en ligne|signer vos devis en ligne|rendez-vous en ligne|formulaire|prospect|dépenses|récurrent|prévoir|comptable prêt|automatiquement|rapports|objectifs/.test(p.split('Rien à changer')[0]), `Essentiel ne promet pas : ${p}`);
      if (c.offre === 'croissance') for (const p of c.phrases) assert.ok(!/prévoir|export pour|automatiquement|rapports chiffrés|objectifs|anciens clients|reprendre|statuts/.test(p), `Croissance ne promet pas : ${p}`);
    }
    assert.deepEqual([...atteintes].sort(), ['croissance', 'entreprise', 'essentiel', 'pilotage'], 'chaque offre est atteignable');
  }, 'questionnaire détaillé : règles obligatoires sur 6 300 parcours');

  // 24/12/2026 au soir : le compteur ne bouge plus ; une question qui dépend d'une réponse s'ouvre sous celle d'où elle vient.
  ok(() => {
    assert.equal(ETAPES.length, 14, 'quatorze étapes, toujours');
    assert.ok(ETAPES.every((q) => !q.si), 'aucune étape ne dépend d’une réponse');
    assert.deepEqual(QUESTIONS.filter((q) => q.sous).map((q) => [q.id, q.sous]), [['personnes', 'equipe'], ['reprise', 'clients'], ['compta', 'argent'], ['champs', 'perso']]);
    for (const p of QUESTIONS.filter((q) => q.si)) {
      assert.ok(p.sous, `question conditionnelle hors d’une étape : ${p.id}`);
      assert.equal(QUESTIONS[QUESTIONS.indexOf(p) - 1].id, p.sous, `précision juste après sa question : ${p.id}`);
    }
    for (const r of parcours) {
      const posees = ETAPES.flatMap((q) => [q, precisionDe(q, r)]).filter(Boolean).map((q) => q.id);
      assert.deepEqual(posees, QUESTIONS.filter((q) => !q.si || q.si(r)).map((q) => q.id), 'chaque question utile est posée une fois');
      assert.equal(premiereIncomplete(r), -1, 'un parcours rempli est complet');
      const nue = { ...r };
      for (const q of QUESTIONS) if (q.sous) delete nue[q.id];
      const attendue = ETAPES.findIndex((q) => precisionDe(q, r));
      assert.equal(premiereIncomplete(nue), attendue, 'une précision ouverte doit être remplie');
    }
    const code = readFileSync(join(ROOT, 'components/elevora-crm/EcrmQuestionnaireLong.tsx'), 'utf8');
    assert.ok(code.includes('fill(QUIZ_LONG.avancement, { n: etat.i + 1, total: ETAPES.length })') && code.includes('max={ETAPES.length}'), 'le compteur affiche le nombre fixe');
    assert.ok(code.includes('<p className="ecrm-sr" role="status">{precision ?'), 'la précision est annoncée');
  }, 'questionnaire détaillé : nombre de questions fixe');

  ok(() => {
    const plusieurs = QUESTIONS.filter((q) => q.type === 'multiple').map((q) => q.id);
    assert.deepEqual(plusieurs, ['activite', 'clients', 'signature', 'facturation', 'contact', 'commerce', 'argent', 'perso', 'securite', 'ailleurs']);
    for (const q of QUESTIONS) if (q.type === 'multiple') assert.equal(q.aide, 'Plusieurs réponses possibles.', `le dire : ${q.id}`);
    const seuls = QUESTIONS.flatMap((q) => (q.choix ?? []).filter((c) => c.seul).map((c) => `${q.id}:${c.v}`));
    for (const s of ['clients:demarrage', 'signature:sans']) assert.ok(seuls.includes(s), `réponse qui reste seule : ${s}`);
    const q = (id) => QUESTIONS.find((x) => x.id === id);
    assert.equal(estRepondue(q('clients'), { clients: ['papier', 'tableur'] }), true);
    assert.equal(estRepondue(q('clients'), { clients: ['papier', 'demarrage'] }), false);
    assert.deepEqual(reponsesUtiles({ clients: ['demarrage', 'papier'], signature: ['sans', 'enligne'] }), { clients: ['papier'], signature: ['enligne'] }, 'une réponse « seule » cède aux autres');

    const a = { activite: ['batiment'], equipe: ['seul'], clients: ['papier'], volume: ['v10'], ia: ['non'], signature: ['papier'], facturation: ['ponctuel'], contact: ['rdv'], commerce: ['rien'], argent: ['encaisse'], perso: ['rien'], securite: ['rien'], ailleurs: ['rien'], assistant: ['non'] };
    // Papier et en ligne : le besoin exprimé l'emporte sur l'habitude, et l'habitude est respectée.
    const deux = { ...a, contact: ['bouche'], signature: ['enligne', 'papier'] };
    assert.equal(conseiller({ ...a, contact: ['bouche'] }, ctx).offre, 'essentiel');
    assert.equal(conseiller(deux, ctx).offre, 'croissance', 'la signature en ligne demande Croissance, même avec le papier');
    assert.ok(conseiller(deux, ctx).phrases.join(' ').includes('ceux de vos clients qui signent sur papier peuvent continuer'));
    // L'ordre des clics ne change rien.
    assert.deepEqual(conseiller(deux, ctx), conseiller({ ...deux, signature: ['papier', 'enligne'] }, ctx));
    // Plusieurs points de départ : la précision s'ouvre, tout est cité, l'aide à la reprise mène à Pilotage.
    const melange = { ...a, clients: ['papier', 'tableur', 'logiciel'] };
    assert.equal(precisionDe(q('clients'), melange)?.id, 'reprise');
    assert.equal(etapeComplete(q('clients'), melange), false);
    const aide = conseiller({ ...melange, reprise: ['aide'] }, ctx);
    assert.equal(aide.offre, 'pilotage');
    assert.ok(aide.phrases.join(' ').includes('Pour reprendre vos tableurs et les données de votre logiciel, notre aide est offerte avec Pilotage'), aide.phrases.join(' '));
    assert.ok(conseiller({ ...melange, reprise: ['moi'] }, ctx).phrases.join(' ').includes('Vous venez du papier, d’un tableur et d’un autre logiciel :'));
    assert.ok(conseiller({ ...melange, reprise: ['neuf'] }, ctx).phrases.join(' ').includes('Vous quittez le papier, le tableur et votre logiciel et repartez de zéro'));
    // Plusieurs activités : dites, sans jamais changer l'offre.
    const metiersDe = (...v) => conseiller({ ...a, activite: v }, ctx);
    assert.ok(metiersDe('entretien', 'batiment').phrases[0].includes('dans le bâtiment et dans l’entretien et les espaces verts'));
    assert.ok(metiersDe('batiment', 'autre').phrases[0].includes('dans le bâtiment et dans une autre activité'));
    assert.ok(metiersDe('batiment', 'entretien', 'immobilier', 'commerce').phrases[0].includes('dans plusieurs activités'));
    for (const v of [['batiment', 'commerce'], ['autre'], ['conseil', 'immobilier', 'hebergement']]) assert.equal(metiersDe(...v).offre, conseiller(a, ctx).offre, 'l’activité ne change pas l’offre');
    // Réponses gardées avant ce changement (une seule valeur par question) : toujours valables.
    const ancienne = { ...a, clients: ['tableur'], reprise: ['moi'] };
    assert.deepEqual(reponsesUtiles(ancienne), ancienne);
    assert.equal(premiereIncomplete(ancienne), -1);
    // Un choix devenu invisible (objectifs par personne, puis « Moi seul ») ne bloque pas le parcours.
    assert.equal(premiereIncomplete(reponsesUtiles({ ...a, commerce: ['anciens', 'objectifs'] })), -1);
    assert.equal(premiereIncomplete({ activite: ['batiment'], equipe: ['equipe'] }), 1, 'reprise : on revient à l’étape où il manque une réponse');
  }, 'questionnaire détaillé : plusieurs réponses');

  ok(() => {
    // Les besoins disent l'offre du tableau comparatif.
    const lignes = { signature: 'signature électronique', recurrent: 'factures récurrentes', pipeline: 'Pipeline', precompta: 'Pré-comptabilité', automatisations: 'Automatisations', rapports: 'Rapports d', objectifs: 'Objectifs commerciaux', journal: 'Journal des connexions', reprise: 'Reprise de vos données', statuts: 'Statuts et étapes', vocabulaire: 'vocabulaire renommables', a2f: 'double authentification', relances: 'Relances de paiement', relancesClients: 'Relances commerciales', corrections: 'corrections IA' };
    const col = { essentiel: 0, croissance: 1, pilotage: 2 };
    const copie = readFileSync(join(ROOT, 'lib/elevora-crm/copy.ts'), 'utf8').replace(/\r/g, '');
    for (const [b, mot] of Object.entries(lignes)) {
      const ligne = copie.split('\n').map((l) => l.trim()).find((l) => l.startsWith('[') && l.includes(mot));
      assert.ok(ligne, `ligne du tableau : ${mot}`);
      const cases = [...ligne.matchAll(/'((?:[^'\\]|\\.)*)'/g)].map((m) => m[1]).slice(-3);
      const premiere = ['essentiel', 'croissance', 'pilotage'].find((o) => cases[col[o]] !== 'Non');
      assert.equal(BESOINS[b].offre, premiere, `offre de « ${b} » différente du tableau`);
    }
  }, 'questionnaire détaillé : besoins d’après le tableau comparatif');

  ok(() => {
    const a = { activite: ['batiment'], equipe: ['seul'], clients: ['papier'], volume: ['v10'], ia: ['non'], signature: ['enligne'], facturation: ['ponctuel'], contact: ['bouche'], commerce: ['rien'], argent: ['encaisse'], perso: ['rien'], securite: ['rien'], ailleurs: ['rien'], assistant: ['non'] };
    const b = { ...a, activite: ['commerce'], signature: ['papier'], facturation: ['recurrent'], clients: ['demarrage'] };
    const ra = conseiller(a, ctx);
    const rb = conseiller(b, ctx);
    assert.equal(ra.offre, 'croissance');
    assert.equal(rb.offre, 'croissance');
    assert.notDeepEqual(ra.phrases, rb.phrases, 'même offre, textes différents');
    // Une seule réponse change, à chaque question qui se raconte : le texte change.
    for (const [id, autre] of [['activite', ['immobilier']], ['clients', ['demarrage']], ['volume', ['v25']], ['signature', ['sans']]]) {
      const base = { ...a, signature: ['papier'], contact: ['rdv'] };
      assert.notDeepEqual(conseiller(base, ctx).phrases, conseiller({ ...base, [id]: autre }, ctx).phrases, `réponse changée sans effet : ${id}`);
    }
    // Équipe : licences bornées, documents par licence ; au-delà de 50, pas de nombre de licences.
    const eq = conseiller({ ...a, equipe: ['equipe'], personnes: ['7'] }, ctx);
    assert.equal(eq.sieges, 7);
    assert.equal(eq.volume, 700);
    assert.equal(conseiller({ ...a, equipe: ['plus50'] }, ctx).depasse50, true);
    // Sur mesure, Bulle, site.
    const hors = conseiller({ ...a, ailleurs: ['stock', 'salaries', 'site'], assistant: ['souvent'] }, ctx);
    assert.equal(hors.surMesure.length, 2);
    assert.equal(hors.site, true);
    assert.equal(hors.bulle, 'conseillee');
    // Une réponse d'une question devenue cachée ne compte plus.
    assert.equal(conseiller({ ...a, argent: ['encaisse'], compta: ['export'] }, ctx).offre, 'croissance');
    // Offre qui comprend plus que demandé : dit comme une marge.
    const marge = conseiller({ ...a, ia: ['souvent'], volume: ['v25'], argent: ['previsionnel'] }, ctx).phrases.join(' ');
    assert.ok(marge.includes('Pilotage comprend déjà 50 documents par mois : vous avez de la marge.'), marge);
    assert.equal(liste(['a', 'b', 'c']), 'a, b et c');
    assert.equal(estRepondue(QUESTIONS.find((q) => q.id === 'personnes'), { personnes: ['1'] }), false);
    assert.deepEqual(reponsesUtiles({ activite: ['inconnue'], equipe: 'seul', autre: ['x'] }), {}, 'stockage modifié : rien n’est repris');
  }, 'questionnaire détaillé : textes, équipe, sur mesure');

  ok(() => {
    const code = readFileSync(join(ROOT, 'components/elevora-crm/EcrmQuestionnaireLong.tsx'), 'utf8');
    assert.ok(code.includes('window.sessionStorage.setItem(CLE_QUESTIONNAIRE') && !/localStorage/.test(code), 'reprise : stockage de session seulement');
    assert.ok(!/type="(email|tel|text)"/.test(code), 'aucune donnée personnelle demandée');
    assert.ok(readFileSync(join(ROOT, 'components/elevora-crm/EcrmExplorer.tsx'), 'utf8').includes('<EcrmQuestionnaireLong catalog={catalog} period={period} />'));
  }, 'questionnaire détaillé : reprise et place dans la page');
}

// 24/12/2026 : plus de petit titre au-dessus des gros titres (Tarifs, pages de l'agence) ; l'accueil `/` garde les siens.
ok(() => {
  const pages = (d) => readdirSync(join(ROOT, d)).flatMap((e) => (statSync(join(ROOT, d, e)).isDirectory() ? pages(`${d}/${e}`) : e.endsWith('.tsx') ? [`${d}/${e}`] : []));
  const interdits = /<(span|div|motion\.span)[^>]*className="(eyebrow|eyebrow-dark|eco-eyebrow|agence-hero-eyebrow|svc-eyebrow|methode-banner-eyebrow|methode-cta-eyebrow|tf-tete__marque)[ "]|\seyebrow=/;
  for (const f of [...pages('app/(agence)'), ...pages('app/elevora-crm/tarifs'), 'components/ServiceHero.tsx', 'components/ServiceFX.tsx', 'components/elevora-crm/EcrmFaq.tsx']) {
    assert.ok(!interdits.test(readFileSync(join(ROOT, f), 'utf8')), `petit titre restant : ${f}`);
  }
  const methode = readFileSync(join(ROOT, 'app/(agence)/methode/page.tsx'), 'utf8');
  assert.ok(!/methode-hero-meta-label|methode-intro-tag/.test(methode), 'méthode : plus de petit titre en tête');
  assert.ok(!/methode-step-tag[^\n]*\n\s*<h2/.test(methode), 'méthode : le nom de l\'étape est sous le titre');
  // 26/12/2026 : le portfolio est le voyage en 3D, fabriqué hors du site (app/(agence)/portfolio/page.html)
  const voyage = readFileSync(join(ROOT, 'app/(agence)/portfolio/page.html'), 'utf8');
  assert.equal(voyage.split('class="suite genre"').length - 1, 6, 'portfolio : les six métiers sont là');
  assert.ok(!/class="suite genre"[^\n]*\n\s*<h[12]/.test(voyage) && !interdits.test(voyage), 'portfolio : le métier est sous le nom');
  assert.equal(methode.split('Ce avec quoi vous repartez').length - 1, 4, 'les quatre encadrés de la méthode');
  assert.ok(methode.includes('Maintenance de votre site en option, après les 30 jours') && !methode.includes('Ce que vous repartez'));
}, 'petits titres retirés');

// 26/12/2026 : aucun vrai client montré au portfolio, ni dans la page ni dans ses fichiers.
ok(() => {
  const vrais = /robin wil|willmote|horizon performance|lily[ -]?berry|embaleo|lala[ -]?k\b|mac[ée][ -]freddy|julie az[ée]ma|crea2helios|aora coaching|\/projets\//i;
  const lus = (d) => readdirSync(join(ROOT, d)).flatMap((e) => (statSync(join(ROOT, d, e)).isDirectory() ? lus(`${d}/${e}`) : /\.(html|js|css|tsx?|svg)$/.test(e) ? [`${d}/${e}`] : []));
  const fichiers = [...lus('app/(agence)/portfolio'), ...lus('public/portfolio-voyage')];
  assert.ok(fichiers.length > 10, 'portfolio : fichiers du voyage présents');
  for (const f of fichiers) assert.ok(!vrais.test(readFileSync(join(ROOT, f), 'utf8')), `vrai client dans ${f}`);
  const page = readFileSync(join(ROOT, 'app/(agence)/portfolio/page.html'), 'utf8');
  assert.ok(page.includes('Créations de démonstration imaginées par Elevora.'), 'portfolio : la mention');
  assert.ok(!existsSync(join(ROOT, 'app/(agence)/portfolio/page.tsx')), 'portfolio : l’ancienne page est retirée');
}, 'portfolio : créations de démonstration seulement');

// 24/12/2026 : finitions de la page Équipes et des textes visibles.
ok(() => {
  const read = (p) => readFileSync(join(ROOT, p), 'utf8').replace(/\r/g, '');
  const ent = read('components/elevora-crm/EcrmEnterprise.tsx');
  const pages = [...ent.match(/const PAGES_METIER = \[([^\]]+)\]/)[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
  const copie = read('lib/elevora-crm/copy.ts');
  assert.equal(pages.length, [...copie.match(/ {2}trades: \[\n([\s\S]*?)\n {2}\],/)[1].matchAll(/'[^\n]+',/g)].length, 'une page par métier');
  assert.deepEqual([...new Set(pages)].sort(), metiers.METIERS.map((m) => m.slug).sort(), 'les sept pages métier sont liées');
  assert.ok(copie.includes('parmi neuf') && !copie.includes('parmi dix'));
  assert.ok(!copie.includes('dès que le service en ligne répond') && !read('components/elevora-crm/EcrmExplorer.tsx').includes('fallbackNote'), 'pas de phrase technique');
}, 'page Équipes et textes visibles');
// 24/12/2026 : l'ancien catalogue posait une image de nuit sous la famille IA ; aucune feuille commune ne vise plus une famille.
ok(() => {
  const css = readFileSync(join(ROOT, 'app/elevora-crm/produit.css'), 'utf8');
  assert.ok(!/#famille-/.test(css), 'produit.css ne vise aucune famille du catalogue');
}, 'catalogue : texte sombre sur fond clair');

// 27/12/2026 : règles de prix de Célian (premier mois offert, code, socle jamais seul, factures électroniques d'Essentiel, visio).
ok(() => {
  const read = (p) => readFileSync(join(ROOT, p), 'utf8');
  const lire = (d) => readdirSync(join(ROOT, d)).flatMap((e) => (statSync(join(ROOT, d, e)).isDirectory() ? lire(`${d}/${e}`) : /\.(tsx?|js|html)$/.test(e) ? [`${d}/${e}`] : []));
  // Aucune formule d'avant dans les textes du site (commentaires retirés).
  const avant = /essai gratuit|essais? de (\d+|trente) jours|(\d+|trente) jours d[’'](essai)|gratuitement pendant (\$\{DUREE|\d|\{jours)|s[’']essaie \$\{|deuxième mois offert/i;
  for (const f of ['app', 'components', 'lib'].flatMap(lire)) {
    const code = read(f).replace(/\/\*[\s\S]*?\*\//g, '').split('\n').filter((l) => !l.trim().startsWith('//')).join('\n');
    assert.equal(code.match(avant)?.[0], undefined, `${f} : ancienne formule`);
  }
  const produit = read('lib/produit.ts');
  assert.ok(produit.includes('Premier mois offert (${DUREE_ESSAI_JOURS} jours), sans carte bancaire'), 'premier mois offert');
  assert.ok(produit.includes('deux mois offerts au maximum, en paiement mensuel'), 'code : deux au maximum, en mensuel');
  const copie = read('lib/elevora-crm/copy.ts');
  assert.equal((copie.match(/button: 'Essayer gratuitement',/g) || []).length, 5, 'bouton « Essayer gratuitement »');
  assert.ok((copie.match(/CODE_UN_MOIS_DE_PLUS/g) || []).length >= 4, 'le code est dit avec les promotions et l’essai');
  // Serveur qui porte ces règles (lecture seule).
  const crm = process.env.ELEVORA_CRM_DIR || join(ROOT, '..', '..', 'CRM Elevora', 'CRM SAAS', 'elevora-crm-prix');
  const lireCrm = (p) => readFileSync(join(crm, p), 'utf8');
  const quota = lireCrm('config/e_invoicing.php').match(/'monthly_included'\s*=>\s*\['essentiel'\s*=>\s*(\d+)\]/);
  assert.equal(GRILLE_V3.facturesElectroniques.essentielParMois, +quota[1], 'factures électroniques comprises en Essentiel');
  const v3 = JSON.parse(lireCrm('config/module-pricing-v3.json'));
  const visio = GRILLE_V3.visio;
  assert.deepEqual([visio.integreeHtCents, visio.heuresIncluses, visio.heureSupHtCents], [v3.visio.monthly_cents, v3.visio.included_hours, v3.visio.extra_hour_monthly_cents], 'visio intégrée');
  const mods = JSON.parse(lireCrm('config/modules.json'));
  assert.equal(visio.compteRenduHtCents, v3.module_monthly_cents[mods.IA13.price_size], 'compte rendu Google Meet');
  assert.deepEqual([mods.IA4.available_to_sell, mods.IA13.available_to_sell], [false, false], 'les deux options de visio ne sont pas en vente : « bientôt disponible »');
  // Socle jamais seul.
  assert.equal(minimumALaCarteHtCents(), 1200, '12 € HT au minimum');
  const phrase = lireCrm('config/labels.php').match(/'modules\.paid_module_choose' => '([^']*)',/)[1];
  assert.ok(copie.includes(`paidRequired: '${phrase}'`), 'même phrase que le serveur');
  for (const modules of [['IA5'], ['IA3'], ['IA3', 'IA5']]) assert.throws(() => demoQuote({ selectedOffer: 'composition', modules }), DemoChooseOffer, `socle seul refusé : ${modules}`);
  const composer = read('components/elevora-crm/EcrmComposer.tsx');
  assert.ok(composer.includes('if (!key || !payant)') && composer.includes('disabled>{COMPOSER.button}') && composer.includes('quote.message || QUIZ.summaryError'), 'configurateur : bouton désactivé, phrase du serveur');
  assert.ok(read('lib/elevora-crm/api.ts').includes("throw new CrmApiError('choose_offer', 0, phraseDuRefus(body))"), 'refus 422 : phrase gardée');
  // Factures électroniques : carte, tableau, FAQ ; toujours « bientôt disponible » tant que la plateforme n'est pas raccordée.
  assert.equal((copie.match(/GRILLE_V3\.facturesElectroniques\.essentielParMois/g) || []).length, 4, 'carte, tableau, note et FAQ');
}, 'règles de prix du 27/12');

// Vidéo d'un module dans le configurateur (28/12/2026) : bouton seulement si l'adresse existe, hors de la case à
// cocher, fenêtre modale, vidéo chargée à l'ouverture et arrêtée à la fermeture.
ok(() => {
  const composer = readFileSync(join(ROOT, 'components/elevora-crm/EcrmComposer.tsx'), 'utf8');
  const fenetre = readFileSync(join(ROOT, 'components/elevora-crm/EcrmFenetreVideo.tsx'), 'utf8');
  assert.ok(composer.includes('{VIDEOS_MODULES[m.code] && ('), 'aucun bouton sans adresse');
  const bouton = composer.slice(composer.indexOf('{VIDEOS_MODULES[m.code] && ('), composer.indexOf('</button>', composer.indexOf('{VIDEOS_MODULES[m.code] && (')));
  assert.ok(bouton.includes('type="button"') && bouton.includes('aria-haspopup="dialog"') && bouton.includes('${COMPOSER.videoButton} : ${m.name}'), 'bouton nommé avec le module');
  assert.ok(composer.indexOf('{VIDEOS_MODULES[m.code] && (') > composer.indexOf('</label>', composer.indexOf('className={`tf-mod')), 'bouton hors de l’étiquette : il ne coche rien');
  assert.ok(!bouton.includes('toggle') && !bouton.includes('setPicked'), 'le bouton ne touche pas au choix');
  assert.ok(composer.includes('{video && <EcrmFenetreVideo'), 'la fenêtre, et donc la vidéo, n’existe qu’ouverte');
  assert.ok(fenetre.includes('<VideoModule src={src} titre={titre} />') && fenetre.includes('showModal()') && fenetre.includes('aria-labelledby="tf-video-titre"'), 'lecteur du site, fenêtre modale nommée');
  assert.ok(fenetre.includes('v.pause()') && fenetre.includes("v.removeAttribute('src')") && fenetre.includes('retour?.focus()'), 'arrêt à la fermeture, focus rendu');
}, 'vidéos du configurateur');

console.log(`${n} groupes de contrôles sans écart sur ${etiquettes.size}`);
if (ecarts.length) {
  console.log(`${ecarts.length} écart${ecarts.length > 1 ? 's' : ''} :`);
  for (const e of ecarts) console.log(`  ✗ [${e.groupe}] ligne ${e.ligne} : ${e.motif}`);
  process.exitCode = 1;
} else console.log('OK');
