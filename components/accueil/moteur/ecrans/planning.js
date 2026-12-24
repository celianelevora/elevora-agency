/** Écran 3 : le planning. Un rendez-vous ne se pose jamais sur un créneau déjà pris. */
import gsap from 'gsap';
import { effacer } from './gestes';
import { $$, av, choix, clamp, el, EQ, ic, tete } from './dessin';
export function creerPlanning({ calme, tactile, occupe, annoncer, vit, flip, billet, toucher, saisir, deuxVues }) {
  const J = [
      ['lun.', 11],
      ['mar.', 12],
      ['mer.', 13],
      ['jeu.', 14],
      ['ven.', 15],
    ],
    H0 = 8,
    H1 = 17; // semaine du 11 janvier 2027
  const EV = {
    cotes: ['Relevé de cotes', 'Cabinet Thévrault', 0, 9, 1.5, 'CV', 'visite'],
    cloisons: ['Pose des cloisons', 'Studio Pervanel', 0, 13.5, 3, 'TL', 'montage'],
    devis: ['Préparer le devis', 'Café Lunorel', 1, 8.5, 1, 'CV', 'tache'],
    livraison: ['Livraison', 'Café Lunorel', 1, 10.5, 2, 'TL', 'livre'],
    echant: ['Échantillons', 'Agence Mirecombe', 1, 14.5, 1.5, 'NR', 'visite'],
    metre: ['Métré sur place', 'Pharmacie Castelune', 2, 9.5, 2, 'NR', 'visite'],
    atelier: ['Fabrication', 'Atelier', 2, 14, 2.5, 'TL', 'tache'],
    facade: ['Pose de la façade', 'Les Épis Dorés', 3, 9, 3, 'TL', 'fort'],
    suivi: ['Appel de suivi', 'Hôtel Marsonval', 3, 14, 1, 'CV', 'tache'],
    retouches: ['Retouches', 'Studio Pervanel', 4, 8.5, 1.5, 'NR', 'montage'],
    reception: ['Réception', 'Librairie Orvaline', 4, 13.5, 2, 'CV', 'livre'],
  };
  const hh = (v) => `${Math.floor(v)}\u00a0h${v % 1 ? '\u00a0' + String(Math.round((v % 1) * 60)).padStart(2, '0') : ''}`;
  const LONG = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi'],
    QUI = ['CV', 'TL', 'NR'],
    heures = () => `<div class="heures">${Array.from({ length: H1 - H0 }, (_, i) => `<small style="top:${(i / (H1 - H0)) * 100}%">${i + H0}\u00a0h</small>`).join('')}</div>`;
  const x = el(`<section class="ecran pla" aria-label="Aperçu du planning, rendez-vous fictifs, blocs déplaçables">
      <div class="fen couche" data-z="0"><div class="corps">${tete('Pilotage', '#4b78c9', 'Planning', `<div class="outils">${choix('Affichage', 'Semaine', 'Jour', 0)}<span class="noir">${ic('plus')}Nouvel élément</span></div>`)}
      <div class="semaine"><b>11 au 15 janvier 2027</b><span class="charge">${['CV', 'TL', 'NR'].map((k) => `<span data-q="${k}">${av(k)}<i class="jauge"><i></i></i><small></small></span>`).join('')}</span></div>
      <div class="gril">${heures()}${J.map(([n, d], i) => `<div class="jr${i === 3 ? ' auj' : ''}" data-j="${i}"><p><small>${n}</small><b>${d}</b></p><div class="pose"></div><small class="tps"></small></div>`).join('')}</div>
      <div class="vj"><div class="vj-j" role="group" aria-label="Le jour affiché">${J.map(([n, d], i) => `<button type="button" data-j2="${i}"><small>${n}</small><b>${d}</b><i></i></button>`).join('')}</div><div class="vj-g">${heures()}${QUI.map((q) => `<div class="vj-c" data-q2="${q}"><p>${av(q)}<b>${EQ[q][0]}</b><small></small></p><div class="vj-p"></div></div>`).join('')}</div></div></div></div>
      <p class="indice couche" data-z="40">${ic('main')}<span>${tactile ? 'Glissez un rendez-vous de côté' : 'Déplacez un rendez-vous'}</span></p><div class="billet couche" data-z="60" aria-hidden="true"></div></section>`);
  const o = { el: x, cadre: [872, 580], main: -1e9 };
  const jrs = $$(x, '.jr'),
    B = {},
    S = {};
  for (const [id, [t, cl, , , , q, cla]] of Object.entries(EV))
    B[id] = el(
      `<article class="ev ${cla}" tabindex="0" data-e="${id}" aria-roledescription="rendez-vous déplaçable"><b>${t}</b><small class="cl">${cl}</small><p><small class="h"></small>${av(q)}</p></article>`,
    );
  const blocs = Object.values(B),
    nom = (b) => EV[b.dataset.e][0];
  const placer = (b) => {
    const s = S[b.dataset.e];
    jrs[s.j].querySelector('.pose').append(b);
    b.style.top = `calc(${((s.h - H0) / (H1 - H0)) * 100}% + 0.015 * var(--U))`;
    b.style.height = `calc(${(s.d / (H1 - H0)) * 100}% - 0.03 * var(--U))`;
    b.classList.toggle('court', s.d <= 1);
    b.classList.toggle('moyen', s.d > 1 && s.d < 2);
    b.title = `${EV[b.dataset.e][0]}, ${EV[b.dataset.e][1]}, ${hh(s.h)} à ${hh(s.h + s.d)}`;
    b.querySelector('.h').textContent = `${hh(s.h)} – ${hh(s.h + s.d)}`;
    b.setAttribute('aria-label', `${nom(b)}, ${EV[b.dataset.e][1]}, ${J[s.j][0]} ${J[s.j][1]}, ${hh(s.h)} à ${hh(s.h + s.d)}`);
  };
  const libre = (id, j, h) =>
    h >= H0 &&
    h + S[id].d <= H1 &&
    !Object.entries(S).some(([k, s]) => k !== id && s.j === j && h < s.h + s.d - 0.01 && h + S[id].d > s.h + 0.01);
  // la vue jour : la même journée, une colonne par personne
  let jour = 3;
  const vj = x.querySelector('.vj'),
    titre = x.querySelector('.semaine > b');
  const journee = (anime = false) => {
    const f = () => {
      for (const b of $$(vj, '[data-j2]')) {
        const i = +b.dataset.j2,
          n = Object.values(S).filter((s) => s.j === i).length;
        b.setAttribute('aria-pressed', String(i === jour));
        b.querySelector('i').textContent = n ? `${n} rdv` : 'libre';
        b.setAttribute('aria-label', `${LONG[i]} ${J[i][1]} janvier, ${n ? `${n} rendez-vous` : 'libre'}`);
      }
      for (const c of $$(vj, '.vj-c')) {
        const l = Object.entries(S)
            .filter(([k, s]) => s.j === jour && EV[k][5] === c.dataset.q2)
            .sort((a, b) => a[1].h - b[1].h),
          t = l.reduce((a, [, s]) => a + s.d, 0);
        c.querySelector('p small').textContent = t ? hh(t) : 'Libre';
        c.querySelector('.vj-p').replaceChildren(
          ...l.map(([k, s]) =>
            el(
              `<article class="ev ${EV[k][6]}${s.d <= 1 ? ' bref' : s.d < 2 ? ' moyen' : ''}" style="top:calc(${((s.h - H0) / (H1 - H0)) * 100}% + 0.015 * var(--U));height:calc(${(s.d / (H1 - H0)) * 100}% - 0.03 * var(--U))"><b>${EV[k][0]}</b><small class="cl">${EV[k][1]}</small><small class="h">${hh(s.h)} – ${hh(s.h + s.d)}</small></article>`,
            ),
          ),
        );
      }
      if (o.vueB?.()) titre.textContent = `${LONG[jour]} ${J[jour][1]} janvier 2027`;
      const l = $$(vj, '.ev');
      if (anime) gsap.fromTo(l, { opacity: 0, y: calme ? 0 : 12 }, { opacity: 1, y: 0, duration: calme ? 0.15 : 0.4, stagger: calme ? 0 : 0.05, ease: 'power3.out', clearProps: 'opacity,transform' });
    };
    const l = $$(vj, '.ev');
    gsap.killTweensOf(l);
    if (anime && l.length) gsap.to(l, { opacity: 0, duration: 0.12, onComplete: f });
    else f();
  };
  const allerJour = (i) => {
    jour = i;
    journee(true);
    totaux();
    annoncer(`${LONG[i]} ${J[i][1]} janvier`);
  };
  for (const b of $$(vj, '[data-j2]'))
    b.addEventListener('click', () => {
      toucher(o);
      if (+b.dataset.j2 !== jour) allerJour(+b.dataset.j2);
    });
  // un clic sur l'en-tête d'un jour de la semaine l'ouvre aussi
  jrs.forEach((r, i) =>
    r.querySelector('p').addEventListener('click', () => {
      toucher(o);
      jour = i;
      o.voir(1);
    }),
  );
  deuxVues(o, {
    vues: [x.querySelector('.gril'), vj],
    ligne: '.jr, .vj-j, .vj-c',
    avant: (v) => {
      titre.textContent = '11 au 15 janvier 2027';
      if (v) journee();
      totaux();
    },
    dire: ['Planning de la semaine', 'Planning du jour'],
  });
  const totaux = () => {
    jrs.forEach((r, i) => {
      const t = Object.values(S)
        .filter((s) => s.j === i)
        .reduce((a, s) => a + s.d, 0);
      r.querySelector('.tps').textContent = t ? hh(t) : 'Libre';
    });
    // les jours à l'écran sont lus une seule fois, avant d'écrire : sinon la page se recalcule à chaque équipe
    const montres = jrs.map((r) => r.offsetParent !== null);
    for (const q of ['CV', 'TL', 'NR']) {
      const t = Object.entries(S)
          .filter(([k, s]) => EV[k][5] === q && (o.vueB() ? s.j === jour : montres[s.j]))
          .reduce((a, [, s]) => a + s.d, 0),
        e = x.querySelector(`[data-q=${q}]`);
      e.querySelector('small').textContent = hh(t);
      gsap.to(e.querySelector('.jauge i'), { scaleX: Math.min(1, t / (o.vueB() ? 7 : 10)), duration: vit(0.6), ease: 'power2.out' });
    }
    o.suivi?.();
  };
  const aller = (id, j, h, dire = true, op = {}) => {
    const b = B[id];
    flip(
      [b],
      () => {
        S[id].j = j;
        S[id].h = h;
        placer(b);
      },
      op,
    );
    o.dernier = id;
    totaux();
    if (dire) {
      billet(o, `<b>${nom(b)}</b> : ${J[j][0]} ${J[j][1]}, ${hh(h)}`);
      annoncer(`${nom(b)}, ${J[j][0]} ${J[j][1]} à ${hh(h)}`);
    }
  };
  const refuser = (b, pq) => {
    gsap.to(b, { x: 0, y: 0, duration: vit(0.7), ease: 'back.out(1.2)', clearProps: 'transform' });
    billet(o, pq, false);
    annoncer(pq + ' Le rendez-vous revient à sa place.');
  };
  const ombre = el('<div class="ombre"><small></small></div>');
  for (const b of blocs) {
    const id = b.dataset.e;
    let c = null;
    saisir(b, {
      debut(d) {
        toucher(o);
        b.classList.add('prise');
        gsap.killTweensOf(b);
        c = null;
        const r = b.getBoundingClientRect();
        d.dy = d.y0 - r.top;
      },
      bouge(d) {
        gsap.set(b, { x: d.x - d.x0, y: d.y - d.y0 });
        const col = jrs.find((k) => {
          const r = k.getBoundingClientRect();
          return r.width && d.x > r.left - 2 && d.x < r.right + 2;
        });
        const r0 = jrs[S[id].j].querySelector('.pose').getBoundingClientRect();
        if (!col || d.y < r0.top - 40 || d.y > r0.bottom + 40) {
          c = null;
          ombre.remove();
          return;
        }
        const j = +col.dataset.j,
          h = clamp(H0, H1 - S[id].d, Math.round((((d.y - d.dy - r0.top) / r0.height) * (H1 - H0) + H0) * 2) / 2);
        c = { j, h, ok: libre(id, j, h) };
        ombre.style.top = `calc(${((h - H0) / (H1 - H0)) * 100}% + 0.015 * var(--U))`;
        ombre.style.height = `calc(${(S[id].d / (H1 - H0)) * 100}% - 0.03 * var(--U))`;
        ombre.classList.toggle('non', !c.ok);
        ombre.firstChild.textContent = c.ok ? hh(h) : 'Déjà pris';
        const p = col.querySelector('.pose');
        if (ombre.parentNode !== p) p.append(ombre);
      },
      fin(d, ok) {
        b.classList.remove('prise');
        ombre.remove();
        o.main = performance.now();
        if (ok && c?.ok) aller(id, c.j, c.h, c.j !== S[id].j || c.h !== S[id].h, { d: 0.3 });
        else if (ok && c) refuser(b, 'Ce créneau est déjà pris.');
        else gsap.to(b, { x: 0, y: 0, duration: vit(0.65), ease: 'back.out(1.2)', clearProps: 'transform' });
      },
    });
    let de = null;
    b.addEventListener('keydown', (e) => {
      const k = e.key;
      if (k === 'Enter' || k === ' ') {
        e.preventDefault();
        e.stopPropagation();
        if (de) {
          de = null;
          b.classList.remove('tenue');
          occupe(false);
          annoncer(`${nom(b)} posé`);
        } else {
          de = { ...S[id] };
          toucher(o);
          b.classList.add('tenue');
          occupe(true);
          annoncer(`${nom(b)} pris. Flèches pour le déplacer, Entrée pour le poser, Échap pour annuler.`);
        }
        return;
      }
      if (!de || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Escape'].includes(k)) return;
      e.preventDefault();
      e.stopPropagation();
      o.main = performance.now();
      if (k === 'Escape') {
        aller(id, de.j, de.h, false);
        de = null;
        b.classList.remove('tenue');
        occupe(false);
        annoncer('Déplacement annulé');
      } else {
        let { j, h } = S[id];
        const dj = k === 'ArrowLeft' ? -1 : k === 'ArrowRight' ? 1 : 0,
          dh = k === 'ArrowUp' ? -0.5 : k === 'ArrowDown' ? 0.5 : 0;
        do {
          j += dj;
          h += dh;
        } while (j >= 0 && j < 5 && h >= H0 && h + S[id].d <= H1 && (!libre(id, j, h) || !jrs[j].offsetParent));
        if (j >= 0 && j < 5 && libre(id, j, h) && jrs[j].offsetParent) aller(id, j, h);
        else billet(o, 'Pas de créneau libre de ce côté.', false);
      }
      b.focus({ preventScroll: true });
    });
    b.addEventListener('blur', () => {
      if (de)
        requestAnimationFrame(() => {
          if (de && document.activeElement !== b) {
            de = null;
            b.classList.remove('tenue');
            occupe(false);
          }
        });
    });
  }
  o.raz = (doux) => {
    if (!doux) {
      o.voir(0, false);
      jour = 3;
    }
    const f = () => {
      for (const [id, [, , j, h, d]] of Object.entries(EV)) {
        S[id] = { j, h, d };
      }
      blocs.forEach(placer);
    };
    if (doux) flip(blocs, f, { d: 0.9, e: 'power2.inOut' });
    else {
      gsap.killTweensOf(blocs);
      effacer(blocs, 'transform');
      f();
    }
    o.dernier = 'facade';
    o.pas = 0;
    o.main = -1e9;
    totaux();
  };
  const SUITE = [['suivi', 3, 15.5], ['metre', 2, 8.5], ['facade', 3, 10], ['reception', 4, 15], ['raz']];
  o.auto = () => {
    if (o.vueB()) return; // la journée, on la lit
    const k = SUITE[o.pas % SUITE.length];
    o.pas++;
    if (k[0] === 'raz') {
      o.raz(true);
      return;
    }
    if (!libre(...k) || !B[k[0]].offsetParent) return;
    const b = B[k[0]];
    b.classList.add('prise');
    gsap.to(b, {
      scale: 1.03,
      duration: 0.22,
      onComplete: () => {
        aller(k[0], k[1], k[2], true, { d: 0.8, e: 'power3.inOut' });
        gsap.delayedCall(0.8, () => b.classList.remove('prise'));
      },
    });
  };
  o.rythme = 3.8;
  o.donnees = { EV, S, J, hh };
  return o;
}
