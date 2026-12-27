/**
 * LA CHUTE DES BILLES de l'entonnoir (K5, 27/12/2026) : les billes tombent dans la coupelle, la remplissent, débordent, roulent sur le socle et
 * s'éparpillent, jusqu'à un nombre fixé ; puis tout s'immobilise. Calcul en mètres, dans le repère de la scène (scripts/rendu/lieux-landing.js,
 * L.entonnoir) : mêmes places, mêmes tailles que l'image. Aucun hasard : un pas de temps fixe et un tirage toujours le même, donc toujours la même chute.
 */
export const R = 0.062, NOMBRE = 58, AXE = [-1.36, 0.74] as const;
const PAS = 1 / 240, G = 9.81, RYTHME = [0.5, 0.26], SOCLE = 0.08, H = 0.2, CX = AXE[0], CZ = AXE[1], CY = SOCLE + 0.118; // CY : le pied de la coupelle, H sa hauteur
/** Les billes déjà là dans l'image fixe : une en l'air, cinq au fond de la coupelle, une au-dessus. */
const POSEES = [[0, 0.64, 0], ...[0, 1, 2, 3, 4].map((i) => [Math.cos(i * 1.2566 + 0.5) * 0.105, 0.3, Math.sin(i * 1.2566 + 0.5) * 0.105]), [0, 0.392, 0.01]];
/** Les deux billes du décor, la blanche et la bleue : elles ne bougent pas. */
const FIXES = [[-0.86, 0.142, 1.02], [-0.7, 0.142, 0.9]];
const BORDS = [-0.36, 1.46]; // le plus loin vers le texte (x) et vers nous (z)
const PIEDS = [0.5236, 2.618, 4.7124].map((a) => [CX + Math.cos(a) * 0.285, CZ + Math.sin(a) * 0.285]);

export interface Chute { /** x, y, z de chaque bille */ p: Float64Array; /** combien sont déjà sorties */ sorties: number; /** plus rien ne bouge */ finie: boolean; avancer: (secondes: number) => void; recommencer: () => void }

export function chute(): Chute {
  const p = new Float64Array(NOMBRE * 3), a = new Float64Array(NOMBRE * 3), v = new Float64Array(NOMBRE * 3), dort = new Float64Array(NOMBRE);
  const etat = { p, sorties: 0, finie: false, avancer, recommencer }; let reste = 0, t = 0, suivante = 0, graine = 0;
  const tirage = () => { graine = (graine + 0x6d2b79f5) | 0; let x = Math.imul(graine ^ (graine >>> 15), 1 | graine); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296 - 0.5; };
  function recommencer() {
    p.fill(0); v.fill(0); dort.fill(0); reste = 0; t = 0; graine = 7; suivante = 0.35; etat.finie = false; etat.sorties = POSEES.length;
    POSEES.forEach(([x, y, z], i) => { p[i * 3] = CX + x; p[i * 3 + 1] = SOCLE + y; p[i * 3 + 2] = CZ + z; if (i) dort[i] = 1; });
    for (let i = POSEES.length; i < NOMBRE; i++) p[i * 3 + 1] = -9;
  }
  /** pousse la bille i de `d` le long de la normale (nx, ny, nz), et freine ce qui glisse contre le contact */
  const pousser = (i: number, nx: number, ny: number, nz: number, d: number, frotte: number) => {
    const k = i * 3; p[k] += nx * d; p[k + 1] += ny * d; p[k + 2] += nz * d;
    const dx = p[k] - a[k], dy = p[k + 1] - a[k + 1], dz = p[k + 2] - a[k + 2], n = dx * nx + dy * ny + dz * nz, tx = dx - n * nx, ty = dy - n * ny, tz = dz - n * nz, l = Math.sqrt(tx * tx + ty * ty + tz * tz);
    if (l > 1e-9) { const f = Math.min(1, (frotte * d) / l); p[k] -= tx * f; p[k + 1] -= ty * f; p[k + 2] -= tz * f; }
  };
  /** un disque de pierre plein, d'axe AXE : son rayon, son dessus */
  const disque = (i: number, rayon: number, haut: number) => {
    const k = i * 3, x = p[k] - CX, z = p[k + 2] - CZ, y = p[k + 1] - haut; if (y > R || y < -0.06) return;
    const l = Math.sqrt(x * x + z * z) || 1e-9, dl = l - rayon; if (dl > R) return;
    if (dl <= 0) { if (y > -0.03) pousser(i, 0, 1, 0, R - y, 0.02); return; }
    if (y <= 0) { pousser(i, x / l, 0, z / l, R - dl, 0.02); return; }
    const d = Math.sqrt(dl * dl + y * y); if (d < R && d > 1e-9) pousser(i, ((x / l) * dl) / d, y / d, ((z / l) * dl) / d, R - d, 0.02);
  };
  /** près des bords du décor, une bille perd son élan : aucune ne sort de l'image ni ne va sous le texte */
  const retenue = (x: number, bord: number) => 1 - PAS * 14 * Math.min(1, Math.max(0, 1 - (bord - x) / 0.42)) ** 2;
  const decor = (i: number) => {
    const k = i * 3, x = p[k] - CX, z = p[k + 2] - CZ, l = Math.sqrt(x * x + z * z) || 1e-9, y = p[k + 1];
    if (y > SOCLE + 0.78) { const m = 0.075 - 0.011 - R; if (l > Math.max(m, 0.001)) { p[k] -= (x / l) * (l - m); p[k + 2] -= (z / l) * (l - m); } return; } // dans le col
    // la coupelle : une calotte (centre à 1,02 H, aplatie de 1,15), épaisse de 0,045 H, et son bord arrondi
    const q = (y - CY) / H, w = l / H, r = R / H;
    if (q < 1) { const s = (q - 1.02) * 1.15, n = Math.sqrt(w * w + s * s) || 1e-9, gx = w / n, gy = (s / n) * 1.15, g = Math.sqrt(gx * gx + gy * gy), e = n - 1.02, c = Math.abs(e) - 0.045, d = c / g;
      if (d < r && q > -0.1) { const o = e < 0 ? -1 : 1; pousser(i, ((o * gx) / g) * (x / l), (o * gy) / g, ((o * gx) / g) * (z / l), (r - d) * H, 0.03); } }
    else { const dl = w - 1.02, dy = q - 1, n = Math.sqrt(dl * dl + dy * dy) || 1e-9, d = n - 0.045; if (d < r) pousser(i, (dl / n) * (x / l), dy / n, (dl / n) * (z / l), (r - d) * H, 0.02); }
    if (y - CY < 0.08 + R) { const d = l - 0.084; if (d < R && q > 0 && q < 0.4) pousser(i, x / l, 0, z / l, R - d, 0.02); } // son pied
    disque(i, 0.34, SOCLE + 0.118); disque(i, 0.4, SOCLE + 0.068);
    for (const [fx, fz] of PIEDS) { const dx = p[k] - fx, dz = p[k + 2] - fz, n = Math.sqrt(dx * dx + dz * dz) || 1e-9; if (n < R + 0.011 && y > SOCLE + 0.1) pousser(i, dx / n, 0, dz / n, R + 0.011 - n, 0.02); }
    // l'estrade (jusqu'à x = -0,46 et z = 1,36), puis le sol
    const ex = p[k] + 0.46, ez = p[k + 2] - 1.36, ey = p[k + 1] - SOCLE;
    if (ex <= 0 && ez <= 0) { if (ey < R) pousser(i, 0, 1, 0, R - ey, 0.02); }
    else if (ey < R) { const dx = Math.max(ex, 0), dz = Math.max(ez, 0), dy = Math.max(ey, 0), n = Math.sqrt(dx * dx + dy * dy + dz * dz); if (n < R && n > 1e-9) pousser(i, dx / n, dy / n, dz / n, R - n, 0.02); if (p[k + 1] < R) pousser(i, 0, 1, 0, R - p[k + 1], 0.02); }
    if (p[k + 2] < 0.12 + R) pousser(i, 0, 0, 1, 0.12 + R - p[k + 2], 0.02); // le mur et sa plinthe
    if (p[k] < -2.02 + R && p[k + 2] < 0.66 + R) { const dx = -2.02 + R - p[k], dz = 0.66 + R - p[k + 2]; if (dx < dz) pousser(i, 1, 0, 0, dx, 0.02); else pousser(i, 0, 0, 1, dz, 0.02); } // l'écran
    if (p[k] > BORDS[0]) p[k] = BORDS[0]; if (p[k + 2] > BORDS[1]) p[k + 2] = BORDS[1];
    for (const [fx, fy, fz] of FIXES) { const dx = p[k] - fx, dy = p[k + 1] - fy, dz = p[k + 2] - fz, n = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-9; if (n < 2 * R) pousser(i, dx / n, dy / n, dz / n, 2 * R - n, 0.02); }
  };
  function pas() {
    t += PAS; suivante -= PAS;
    if (suivante <= 0 && etat.sorties < NOMBRE) { const i = etat.sorties++, k = i * 3; suivante = RYTHME[i < 17 ? 0 : 1] * (1 + 0.5 * tirage()); // d'abord une par une, le temps de voir la coupelle se remplir ; puis plus vite, et elle déborde
      p[k] = CX + 0.002 * tirage(); p[k + 1] = SOCLE + 1.06; p[k + 2] = CZ + 0.002 * tirage(); v[k] = 0.16 * tirage(); v[k + 1] = -0.5; v[k + 2] = 0.16 * tirage(); dort[i] = 0; }
    const n = etat.sorties; let bouge = n < NOMBRE;
    a.set(p);
    for (let i = 0; i < n; i++) { if (dort[i] >= 1) continue; bouge = true; const k = i * 3; v[k + 1] -= G * PAS; for (let j = 0; j < 3; j++) p[k + j] += v[k + j] * PAS; }
    for (let tour = 0; tour < 4; tour++) {
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
        if (dort[i] >= 1 && dort[j] >= 1) continue;
        const k = i * 3, m = j * 3, dx = p[k] - p[m], dy = p[k + 1] - p[m + 1], dz = p[k + 2] - p[m + 2], d2 = dx * dx + dy * dy + dz * dz; if (d2 >= 4 * R * R || d2 < 1e-12) continue;
        const d = Math.sqrt(d2), e = 2 * R - d; if (e > 0.0012) { dort[i] = Math.min(dort[i], 0.6); dort[j] = Math.min(dort[j], 0.6); } // un choc réveille une bille posée
        const fi = dort[i] >= 1 ? 0 : 1, fj = dort[j] >= 1 ? 0 : 1, s = e / (fi + fj);
        if (fi) pousser(i, dx / d, dy / d, dz / d, s, 0.05); if (fj) pousser(j, -dx / d, -dy / d, -dz / d, s, 0.05);
      }
      for (let i = 0; i < n; i++) if (dort[i] < 1) decor(i);
    }
    for (let i = 0; i < n; i++) {
      if (dort[i] >= 1) continue; const k = i * 3; let e = 0;
      for (let j = 0; j < 3; j++) { const w = (p[k + j] - a[k + j]) / PAS; v[k + j] = w; e += w * w; }
      const roule = Math.abs(v[k + 1]) < 0.12, l = Math.sqrt(e), frein = roule && l > 0 ? Math.max(0, 1 - ((l > 0.25 ? 0.42 : 0.62) * PAS) / l) : 1; v[k] *= frein; v[k + 2] *= frein; if (v[k + 2] > 0) v[k + 2] *= retenue(p[k + 2], BORDS[1]); if (v[k] > 0) v[k] *= retenue(p[k], BORDS[0]); else v[k] *= retenue(-p[k], 2.36); // rouler freine, un peu plus à la fin
      const vmax = 3.2; if (l > vmax) for (let j = 0; j < 3; j++) v[k + j] *= vmax / l;
      dort[i] = l < 0.022 ? dort[i] + PAS * 3 : Math.max(0, dort[i] - PAS * 6); if (dort[i] >= 1) for (let j = 0; j < 3; j++) v[k + j] = 0;
    }
    if (!bouge) etat.finie = true;
  }
  function avancer(secondes: number) { reste = Math.min(reste + secondes, 0.05); while (reste >= PAS && !etat.finie) { pas(); reste -= PAS; } }
  recommencer();
  return etat;
}
