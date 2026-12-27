/*
 * Contrôle des recouvrements (retour A1 du 27/12/2026) : un objet posé touche sa surface, il n'y entre pas.
 * Parcourt chaque scène point par point, sur la puce graphique, et liste les paires d'objets qui occupent le même endroit. Ne calcule
 * aucune image, ne modifie rien.
 *   node scripts/rendu/enfoncements.mjs [tache,tache] [--pas=6] [--seuil=7] [--tout] [--sortie=liste.json]
 * --pas : la grille, en millimètres. --seuil : en dessous, on se touche. --tout : montre aussi les paires jugées normales (ATTENDUS).
 * Un « objet » est un appel dans scene() (mini, paquet, maison…) : ce qui est fondu dans un même appel n'est pas comparé à lui-même.
 */
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
import { TACHES } from './lieux-services-taches.mjs';
import { TACHES as SALLES } from './lieux-taches.mjs';
import { ATTENDUS } from './enfoncements-attendus.mjs';

const ici = path.dirname(fileURLToPath(import.meta.url)), option = (n, d) => process.argv.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3) ?? d;
const PAS = +option('pas', 6) / 1000, SEUIL = +option('seuil', 7) / 1000, tout = process.argv.includes('--tout'), sortie = option('sortie');
// les tâches d'Agence, de Méthode et de Contact vivent dans leur programme : on n'en lit que les noms et les réglages
const source = fs.readFileSync(path.join(ici, 'lieux-agence.mjs'), 'utf8'), AGENCE = new Function(source.slice(source.indexOf('/* une vue de face'), source.indexOf('const noms =')) + ';return T;')();
const ARCHIVES = /^(vitrine-(reserve|glisse|lumieres|devoilee)|boutique-(etal|devanture|comptoir|depart|quai)|landing-(source|goutte|cascade|becs|clepsydre|bassin)|application-(sphere|trace|anneaux|meridienne|socle|soir)|agence-plomb|methode-.*\*|tarifs-(voute|drap))$/;
const SERVICES = { x: [-4.7, 4.7], y: [-0.02, 2.7], z: [-0.5, 2.1] }, GRANDES = { x: [-5.6, 6.6], y: [-0.02, 4.2], z: [-1, 3.4] };
const taches = {};
for (const [n, t] of Object.entries(TACHES)) if (!ARCHIVES.test(n) && t.defines?.CALQUE === undefined && !/^geste-|-(plein|seul|vide|fond|devant)$/.test(n)) taches[n] = { ...t, jeu: 'services', zone: SERVICES };
for (const [n, t] of Object.entries(AGENCE)) if (!ARCHIVES.test(n)) taches[n] = { ...t, jeu: 'agence', zone: GRANDES };
for (const [n, t] of Object.entries(SALLES)) if (/^(crm|tarifs)-/.test(n) && !ARCHIVES.test(n)) taches[n] = { ...t, jeu: 'salles', zone: GRANDES };
const demande = process.argv[2]?.startsWith('--') ? null : process.argv[2], noms = demande ? demande.split(',').filter((n) => taches[n]) : Object.keys(taches);
if (!noms.length) { console.log(Object.keys(taches).join('\n')); process.exit(1); }

const require = createRequire(import.meta.url), { chromium } = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const FLOTTANTS = 'platre|teinte|feuille|metal|lampe|dalleLumiere|met';
/** Donne un numéro à chaque objet de scene() ; rend le texte modifié et les noms. */
function numeroter(glsl) {
  const debut = glsl.lastIndexOf('vec2 scene(vec3 p){'), suite = glsl.indexOf('\nvec3 matiere(', debut), fin = suite < 0 ? glsl.length : suite, objets = ['(mur, sol)'];
  let corps = glsl.slice(debut, fin); const lignes = corps.split('\n'), nom = (l, i) => { const s = l.slice(i).replace(/^r=mini\(r,\s*/, '').replace(/^vec2\(/, ''); objets.push((/^\w{1,2},/.test(s) ? '… ' + l.slice(Math.max(0, i - 62), i).trim() + ' => ' : '') + s.split(/;/)[0].slice(0, 96)); return objets.length - 1; };
  corps = lignes.map((l) => l.replace(/r=mini\(r,|r\s*=\s*mini\(\s*r\s*,|\b(\w+)\(r,|(?<=[;{ ])vec2 \w+=(?:livre|colis)\(|if\((?=[^;{}]*?<r\.x)|v=mini\(v,livre\(/g, (m, f, i) => {
    if (m.startsWith('if')) return m; // gardé tel quel : son numéro vient plus bas
    if (m.startsWith('vec2')) return `OBJ=${nom(l, i)}; ` + m;
    if (m.startsWith('v=mini')) return m;
    if (!f) return `r=mini(no(${nom(l, i)},r),`;
    if (/^(no|mini|plinthe|rebord|facade|if|mod|max|min|length|abs)$/.test(f)) return m;
    return new RegExp(`^(${FLOTTANTS})$`).test(f) ? `${f}(r,nf(${nom(l, i)})+` : `${f}(r,nv(${nom(l, i)})+`;
  })).join('\n');
  // les distances comparées à la main : if(d<r.x) r=vec2(d,19.);
  corps = corps.replace(/if\(([^;{}]*?)<r\.x/g, (m, d) => { objets.push('if ' + d.slice(0, 70)); return `if(di(nf(${objets.length - 1})+${d})<r.x`; });
  let tete = glsl.slice(0, debut).replace(/if\(([^;{}]*?)<r\.x/g, 'if(di($1)<r.x').replace(/if\(o>r\.x\) return;/g, '');
  return { glsl: tete + corps + glsl.slice(fin), objets };
}

const nav = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=gl', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-gpu-watchdog'] }), rapport = {};
try {
  const page = await nav.newPage(); page.setDefaultTimeout(0); await page.goto('about:blank');
  for (const f of ['lieux-services.js', 'appareils.js', 'lieux-vitrine.js', 'lieux-boutique.js', 'lieux-application.js', 'lieux-landing.js', 'lieux-agence.js']) await page.addScriptTag({ path: path.join(ici, f) });
  const moteur = fs.readFileSync(path.join(ici, 'lieux.js'), 'utf8'); await page.addScriptTag({ content: moteur.replace('window.rendreLieu =', 'window.MOTEUR = { COMMUN, PIECES, PIERRE, LIEUX };\nwindow.rendreLieu =') });
  for (const nom of noms) {
    const t = taches[nom], brut = await page.evaluate(({ jeu, lieu }) => { const M = window.MOTEUR; return { avant: M.COMMUN, pieces: M.PIECES, pierre: M.PIERRE, scene: (jeu === 'services' ? window.LIEUX_SERVICES : jeu === 'agence' ? window.LIEUX_SUITE : M.LIEUX)[lieu] }; }, { jeu: t.jeu, lieu: t.lieu });
    const { glsl, objets } = numeroter(brut.scene), defs = Object.entries({ uGeste: `vec4(${[...(t.geste ?? []), 0, 0, 0, 0].slice(0, 4).map((x) => (+x).toFixed(5)).join(',')})`, regard: 'false', ...(t.voile ? { VA: 'vec3(50.)', VB: 'vec3(51.)', VT: 'vec3(2.)' } : {}), ...t.defines }).map(([n, v]) => `#define ${n} ${v}\n`).join('');
    const note = `uvec4 dedans=uvec4(0u); int OBJ=0; bool vu=false; const float EPS=.0012;
void noter(float d){ if(d<-EPS){ int o=min(OBJ,127); dedans[o>>5]|=1u<<uint(o&31); } } float di(float d){ noter(d); return d; }
vec2 no(int n, vec2 r){ if(!vu){ vu=true; int k=OBJ; OBJ=0; noter(r.x); OBJ=k; } OBJ=n; return r; } float nf(int n){ OBJ=n; return 0.; } vec3 nv(int n){ OBJ=n; return vec3(0.); }
vec2 mini(vec2 a, vec2 b){ if(!vu){ vu=true; int k=OBJ; OBJ=0; noter(a.x); OBJ=k; } noter(b.x); return a.x<b.x?a:b; }`;
    const src = brut.avant.replace('#version 300 es\n', () => '#version 300 es\n' + defs).replace(/layout\(location=0\) out.*\n/, 'layout(location=0) out uvec4 s0;\n') + brut.pieces.replace(/vec2 mini\(vec2 a, vec2 b\)\{.*\n/, () => note + '\n') + glsl.replace(/^vec3 matiere\(/m, (x) => (glsl.includes('pierre(p,n') ? brut.pierre : '') + x) + `
uniform vec3 uDe; uniform float uPas; void main(){ vec3 p=uDe+vec3(gl_FragCoord.xy-.5,0.)*uPas; scene(p); s0=dedans; }`;
    const res = await page.evaluate(async ({ src, zone, pas }) => {
      const cv = document.createElement('canvas'); cv.width = cv.height = 16; const gl = cv.getContext('webgl2', { powerPreference: 'high-performance' });
      const sh = (ty, s) => { const x = gl.createShader(ty); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x) + '\n' + s.split('\n').map((l, i) => i + 1 + ' ' + l).filter((_, i) => (gl.getShaderInfoLog(x).match(/0:(\d+)/)?.[1] ?? 0) - 1 === i).join('').slice(0, 1500)); return x; };
      const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, '#version 300 es\nvoid main(){ vec2 p=vec2((gl_VertexID<<1)&2, gl_VertexID&2); gl_Position=vec4(p*2.-1.,0,1); }')); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, src)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); gl.useProgram(p);
      const L = Math.ceil((zone.x[1] - zone.x[0]) / pas), H = Math.ceil((zone.y[1] - zone.y[0]) / pas), N = Math.ceil((zone.z[1] - zone.z[0]) / pas);
      const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32UI, L, H); gl.bindFramebuffer(gl.FRAMEBUFFER, gl.createFramebuffer()); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, x, 0); gl.viewport(0, 0, L, H);
      const u = (n) => gl.getUniformLocation(p, n); gl.uniform1f(u('uPas'), pas); gl.uniform1i(u('uOct'), 5); const b = new Uint32Array(L * H * 4), paires = new Map();
      for (let k = 0; k < N; k++) {
        const z = zone.z[0] + k * pas; gl.uniform3f(u('uDe'), zone.x[0], zone.y[0], z); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.readPixels(0, 0, L, H, gl.RGBA_INTEGER, gl.UNSIGNED_INT, b);
        for (let i = 0; i < b.length; i += 4) { const s = b[i] | b[i + 1] | b[i + 2] | b[i + 3]; if (!s) continue; const ids = []; for (let j = 0; j < 4; j++) { let m = b[i + j]; while (m) { const c = 31 - Math.clz32(m & -m); ids.push(j * 32 + c); m &= m - 1; } } if (ids.length < 2) continue;
          const q = i / 4, X = q % L, Y = (q / L) | 0; for (let a = 0; a < ids.length; a++) for (let c = a + 1; c < ids.length; c++) { const cle = ids[a] * 1000 + ids[c]; let v = paires.get(cle); if (!v) paires.set(cle, (v = [X, X, Y, Y, k, k, 0])); if (X < v[0]) v[0] = X; if (X > v[1]) v[1] = X; if (Y < v[2]) v[2] = Y; if (Y > v[3]) v[3] = Y; if (k > v[5]) v[5] = k; v[6]++; } }
        if (k % 24 === 0) await new Promise((f) => setTimeout(f, 4));
      }
      gl.getExtension('WEBGL_lose_context')?.loseContext(); return [...paires].map(([c, v]) => ({ a: Math.floor(c / 1000), b: c % 1000, v }));
    }, { src, zone: t.zone, pas: PAS }).catch((e) => ({ erreur: String(e.message).slice(0, 2500) }));
    if (res.erreur) { console.log(`\n${nom} : ÉCHEC ${res.erreur}`); process.exitCode = 1; continue; }
    const bord = (k, i) => +(t.zone[k][0] + i * PAS).toFixed(3), liste = [];
    for (const { a, b, v } of res) { const cote = [v[1] - v[0], v[3] - v[2], v[5] - v[4]].map((n) => (n + 1) * PAS), prof = Math.min(...cote); if (prof <= SEUIL || v[6] < 6) continue;
      const attendu = (ATTENDUS[nom] ?? []).concat(ATTENDUS['*']).find(([x, y]) => (objets[a].includes(x) && objets[b].includes(y)) || (objets[a].includes(y) && objets[b].includes(x)));
      liste.push({ a: objets[a], b: objets[b], enfonce: Math.round(prof * 1000), haut: Math.round(cote[1] * 1000), litres: +(v[6] * PAS ** 3 * 1000).toFixed(3), x: [bord('x', v[0]), bord('x', v[1])], y: [bord('y', v[2]), bord('y', v[3])], z: [bord('z', v[4]), bord('z', v[5])], attendu: attendu?.[2] }); }
    liste.sort((p, q) => q.litres - p.litres); rapport[nom] = liste; const vus = liste.filter((l) => tout || !l.attendu);
    console.log(`\n${nom} : ${objets.length} objets, ${liste.filter((l) => !l.attendu).length} recouvrement(s), ${liste.filter((l) => l.attendu).length} attendu(s)`);
    for (const l of vus) console.log(`  ${String(l.haut).padStart(4)} mm de haut, ${String(l.litres).padStart(7)} l  x ${l.x.join(' à ')}  y ${l.y.join(' à ')}  z ${l.z.join(' à ')}\n      ${l.a}\n      ${l.b}${l.attendu ? '\n      attendu : ' + l.attendu : ''}`);
  }
} finally { await nav.close(); }
if (sortie) fs.writeFileSync(sortie, JSON.stringify(rapport, null, 1));
