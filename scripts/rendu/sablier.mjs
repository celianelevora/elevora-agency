/*
 * Le sable des sabliers (K2, 27/12/2026) : ce que la scène reçoit dans uGeste et uGeste2 à chaque pose. Le volume de sable ne change jamais :
 * ce qui quitte l'ampoule du haut arrive dans celle du bas, et pendant le retournement le sable glisse le long du verre, sa surface suivant la
 * pesanteur avec un léger retard (elle penche avant de s'écouler, comme du vrai sable).
 *   uGeste2 = (hauteur où l'objet est soulevé, avancée hors de sa niche, rayon du filet, 1 : il coule | 2 : il se retourne)
 *   uGeste, il coule : (niveau du haut au centre, pente du creux, niveau du bas au centre, pente du tas)
 *   uGeste, il se retourne : (angle de l'objet, angle de la pesanteur vue par le sable, niveau, pente)
 */
const borne = (x) => Math.min(1, Math.max(0, x)), doux = (a, b, x) => { const u = borne((x - a) / (b - a)); return u * u * (3 - 2 * u); }, douce = (u) => { u = borne(u); return u * u * u * (10 - 15 * u + 6 * u * u); };

/* l'intérieur de chaque ampoule : le rayon libre à la hauteur y (de 0, le col, vers le fond), les mêmes formules que les scènes */
const vitrine = (y) => { y = Math.abs(y); return y > 0.275 ? 0 : Math.max(0, 0.018 + 0.128 * borne(y / 0.2) ** 0.62 * Math.sqrt(Math.max(1 - borne((y - 0.17) / 0.12) ** 2, 0)) - 0.012); };
const oeuf = (q, r) => { const a = Math.hypot(q[0] / r[0], q[1] / r[1]), b = Math.hypot(q[0] / r[0] ** 2, q[1] / r[1] ** 2); return (a * (a - 1)) / Math.max(b, 1e-4); };
const mele = (a, b, k) => { const h = borne(0.5 + (0.5 * (b - a)) / k); return b * (1 - h) + a * h - k * h * (1 - h); };
const modules = (y) => { y = Math.abs(y); if (y > 0.43) return 0; let r = 0; for (let l = 0; l < 0.2; l += 0.0005) if (mele(oeuf([l, y - 0.232], [0.178, 0.222]), Math.max(l - 0.032, y - 0.12), 0.07) < -0.016) r = l; return r; };

function sablier({ rayon, fond, repos, filet, pentes: [creux, tas], duree, tour, leve, avance, pas }) {
  const N = 900, Y = Array.from({ length: N }, (_, i) => ((i + 0.5) / N) * fond), R = Y.map(rayon), dy = fond / N;
  // le volume sous un creux (en haut) ou un tas (en bas), au niveau `n` au centre
  const haut = (n, s) => { let v = 0; for (let i = 0; i < N; i++) { const d = Y[i] - n, r0 = d <= 0 ? 0 : s > 1e-4 ? d / s : 9; if (r0 < R[i]) v += R[i] ** 2 - r0 ** 2; } return v * dy; };
  const bas = (n, s) => { let v = 0; for (let i = 0; i < N; i++) { const d = Y[i] - n, r = d <= 0 ? 0 : s > 1e-4 ? d / s : 9; v += Math.min(R[i], r) ** 2; } return v * dy; };
  const regle = (f, but, a, b) => { const monte = f(b) > f(a); for (let k = 0; k < 50; k++) { const m = (a + b) / 2; if (f(m) < but === monte) a = m; else b = m; } return (a + b) / 2; };
  const V = haut(repos[0], creux) + bas(repos[1], tas), depart = bas(repos[1], tas) / V;
  const coule = (u) => { const s = creux * doux(0, 0.1, u), e = tas * doux(0, 0.06, u), h = u > 0.9995 ? -0.02 : regle((n) => haut(n, s), (1 - u) * V, -0.06, fond * 1.2), b = u < 0.0005 ? fond + 0.02 : regle((n) => bas(n, e), u * V, -0.2, fond + 0.12); return [h, s, b, e]; };
  // une pose chaque fois qu'un niveau a bougé de `pas` mètres
  const ecoule = [], instants = []; let avant = null;
  for (let k = 0; k <= 2000; k++) { const u = k / 2000, q = coule(u); if (!avant || k === 2000 || Math.max(Math.abs(q[0] - avant[0]), Math.abs(q[2] - avant[2]), 0.12 * Math.abs(q[3] - avant[3])) > pas) { ecoule.push([...q, 0, 0, k === 2000 ? 0 : filet, 1]); instants.push(+u.toFixed(4)); avant = q; } }
  // le retournement : des points répartis dans l'ampoule pleine ; le niveau qui garde le même volume, quel que soit l'angle
  const P = []; for (let i = 0; i < 46; i++) { const y = ((i + 0.5) / 46) * fond, r = rayon(y); for (let a = -23; a < 23; a++) for (let b = 0; b < 23; b++) { const x = (a + 0.5) * 0.008, z = (b + 0.5) * 0.008; if (x * x + z * z < r * r) P.push([x, -y, z]); } }
  const plein = P.length, dv = R.reduce((s, r) => s + r * r, 0) * dy / plein;
  const niveau = (a, s) => { const n = [Math.sin(a), Math.cos(a)], h = P.map(([x, y, z]) => { const d = x * n[0] + y * n[1]; return d + s * Math.sqrt(Math.max(x * x + y * y + z * z - d * d, 0)); }).sort((p, q) => p - q); return h[Math.min(plein - 1, Math.round(V / dv))]; };
  const fin = coule(1), debut = coule(0), pose = (t) => { // t en secondes, de 0 à tour.duree
    const a = Math.PI * douce((t - tour.de) / tour.dure), g = Math.PI * douce((t - tour.de - 0.11) / tour.dure), s = tas * (1 - doux(tour.de, tour.de + tour.dure * 0.45, t));
    const c = niveau(g, s), bord = doux(0, 0.12, t), bout = doux(tour.duree - 0.12, tour.duree, t); // aux deux bouts, exactement les niveaux de l'écoulement
    return [a, g, (c * bord + -fin[2] * (1 - bord)) * (1 - bout) + debut[0] * bout, s, leve(t, a), avance(t), 0, 2]; };
  const n = Math.round(tour.duree / tour.pas), tourne = Array.from({ length: n + 1 }, (_, k) => { const t = k * tour.pas, d = tour.pas / 2; return k === 0 || k === n ? pose(t) : { a: pose(Math.max(0, t - d)), b: pose(Math.min(tour.duree, t + d)) }; });
  return { ecoule, instants, tourne, depart: +depart.toFixed(4), duree, dureeTour: +(n * tour.pas).toFixed(3) };
}
/* sur son socle : soulevé juste assez pour que ses coins passent (demi-largeur .225, demi-hauteur .34) */
const PORTE = (a) => (0.236 * Math.sin(a)) / (1 + 0.8 * Math.sin(a));
export const VITRINE = sablier({ rayon: vitrine, fond: 0.275, repos: [0.092, 0.105], filet: 0.0055, pentes: [0.22, 0.55], duree: 12, pas: 0.008, tour: { de: 0.04, dure: 1.16, duree: 1.32, pas: 0.04 }, leve: (t, a) => PORTE(a), avance: () => 0 });
/* dans sa niche, trop étroite pour qu'il tourne : il avance d'abord, puis se retourne et rentre */
export const MODULES = sablier({ rayon: modules, fond: 0.43, repos: [0.17, 0.235], filet: 0.008, pentes: [0.2, 0.55], duree: 12, pas: 0.0095, tour: { de: 0.3, dure: 1.2, duree: 1.84, pas: 0.046 }, leve: (t) => 0.16 * doux(0, 0.5, t) * (1 - doux(1.35, 1.84, t)), avance: (t) => 0.56 * doux(0, 0.55, t) * (1 - doux(1.25, 1.84, t)) });
if (process.argv[1]?.endsWith('sablier.mjs')) for (const [n, s] of Object.entries({ VITRINE, MODULES })) { console.log(n, 'coule', s.ecoule.length, 'tourne', s.tourne.length, 'départ', s.depart, s.dureeTour); for (const k of [0, 1, 2, (s.ecoule.length / 2) | 0, s.ecoule.length - 2, s.ecoule.length - 1]) console.log(' ', s.instants[k], s.ecoule[k].map((x) => +x.toFixed(3)).join(' ')); for (const q of s.tourne) console.log('   ', (q.a ?? q).map((x) => +x.toFixed(3)).join(' ')); }
