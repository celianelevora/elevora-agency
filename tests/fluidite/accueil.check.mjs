// Contrôle des allègements de l'accueil (29/12/2026) : les écrans posés sans 3D attendent la fin du mouvement puis
// reviennent tous, les images du temple partent à son approche et sont là à l'arrivée, et une machine fluide garde la 3D
// à pleine finesse. Lancement, site construit et servi à part :
//   PLAYWRIGHT=/chemin/vers/node_modules/playwright node tests/fluidite/accueil.check.mjs [http://127.0.0.1:3042]
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const ORIGINE = process.argv[2] || 'http://127.0.0.1:3042';
const ARGUMENTS = ['--mute-audio'];

const attendre = (ms) => new Promise((f) => setTimeout(f, ms));
async function ouvrir(navigateur, largeur, options = {}) {
  const contexte = await navigateur.newContext({ viewport: { width: largeur, height: largeur < 500 ? 844 : 1080 }, ...options });
  const page = await contexte.newPage();
  const erreurs = [];
  page.on('pageerror', (e) => erreurs.push(e.message));
  await page.addInitScript(() => localStorage.setItem('elevora-ouverture', '1'));
  await page.route(/^https:/, (r) => r.abort());
  await page.goto(`${ORIGINE}/?essai`, { waitUntil: 'load' });
  await page.waitForFunction(() => !document.querySelector('.elv-preloader') && document.querySelector('.acc-piste.pret, .acc-piste.sans3d'), null, { timeout: 90000 });
  await attendre(1500);
  return { contexte, page, erreurs };
}

// ---------- sans 3D ----------
let navigateur = await chromium.launch({ channel: 'chrome', headless: true, args: [...ARGUMENTS, '--disable-gpu', '--disable-webgl'] });
for (const largeur of [1920, 390]) {
  const { contexte, page, erreurs } = await ouvrir(navigateur, largeur);
  const ecrans = () =>
    page.evaluate(() => {
      const l = [...document.querySelectorAll('.ecrans.fixe')];
      return { total: l.length, differes: l.filter((e) => 'differe' in e.dataset).length, visibles: l.filter((e) => e.offsetHeight > 0).length };
    });
  await page.keyboard.press('ArrowRight'); // le côté logiciel
  await attendre(250);
  const pendant = await ecrans();
  assert.ok(pendant.total > 0, 'écrans posés sans 3D');
  assert.equal(pendant.differes, pendant.total, 'pendant le mouvement, les écrans attendent');
  await page.waitForFunction(() => !document.querySelector('.ecrans.fixe[data-differe]'), null, { timeout: 8000 });
  const fin = await ecrans();
  assert.equal(fin.visibles, fin.total, 'après le mouvement, tous les écrans sont là');
  assert.deepEqual(erreurs, []);
  await contexte.close();
}

// les images du temple, côté agence
for (const largeur of [1920, 390]) {
  const { contexte, page, erreurs } = await ouvrir(navigateur, largeur);
  await page.keyboard.press('ArrowLeft');
  await attendre(2500);
  await page.evaluate(() => document.querySelector('.ga-temple__piste').scrollIntoView({ behavior: 'instant' }));
  await page.waitForFunction(
    () => {
      const l = [...document.querySelectorAll('.ga-temple__piste img')].filter((i) => i.checkVisibility());
      return l.length > 0 && l.every((i) => i.getAttribute('src') && i.complete && i.naturalWidth > 0);
    },
    null,
    { timeout: 15000 },
  );
  assert.deepEqual(erreurs, []);
  await contexte.close();
}
await navigateur.close();

// ---------- avec la 3D, sur une machine fluide ----------
navigateur = await chromium.launch({ channel: 'chrome', headless: true, args: ARGUMENTS });
{
  const temple = [];
  const contexte = await navigateur.newContext({ viewport: { width: 1920, height: 1080 } });
  const page = await contexte.newPage();
  page.on('request', (r) => r.url().includes('/agence/temple/') && temple.push(r.url()));
  await page.addInitScript(() => localStorage.setItem('elevora-ouverture', '1'));
  await page.goto(`${ORIGINE}/?essai`, { waitUntil: 'load' });
  await page.waitForFunction(() => document.querySelector('.acc-piste.pret, .acc-piste.sans3d'), null, { timeout: 90000 });
  await attendre(3000);
  if (await page.evaluate(() => !!document.querySelector('.acc-piste.sans3d'))) console.log('3D absente sur ce poste : finesse non contrôlée');
  else {
    const finesse = await page.evaluate(() => [window.__essai.ratio(), Math.min(window.devicePixelRatio || 1, 1.75)]);
    assert.equal(finesse[0], finesse[1], 'machine fluide : pleine finesse');
    assert.equal(temple.length, 0, 'au chargement, aucune image du temple');
  }
  await contexte.close();
}
await navigateur.close();
console.log('OK : écrans différés puis rendus, temple à l’approche, pleine finesse');
