// Contrôle des bornes de variables de l'accueil (scene.css, entetes.css) : elles évitent de recalculer des éléments qui
// ne lisent ni --b ni --front, et ne doivent donc rien changer à ce qui s'affiche. La page est mise dans plusieurs états
// de la bascule, avec les bornes puis sans elles : les styles calculés de tous les éléments doivent être identiques.
// Lancement, site construit et servi à part :
//   PLAYWRIGHT=/chemin/vers/node_modules/playwright node tests/fluidite/variables.check.mjs [http://127.0.0.1:3042]
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const ORIGINE = process.argv[2] || 'http://127.0.0.1:3042';

const ETATS = [];
for (const classes of [[], ['passe'], ['lame'], ['lame', 'ouvre'], ['scinde', 'lame'], ['anime']])
  for (const b of [0, 0.37, 1])
    ETATS.push({
      classes,
      variables: { '--b': b, '--front': `${155 - 210 * b}%`, '--bp': b, '--na': 1 - b, '--ns': b, '--np': b, '--recul-n': b, '--recul-j': 1 - b, '--perle': `${40 * b}px`, '--pg': b, '--pd': 1 - b, '--pres': b, '--v': 1 - b / 2 },
    });

/**
 * Dans la page, d'un seul trait (rien ne peut bouger entre les deux relevés) : applique un état sur les deux racines,
 * relève les styles calculés avec les bornes, les retire, relève de nouveau, les remet. Rend le premier écart.
 */
function comparer({ classes, variables }) {
  const racines = [document.querySelector('.acc-tete'), document.querySelector('.acc-piste')];
  for (const r of racines) {
    r.dataset.depart ??= r.className;
    r.className = [r.dataset.depart, ...classes].join(' ');
    for (const [c, v] of Object.entries(variables)) r.style.setProperty(c, v);
  }
  const relever = () => {
    const lignes = [];
    for (const r of racines)
      for (const e of [r, ...r.querySelectorAll('*')])
        for (const pseudo of [null, '::before', '::after']) {
          const s = getComputedStyle(e, pseudo);
          if (pseudo && (s.content === 'none' || s.content === 'normal')) continue;
          let t = '';
          // les marges « auto » d’un écran à l’échelle sont rendues tantôt 0, tantôt leur valeur : la place à l’écran fait foi
          for (const p of s) if (!p.startsWith('--') && !p.startsWith('margin')) t += p + ':' + s.getPropertyValue(p) + ';';
          if (!pseudo) {
            const r = e.getBoundingClientRect();
            t += 'place:' + [r.x, r.y, r.width, r.height].map((v) => v.toFixed(1)).join(' ') + ';';
          }
          lignes.push([e.tagName + '.' + (e.getAttribute('class') ?? '') + (pseudo ?? ''), t]);
        }
    return lignes;
  };
  const avec = relever();
  // les bornes : les règles sous un bloc qui remettent --b à zéro
  const retirees = [];
  const voir = (liste) => {
    for (let i = liste.cssRules.length - 1; i >= 0; i--) {
      const r = liste.cssRules[i];
      if (r.selectorText && r.selectorText.includes('.acc') && r.selectorText.includes('> *') && r.style.getPropertyValue('--b').trim() === '0') {
        retirees.push([liste, i, r.cssText]);
        liste.deleteRule(i);
      } else if (r.cssRules && !r.selectorText) voir(r);
    }
  };
  for (const f of document.styleSheets) voir(f);
  const sans = relever();
  for (const [liste, i, texte] of retirees.reverse()) liste.insertRule(texte, i);
  let ecart = sans.length === avec.length ? null : 'nombre d’éléments différent';
  for (let j = 0; !ecart && j < sans.length; j++) {
    if (sans[j][1] === avec[j][1]) continue;
    const a = avec[j][1].split(';');
    ecart = sans[j][0] + ' : ' + sans[j][1].split(';').map((x, k) => (x === a[k] ? null : a[k] + ' au lieu de ' + x)).filter(Boolean).slice(0, 4).join(' | ');
  }
  return { ecart, styles: avec.length, bornes: retirees.length };
}

const navigateur = await chromium.launch({ channel: 'chrome', headless: true, args: ['--disable-gpu', '--disable-webgl', '--mute-audio'] });
let comparaisons = 0;
try {
  for (const adresse of ['/', '/elevora-crm'])
    for (const largeur of [1920, 390]) {
      const contexte = await navigateur.newContext({ viewport: { width: largeur, height: largeur === 390 ? 844 : 1080 }, serviceWorkers: 'block' });
      const page = await contexte.newPage();
      await page.addInitScript(() => localStorage.setItem('elevora-ouverture', '1'));
      await page.goto(ORIGINE + adresse, { waitUntil: 'load' });
      await page.waitForFunction(() => !document.querySelector('.elv-preloader') && document.querySelector('.acc-piste.sans3d,.acc-piste.pret'), null, { timeout: 60000 });
      await page.addStyleTag({ content: '*, *::before, *::after { transition: none !important; animation: none !important; }' });
      await page.waitForTimeout(1500);
      for (const etat of ETATS) {
        const { ecart, styles, bornes } = await page.evaluate(comparer, etat);
        assert.ok(bornes >= 2, 'bornes trouvées dans les feuilles de style (' + bornes + ')');
        assert.equal(ecart, null, adresse + ' ' + largeur + ', état ' + JSON.stringify(etat.classes) + ' b=' + etat.variables['--b']);
        comparaisons += styles;
      }
      await contexte.close();
    }
} finally {
  await navigateur.close();
}
console.log(`OK : ${comparaisons} styles calculés identiques avec et sans les bornes`);
