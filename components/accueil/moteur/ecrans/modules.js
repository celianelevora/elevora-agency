/** Écran 5 : les modules. On en ajoute un, le logiciel s'enrichit. */
import gsap from 'gsap';
import { $$, NUAGE_A, NUAGE_B, el, eur, ic, nuage, tete } from './dessin';
export function creerModules({ calme, reglages, annoncer, vit, flip }) {
  const M = {
    signe: [
      'signe',
      'Contrats et signature',
      'Devis signés en ligne',
      'Commercial',
      `<div class="w-signe"><small>Devis DEV-2027-031</small><svg viewBox="0 0 150 46" aria-hidden="true"><path pathLength="1" d="M6 34c10-26 18-30 20-18s-10 22-6 22 14-22 20-22-4 18 2 18 10-16 16-16-2 14 4 14 9-20 14-24-2 26 4 26 12-12 18-14 10 6 20 4 14-6 22-8"/></svg><span class="etq vert">${ic('ok')}Signé</span></div>`,
    ],
    recur: [
      'boucle',
      'Factures récurrentes',
      'Elles partent toutes seules',
      'Comptabilité',
      `<div class="w-recur">${['janv.', 'févr.', 'mars', 'avr.'].map((m, i) => `<span class="${i < 2 ? 'fait' : ''}"><i>${i < 2 ? ic('ok') : ''}</i><small>${m}</small></span>`).join('')}<b>${eur(240)}<small> par mois</small></b></div>`,
    ],
    rdv: [
      'agenda',
      'Prise de rendez-vous',
      'Vos clients réservent seuls',
      'Commercial',
      `<div class="w-rdv">${['9 h', '10 h', '11 h', '14 h', '15 h', '16 h'].map((h, i) => `<span class="${i === 3 ? 'ici' : i % 3 === 1 ? 'pris' : ''}">${h}</span>`).join('')}</div>`,
    ],
    treso: [
      'courbe',
      'Prévisionnel',
      'Ce qui va rentrer, et quand',
      'Comptabilité',
      `<div class="w-treso"><b>${eur(19400)}</b><small>attendus d’ici fin mars</small><svg viewBox="0 0 160 52" preserveAspectRatio="none" aria-hidden="true"><path class="a" d="M0 44C24 40 34 24 56 26s30 10 50 0 34-20 54-22V52H0Z"/><path pathLength="1" d="M0 44C24 40 34 24 56 26s30 10 50 0 34-20 54-22"/></svg></div>`,
    ],
    depenses: [
      'recu',
      'Dépenses',
      'Avec leur justificatif',
      'Comptabilité',
      `<div class="w-dep">${[
        ['Bois et quincaillerie', 412],
        ['Carburant', 86],
        ['Location nacelle', 190],
      ]
        .map(([t, v]) => `<p><span>${t}</span><b>${eur(v)}</b></p>`)
        .join('')}</div>`,
    ],
    voix: [
      'micro',
      'Saisie vocale',
      'Parlez, le texte s’écrit',
      'Pilotage',
      `<div class="w-voix"><span>${Array.from({ length: 26 }, (_, i) => `<i style="height:${(18 + 70 * Math.abs(Math.sin(i * 1.7) * Math.sin(i * 0.37 + 0.4))).toFixed(0)}%"></i>`).join('')}</span><small>« Rappeler Mme Orvaline mardi »</small></div>`,
    ],
  };
  const BASE = [
      ['gens', 'Prospects et pipeline'],
      ['facture', 'Devis et factures'],
      ['grille', 'Tableau de bord'],
    ],
    DEP = ['signe', 'recur'];
  const x = el(`<section class="ecran mod" aria-label="Aperçu des modules : ajoutez un module, le logiciel s’enrichit">
      <div class="fen couche" data-z="0"><aside class="barre"><img class="barre-logo" alt="" data-logo><p class="soc">Atelier Brindeval</p><p class="grp"><i style="background:#8fb0ea"></i>Mes modules</p><div class="liste">${BASE.map(([i, t]) => `<p class="lien">${ic(i)}${t}</p>`).join('')}</div><p class="compte"><b></b> modules actifs</p></aside><div class="corps">${tete('Pilotage', '#4b78c9', 'Mon espace')}<div class="cases"></div><p class="plus-tard">À ajouter quand vous en avez besoin</p></div></div>
      <div class="rayon couche" data-z="44" role="group" aria-label="Modules à ajouter"></div>${nuage(NUAGE_A, 'left:-14%;bottom:-26%;width:58%')}${nuage(NUAGE_B, 'right:-16%;bottom:-24%;width:50%')}</section>`);
  const o = { el: x, cadre: [872, 560], main: -1e9 };
  const cases = x.querySelector('.cases'),
    liste = x.querySelector('.liste'),
    rayon = x.querySelector('.rayon'),
    D = {},
    W = {},
    N = {};
  let actifs = new Set();
  for (const [id, [i, t, s, , w]] of Object.entries(M)) {
    D[id] = el(
      `<button type="button" class="tuile" data-m="${id}" aria-pressed="false"><i class="ti">${ic(i)}</i><span><b>${t}</b><small>${s}</small></span><i class="aj">${ic('plus')}</i></button>`,
    );
    W[id] = el(
      `<article class="case" data-m="${id}"><p>${ic(i)}<b>${t}</b><button type="button" class="ote" aria-label="Retirer le module ${t}">${ic('croix')}</button></p>${w}</article>`,
    );
    N[id] = el(`<p class="lien neuf">${ic(i)}${t}</p>`);
    D[id].addEventListener('click', () => {
      o.main = performance.now();
      mettre(id);
    });
    W[id].querySelector('.ote').addEventListener('click', () => {
      o.main = performance.now();
      oter(id);
    });
    rayon.append(D[id]);
  }
  const vides = () => {
    $$(cases, '.vide').forEach((v) => v.remove());
    for (let i = actifs.size; i < (reglages.etroit ? 4 : 6); i++) cases.append(el('<div class="vide"></div>'));
    x.querySelector('.compte b').textContent = BASE.length + actifs.size;
  };
  function mettre(id, doux = true) {
    if (actifs.has(id)) return;
    actifs.add(id);
    const t = D[id],
      c = W[id],
      r = t.getBoundingClientRect();
    const autres = Object.values(D).filter((k) => k !== t);
    cases.insertBefore(c, cases.querySelector('.vide'));
    liste.append(N[id]);
    vides();
    if (!doux || calme) {
      t.hidden = true;
      if (calme) annoncer(`${M[id][1]} ajouté`);
      return;
    }
    flip(
      autres,
      () => {
        t.hidden = true;
      },
      { d: 0.6 },
    );
    const b = c.getBoundingClientRect();
    gsap.fromTo(
      c,
      {
        x: r.left + r.width / 2 - b.left - b.width / 2,
        y: r.top + r.height / 2 - b.top - b.height / 2,
        scale: Math.min(1, r.width / b.width),
        rotation: -2,
        zIndex: 9,
      },
      {
        x: 0,
        y: 0,
        scale: 1,
        rotation: 0,
        duration: 0.85,
        ease: 'power3.inOut',
        clearProps: 'transform,zIndex',
        onComplete: () => {
          c.classList.add('vit');
          gsap.fromTo(c, { '--onde': 1 }, { '--onde': 0, duration: 1, ease: 'power2.out' });
        },
      },
    );
    c.classList.remove('vit');
    gsap.fromTo(N[id], { opacity: 0, x: -14 }, { opacity: 1, x: 0, duration: 0.5, delay: 0.6, ease: 'power3.out' });
    annoncer(`${M[id][1]} ajouté, ${BASE.length + actifs.size} modules actifs`);
  }
  function oter(id) {
    if (!actifs.has(id)) return;
    actifs.delete(id);
    flip([...Object.values(W).filter((k) => k !== W[id] && k.isConnected), ...Object.values(D)], () => {
      W[id].remove();
      N[id].remove();
      D[id].hidden = false;
      vides();
    });
    gsap.from(D[id], { opacity: 0, duration: vit(0.5) });
    annoncer(`${M[id][1]} retiré`);
    D[id].focus?.({ preventScroll: true });
  }
  o.raz = (doux) => {
    if (doux) {
      [...actifs].filter((k) => !DEP.includes(k)).forEach((k) => oter(k));
      o.pas = 0;
      return;
    }
    actifs = new Set();
    for (const k in M) {
      W[k].remove();
      N[k].remove();
      D[k].hidden = false;
      gsap.killTweensOf([W[k], D[k], N[k]]);
      gsap.set([W[k], D[k], N[k]], { clearProps: 'all' });
      W[k].classList.add('vit');
    }
    vides();
    DEP.forEach((k) => mettre(k, false));
    o.pas = 0;
    o.main = -1e9;
  };
  const SUITE = ['rdv', 'treso', 'voix', 'depenses', null, 'raz'];
  o.auto = () => {
    const k = SUITE[o.pas % SUITE.length];
    o.pas++;
    if (k === 'raz') o.raz(true);
    else if (k && D[k].offsetParent) mettre(k);
  };
  o.rythme = 2.3;
  return o;
}
