// Contrôle de la règle de placement de la scène en portrait (components/accueil/moteur/tenir.js) : un écran du logiciel
// tient entre l'en-tête et le texte posé sous lui, et rien ne change tant qu'il tient.
// Lancement : node tests/placement/placement.check.mjs  (Node 24 ; affiche « OK » en fin de course).
import assert from 'node:assert/strict';
import { ajustement, garderDansLeCadre, tenirSous } from '../../components/accueil/moteur/tenir.js';

let n = 0;
const ok = (fn, label) => {
  try {
    fn();
  } catch (e) {
    e.message = `${label} : ${e.message}`;
    throw e;
  }
  n++;
  if (process.env.VERBOSE) console.log('  ✓', label);
};

/** La vue d'ensemble au repos, sur une scène de hauteur `h`, avec les mesures relevées dans la page. */
const vue = (h, U, texte, tete = 66) => ({ cy: 0.33 * h, s: 0.8, haut: 2.35 * U, bas: 2.69 * U, texte, tete });
const bords = (o, { k, dy }) => [o.cy + dy - o.haut * o.s * k, o.cy + dy + o.bas * o.s * k];

ok(() => {
  for (const o of [vue(844, 98.14, 494), vue(932, 108.37, 568), vue(1024, 119.07, 850, 95)]) assert.deepEqual(tenirSous(o), { k: 1, dy: 0 });
}, 'aux tailles validées, rien ne bouge');

ok(() => {
  // il reste de la place sous l'en-tête : l'écran remonte, sans rapetisser
  const o = vue(844, 98.14, 480);
  const a = tenirSous(o);
  assert.equal(a.k, 1);
  assert.ok(a.dy < 0, 'il remonte');
  assert.ok(bords(o, a)[1] <= o.texte - 8, 'il ne touche plus le texte');
}, 'quand la place suffit, l’écran remonte seulement');

ok(() => {
  for (const [h, U, texte] of [[740, 86.05, 404], [667, 77.56, 328], [640, 74.42, 307], [700, 81.4, 355], [568, 66.05, 266]]) {
    const o = vue(h, U, texte);
    const a = tenirSous(o);
    const [haut, bas] = bords(o, a);
    assert.ok(a.k < 1 && a.k > 0.6, `${h} : réduit, mais lisible (${a.k.toFixed(2)})`);
    assert.ok(bas <= texte - 8, `${h} : au-dessus du texte (${bas.toFixed(0)} / ${texte})`);
    assert.ok(haut >= o.tete, `${h} : entier sous l’en-tête (${haut.toFixed(0)})`);
  }
}, 'écran court : l’écran se réduit, entier, entre l’en-tête et le texte');

ok(() => {
  // la facture, haute, passait sous l'en-tête alors qu'il restait de la place sous elle : elle descend, sans rapetisser
  const o = { cy: 257, s: 1, haut: 194, bas: 160, texte: 480, tete: 66 };
  const a = tenirSous(o);
  assert.equal(a.k, 1);
  assert.ok(a.dy > 0, 'elle descend');
  assert.ok(bords(o, a)[0] >= o.tete, 'sous l’en-tête');
  assert.ok(bords(o, a)[1] <= o.texte - 8, 'toujours au-dessus du texte');
}, 'un écran qui passe sous l’en-tête redescend');

ok(() => {
  assert.equal(tenirSous(vue(400, 60, 40)).k, 0); // aucune place : jamais d'échelle négative
}, 'jamais d’échelle négative');

ok(() => {
  const arrets = [{ p: 0, k: 0.8, dy: -20 }, { p: 0.2, k: 1, dy: 0 }];
  assert.deepEqual(ajustement(arrets, 0), { k: 0.8, dy: -20 });
  assert.deepEqual(ajustement(arrets, 0.1), { k: 0.9, dy: -10 });
  assert.deepEqual(ajustement(arrets, 0.2), { k: 1, dy: 0 });
  assert.deepEqual(ajustement(arrets, 1), { k: 1, dy: 0 });
  assert.deepEqual(ajustement([{ p: 0.5, k: 0.7, dy: -5 }], 0), { k: 0.7, dy: -5 });
  assert.deepEqual(ajustement(undefined, 0.3), { k: 1, dy: 0 });
  assert.deepEqual(ajustement([], 0.3), { k: 1, dy: 0 });
}, 'entre deux arrêts, l’ajustement glisse sans saut');

ok(() => {
  const o = { x: 384, y: 400, s: 1, haut: 200, w: 768, tete: 70 };
  assert.deepEqual(garderDansLeCadre(o), { x: 384, y: 400, s: 1 }, 'à son arrêt, rien ne change');
  const parti = garderDansLeCadre({ ...o, x: -500, y: -80, s: 3 });
  assert.equal(parti.s, 1, 'pas plus grand qu’à son arrêt');
  assert.ok(parti.x >= 0.2 * o.w, 'dans le cadre');
  assert.ok(parti.y - o.haut * parti.s >= o.tete, 'sous l’en-tête');
  assert.equal(garderDansLeCadre({ ...o, x: 2000, s: 0.4 }).s, 0.4, 'un écran qui arrive garde sa petite taille');
}, 'tablette : un écran en vol reste dans le cadre, sous l’en-tête');

console.log(`${n} groupes de contrôles`);
console.log('OK');
