// Ce qui accompagne chaque texte : un fragment vrai de la même scène, qui suit ce que le visiteur fait dans l'écran.
const eur = (v) => v.toLocaleString('fr-FR').replace(/\s/g, '\u202f') + '\u00a0€',
  ok = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
/** @param {{E: any}} ecrans @param {HTMLElement} scene */
export function creerFragments({ E }, scene) {
  const poses = [];
  const pose = (id, h) => {
    const d = document.createElement('div');
    d.className = 'frag';
    d.setAttribute('aria-hidden', 'true');
    d.innerHTML = h;
    const e = scene.querySelector(`[data-etape="${id}"]`),
      a = e.querySelector('.action');
    a ? e.insertBefore(d, a) : e.append(d);
    poses.push(d);
    return d;
  };
  // les tâches du jour se cochent vraiment : la coche se dessine, la ligne se raye, le compte et la jauge suivent
  const taches = pose(
    's1',
    `<div class="frag-t"><b>À faire aujourd’hui</b><small aria-live="polite"></small></div><div class="avancee"><i></i></div><ul>${[
      ['Envoyer le devis du Café Lunorel', '9 h', 1],
      ['Commander le chêne', '11 h', 1],
      ['Rappeler l’Hôtel Marsonval', '14 h', 0],
      ['Relancer la facture en retard', '16 h', 0],
    ]
      .map(
        ([t, h, f]) =>
          `<li><button type="button" class="a-cocher${f ? ' fait' : ''}" role="checkbox" aria-checked="${!!f}"><i class="case-c">${ok}</i><span><span class="biffe">${t}</span></span><small>${h}</small></button></li>`,
      )
      .join('')}</ul>`,
  );
  taches.classList.add('taches');
  taches.removeAttribute('aria-hidden');
  const lignes = [...taches.querySelectorAll('.a-cocher')];
  const compter = () => {
    const n = lignes.filter((l) => l.classList.contains('fait')).length;
    taches.querySelector('.frag-t small').textContent = n === lignes.length ? 'Journée terminée' : `${n} sur ${lignes.length}`;
    taches.querySelector('.avancee i').style.transform = `scaleX(${n / lignes.length})`;
    taches.classList.toggle('complet', n === lignes.length);
  };
  for (const l of lignes)
    l.addEventListener('click', () => {
      l.setAttribute('aria-checked', String(l.classList.toggle('fait')));
      l.classList.add('touche');
      compter();
    });
  compter();
  E.vue.presence = (v) => {
    taches.inert = !v;
  };
  const p = pose(
      's2',
      `<div class="frag-t"><b></b><b class="m"></b></div><div class="pas5"><i></i><i></i><i></i><i></i><i></i></div><p><small></small></p>`,
    ),
    D = E.pip.donnees;
  E.pip.suivi = () => {
    const id = E.pip.derniere,
      a = D.AFF[id],
      r = D.rang(D.ou(D.C[id]));
    p.querySelector('.frag-t b').textContent = a[0];
    p.querySelector('.m').textContent = eur(a[2]);
    [...p.querySelectorAll('.pas5 i')].forEach((i, n) => i.classList.toggle('on', n <= r));
    p.classList.toggle('gagne', r === 4);
    p.querySelector('small').textContent =
      `${a[1]}. ${r === 4 ? 'Affaire gagnée.' : 'Étape ' + (r + 1) + ' sur 5 : ' + ['contact pris', 'visite sur place', 'proposition envoyée', 'devis envoyé', 'gagnée'][r] + '.'}`;
  };
  const j = pose('s3', '<div class="frag-t"><b></b><small></small></div><ul></ul>'),
    G = E.pla.donnees,
    NOMS = ['Lundi 11', 'Mardi 12', 'Mercredi 13', 'Jeudi 14', 'Vendredi 15'];
  E.pla.suivi = () => {
    const n = G.S[E.pla.dernier].j,
      l = Object.entries(G.S)
        .filter(([, s]) => s.j === n)
        .sort((a, b) => a[1].h - b[1].h);
    j.querySelector('b').textContent = NOMS[n];
    j.querySelector('.frag-t small').textContent = l.length + (l.length > 1 ? ' rendez-vous' : ' rendez-vous');
    j.querySelector('ul').innerHTML = l
      .slice(0, 4)
      .map(([k, s]) => `<li><span class="heure" style="flex:none">${G.hh(s.h)}</span><span>${G.EV[k][0]}</span></li>`)
      .join('');
  };
  const f = pose(
    's4',
    `<ul class="frag-j">${[
      ['Devis accepté', '12 janv.'],
      ['Facture émise', '14 janv.'],
      ['Envoyée au client', '14 janv.'],
      ['Payée et rapprochée', '21 janv.'],
    ]
      .map(([t, d]) => `<li><i class="jalon"></i><span>${t}</span><small>${d}</small></li>`)
      .join('')}</ul>`,
  );
  E.fac.etape = (n) => {
    [...f.querySelectorAll('li')].forEach((l, i) => l.classList.toggle('fait', i <= n));
    f.classList.toggle('fini', n > 2);
  };
  E.pip.suivi();
  E.pla.suivi();
  E.fac.etape(0);
  return { detruire: () => poses.forEach((d) => d.remove()) };
}
