/**
 * LA COLONNE : la méthode en quatre gestes (24/12/2026).
 *   0 à 1 : l'épure se trace au sol.        1 à 2 : la colonne monte en trait.
 *   2 à 3 : les tambours se posent.         3 à 4 : les cannelures se taillent, de haut en bas, puis la colonnade s'éclaire.
 *
 * Tout est calculé ici, aucun modèle ni image à charger. Les cannelures sont taillées dans le programme de la carte
 * graphique (rayon et orientation exacts en chaque point) : nettes à toute distance.
 * Une image n'est dessinée que si l'avancée ou la lumière a bougé, et seulement à l'écran.
 */
import * as THREE from 'three';

const H = 7.2, TAMBOURS = 8, HT = H / TAMBOURS, RB = 0.66, RH = 0.5, NB = 20;
const NUIT = '#0d0d1a';
const borne = (x) => Math.min(1, Math.max(0, x));
const doux = (x) => { x = borne(x); return x * x * x * (x * (x * 6 - 15) + 10); };

const FORME = `
const float H=${H.toFixed(2)}, HT=${HT.toFixed(4)}, NB=${NB}.;
float rayon(float y){ float t=clamp(y/H,0.,1.); return mix(${RB},${RH},t)+.022*sin(3.14159*pow(t,.8)); }
uniform float uFront;
float taille(float y){ return smoothstep(uFront-.34,uFront,y)*smoothstep(0.,.05,H-.12-y); }
const float PROF=.082;`;

const MARBRE = `
float g31(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
float n3(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(mix(g31(i),g31(i+vec3(1,0,0)),f.x),mix(g31(i+vec3(0,1,0)),g31(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(g31(i+vec3(0,0,1)),g31(i+vec3(1,0,1)),f.x),mix(g31(i+vec3(0,1,1)),g31(i+vec3(1,1,1)),f.x),f.y),f.z); }
float f3(vec3 p){ return .5*n3(p)+.25*n3(p*2.03+7.)+.125*n3(p*4.1+3.)+.0625*n3(p*8.3+1.); }
vec3 marbre(vec3 p){ vec3 q=p*vec3(1.3,.8,1.3); float a=f3(q+1.7*f3(q*1.4+5.)); float v=pow(1.-abs(2.*a/.94-1.),16.);
  float w=f3(p*7.+a*3.); return mix(vec3(.80,.79,.83),vec3(.40,.40,.52),v*.55)*(.93+.12*w); }`;

/** Pierre éclairée ; `fut` : le rayon et l'orientation viennent des cannelures. */
function pierre(u, fut) {
  const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.62, metalness: 0 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>\n${fut ? FORME : ''}\nvarying vec3 vP; varying float vCap; ${fut ? 'attribute float cap;' : ''}`)
      .replace('#include <begin_vertex>', fut
        ? `float m0=length(position.xz); vec2 dir=m0>0.?position.xz/m0:vec2(1,0); float th=atan(dir.y,dir.x);
           float e=fract(th*NB/6.2831853)-.5; float r=rayon(position.y)*(1.-PROF*(1.-4.*e*e)*taille(position.y))*m0;
           vec3 transformed=vec3(dir.x*r,position.y,dir.y*r); vP=vec3(position.x,position.y,position.z); vCap=cap;`
        : `vec3 transformed=position; vP=position; vCap=1.;`)
      .replace('#include <project_vertex>', `#include <project_vertex>
        #ifdef USE_INSTANCING
        vP.y+=0.; vP+=instanceMatrix[3].xyz*vec3(0.,0.,0.);
        #endif`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\n${fut ? FORME : ''}\n${MARBRE}\nvarying vec3 vP; varying float vCap; uniform mat3 normalMatrix; uniform float uTrait;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float bloc=floor(vP.y/${HT.toFixed(4)}+.0001);
        vec3 pm=vP; ${fut ? 'pm.xz*=.62;' : ''} diffuseColor.rgb*=marbre(pm+vec3(bloc*3.1,0.,bloc*1.7));`)
      .replace('#include <normal_fragment_maps>', fut ? `#include <normal_fragment_maps>
        { vec2 dir=normalize(vP.xz+1e-6); float th=atan(dir.y,dir.x); float e=fract(th*NB/6.2831853)-.5;
          float R=rayon(vP.y), c=taille(vP.y), f=1.-4.*e*e;
          float net=clamp(1.6-fwidth(th)*NB*.55,0.,1.);                       // au loin, les cannelures se fondent au lieu de scintiller
          float dth=-R*PROF*c*(-8.*e)*NB/6.2831853*net;
          float dy=(rayon(vP.y+.01)-R)/.01-R*PROF*f*(taille(vP.y+.01)-c)/.01;
          float r=R*(1.-PROF*f*c);
          vec3 er=vec3(dir.x,0.,dir.y), et=vec3(-dir.y,0.,dir.x);
          vec3 n0=normalize(er*r*1.5-et*dth-vec3(0.,dy*r,0.));
          float j=vP.y/HT; float b=(fract(j+.5)-.5)*HT; float bis=smoothstep(.022,.004,abs(b))*step(.02,vP.y)*step(vP.y,H-.02);
          n0=normalize(n0+vec3(0.,sign(b)*-1.,0.)*bis*.8);
          vec3 no=abs(vCap)>.5?vec3(0.,sign(vCap),0.):n0;
          normal=normalize(normalMatrix*no);
          diffuseColor.rgb*=1.-.45*smoothstep(.012,.0,abs(b))*step(.02,vP.y)*(1.-abs(vCap));
          diffuseColor.rgb*=1.-.42*f*c*(1.-abs(vCap)); }` : '#include <normal_fragment_maps>')
      // le ciseau : un liseré framboise là où la taille avance
      .replace('#include <emissivemap_fragment>', fut ? `#include <emissivemap_fragment>
        totalEmissiveRadiance+=vec3(.91,.32,.49)*smoothstep(.035,.0,abs(vP.y-uFront+.17))*uTrait*(1.-abs(vCap));` : '#include <emissivemap_fragment>');
  };
  m.customProgramCacheKey = () => (fut ? 'fut' : 'bloc');
  return m;
}

/** Un morceau de fût de y0 à y1 : flanc et deux disques. Le rayon est donné par le programme. */
function geoFut(y0, y1, rangs, seg = NB * 22) {
  const p = [], c = [], n = [], ix = [];
  const anneau = (y, r, cap) => {
    for (let i = 0; i <= seg; i++) {
      const a = (i / seg) * Math.PI * 2;
      p.push(Math.cos(a) * r, y, Math.sin(a) * r);
      n.push(Math.cos(a), 0, Math.sin(a));
      c.push(cap);
    }
  };
  for (let j = 0; j <= rangs; j++) anneau(y0 + ((y1 - y0) * j) / rangs, 1, 0);
  const k = seg + 1;
  for (let j = 0; j < rangs; j++) for (let i = 0; i < seg; i++) {
    const a = j * k + i;
    ix.push(a, a + k, a + 1, a + 1, a + k, a + k + 1);
  }
  for (const [y, s] of [[y0, -1], [y1, 1]]) {
    const o = p.length / 3;
    anneau(y, 0.0001, s);
    anneau(y, 1, s);
    for (let i = 0; i < seg; i++) {
      if (s > 0) ix.push(o + i, o + i + 1, o + k + i);
      else ix.push(o + i, o + k + i, o + i + 1);
      if (s > 0) ix.push(o + i + 1, o + k + i + 1, o + k + i);
      else ix.push(o + i + 1, o + k + i, o + k + i + 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
  g.setAttribute('cap', new THREE.Float32BufferAttribute(c, 1));
  g.setIndex(ix);
  return g;
}

/** Le chapiteau dorique : gorge, filets, échine, puis le tailloir carré. */
function geoEchine() {
  const q = [[0, 0], [0.5, 0], [0.505, 0.03], [0.512, 0.045], [0.512, 0.06], [0.535, 0.066], [0.535, 0.082], [0.55, 0.088], [0.55, 0.104], [0.6, 0.15], [0.69, 0.215], [0.775, 0.275], [0.81, 0.315], [0.815, 0.34], [0.79, 0.36], [0, 0.36]];
  return new THREE.LatheGeometry(q.map(([x, y]) => new THREE.Vector2(x, y + H)), 160);
}
function geoTailloir() {
  const l = 0.85, b = 0.014, f = new THREE.Shape();
  f.moveTo(-l, -l); f.lineTo(l, -l); f.lineTo(l, l); f.lineTo(-l, l); f.closePath();
  const g = new THREE.ExtrudeGeometry(f, { depth: 0.27 - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 2 });
  g.rotateX(-Math.PI / 2);
  g.translate(0, H + 0.36 + b, 0);
  return g;
}

/** L'élévation en trait : arêtes, joints, contour, qui montent depuis le sol. */
const TRAIT = {
  vertexShader: `uniform float uFront; ${FORME.replace('uniform float uFront;', '')} varying vec3 vP; varying vec3 vN; varying vec3 vV; uniform float uPlein;
    void main(){ vec3 q=position; if(uPlein<.5){ float r=rayon(q.y); q.xz*=r; } vP=position; vec4 mv=modelViewMatrix*vec4(q,1.); vV=-mv.xyz; vN=normalMatrix*normal; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `precision highp float; varying vec3 vP; varying vec3 vN; varying vec3 vV; uniform float uMonte,uPose,uForce,uPlein,uDpr;
    float fil(float d,float w){ return 1.-smoothstep(w*.5,w*1.5,d/max(fwidth(d),1e-6)); }
    void main(){
      if(vP.y>uMonte||vP.y<uPose) discard;
      float w=uDpr*.55; float a=0.;
      if(uPlein<.5){ float th=atan(vP.z,vP.x)*${NB}./6.2831853; float e=abs(fract(th+.5)-.5); float fw=fwidth(atan(abs(vP.z),abs(vP.x)))*${NB}./6.2831853;
        a=max(a,(1.-smoothstep(w*.5,w*1.5,e/max(fw,1e-5)))*.62*clamp(1.4-fw*2.4,0.,1.));
        float j=abs(fract(vP.y/${HT.toFixed(4)}+.5)-.5)*${HT.toFixed(4)}; a=max(a,fil(j,w)*.9); }
      else { float j=abs(fract(vP.y*11.+.5)-.5); a=max(a,fil(j,w)*.45); }
      float bord=1.-abs(dot(normalize(vN),normalize(vV))); a=max(a,smoothstep(.90,.995,bord)*.9);
      float tete=smoothstep(.05,.0,uMonte-vP.y); a=max(a,tete);
      vec3 c=mix(vec3(.91,.90,.93),vec3(.91,.32,.49),tete);
      gl_FragColor=vec4(c,a*uForce*(gl_FrontFacing?1.:.28));
      #include <colorspace_fragment>
    }`,
};

const SOL = {
  vertexShader: `varying vec3 vP; void main(){ vP=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`,
  fragmentShader: `precision highp float; varying vec3 vP; uniform float uEpure,uPoids,uJour,uDpr,uTraits; uniform vec3 uNuit; uniform vec3 uOeil;
    ${MARBRE}
    float fil(float d,float w){ float f=max(fwidth(d),1e-6); return (1.-smoothstep(w*.5,w*1.5,abs(d)/f)); }
    float arc(vec2 p,float r,float k,float w){ float a=fract(atan(p.y,p.x)/6.2831853+.25); return fil(length(p)-r,w)*step(a,k); }
    void main(){
      vec2 p=vP.xz; float r=length(p); float w=uDpr*.7;
      vec3 m=marbre(vec3(p*.42,1.3));
      float nappe=exp(-r*r*.055)*mix(.17,.30,uJour)+.028;
      vec3 c=m*nappe*mix(vec3(.80,.84,1.1),vec3(1.02,.98,1.03),smoothstep(-2.,3.,p.x));
      vec2 d=abs(fract(p/2.4+.5)-.5)*2.4; c*=1.-.35*max(1.-smoothstep(0.,.016,d.x),1.-smoothstep(0.,.016,d.y));
      c*=1.-uPoids*.78*exp(-max(r-.6,0.)*3.2);                       // l'ombre du poids, au pied
      float e=uEpure; float l=0.;
      l=max(l,fil(p.y,w)*step(abs(p.x),2.6*clamp(e*4.,0.,1.))*.75);  // les axes
      l=max(l,fil(p.x,w)*step(abs(p.y),2.6*clamp(e*4.-.6,0.,1.))*.75);
      l=max(l,arc(p,${RB},clamp(e*2.6-.5,0.,1.),w*1.5));              // le pied du fût
      l=max(l,arc(p,${RH},clamp(e*2.6-.9,0.,1.),w)*.8);
      l=max(l,arc(p,1.32,clamp(e*2.6-.7,0.,1.),w)*.5);
      float th=atan(p.y,p.x)*${NB}./6.2831853; float ray=abs(fract(th+.5)-.5)*6.2831853/${NB}.*r;
      float kd=clamp(e*3.-1.35,0.,1.); l=max(l,fil(ray,w)*step(.0,r-${RH})*step(r,mix(${RH},1.32,kd))*step(.01,kd)*.6);
      vec2 q=abs(p); float car=max(q.x,q.y)-.85; l=max(l,fil(car,w)*step(fract(atan(p.y,p.x)/6.2831853),clamp(e*3.-1.8,0.,1.))*.7);
      c=mix(c,vec3(.80,.79,.85),l*uTraits);
      float loin=smoothstep(7.,24.,length(vP.xz-vec2(0.,-2.)));
      c=mix(c,uNuit,loin);
      float rasant=1.-abs(normalize(uOeil-vP).y);
      gl_FragColor=vec4(c,mix(mix(.93,.62,rasant),1.,max(loin,l)));
      #include <colorspace_fragment>
    }`,
};

// l'œil : place et point visé pour chaque étape (-1 : le titre)
const VUES = [
  [-1, [0.2, 9.2, 5.4], [0, 0, 0]],
  [0, [0.4, 6.0, 7.2], [0, 0.1, 0]],
  [0.85, [1.2, 4.8, 9.4], [0, 0.9, 0]],
  [1.8, [-1.6, 3.4, 19.4], [0, 4.1, 0]],
  [2.9, [-2.8, 2.6, 19.6], [0, 4.1, 0]],
  [3.35, [-2.2, 3.4, 13.4], [0, 5.1, 0]],
  [4, [-2.4, 1.7, 21.4], [0, 4.2, 0]],
];

export async function poserColonne({ hote, avancee, suivre = true, surPerte = () => {} }) {
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
  r.setClearColor(NUIT, 1);
  r.toneMapping = THREE.NoToneMapping;
  // En ligne, on ne relit pas le journal de chaque programme : cette question fige la page tant que la carte travaille.
  r.debug.checkShaderErrors = process.env.NODE_ENV !== 'production';
  const toile = r.domElement;
  toile.setAttribute('aria-hidden', 'true');
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(NUIT, 17, 36);
  const oeil = new THREE.PerspectiveCamera(30, 1, 0.5, 80);

  const commun = { uFront: { value: H + 1 }, uTrait: { value: 0 } };
  const fini = { uFront: { value: -1 }, uTrait: { value: 0 } };
  const mFut = pierre(commun, true),
    mBloc = pierre(commun, false),
    mLoin = pierre(fini, true),
    mLoinBloc = pierre(fini, false);

  const monument = new THREE.Group(),
    reflet = new THREE.Group();
  reflet.scale.y = -1;
  const pieces = [];
  const ajouter = (geos, mat) => {
    const deux = [monument, reflet].map((g) => {
      const p = new THREE.Group();
      for (const [geo, m] of geos) p.add(new THREE.Mesh(geo, m || mat));
      g.add(p);
      return p;
    });
    pieces.push(deux);
  };
  for (let i = 0; i < TAMBOURS; i++) ajouter([[geoFut(i * HT, (i + 1) * HT, 26), mFut]]);
  const echine = geoEchine(),
    tailloir = geoTailloir();
  ajouter([[echine, mBloc], [tailloir, mBloc]]);
  scene.add(monument, reflet);

  // la colonnade du fond : une seule géométrie, plusieurs places
  const places = [];
  for (const [z, n] of [[-7, 7], [-13, 9]]) for (let i = 0; i < n; i++) places.push([(i - (n - 1) / 2) * 4.3 + (z === -7 ? 2.15 : 0), z]);
  const futEntier = geoFut(0, H, 24, NB * 10);
  const loin = new THREE.Group(),
    loinReflet = new THREE.Group();
  loinReflet.scale.y = -1;
  const mat4 = new THREE.Matrix4();
  for (const g of [loin, loinReflet]) {
    for (const [geo, m] of [[futEntier, mLoin], [echine, mLoinBloc], [tailloir, mLoinBloc]]) {
      const im = new THREE.InstancedMesh(geo, m, places.length);
      places.forEach(([x, z], i) => im.setMatrixAt(i, mat4.makeTranslation(x, 0, z)));
      im.frustumCulled = false;
      g.add(im);
    }
  }
  const linteau = new THREE.Mesh(new THREE.BoxGeometry(110, 1.1, 1.3).translate(0, H + 0.63 + 0.55, -7), mLoinBloc);
  loin.add(linteau);
  scene.add(loin, loinReflet);

  const uT = { uMonte: { value: 0 }, uPose: { value: 0 }, uForce: { value: 0 }, uDpr: { value: 1 }, uFront: { value: 99 } };
  const mTrait = (plein) => new THREE.ShaderMaterial({ ...TRAIT, uniforms: { ...uT, uPlein: { value: plein } }, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const flanc = geoFut(0, H, 40, NB * 12);
  flanc.setDrawRange(0, 40 * NB * 12 * 6); // sans les disques
  const trait = new THREE.Group();
  for (const [g, p] of [[flanc, 0], [echine, 1], [tailloir, 1]]) {
    const m = new THREE.Mesh(g, mTrait(p));
    m.renderOrder = 3;
    trait.add(m);
  }
  scene.add(trait);

  const uS = { uEpure: { value: 0 }, uPoids: { value: 0 }, uJour: { value: 0 }, uDpr: { value: 1 }, uTraits: { value: 1 }, uNuit: { value: new THREE.Color(NUIT) }, uOeil: { value: oeil.position } };
  const sol = new THREE.Mesh(new THREE.PlaneGeometry(120, 80).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ ...SOL, uniforms: uS, transparent: true, depthWrite: false }));
  sol.renderOrder = 1;
  scene.add(sol);

  const ciel = new THREE.HemisphereLight('#aab4e0', '#4a4a72', 0.75),
    cle = new THREE.DirectionalLight('#fff6f4', 1.5),
    bleu = new THREE.DirectionalLight('#4d86d6', 3.2),
    rose = new THREE.DirectionalLight('#e8527e', 2.6);
  bleu.position.set(-7, 4, -1.5);
  rose.position.set(7, 3, -2.4);
  scene.add(ciel, cle, bleu, rose);

  let vivant = true, vu = false, t = -1, but = -1, demande = 0, sx = 0, sy = 0, bx = 0, by = 0, large = true, neuf = true;
  const a = new THREE.Vector3(), b = new THREE.Vector3(), vise = new THREE.Vector3();

  function cadrer(monte) {
    const l = hote.clientWidth, h = hote.clientHeight;
    oeil.setViewOffset(l, h, large ? -l * 0.2 : 0, h * (monte + (large ? 0 : 0.185)), l, h);
  }
  function poser() {
    // l'œil
    let i = 0;
    while (i < VUES.length - 2 && t > VUES[i + 1][0]) i++;
    const [t0, p0, v0] = VUES[i],
      [t1, p1, v1] = VUES[i + 1],
      k = doux((t - t0) / (t1 - t0));
    oeil.position.lerpVectors(a.fromArray(p0), b.fromArray(p1), k);
    vise.lerpVectors(a.fromArray(v0), b.fromArray(v1), k);
    // sur un écran étroit, on recule pour garder la colonne entière et on la remonte au-dessus du texte
    if (!large) { oeil.position.sub(vise).multiplyScalar(1.4).add(vise); }
    // comme une chambre d'architecte : l'œil reste droit et c'est le cadre qui monte, les colonnes ne penchent pas
    const droit = doux((t - 0.7) / 0.9);
    a.set(vise.x, vise.y + (oeil.position.y - vise.y) * droit, vise.z);
    oeil.lookAt(a);
    b.copy(vise).sub(oeil.position);
    oeil.getWorldDirection(a);
    const prof = b.dot(a), haut = b.y - a.y * prof;
    cadrer((haut / (Math.sqrt(Math.max(1e-4, 1 - a.y * a.y)) * prof * Math.tan(oeil.fov * Math.PI / 360))) * -0.5);
    // les quatre gestes
    uS.uEpure.value = borne((t + 0.45) / 1.15);
    const monte = doux((t - 0.95) / 0.85);
    uT.uMonte.value = monte * (H + 0.75);
    uT.uForce.value = t > 0.93 ? 1 : 0;
    const u = borne((t - 1.98) / 0.92) * (TAMBOURS + 1.9);
    let pose = 0;
    pieces.forEach((deux, n) => {
      const q = borne((u - n) / 1.9),
        dy = Math.pow(1 - q, 2.4) * 7.5;
      if (q > 0.985) pose = n + 1;
      for (const g of deux) { g.visible = q > 0.001; g.position.y = dy; }
    });
    uT.uPose.value = pose >= TAMBOURS + 1 ? 99 : pose * HT;
    uS.uPoids.value = borne(u / 2);
    const ciseau = doux((t - 2.98) / 0.72);
    commun.uFront.value = H + 0.3 - ciseau * (H + 0.95);
    commun.uTrait.value = ciseau > 0.002 && ciseau < 0.995 ? 1 : 0;
    const jour = doux((t - 3.45) / 0.5);
    uS.uJour.value = jour;
    uS.uTraits.value = 0.9 - 0.62 * borne(t - 2);
    loin.visible = loinReflet.visible = jour > 0.001;
    scene.fog.near = 26 - 5 * jour;
    scene.fog.far = 40 - 1 * jour;
    cle.intensity = 1.35 + 1.0 * jour;
    cle.position.set(-2.5 + sx * 5 + jour * 1.5, 6.5 - sy * 2, 7);
    bleu.intensity = 3 - jour * 0.9;
    rose.intensity = 2.3 - jour * 0.5;
  }
  const dessiner = () => { poser(); r.render(scene, oeil); };
  const image = () => {
    demande = 0;
    if (!vivant || !vu) return;
    but = avancee();
    t = suivre && !neuf ? t + (but - t) * 0.11 : but;
    neuf = false;
    sx += (bx - sx) * 0.06;
    sy += (by - sy) * 0.06;
    dessiner();
    if (Math.abs(but - t) > 0.0006 || Math.abs(bx - sx) + Math.abs(by - sy) > 0.002) demander();
  };
  const demander = () => { if (!demande && vu && vivant) demande = requestAnimationFrame(image); };
  const tailler = () => {
    const l = hote.clientWidth, h = hote.clientHeight;
    if (!l || !h) return;
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    r.setPixelRatio(ratio);
    r.setSize(l, h, false);
    uT.uDpr.value = uS.uDpr.value = ratio;
    large = l >= 1024;
    oeil.aspect = l / h;
    oeil.fov = 30;
    neuf = true;
    if (vu) dessiner();
  };
  const bouger = (e) => {
    if (e.pointerType === 'touch') return;
    bx = (e.clientX / window.innerWidth) * 2 - 1;
    by = (e.clientY / window.innerHeight) * 2 - 1;
    demander();
  };
  const perdu = (e) => { e.preventDefault(); detruire(); surPerte(); };
  const vigie = new IntersectionObserver(([e]) => { vu = e.isIntersecting; if (vu) { neuf = true; demander(); } });
  const regle = new ResizeObserver(tailler);
  function detruire() {
    if (!vivant) return;
    vivant = false;
    cancelAnimationFrame(demande);
    vigie.disconnect();
    regle.disconnect();
    window.removeEventListener('scroll', demander);
    window.removeEventListener('pointermove', bouger);
    toile.removeEventListener('webglcontextlost', perdu);
    scene.traverse((o) => { o.geometry?.dispose(); if (o.material) o.material.dispose(); if (o.isInstancedMesh) o.dispose(); });
    r.dispose();
    r.forceContextLoss();
    toile.remove();
  }
  tailler();
  t = avancee();
  poser();
  for (const g of [...pieces.flat(), loin, loinReflet]) g.visible = true; // tout préparer maintenant, pas au milieu du défilement
  await r.compileAsync(scene, oeil);
  if (!vivant) return { detruire };
  hote.appendChild(toile);
  toile.addEventListener('webglcontextlost', perdu);
  vigie.observe(hote);
  regle.observe(hote);
  window.addEventListener('scroll', demander, { passive: true });
  if (suivre) window.addEventListener('pointermove', bouger, { passive: true });
  dessiner();
  return { detruire };
}
