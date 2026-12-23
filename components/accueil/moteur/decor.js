// Ce qui donne sa profondeur à la descente, et rien d'autre au repos : bancs de brume, étoiles semées dans l'espace, traînées en cadran, titre en relief, et le voile clair de la fin.
import * as THREE from 'three';
import { NUEE, BRUIT } from './fond';
const suite = (g) => () => (g = (g * 16807) % 2147483647) / 2147483647,
  commun = () => ({ temps: { value: 0 }, bascule: { value: 0 }, ecran: { value: new THREE.Vector2(1, 1) } });

// Bancs de brume : des nappes prises dans les nuages calculés en volume, bleues ou framboise la nuit, nacrées le jour. La caméra passe entre elles.
export function creerBancs(tN, liste, jour) {
  const n = liste.length,
    g = new THREE.InstancedBufferGeometry(),
    b = new THREE.PlaneGeometry(1, 1);
  g.index = b.index;
  g.setAttribute('position', b.attributes.position);
  g.setAttribute('uv', b.attributes.uv);
  const ou = new Float32Array(n * 3),
    t = new Float32Array(n * 3),
    c = new Float32Array(n * 4),
    d = new Float32Array(n * 4);
  liste.forEach((k, i) => {
    ou.set(k.p, i * 3);
    t.set([k.t[0], k.t[1], k.f ?? 1], i * 3);
    c.set(k.c, i * 4);
    d.set([k.r ?? 0, (i * 0.37) % 1, k.v ?? 1, k.a ?? 0], i * 4);
  });
  for (const [a, v, s] of [
    ['ou', ou, 3],
    ['ta', t, 3],
    ['co', c, 4],
    ['di', d, 4],
  ])
    g.setAttribute(a, new THREE.InstancedBufferAttribute(v, s));
  g.instanceCount = n;
  const u = { ...commun(), tN: { value: tN }, present: { value: 0 } };
  const m = new THREE.ShaderMaterial({
    uniforms: u,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    blending: jour ? THREE.NormalBlending : THREE.AdditiveBlending,
    vertexShader: `attribute vec3 ou,ta; attribute vec4 co,di; varying vec2 v; varying vec4 c,k; varying float z,f; uniform float temps; void main(){ v=uv; c=co; k=di; f=ta.z; float s=sin(k.w),o=cos(k.w); vec2 q=position.xy*ta.xy; q=vec2(q.x*o-q.y*s,q.x*s+q.y*o); vec4 e=modelViewMatrix*vec4(ou+vec3(sin(temps*.05*k.z+k.y*6.)*.03,0.,0.),1.); e.xy+=q; z=-e.z; gl_Position=projectionMatrix*e; }`,
    fragmentShader: `precision highp float; varying vec2 v; varying vec4 c,k; varying float z,f; uniform sampler2D tN; uniform float temps,bascule,present; uniform vec2 ecran;\n${NUEE}\nfloat li(vec2 e, float r){ return texture2D(tN,vec2((e.x+r)/3.,(e.y+k.x)*.5)).r; }
void main(){ vec2 q=(v-.5)*2.; float bord=1.-smoothstep(.15,1.,length(q)); if(bord<=0.) discard; vec2 o=vec2(vn(v*3.+temps*.04*k.z),vn(v*3.+9.-temps*.035*k.z))-.5; vec2 e=clamp(vec2(.08+k.y*.34+v.x*.5,.12+v.y*.76)+o*.05,.004,.996); float l=li(e,0.), a=li(e,2.); a=smoothstep(.02,.75,a)*bord*bord; a*=smoothstep(.16,.42,z)*f;
  float m=nuee(gl_FragCoord.xy/ecran); ${jour ? 'vec3 r=mix(c.rgb,vec3(1.),smoothstep(.15,.85,l)); a*=m;' : 'vec3 r=c.rgb*(.22+1.1*l*l); a*=1.-m;'} gl_FragColor=vec4(r,a*c.a*present); }`,
  });
  const mesh = new THREE.Mesh(g, m);
  mesh.frustumCulled = false;
  return { mesh, u };
}

// Étoiles semées dans l'espace : elles défilent vraiment quand la caméra recule.
export function creerEtoiles(n) {
  const r = suite(31),
    p = new Float32Array(n * 3),
    a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const z = 1.2 - r() * 5.4;
    p.set([(r() - 0.5) * 4.6, (r() - 0.5) * 2.7, z], i * 3);
    a.set([0.35 + r() ** 5 * 2.6, r() * 6.283, r()], i * 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  g.setAttribute('a', new THREE.BufferAttribute(a, 3));
  const u = { ...commun(), taille: { value: 1 }, present: { value: 0 } };
  const m = new THREE.ShaderMaterial({
    uniforms: u,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec3 a; varying float k; varying vec3 c; uniform float temps,taille,present; void main(){ vec4 v=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*v; float d=max(-v.z,.2); gl_PointSize=clamp((1.6+a.x*3.4)*taille/pow(d,.75),1.4*taille,16.*taille); k=present*(.35+.65*pow(.5+.5*sin(temps*(.4+a.z)+a.y),2.))*smoothstep(.2,.7,d)*min(1.,.45+a.x); c=a.z<.12?vec3(1.,.66,.80):a.z<.22?vec3(1.,.86,.62):mix(vec3(.55,.72,1.),vec3(.92,.96,1.),a.z); }`,
    fragmentShader: `precision highp float; varying float k; varying vec3 c; uniform float bascule,temps; uniform vec2 ecran;\n${NUEE}\nvoid main(){ float d=length(gl_PointCoord-.5)*2.; float a=exp(-d*d*7.)*1.15+.22*exp(-d*d*1.8)*(1.-smoothstep(.7,1.,d)); gl_FragColor=vec4(c,a*k*(1.-nuee(gl_FragCoord.xy/ecran))); }`,
  });
  const mesh = new THREE.Points(g, m);
  mesh.frustumCulled = false;
  mesh.renderOrder = 0;
  return { mesh, u };
}

// Le cadran : des étoiles filent sur des orbites inclinées autour de la statue. La moitié du tour passe derrière la tête, l'autre devant le buste ;
// la profondeur est vraie (tampon de profondeur), les traînées ont leur épaisseur et leur vitesse, et trois d'entre elles éclairent le marbre au passage.
// L'anneau d'or est l'heure : soixante graduations, et un trait qui boucle le tour juste à temps.
export function creerCadran(leger) {
  const r = suite(97),
    L = [],
    TAU = Math.PI * 2,
    N = leger ? 64 : 120;
  const bleu = [0.36, 0.6, 1],
    blanc = [0.88, 0.94, 1],
    rose = [1, 0.4, 0.66],
    or = [1, 0.76, 0.42];
  for (let i = 0; i < N; i++) {
    const k = r(),
      g = r() ** 2.6,
      c = k < 0.15 ? rose : k < 0.24 ? or : k < 0.62 ? bleu : blanc,
      R = 0.43 + 0.86 * ((i + r()) / N) ** 1.15; // rayon, départ, longueur, vitesse | épaisseur, éclat, plan, sorte
    L.push({
      a: [R, r() * TAU, 0.16 + 1.5 * r() ** 1.6, (0.055 / R ** 1.5) * (0.75 + 0.5 * r())],
      b: [0.0009 + 0.0046 * g, 0.3 + 0.75 * g, (r() - 0.5) * 0.22, 0],
      c,
    });
  }
  // les trois comètes : larges, lentes, elles posent leur couleur sur la statue
  const COM = [
    { a: [0.45, 1.2, 1.9, 0.135], b: [0.0062, 1.5, 0.02, 0], c: [0.62, 0.8, 1] },
    { a: [0.505, 3.6, 1.6, 0.108], b: [0.0056, 1.4, -0.07, 0], c: [1, 0.52, 0.74] },
    { a: [0.575, 5.4, 1.9, 0.088], b: [0.0068, 1.35, 0.05, 0], c: [1, 0.84, 0.58] },
  ];
  L.push(...COM);
  L.push({ a: [0.64, 0, TAU, 0], b: [0.0026, 1, 0, 1], c: or }, { a: [0.655, 0, TAU, 0], b: [0.0011, 0.16, 0, 3], c: or });
  for (let i = 0; i < 60; i++)
    L.push({ a: [0.664, (i / 60) * TAU, i % 5 ? 0.014 : 0.036, 0], b: [i % 5 ? 0.0011 : 0.0019, i % 5 ? 0.34 : 0.75, 0, 2], c: or });
  const n = L.length,
    S = leger ? 72 : 120,
    g = new THREE.InstancedBufferGeometry(),
    v = new Float32Array((S + 1) * 6),
    id = [];
  for (let i = 0; i <= S; i++) {
    v.set([i / S, -1, 0, i / S, 1, 0], i * 6);
    if (i < S) id.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3);
  }
  g.setAttribute('position', new THREE.BufferAttribute(v, 3));
  g.setIndex(id);
  const A = new Float32Array(n * 4),
    B = new Float32Array(n * 4),
    C = new Float32Array(n * 3);
  L.forEach((l, i) => {
    A.set(l.a, i * 4);
    B.set(l.b, i * 4);
    C.set(l.c, i * 3);
  });
  g.setAttribute('ka', new THREE.InstancedBufferAttribute(A, 4));
  g.setAttribute('kb', new THREE.InstancedBufferAttribute(B, 4));
  g.setAttribute('kc', new THREE.InstancedBufferAttribute(C, 3));
  g.instanceCount = n;
  const u = {
    ...commun(),
    present: { value: 0 },
    ouvre: { value: 0 },
    tour: { value: 0 },
    elan: { value: 0 },
    taille: { value: 1 },
    curseur: { value: new THREE.Vector3(0, 0, 0) },
    milieu: { value: 2 },
    texte: { value: new THREE.Vector4(-1, -1, 0, 0) },
  };
  const m = new THREE.ShaderMaterial({
    uniforms: u,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec4 ka,kb; attribute vec3 kc; uniform float ouvre,tour,taille,elan; uniform vec2 ecran; varying float s,t,flou,ec,sorte,reste,rang; varying vec3 c; uniform float milieu;
vec3 ou(float x){ float a, R=ka.x; if(kb.w>1.5&&kb.w<2.5){ a=ka.y; R+=ka.z*x; } else if(kb.w>.5) a=x*6.2831853*(kb.w<1.5?clamp(ouvre,.0001,1.):1.); else a=ka.y+tour*ka.w-(1.-x)*(.03+ka.z*ouvre*(1.+elan*.6)); vec3 q=vec3(sin(a)*R,cos(a)*R,0.); float i=kb.z; return vec3(q.x,q.y*cos(i)-q.z*sin(i),q.y*sin(i)); }
void main(){ s=position.x; t=position.y; c=kc; sorte=kb.w; vec4 e0=modelViewMatrix*vec4(ou(s),1.), e1=modelViewMatrix*vec4(ou(s+(s<.5?.004:-.004)),1.); vec4 p0=projectionMatrix*e0, p1=projectionMatrix*e1; vec2 d=(p1.xy/p1.w-p0.xy/p0.w)*ecran*(s<.5?1.:-1.); d/=max(length(d),1e-4);
  float dist=max(-e0.z,.12), net=abs(dist-2.05)/2.05; float px=kb.y*0.+kb.x*taille/dist*(sorte<.5?mix(.25,1.,s*s):1.); flou=clamp(net*1.4-.12,0.,1.); float large=max(px*(1.+flou*3.2),1.15); ec=kb.y*min(1.,px/1.15+.12)*mix(1.,.30,flou)*(sorte>1.5&&sorte<2.5?smoothstep(ka.y/6.2831853-.01,ka.y/6.2831853+.01,ouvre*1.02):1.); large+=1.; p0.xy+=vec2(-d.y,d.x)*t*large/ecran*p0.w; t*=large/(large-1.+.001); flou=large; rang=milieu+e0.z; reste=(1.-s)*(.03+ka.z*ouvre*(1.+elan*.6))*ka.x*taille/dist/large; gl_Position=p0; }`,
    fragmentShader: `precision highp float; varying float s,t,flou,ec,sorte,reste,rang; varying vec3 c; uniform float cote; uniform float temps,bascule,present,ouvre; uniform vec2 ecran; uniform vec3 curseur; uniform vec4 texte;\n${NUEE}
void main(){ if(rang*cote<0.) discard; float x=sorte<.5?length(vec2(t,max(0.,1.-reste))):abs(t); float a=flou<3.?1.-smoothstep(.35,1.15,x):exp(-x*x*3.2)*(1.-smoothstep(.9,1.15,x)); float q=sorte<.5?pow(s,2.2)*(.75+.9*exp(-(1.-s)*42.)):sorte<1.5?(.30+.90*exp(-(1.-s)*7.)+1.6*exp(-(1.-s)*160.)):1.;
  vec2 e=gl_FragCoord.xy/ecran; float r=ecran.x/ecran.y; vec2 k=(e-curseur.xy)*vec2(r,1.); q*=1.+curseur.z*1.5*exp(-dot(k,k)*26.); vec2 b=max(abs(e-texte.xy)-texte.zw,0.)*vec2(r,1.); q*=mix(.16,1.,smoothstep(0.,.10,length(b)));
  vec3 o=mix(c,vec3(1.),(sorte<.5?smoothstep(.93,1.,s):smoothstep(.992,1.,s)*step(sorte,1.5))*.7); gl_FragColor=vec4(o,a*q*ec*present*(1.-nuee(e))); }`,
  });
  // deux passes : la moitié lointaine est peinte avant la statue (ses bords restent doux), la moitié proche après, avec la profondeur
  const m2 = m.clone();
  m.uniforms = { ...u, cote: { value: 1 } };
  m2.uniforms = { ...u, cote: { value: -1 } };
  m2.depthTest = false;
  const mesh = new THREE.Mesh(g, m),
    derriere = new THREE.Mesh(g, m2);
  mesh.frustumCulled = derriere.frustumCulled = false;
  mesh.renderOrder = 3.2;
  derriere.renderOrder = 1.6;
  mesh.add(derriere);
  const tete = COM.map(() => new THREE.Vector3()); // où sont les trois comètes, dans l'espace : la statue les reçoit comme trois petites lampes
  return {
    mesh,
    u,
    tete,
    couleurs: COM.map((x) => new THREE.Vector3(...x.c)),
    suivre() {
      mesh.updateMatrixWorld();
      COM.forEach((l, i) => {
        const a = l.a[1] + u.tour.value * l.a[3],
          y = Math.cos(a) * l.a[0],
          k = l.b[2];
        tete[i].set(Math.sin(a) * l.a[0], y * Math.cos(k), y * Math.sin(k)).applyMatrix4(mesh.matrixWorld);
      });
    },
  };
}

// Une ligne de titre posée dans l'espace : la statue peut passer devant.
// famille : le nom réel de la police des titres (next/font la renomme), lu dans le CSS
export function creerTitre(mots, style, famille, degrade) {
  const c = document.createElement('canvas'),
    x = c.getContext('2d'),
    F = 300;
  x.font = `${style} ${F}px ${famille}`;
  x.letterSpacing = '-5px';
  const l = Math.ceil(x.measureText(mots).width) + 90,
    h = Math.round(F * 1.42);
  c.width = l;
  c.height = h;
  x.font = `${style} ${F}px ${famille}`;
  x.letterSpacing = '-5px';
  x.textBaseline = 'alphabetic';
  if (degrade) {
    const g = x.createLinearGradient(0, 0, l, 0);
    degrade.forEach(([p, k]) => g.addColorStop(p, k));
    x.fillStyle = g;
  } else x.fillStyle = '#fff';
  x.fillText(mots, 45, F * 1.02);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.NoColorSpace;
  t.anisotropy = 8;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.premultiplyAlpha = true;
  const u = { ...commun(), tT: { value: t }, present: { value: 0 }, leve: { value: 0 } };
  const m = new THREE.ShaderMaterial({
    uniforms: u,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `precision highp float; varying vec2 v; uniform sampler2D tT; uniform float present,leve,temps,bascule; uniform vec2 ecran;\n${BRUIT}\nvoid main(){ vec4 k=texture2D(tT,v); float n=v.x*.75+vn(v*vec2(7.,2.5))*.25; float a=smoothstep(n-.10,n+.10,leve*1.25-.12)*present; gl_FragColor=k*a; }`,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(l / F, h / F), m);
  mesh.frustumCulled = false;
  return { mesh, u, em: l / F, ligne: h / F, base: 0.5 - (1.02 * F) / h }; // largeur en « em », position de la ligne d'écriture
}

// Le raccord : un voile de brume claire qui monte du bas et devient le fond de la section suivante.
export function creerLever() {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const u = { ...commun(), leve: { value: 0 }, claire: { value: 0 }, teinte: { value: new THREE.Vector3() } };
  const m = new THREE.ShaderMaterial({
    uniforms: u,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    vertexShader: 'void main(){ gl_Position=vec4(position.xy,0.,1.); }',
    fragmentShader: `precision highp float; uniform float leve,temps,claire; uniform vec3 teinte; uniform vec2 ecran;\n${BRUIT}\nvoid main(){ vec2 e=gl_FragCoord.xy/ecran; float r=ecran.x/ecran.y; float b=fbm(vec2(e.x*r*1.5+temps*.02,e.y*1.7-temps*.03))-.5; float y=e.y+b*.62; float a=1.-smoothstep(-.42,.30,y-mix(-.62,1.55,leve)); float d=h2(gl_FragCoord.xy)-.5; vec3 brume=mix(vec3(.17,.25,.52),vec3(.42,.17,.36),smoothstep(.45,1.1,e.x+b*.3)); vec3 c=mix(mix(brume,teinte,claire),teinte,smoothstep(.10,.92,a)); gl_FragColor=vec4(c+d/255.,a); }`,
  });
  const mesh = new THREE.Mesh(g, m);
  mesh.frustumCulled = false;
  mesh.renderOrder = 90;
  return { mesh, u };
}
