/** Écran 2 : le suivi des prospects. Les cartes se déplacent à la souris, au doigt et au clavier. */
import gsap from 'gsap';
import { $$, NUAGE_B, NUAGE_C, av, clamp, el, eur, ic, nuage, tete } from './dessin';
export function creerPipeline({ tactile, occupe, annoncer, vit, compter, flip, billet, toucher, saisir }) {
  const COL = [
    ['contact', 'Contact pris', '#7a8294', 25],
    ['visite', 'Visite', '#2f6fd0', 45],
    ['prop', 'Proposition', '#7355e0', 60],
    ['devis', 'Devis envoyé', '#1f8f9e', 80],
    ['gagnee', 'Gagnée', '#16855a', 100],
  ];
  const AFF = {
    vitrine: ['Façade de vitrine', 'Les Épis Dorés', 1620, 'Site web', 'CV', '8 janv.'],
    boutique: ['Agencement de la boutique', 'Librairie Orvaline', 8400, 'Téléphone', 'CV', '20 févr.'],
    comptoir: ['Comptoir et étagères', 'Café Lunorel', 5200, 'Site web', 'TL', '5 févr.'],
    pharmacie: ['Vitrines et présentoirs', 'Pharmacie Castelune', 9800, 'Salon', 'NR', '29 janv.'],
    accueil: ['Rénovation de l’accueil', 'Cabinet Thévrault', 12600, 'Parrainage', 'CV', '21 janv.'],
    reunion: ['Salle de réunion', 'Agence Mirecombe', 7300, 'E-mail', 'TL', '17 janv.'],
    hotel: ['Mobilier des chambres', 'Hôtel Marsonval', 24500, 'Parrainage', 'NR', '3 janv.'],
    cloisons: ['Cloisons vitrées', 'Studio Pervanel', 6700, 'Site web', 'TL', '18 déc.'],
  };
  const DEP = {
    contact: ['boutique', 'comptoir'],
    visite: ['vitrine', 'pharmacie'],
    prop: ['accueil', 'reunion'],
    devis: ['hotel'],
    gagnee: ['cloisons'],
  };
  const x = el(`<section class="ecran pip" aria-label="Aperçu du pipeline, affaires fictives, cartes déplaçables">
      <div class="fen couche" data-z="0"><div class="corps">${tete('Commercial', '#2fa37e', 'Pipeline', `<div class="outils"><span class="seg fixe"><i class="ici">${ic('pipe')}Colonnes</i><i>Liste</i></span><span class="pile">${av('CV')}${av('TL')}${av('NR')}</span><span class="noir">${ic('plus')}Nouvelle affaire</span></div>`)}
      <div class="kpis"><div class="kpi"><span>Affaires ouvertes</span><b data-k="n"></b></div><div class="kpi"><span>Montant ouvert</span><b data-k="o"></b></div><div class="kpi"><span>Montant probable</span><b data-k="p"></b></div><div class="kpi vert"><span>Gagné ce mois</span><b data-k="g"></b></div></div>
      <div class="cols">${COL.map(([id, n, c]) => `<div class="col ${id}" data-c="${id}"><p class="col-t">${id === 'gagnee' ? `<i class="rg">${ic('ok')}</i>` : `<i class="d" style="background:${c}"></i>`}<span>${n}</span><b class="nb"></b></p><p class="mt">Montant <b></b></p><div class="pose"></div></div>`).join('')}</div></div></div>
      <p class="indice couche" data-z="40">${ic('main')}<span>${tactile ? 'Glissez une carte de côté' : 'Déplacez une carte'}</span></p><div class="billet couche" data-z="60" aria-hidden="true"></div>
      ${nuage(NUAGE_B, 'right:-13%;bottom:-23%;width:56%')}${nuage(NUAGE_C, 'left:-12%;bottom:-15%;width:40%')}</section>`);
  const o = { el: x, cadre: [872, 560], main: -1e9 };
  const cols = $$(x, '.col'),
    pose = (c) => x.querySelector(`.col[data-c=${c}] .pose`),
    rang = (c) => COL.findIndex((k) => k[0] === c),
    ou = (k) => k.closest('.col')?.dataset.c;
  const C = Object.fromEntries(
    Object.entries(AFF).map(([id, [t, cl, m, src, q]]) => {
      const c = el(
        `<article class="aff" tabindex="0" data-a="${id}" aria-roledescription="carte déplaçable"><b>${t}</b><small>${cl}</small><strong>${eur(m)}</strong><p><span class="etq">${src}</span>${av(q)}</p><div class="prob"><i></i></div><p class="clo">${ic('horloge')}<span></span></p></article>`,
      );
      return [id, c];
    }),
  );
  const cartes = Object.values(C),
    info = (c) => AFF[c.dataset.a];
  const totaux = () => {
    let n = 0,
      ouv = 0,
      pr = 0,
      g = 0;
    for (const [id, , , pc] of COL) {
      const l = [...pose(id).querySelectorAll('.aff')],
        s = l.reduce((a, c) => a + info(c)[2], 0),
        col = x.querySelector(`.col[data-c=${id}]`);
      col.querySelector('.nb').textContent = l.length;
      compter(col.querySelector('.mt b'), s);
      if (id === 'gagnee') g = s;
      else {
        n += l.length;
        ouv += s;
        pr += (s * pc) / 100;
      }
      for (const c of l) {
        gsap.to(c.querySelector('.prob i'), { scaleX: pc / 100, duration: vit(0.6), ease: 'power2.out' });
        c.classList.toggle('ok', id === 'gagnee');
        c.querySelector('.clo span').textContent = id === 'gagnee' ? 'Signée' : `${pc} %, d’ici le ${info(c)[5]}`;
        c.setAttribute('aria-label', `${info(c)[0]}, ${info(c)[1]}, ${eur(info(c)[2])}, étape ${COL[rang(id)][1]}`);
      }
    }
    x.querySelector('[data-k=n]').textContent = n;
    compter(x.querySelector('[data-k=o]'), ouv);
    compter(x.querySelector('[data-k=p]'), Math.round(pr));
    compter(x.querySelector('[data-k=g]'), g);
    o.suivi?.();
  };
  const poser = (c, col, avant = null, dire = true) => {
    const de = ou(c);
    flip(cartes, () => pose(col).insertBefore(c, avant));
    totaux();
    if (de !== col) {
      o.derniere = c.dataset.a;
      o.suivi?.();
      if (dire) {
        billet(o, `<b>${info(c)[0]}</b> passe à « ${COL[rang(col)][1]} »`);
        annoncer(`${info(c)[0]} déplacée dans ${COL[rang(col)][1]}`);
      }
      if (col === 'gagnee') {
        const r = c.querySelector('strong');
        gsap.fromTo(r, { scale: 1.18 }, { scale: 1, duration: vit(0.6), ease: 'back.out(2)' });
      }
    }
  };
  // à la souris et au doigt
  const fente = el('<div class="fente"></div>'),
    ouvrir = (p, av, h) => {
      const l = cartes.filter((k) => !k.classList.contains('prise')),
        a = new Map(l.map((k) => [k, k.getBoundingClientRect().top]));
      if (p) {
        fente.style.height = h + 'px';
        p.insertBefore(fente, av);
      } else fente.remove();
      for (const k of l) {
        gsap.killTweensOf(k, 'y');
        gsap.set(k, { y: 0 });
        const dy = a.get(k) - k.getBoundingClientRect().top;
        if (Math.abs(dy) > 0.5) gsap.fromTo(k, { y: dy }, { y: 0, duration: vit(0.28), ease: 'power2.out', clearProps: 'transform' });
      }
    };
  for (const c of cartes) {
    let cible = null;
    saisir(c, {
      debut(d) {
        toucher(o);
        c.classList.add('prise');
        gsap.killTweensOf(c);
        cible = null;
        d.h = c.offsetHeight;
      },
      bouge(d) {
        gsap.set(c, { x: d.x - d.x0, y: d.y - d.y0, rotation: clamp(-3, 3, (d.x - d.x0) * 0.02) });
        const col = cols.find((k) => {
          const r = k.getBoundingClientRect();
          return r.width && d.x > r.left - 6 && d.x < r.right + 6 && d.y > r.top - 40 && d.y < r.bottom + 60;
        });
        cols.forEach((k) => k.classList.toggle('vise', k === col));
        if (!col) {
          cible = null;
          ouvrir(null);
          return;
        }
        const p = col.querySelector('.pose'),
          l = [...p.querySelectorAll('.aff')].filter((k) => k !== c);
        const av =
          l.find((k) => {
            const r = k.getBoundingClientRect();
            return d.y < r.top + r.height / 2;
          }) ?? null;
        if (!cible || cible.col !== col.dataset.c || cible.av !== av) {
          cible = { col: col.dataset.c, av };
          ouvrir(col.dataset.c === ou(c) ? null : p, av, d.h);
        }
      },
      fin(d, ok) {
        cols.forEach((k) => k.classList.remove('vise'));
        c.classList.remove('prise');
        if (!cible || cible.col === ou(c)) ouvrir(null);
        else fente.remove();
        o.main = performance.now();
        if (ok && cible) poser(c, cible.col, cible.av);
        else {
          gsap.to(c, { x: 0, y: 0, rotation: 0, duration: vit(0.65), ease: 'back.out(1.25)', clearProps: 'transform' });
          annoncer('La carte revient à sa place');
        }
      },
    });
    // au clavier : Entrée ou Espace pour prendre et poser, flèches pour déplacer, Échap pour revenir
    let de = null;
    c.addEventListener('keydown', (e) => {
      const k = e.key;
      if (k === 'Enter' || k === ' ') {
        e.preventDefault();
        e.stopPropagation();
        if (de) {
          de = null;
          c.classList.remove('tenue');
          occupe(false);
          annoncer(`${info(c)[0]} posée dans ${COL[rang(ou(c))][1]}`);
        } else {
          de = { col: ou(c), av: c.nextElementSibling };
          toucher(o);
          c.classList.add('tenue');
          occupe(true);
          annoncer(`${info(c)[0]} prise. Flèches pour la déplacer, Entrée pour la poser, Échap pour annuler.`);
        }
        return;
      }
      if (!de) return;
      if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Escape'].includes(k)) return;
      e.preventDefault();
      e.stopPropagation();
      o.main = performance.now();
      const vis = COL.filter(([id]) => pose(id).offsetParent),
        i = vis.findIndex((v) => v[0] === ou(c));
      if (k === 'Escape') {
        poser(c, de.col, de.av, false);
        de = null;
        c.classList.remove('tenue');
        occupe(false);
        annoncer('Déplacement annulé');
      } else if (k === 'ArrowRight' && i < vis.length - 1) poser(c, vis[i + 1][0]);
      else if (k === 'ArrowLeft' && i > 0) poser(c, vis[i - 1][0]);
      else if (k === 'ArrowUp' && c.previousElementSibling) poser(c, ou(c), c.previousElementSibling, false);
      else if (k === 'ArrowDown' && c.nextElementSibling) poser(c, ou(c), c.nextElementSibling.nextElementSibling, false);
      c.focus({ preventScroll: true });
    });
    c.addEventListener('blur', () => {
      if (de && document.hasFocus())
        requestAnimationFrame(() => {
          if (de && document.activeElement !== c) {
            de = null;
            c.classList.remove('tenue');
            occupe(false);
          }
        });
    });
  }
  o.raz = (doux) => {
    const f = () => {
      for (const [id] of COL) DEP[id].forEach((a) => pose(id).append(C[a]));
    };
    if (doux) flip(cartes, f, { d: 0.9, e: 'power2.inOut' });
    else {
      gsap.killTweensOf(cartes);
      gsap.set(cartes, { clearProps: 'transform' });
      f();
    }
    o.derniere = 'vitrine';
    o.pas = 0;
    o.main = -1e9;
    totaux();
  };
  // sans personne aux commandes, la vitrine avance seule, puis une autre affaire
  const SUITE = [['vitrine', 'prop'], ['vitrine', 'devis'], ['comptoir', 'visite'], ['vitrine', 'gagnee'], ['reunion', 'devis'], ['raz']];
  o.auto = () => {
    let k = SUITE[o.pas % SUITE.length];
    o.pas++;
    if (k[0] === 'raz') {
      o.raz(true);
      return;
    }
    const c = C[k[0]];
    if (rang(ou(c)) >= rang(k[1]) || !pose(k[1]).offsetParent) {
      const l = cartes.filter((q) => ou(q) !== 'gagnee' && q.offsetParent);
      if (!l.length) return;
      const vis = COL.filter(([id]) => pose(id).offsetParent),
        q = l.sort((a, b) => rang(ou(b)) - rang(ou(a)))[0];
      if (k[0] !== 'vitrine') return;
      k = [q.dataset.a, vis[vis.findIndex((v) => v[0] === ou(q)) + 1][0]];
    }
    const d = C[k[0]];
    d.classList.add('prise');
    gsap.to(d, {
      scale: 1.04,
      duration: 0.22,
      ease: 'power2.out',
      onComplete: () => {
        flip(cartes, () => pose(k[1]).insertBefore(d, pose(k[1]).firstElementChild), { d: 0.85, e: 'power3.inOut' });
        o.derniere = k[0];
        totaux();
        billet(o, `<b>${AFF[k[0]][0]}</b> passe à « ${COL[rang(k[1])][1]} »`);
        gsap.delayedCall(0.85, () => d.classList.remove('prise'));
      },
    });
  };
  o.rythme = 3.6;
  o.donnees = { AFF, COL, C, rang, ou };
  return o;
}
