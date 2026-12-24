/** Petites pièces dessinées des écrans du logiciel : icônes, avatars, barre latérale, nuages. Entreprise, clients et montants inventés. */
import nA from '../../donnees/nuage-a.webp';
import nB from '../../donnees/nuage-b.webp';
import nC from '../../donnees/nuage-c.webp';
export const NUAGE_A = nA.src,
  NUAGE_B = nB.src,
  NUAGE_C = nC.src;
const P = {
  loupe: 'M19 11a8 8 0 1 1-16 0a8 8 0 1 1 16 0|m21 21-4.3-4.3',
  grille: 'M3 3h7v9H3z|M14 3h7v5h-7z|M14 12h7v9h-7z|M3 16h7v5H3z',
  coche: 'm9 11 3 3L22 4|M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11',
  agenda: 'M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z|M16 2v4|M8 2v4|M3 10h18',
  liste: 'M8 6h13|M8 12h13|M8 18h13|M3 6h.01|M3 12h.01|M3 18h.01',
  signe: 'M12 20h9|M16.4 3.6a2 2 0 0 1 3 3L7 19l-4 1 1-4Z',
  gens: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2|M13 7a4 4 0 1 1-8 0a4 4 0 1 1 8 0|M22 21v-2a4 4 0 0 0-3-3.87|M16 3.13a4 4 0 0 1 0 7.75',
  cloche: 'M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9|M10.3 21a1.94 1.94 0 0 0 3.4 0',
  pipe: 'M6 5v11|M12 5v6|M18 5v14',
  ok: 'M20 6 9 17l-5-5',
  plus: 'M12 5v14|M5 12h14',
  facture: 'M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z|M8 8h8|M8 12h8|M8 16h5',
  horloge: 'M22 12a10 10 0 1 1-20 0a10 10 0 1 1 20 0|M12 6v6l4 2',
  montre: 'M12 7v5l3 2|M22 12a10 10 0 1 1-20 0a10 10 0 1 1 20 0',
  croix: 'M18 6 6 18|M6 6l12 12',
  main: 'M18 11V6a2 2 0 0 0-4 0|M14 10V4a2 2 0 0 0-4 0v2|M10 10.5V6a2 2 0 0 0-4 0v8|M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15',
  fleche: 'm9 18 6-6-6-6',
  portefeuille:
    'M20 7V5a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4|M3 6v12a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4|M17 13h5v4h-5a2 2 0 0 1 0-4z',
  courbe: 'M3 3v18h18|m7 15 4-5 3 3 5-7',
  recu: 'M21 12V7H5a2 2 0 0 1 0-4h14v4|M3 5v14a2 2 0 0 0 2 2h16v-5|M18 12a2 2 0 0 0 0 4h4v-4Z',
  boucle: 'm17 2 4 4-4 4|M3 11v-1a4 4 0 0 1 4-4h14|m7 22-4-4 4-4|M21 13v1a4 4 0 0 1-4 4H3',
  micro: 'M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z|M19 10v2a7 7 0 0 1-14 0v-2|M12 19v3',
  courrier: 'M3 5h18v14H3z|m3 7 9 6 9-6',
  camion: 'M3 6h11v10H3z|M14 9h4l3 4v3h-7z|M7.5 18.5a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z|M17.5 18.5a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z',
  lien: 'M7 17 17 7|M8 7h9v9',
};
const ic = (n, c = '') =>
  `<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true">${P[n]
    .split('|')
    .map((d) => `<path d="${d}"/>`)
    .join('')}</svg>`;
const eur = (v, d = 0) =>
    v.toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d }).replace(/\s/g, '\u202f') + '\u00a0€',
  clamp = (a, b, v) => Math.min(b, Math.max(a, v));
const EQ = { CV: ['Claire', 'bleu'], TL: ['Théo', 'vert'], NR: ['Nadia', 'rose'] },
  av = (k) => `<i class="av ${EQ[k][1]}" title="${EQ[k][0]}">${k}</i>`;
const el = (h) => {
    const t = document.createElement('template');
    t.innerHTML = h.trim();
    return t.content.firstElementChild;
  },
  $$ = (e, s) => [...e.querySelectorAll(s)];
const tete = (fam, coul, titre, plus = '') =>
  `<header class="tete"><div><p class="fam"><i style="background:${coul}"></i>${fam}</p><p class="titre">${titre}</p></div>${plus}</header>`;
const nuage = (src, s) => `<img class="nuage" alt="" src="${src}" style="${s}" draggable="false">`;
const MENU = [
    ['grille', 'Vue d’ensemble'],
    ['coche', 'Tâches'],
    ['agenda', 'Calendrier'],
    ['camion', 'Interventions'],
    ['agenda', 'Planning'],
  ],
  MENU2 = [
    ['gens', 'Prospects / Clients'],
    ['pipe', 'Pipeline'],
  ],
  MENU3 = [
    ['portefeuille', 'Banque'],
    ['facture', 'Factures'],
  ];
const barre = (actif, court) =>
  `<aside class="barre"><img class="barre-logo" alt="" data-logo><p class="soc">Atelier Brindeval</p><div class="qui">${av('CV')}<span><b>Claire Vaubrun</b><small>Admin</small></span>${ic('fleche')}</div>${[
    ['Pilotage', '#8fb0ea', MENU],
    ['Commercial', '#5cc9a7', MENU2],
    ['Comptabilité', '#d3b0e8', MENU3],
  ]
    .slice(0, court ? 2 : 3)
    .map(
      ([n, c, l]) =>
        `<p class="grp"><i style="background:${c}"></i>${n}</p>${l.map(([i, t]) => `<p class="lien${t === actif ? ' ici' : ''}">${ic(i)}${t}</p>`).join('')}`,
    )
    .join('')}</aside>`;
/** Le choix entre les deux vues d'un écran : de vrais boutons, au clavier aussi. */
const choix = (nom, a, b, sur) =>
  `<span class="seg" role="group" aria-label="${nom}">${[a, b].map((t, i) => `<button type="button" data-vue="${i}" aria-pressed="${i === sur}"${i === sur ? ' class="ici"' : ''}>${t}</button>`).join('')}</span>`;
export { choix, EQ, ic, eur, clamp, av, el, $$, tete, nuage, barre };
