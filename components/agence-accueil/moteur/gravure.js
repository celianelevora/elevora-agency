/**
 * LE MARBRE GRAVÉ : la matière de l'accueil de l'agence (24/12/2026).
 *
 * Le texte de la page (éléments `data-grave`) est relu à sa place exacte, puis creusé dans une paroi de marbre :
 * distance au bord de chaque lettre -> taille en V, comme au ciseau. Une lumière rasante suit la souris (ou le
 * défilement au doigt) et fait vivre le creux. Rien n'est une image : c'est net à toute taille d'écran.
 *
 * - Le vrai texte reste dans la page (lecteurs d'écran, moteurs de recherche, sélection) ; il devient transparent
 *   quand la gravure est prête, et reste écrit normalement si WebGL manque ou se perd.
 * - Une image n'est dessinée que si la lumière a bougé, et seulement à l'écran.
 * - Un point dessiné par point d'écran (plafond de 2), jamais moins.
 */
const PLAFOND = 2;

const SOMMETS = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }`;

const BRUIT = `
float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float s=0.,a=.5; mat2 r=mat2(.8,.6,-.6,.8); for(int i=0;i<6;i++){ s+=a*vn(p); p=r*p*2.03+17.; a*=.5; } return s; }`;

/** Le marbre lui-même, calculé une fois : couleur, et ondulation de la surface dans l'opacité. */
const MARBRE = `#version 300 es
precision highp float; out vec4 c; uniform vec2 u_pos; uniform float u_ech; uniform vec3 u_fond,u_veine;
${BRUIT}
void main(){
  vec2 q=(gl_FragCoord.xy+u_pos)/u_ech;                       // en pixels de page
  vec2 g=mat2(.86,.51,-.51,.86)*q/620.; g.y*=1.9;
  vec2 d=vec2(fbm(g*1.1),fbm(g*1.1+7.3));
  float n=fbm(g+1.55*d);
  float grande=pow(1.-abs(2.*n-1.),26.);
  float m=fbm(g*2.7+2.2*d.yx+3.1);
  float fine=pow(1.-abs(2.*m-1.),30.)*smoothstep(.36,.62,d.x);
  float nuee=fbm(g*.55+4.);
  vec3 t=u_fond*(1.+.045*(nuee-.5));
  t=mix(t,u_veine,grande*.30*smoothstep(.42,.66,nuee)+fine*.10);
  t*=1.-.014*(h21(gl_FragCoord.xy)-.5);
  c=vec4(t,fbm(q/230.)*.86+fbm(q/26.)*.14);
}`;

const LUMIERE = `#version 300 es
precision highp float; out vec4 c;
uniform sampler2D u_marbre,u_creux; uniform vec2 u_ecran,u_foyer; uniform vec4 u_boite; uniform float u_ech,u_haut,u_ombre,u_nuit;
uniform vec3 u_encre,u_accent,u_teinte,u_jour;
uniform float u_joints[8]; uniform int u_nj;
vec4 creux(vec2 p){ vec2 u=(p-u_boite.xy)/u_boite.zw; if(u.x<0.||u.y<0.||u.x>1.||u.y>1.) return vec4(0.); return textureLod(u_creux,u,0.); }
void main(){
  vec2 p=vec2(gl_FragCoord.x,u_ecran.y-gl_FragCoord.y);         // origine en haut, en points d'écran
  vec2 uv=gl_FragCoord.xy/u_ecran, px=1./u_ecran;
  vec4 m=textureLod(u_marbre,uv,0.);
  float k=2.*u_ech;
  vec2 on=vec2(textureLod(u_marbre,uv+vec2(k*px.x,0.),0.).a-textureLod(u_marbre,uv-vec2(k*px.x,0.),0.).a,
               textureLod(u_marbre,uv-vec2(0.,k*px.y),0.).a-textureLod(u_marbre,uv+vec2(0.,k*px.y),0.).a);
  vec4 cr=creux(p);
  float d=cr.x, dedans=cr.z;
  vec2 pente=vec2(creux(p+vec2(1,0)).x-creux(p-vec2(1,0)).x,creux(p+vec2(0,1)).x-creux(p-vec2(0,1)).x)*.5;
  vec3 n=vec3(on*-1.15,1.);
  n.xy+=pente*1.35*dedans;                                       // le creux descend vers l'axe de la lettre
  // les joints entre les blocs
  float jt=0.; for(int i=0;i<8;i++){ if(i>=u_nj) break; float y=p.y-u_joints[i]; float l=1.3*u_ech; float f=smoothstep(l*1.6,l*.4,abs(y)); jt=max(jt,f); n.y+=f*sign(y)*-.9; }
  n=normalize(n);
  vec3 vers=vec3(u_foyer-p,u_haut); float loin=length(vers.xy)/u_haut; vec3 l=normalize(vers);
  float jour=max(dot(n,l),0.);
  // l'ombre portée du bord dans le creux
  float voile=1.;
  if(d>.4){ vec2 dir=normalize(vers.xy+1e-4); float monte=max(l.z/max(length(l.xy),.05),.12); float prof=d*1.05;
    for(int i=1;i<12;i++){ float t=float(i)*float(i)*.42*u_ech; float libre=creux(p+dir*t).x*1.05; if(libre<prof-t*monte) voile=min(voile,.35+.65*clamp(1.-(prof-t*monte-libre)/(3.*u_ech),0.,1.)); } }
  float halo=1./(1.+mix(.012,.055,u_nuit)*loin*loin);
  // l'ombre d'une colonnade, posée en biais sur la paroi
  float x=(p.x+p.y*.42)/max(u_ecran.x,1150.*u_ech)*3.1+u_ombre; float b=abs(fract(x)-.5); float flou=.035+.05*(p.y/u_ecran.y);
  float ombre=smoothstep(.17-flou,.17+flou,b);
  vec3 pierre=m.rgb;
  vec3 pigment=mix(u_encre,u_accent,cr.y);
  pierre=mix(pierre,pigment,dedans*.93);
  pierre*=1.-.30*jt;
  float amb=mix(.80,.30,u_nuit), force=mix(.29,1.25,u_nuit);
  vec3 lum=vec3(amb)*mix(u_jour,vec3(.82,.86,1.12),u_nuit)+u_teinte*force*jour*voile*halo*mix(mix(.78,1.,ombre),1.,u_nuit);
  lum*=mix(mix(.965,1.,ombre),1.,u_nuit);
  // la lumière accroche la pente éclairée des lettres
  vec3 col=pierre*lum+dedans*mix(vec3(.13,.13,.17),vec3(.30,.28,.34),u_nuit)*pow(jour,3.)*voile*halo*smoothstep(.15,.9,length(pente));
  float r=pow(max(dot(reflect(-l,n),vec3(0,0,1)),0.),26.); col+=r*.035*halo*(1.-dedans);
  col+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;
  c=vec4(col,1.);
}`;

const INF = 1e20;
function passe1d(f, o, pas, n, v, z, t) {
  v[0] = 0;
  z[0] = -INF;
  z[1] = INF;
  t[0] = f[o];
  for (let q = 1, k = 0, s = 0; q < n; q++) {
    t[q] = f[o + q * pas];
    const q2 = q * q;
    do {
      const r = v[k];
      s = (t[q] - t[r] + q2 - r * r) / (q - r) / 2;
    } while (s <= z[k] && --k > -1);
    k++;
    v[k] = q;
    z[k] = s;
    z[k + 1] = INF;
  }
  for (let q = 0, k = 0; q < n; q++) {
    while (z[k + 1] < q) k++;
    const r = v[k];
    f[o + q * pas] = t[r] + (q - r) * (q - r);
  }
}
const souffler = () => new Promise((r) => setTimeout(r, 0));

/** Distance au bord de la lettre, en points d'écran, pour chaque point (méthode de Felzenszwalb, bords adoucis compris). */
export async function distances(alpha, l, h, encore = () => true) {
  const g = new Float64Array(l * h);
  for (let i = 0; i < g.length; i++) {
    const a = alpha[i * 4 + 3] / 255;
    if (a === 1) g[i] = INF;
    else if (a > 0.5) g[i] = (a - 0.5) ** 2;
  }
  const n = Math.max(l, h),
    v = new Uint16Array(n),
    z = new Float64Array(n + 1),
    t = new Float64Array(n);
  let debut = performance.now();
  const pause = async () => {
    if (performance.now() - debut < 7) return;
    await souffler();
    debut = performance.now();
  };
  for (let x = 0; x < l; x++) {
    passe1d(g, x, l, h, v, z, t);
    await pause();
    if (!encore()) return null;
  }
  for (let y = 0; y < h; y++) {
    passe1d(g, y * l, 1, l, v, z, t);
    await pause();
    if (!encore()) return null;
  }
  const s = new Float32Array(l * h);
  for (let i = 0; i < s.length; i++) s[i] = g[i] > 1e10 ? 0 : Math.sqrt(g[i]);
  // deux adoucissements légers : sans eux, les bords obliques laissent des marches dans la taille
  for (let tour = 0; tour < 3; tour++) {
    for (const [pas, n1, n2, saut] of [[1, h, l, l], [l, l, h, 1]])
      for (let b = 0; b < n1; b++) {
        let avant = 0;
        for (let q = 1, i = b * saut + pas; q < n2 - 1; q++, i += pas) {
          const ici = s[i];
          if (ici || avant || s[i + pas]) s[i] = (avant + 2 * ici + s[i + pas]) / 4;
          avant = ici;
        }
      }
    await pause();
  }
  return s;
}

/** Les mots d'un élément, là où la page les a posés. */
function mots(el) {
  const liste = [],
    marche = document.createTreeWalker(el, NodeFilter.SHOW_TEXT),
    zone = document.createRange();
  for (let n = marche.nextNode(); n; n = marche.nextNode()) {
    const css = getComputedStyle(n.parentElement);
    for (const m of n.data.matchAll(/[^\s\u00a0]+/g)) {
      zone.setStart(n, m.index);
      zone.setEnd(n, m.index + m[0].length);
      const r = zone.getClientRects()[0];
      if (r) liste.push({ t: m[0], x: r.left, y: r.top, css, accent: !!n.parentElement.closest('[data-accent]') });
    }
  }
  return liste;
}

/** Dessine les mots dans une toile à la finesse de l'écran, relève la couleur (encre ou accent). */
function tracer(el, ech, marge) {
  const b = el.getBoundingClientRect(),
    l = Math.ceil((b.width + marge * 2) * ech),
    h = Math.ceil((b.height + marge * 2) * ech),
    toile = document.createElement('canvas');
  toile.width = l;
  toile.height = h;
  const x = toile.getContext('2d', { willReadFrequently: true });
  x.scale(ech, ech);
  x.translate(marge - b.left, marge - b.top);
  x.textBaseline = 'alphabetic';
  for (const m of mots(el)) {
    x.font = `${m.css.fontStyle} ${m.css.fontWeight} ${m.css.fontSize} ${m.css.fontFamily}`;
    if ('letterSpacing' in x) x.letterSpacing = m.css.letterSpacing === 'normal' ? '0px' : m.css.letterSpacing;
    const me = x.measureText(m.t),
      base = m.y + me.fontBoundingBoxAscent;
    x.fillStyle = m.accent ? '#f00' : '#000'; // le rouge dit « accent » au moteur
    x.fillText(m.t, m.x, base);
  }
  return { l, h, alpha: x.getImageData(0, 0, l, h).data, gauche: b.left - marge, haut: b.top - marge };
}

const rvb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

/**
 * Pose la paroi dans `section` : la toile couvre `hote`, les textes gravés sont les `[data-grave]` de la section.
 * `nuit` : marbre sombre. `suivre` : la lumière suit la souris (faux en mouvement réduit).
 */
export async function poserParoi({ section, hote, suivre = true, nuit = false, dore = false, joints = () => /** @type {number[]} */ ([]), surPret = () => {}, surPerte = () => {} }) {
  const toile = document.createElement('canvas');
  toile.setAttribute('aria-hidden', 'true');
  const gl = toile.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  gl.getExtension('OES_texture_float_linear');
  // La carte graphique compile à côté quand elle le peut : sans cela, la page restait figée plusieurs secondes
  const parallele = gl.getExtension('KHR_parallel_shader_compile');
  const lancer = (src) => {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, SOMMETS], [gl.FRAGMENT_SHADER, src]]) {
      const o = gl.createShader(t);
      gl.shaderSource(o, s);
      gl.compileShader(o);
      gl.attachShader(p, o);
    }
    gl.bindAttribLocation(p, 0, 'p');
    gl.linkProgram(p);
    return p;
  };
  const enCours = [lancer(MARBRE), lancer(LUMIERE)];
  while (parallele && !gl.isContextLost() && !enCours.every((p) => gl.getProgramParameter(p, parallele.COMPLETION_STATUS_KHR))) await new Promise((f) => requestAnimationFrame(f));
  if (gl.isContextLost()) return null;
  const programme = (p) => {
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('gravure : ' + gl.getShaderInfoLog(gl.getAttachedShaders(p)[1]));
    const u = {};
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
      const nom = gl.getActiveUniform(p, i).name.replace('[0]', '');
      u[nom] = gl.getUniformLocation(p, nom);
    }
    return { p, u };
  };
  const [pm, pl] = enCours.map(programme);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const texture = () => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return t;
  };
  const marbre = texture(),
    creux = texture(),
    tampon = gl.createFramebuffer();
  gl.bindTexture(gl.TEXTURE_2D, creux);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, 1, 1, 0, gl.RGBA, gl.FLOAT, new Float32Array(4));

  let vivant = true,
    vu = false,
    pret = false,
    demande = 0,
    serie = 0,
    ech = 1,
    boite = [0, 0, 1, 1],
    traits = [],
    lum = { x: 0.24, y: 0.1 },
    but = { x: 0.24, y: 0.1 },
    ombre = 0,
    butOmbre = 0,
    souris = false,
    taille = '';

  function peindreMarbre() {
    const l = hote.clientWidth,
      h = hote.clientHeight;
    ech = Math.min(PLAFOND, window.devicePixelRatio || 1);
    toile.width = Math.round(l * ech);
    toile.height = Math.round(h * ech);
    gl.bindTexture(gl.TEXTURE_2D, marbre);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, toile.width, toile.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, tampon);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, marbre, 0);
    gl.viewport(0, 0, toile.width, toile.height);
    gl.useProgram(pm.p);
    gl.uniform2f(pm.u.u_pos, 300, 900);
    gl.uniform1f(pm.u.u_ech, ech);
    gl.uniform3fv(pm.u.u_fond, nuit ? rvb('#2E2E4A').map((c) => c * 0.62) : rvb(dore ? '#ECDFC8' : '#E9E6ED').map((c) => c * 1.03));
    gl.uniform3fv(pm.u.u_veine, nuit ? rvb('#B8B8B8').map((c) => c * 0.62) : dore ? [0.7, 0.55, 0.39] : [0.6, 0.6, 0.7]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  async function graver() {
    const moi = ++serie,
      encore = () => vivant && moi === serie;
    const els = [...section.querySelectorAll('[data-grave]')];
    if (!els.length) {
      // une pierre sans inscription : la matière et la lumière suffisent
      const neuve = !pret;
      pret = true;
      dessiner();
      if (neuve) surPret();
      return;
    }
    await Promise.all(els.map((e) => { const s = getComputedStyle(e); return document.fonts.load(`${s.fontWeight} ${s.fontSize} ${s.fontFamily}`, e.textContent); }));
    if (!encore()) return;
    const o = hote.getBoundingClientRect(),
      // les jambages dépassent souvent de la ligne : on garde de la place autour
      marge = Math.ceil(Math.max(4, ...els.map((e) => parseFloat(getComputedStyle(e).fontSize) * 0.28)));
    const cadres = els.map((e) => e.getBoundingClientRect());
    const x0 = Math.min(...cadres.map((r) => r.left)) - marge - o.left,
      y0 = Math.min(...cadres.map((r) => r.top)) - marge - o.top,
      l = Math.ceil((Math.max(...cadres.map((r) => r.right)) + marge - o.left - x0) * ech) + 2,
      h = Math.ceil((Math.max(...cadres.map((r) => r.bottom)) + marge - o.top - y0) * ech) + 2,
      tout = new Float32Array(l * h * 4),
      X = Math.round(x0 * ech),
      Y = Math.round(y0 * ech);
    for (const e of els) {
      const cadre = hote.getBoundingClientRect(),
        t = tracer(e, ech, marge),
        px = Math.round((t.gauche - cadre.left) * ech) - X,
        py = Math.round((t.haut - cadre.top) * ech) - Y;
      const d = await distances(t.alpha, t.l, t.h, encore);
      if (!d) return;
      for (let y = 0; y < t.h; y++)
        for (let x = 0; x < t.l; x++) {
          const c = t.alpha[(y * t.l + x) * 4 + 3];
          if (c && x + px >= 0 && x + px < l && y + py >= 0 && y + py < h) {
            const i = ((y + py) * l + x + px) * 4;
            tout[i] = d[y * t.l + x];
            tout[i + 2] = c / 255;
            if (t.alpha[(y * t.l + x) * 4] > 127) tout[i + 1] = 1;
          }
        }
      await souffler();
      if (!encore()) return;
    }
    gl.bindTexture(gl.TEXTURE_2D, creux);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, l, h, 0, gl.RGBA, gl.FLOAT, tout);
    boite = [X, Y, l, h];
    traits = joints().slice(0, 8).map((y) => y * ech);
    if (!pret) {
      pret = true;
      dessiner();
      surPret();
    } else dessiner();
  }

  function dessiner() {
    const L = toile.width,
      H = toile.height;
    gl.viewport(0, 0, L, H);
    gl.useProgram(pl.p);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, creux);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, marbre);
    const u = pl.u;
    gl.uniform1i(u.u_marbre, 0);
    gl.uniform1i(u.u_creux, 1);
    gl.uniform2f(u.u_ecran, L, H);
    gl.uniform2f(u.u_foyer, lum.x * L, lum.y * H);
    gl.uniform4f(u.u_boite, ...boite);
    gl.uniform1f(u.u_ech, ech);
    gl.uniform1f(u.u_haut, Math.max(150, Math.min(L / ech, 1500) * 0.2) * ech);
    gl.uniform1f(u.u_ombre, ombre);
    gl.uniform1f(u.u_nuit, nuit ? 1 : 0);
    gl.uniform3fv(u.u_encre, nuit ? rvb('#E9E6ED') : [0.17, 0.17, 0.28]);
    gl.uniform3fv(u.u_accent, nuit ? rvb('#E8527E') : [0.72, 0.1, 0.35]);
    gl.uniform3fv(u.u_teinte, nuit ? [1, 0.97, 1] : dore ? [1.12, 0.98, 0.78] : [1.02, 1, 0.985]);
    gl.uniform3fv(u.u_jour, dore ? [1.02, 0.975, 0.91] : [0.985, 0.985, 1.02]);
    gl.uniform1i(u.u_nj, traits.length);
    if (traits.length) gl.uniform1fv(u.u_joints, traits);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  const image = () => {
    demande = 0;
    if (!vivant || !vu || !pret) return;
    lum.x += (but.x - lum.x) * 0.075;
    lum.y += (but.y - lum.y) * 0.075;
    ombre += (butOmbre - ombre) * 0.09;
    dessiner();
    if (Math.abs(but.x - lum.x) + Math.abs(but.y - lum.y) + Math.abs(butOmbre - ombre) > 0.0012) demander();
  };
  const demander = () => {
    if (!demande && vu && vivant) demande = requestAnimationFrame(image);
  };
  const defiler = () => {
    if (!vu) return;
    const r = hote.getBoundingClientRect(),
      t = 1 - (r.bottom / (r.height + window.innerHeight)); // 0 à l'entrée, 1 à la sortie
    butOmbre = t * 0.62;
    if (!souris) but = { x: 0.12 + 0.7 * t, y: 0.02 + 0.34 * t };
    demander();
  };
  const bouger = (e) => {
    if (e.pointerType === 'touch') return;
    souris = true;
    const r = hote.getBoundingClientRect();
    but = { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
    demander();
  };
  const refaire = () => {
    const t = `${hote.clientWidth}x${hote.clientHeight}@${window.devicePixelRatio}`;
    if (t === taille || !vivant) return;
    taille = t;
    peindreMarbre();
    if (pret) dessiner();
    void graver();
  };
  const perdu = (e) => {
    e.preventDefault();
    detruire();
    surPerte();
  };
  let attente = 0;
  const taillant = new ResizeObserver(() => {
    window.clearTimeout(attente);
    attente = window.setTimeout(refaire, pret ? 180 : 0);
  });
  const vigie = new IntersectionObserver(([e]) => {
    vu = e.isIntersecting;
    if (vu) defiler();
  });
  hote.appendChild(toile);
  toile.addEventListener('webglcontextlost', perdu);
  taillant.observe(hote);
  vigie.observe(hote);
  if (suivre) {
    window.addEventListener('scroll', defiler, { passive: true });
    section.addEventListener('pointermove', bouger, { passive: true });
  }
  function detruire() {
    if (!vivant) return;
    vivant = false;
    cancelAnimationFrame(demande);
    window.clearTimeout(attente);
    taillant.disconnect();
    vigie.disconnect();
    window.removeEventListener('scroll', defiler);
    section.removeEventListener('pointermove', bouger);
    toile.removeEventListener('webglcontextlost', perdu);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    toile.remove();
  }
  return { detruire, graver };
}
