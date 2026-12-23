/**
 * LA MER DE NUAGES : la dernière scène des pages du logiciel, en un seul shader (WebGL 2, sans bibliothèque).
 * On part dans la brume, on la traverse en montant, et on se retrouve au-dessus des nuages à l'heure bleue.
 * `p` (0 à 1) vient du défilement ; la souris déplace à peine le regard. La finesse baisse avant la fluidité.
 */
const SOMMET = `#version 300 es
in vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`;

const PEINTURE = `#version 300 es
precision highp float;
uniform vec2 R; uniform float t, p, haut; uniform vec2 m; uniform sampler2D N;
out vec4 o;
#define PAS 84
float bruit(vec3 x){ // bruit de volume lu dans une texture : deux tranches décalées
  vec3 i = floor(x), f = fract(x); f = f*f*(3.-2.*f);
  vec2 uv = (i.xy + vec2(37.,17.)*i.z) + f.xy;
  vec2 r = textureLod(N, (uv+.5)/256., 0.).yx;
  return mix(r.x, r.y, f.z);
}
float relief(vec2 q){ // des bancs, des tours, des creux
  float a = textureLod(N, q*.0105, 0.).z, b = textureLod(N, q*.034+.31, 0.).z;
  a = smoothstep(.34, .72, a); b = smoothstep(.30, .74, b);
  return a*.66 + b*(.24 + .78*a);
}
float dens(vec3 q, bool fin){
  float h = relief(q.xz) - 1.02;            // hauteur du sommet, de -1 à 0,5
  float d = (h - q.y)*1.9;
  if (d < -.72) return 0.;
  vec3 s = q*2.6 + vec3(0., t*.05, t*.05);
  d += (bruit(s) - .5)*1.15;
  d += (bruit(s*2.31 + 7.) - .5)*.62;
  if (fin) { d += (bruit(s*5.1 + 3.) - .5)*.30; d += (bruit(s*11.) - .5)*.14; }
  return clamp(d*2.1, 0., 1.);
}
vec3 ciel(vec3 d, vec3 s){
  float y = d.y;
  vec3 c = mix(vec3(.55,.70,.97), vec3(.165,.31,.72), smoothstep(-.02,.15,y));
  c = mix(c, vec3(.065,.12,.37), smoothstep(.12,.52,y));
  c = mix(c, vec3(.035,.062,.21), smoothstep(.5,1.,y));
  float g = max(dot(d,s),0.);
  c = mix(c, vec3(1.,.80,.86), .52*pow(g,14.)*smoothstep(.34,-.02,y));
  c += vec3(1.,.86,.84)*pow(g,60.)*.16 + vec3(1.,.93,.88)*pow(g,420.)*.26 + vec3(1.,.97,.93)*smoothstep(.99935,.99985,g)*.8;
  return c;
}
void main(){
  vec2 u = (gl_FragCoord.xy*2. - R)/min(R.y, R.x*1.35);
  float leve = smoothstep(0.,1.,p);
  // le regard : il monte avec la page et se redresse
  vec3 c = vec3(m.x*.14, mix(-.62, .60, leve) + m.y*.04, t*.14 + p*2.6);
  float tan_ = mix(.10, haut, leve) + m.y*.012, lac = m.x*.03;
  vec3 d = normalize(vec3(u.x, u.y, 1.9));
  d.yz = mat2(cos(tan_), -sin(tan_), sin(tan_), cos(tan_))*d.yz;
  d.xz = mat2(cos(lac), -sin(lac), sin(lac), cos(lac))*d.xz;
  vec3 s = normalize(vec3(.60,.075,1.));
  vec3 fond = ciel(d, s);
  // de longs voiles d'altitude, à peine là
  if (d.y > .01) {
    vec2 q = d.xz/(d.y + .16); q = vec2(q.x*.055 + t*.0006, q.y*.017 + q.x*.01);
    float v = smoothstep(.47, .78, textureLod(N, q, 0.).z*.72 + textureLod(N, q*vec2(3.7,2.3) + .2, 0.).z*.28);
    fond += mix(vec3(.16,.20,.30), vec3(.40,.24,.26), pow(max(dot(d,s),0.),3.))*v*smoothstep(.01,.12,d.y)*smoothstep(.75,.3,d.y);
  }
  // quelques étoiles, tout en haut
  vec2 e = d.xy/max(d.z,.2)*95.; vec2 ei = floor(e);
  vec4 h = textureLod(N, (ei+.5)/256., 0.);
  float et = smoothstep(.975,1.,h.x)*smoothstep(.42,.05,length(fract(e)-.5-(h.zw-.5)*.5));
  fond += et*smoothstep(.34,.8,d.y)*(.45+.35*sin(t*1.1+h.y*40.));
  // la mer : on ne marche que dans la tranche des nuages
  float y0 = .52, y1 = -1.30, T = 1.; vec3 A = vec3(0.);
  float ta = c.y > y0 ? (d.y < 0. ? (y0-c.y)/d.y : 1e3) : 0.;
  float tb = d.y < 0. ? (y1-c.y)/d.y : (c.y < y0 && d.y > 0. ? (y0-c.y)/d.y : 1e3);
  tb = min(tb, 30.);
  if (ta < tb) {
    float g = fract(52.9829189*fract(dot(floor(gl_FragCoord.xy), vec2(.06711056,.00583715))));
    float x = ta, pas = .05;
    x += g*max(.05, ta*.024);
    for (int i = 0; i < PAS; i++) {
      if (x > tb || T < .02) break;
      pas = max(.045, x*.021);
      vec3 q = c + d*x;
      float n = dens(q, x < 9.);
      if (n > .004) {
        float ombre = dens(q + s*.20 + vec3(0.,.09,0.), false)*.65 + dens(q + s*.62 + vec3(0.,.12,0.), false)*.35;
        float jour = exp(-ombre*1.9);
        float creux = smoothstep(-1.12, .12, q.y);
        vec3 k = mix(vec3(.13,.22,.56), vec3(.52,.67,.97), creux*.85 + .08);
        k = mix(k, vec3(1.,.975,.985), jour*(.30 + .70*creux));
        k += vec3(1.,.66,.72)*pow(max(dot(d,s),0.),10.)*jour*.26;
        float loin = 1. - exp(-x*.10);
        k = mix(k, mix(vec3(.56,.70,.97), fond, .55), loin*loin);
        float a = (1. - exp(-n*pas*17.))*smoothstep(30., 15., x);
        A += T*a*k; T *= 1. - a;
      }
      x += pas * (n > .004 ? 1. : 1.5);
    }
  }
  vec3 col = A + T*fond;
  // la brume du départ : elle a la couleur de la page au-dessus, et se déchire en montant
  float br = textureLod(N, u*.055 + vec2(t*.002, -p*.32), 0.).z*.6 + textureLod(N, u*.16 + vec2(-t*.003, -p*.75), 0.).z*.4;
  float voile = 1. - smoothstep(-.34, .34, p*1.62 - .30 - br*.62 - u.y*.10);
  col = mix(col, mix(vec3(.894,.898,.965), vec3(.985,.988,1.), smoothstep(.0,.55,p)*br*1.4), voile);
  // bas de page : la nuit remonte un peu, pour asseoir le pied de page noir
  col *= 1. - .30*smoothstep(-.55, -1.15, u.y)*leve;
  col += (textureLod(N, gl_FragCoord.xy/256.+.37, 0.).w - .5)/160.;
  o = vec4(col, 1.);
}`;

/** Bruit de base : R et G pour le volume (G = R décalé), B doux et répété sans couture, A = grain. */
function texture(gl) {
  const n = 256,
    v = new Uint8Array(n * n * 4);
  let g = 48271;
  const alea = () => ((g = (g * 48271) % 2147483647) / 2147483647);
  const base = new Float32Array(n * n).map(alea);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const i = y * n + x;
      v[i * 4] = base[i] * 255;
      v[i * 4 + 1] = base[((y - 17 + n) % n) * n + ((x - 37 + n) % n)] * 255;
      v[i * 4 + 3] = alea() * 255;
    }
  const doux = (x, y, f) => {
    const X = (x / n) * f,
      Y = (y / n) * f,
      xi = Math.floor(X),
      yi = Math.floor(Y);
    let a = X - xi,
      b = Y - yi;
    a = a * a * (3 - 2 * a);
    b = b * b * (3 - 2 * b);
    const l = (i, j) => base[((j % f) * 7 + f) * n + ((i % f) * 3 + f * 2)];
    return (l(xi, yi) * (1 - a) + l(xi + 1, yi) * a) * (1 - b) + (l(xi, yi + 1) * (1 - a) + l(xi + 1, yi + 1) * a) * b;
  };
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const s = doux(x, y, 4) * 0.5 + doux(x, y, 8) * 0.27 + doux(x, y, 16) * 0.15 + doux(x, y, 32) * 0.08;
      v[(y * n + x) * 4 + 2] = s * 255;
    }
  const tx = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tx);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, n, n, 0, gl.RGBA, gl.UNSIGNED_BYTE, v);
  for (const [k, w] of [
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    [gl.TEXTURE_WRAP_S, gl.REPEAT],
    [gl.TEXTURE_WRAP_T, gl.REPEAT],
  ])
    gl.texParameteri(gl.TEXTURE_2D, k, w);
}

/**
 * @param {HTMLCanvasElement} toile
 * @returns {null | { taille: () => void, image: (e: { t: number, p: number, x: number, y: number }) => void, finesse: (v: number) => void, detruire: () => void }}
 */
export function creerMer(toile) {
  const gl = toile.getContext('webgl2', { antialias: false, alpha: false, depth: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true });
  if (!gl) return null;
  const prog = gl.createProgram();
  for (const [type, code] of [
    [gl.VERTEX_SHADER, SOMMET],
    [gl.FRAGMENT_SHADER, PEINTURE],
  ]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, code);
    gl.compileShader(s);
    gl.attachShader(prog, s);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.info('Scène finale sans WebGL : ' + (gl.getProgramInfoLog(prog) || '') + [...gl.getAttachedShaders(prog)].map((s) => gl.getShaderInfoLog(s) || '').join(' '));
    return null;
  }
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.bindAttribLocation(prog, 0, 'a');
  const a = gl.getAttribLocation(prog, 'a');
  gl.enableVertexAttribArray(a);
  gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  texture(gl);
  const u = Object.fromEntries(['R', 't', 'p', 'm', 'haut'].map((n) => [n, gl.getUniformLocation(prog, n)]));
  let k = 0.8;
  const taille = () => {
    const w = Math.max(2, Math.round(toile.clientWidth * k)),
      h = Math.max(2, Math.round(toile.clientHeight * k));
    if (toile.width !== w || toile.height !== h) {
      toile.width = w;
      toile.height = h;
      gl.viewport(0, 0, w, h);
    }
  };
  taille();
  return {
    taille,
    finesse(v) {
      k = v;
      taille();
    },
    image({ t, p, x, y }) {
      gl.uniform2f(u.R, toile.width, toile.height);
      gl.uniform1f(u.t, t);
      gl.uniform1f(u.p, p);
      // au téléphone, l'horizon descend : le texte garde le ciel pour lui
      gl.uniform1f(u.haut, toile.width < toile.height ? 0.2 : 0.17);
      gl.uniform2f(u.m, x, y);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    detruire() {
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
