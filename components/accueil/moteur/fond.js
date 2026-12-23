// Le même ciel pour les deux mondes : bleu nuit à gauche, blanc clair à droite. Une seule valeur (bascule) fait passer le front de nuages.
import * as THREE from 'three';
import brumeUrl from '../donnees/brume.webp';
import etoilesUrl from '../donnees/etoiles.webp';
import nuagesUrl from '../donnees/nuages.webp';
const tex = async (url) => {
  const b = await createImageBitmap(await (await fetch(url)).blob(), { colorSpaceConversion: 'none' });
  const t = new THREE.Texture(b);
  t.flipY = false;
  t.colorSpace = THREE.NoColorSpace;
  t.minFilter = THREE.LinearFilter;
  t.generateMipmaps = false;
  t.needsUpdate = true;
  return t;
};

export const BRUIT = /* glsl */ `
float h2(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
vec2 g2(vec2 p){ float a=6.2831853*h2(p); return vec2(cos(a),sin(a)); }
float gn(vec2 p){ vec2 i=floor(p), f=fract(p), u=f*f*f*(f*(f*6.-15.)+10.); return mix(mix(dot(g2(i),f),dot(g2(i+vec2(1,0)),f-vec2(1,0)),u.x),mix(dot(g2(i+vec2(0,1)),f-vec2(0,1)),dot(g2(i+vec2(1,1)),f-vec2(1,1)),u.x),u.y); }
float nue(vec2 p){ float s=0.,a=.5; mat2 m=mat2(1.62,1.18,-1.18,1.62); for(int i=0;i<6;i++){ s+=a*gn(p); p=m*p+3.7; a*=.52; } return s; }
float fbm(vec2 p){ float s=0.,a=.5; mat2 m=mat2(1.6,1.2,-1.2,1.6); for(int i=0;i<5;i++){ s+=a*vn(p); p=m*p; a*=.5; } return s; }`;
// passage d'un monde à l'autre : un front de nuage, de droite à gauche. 0 = nuit, 1 = jour.
// L'écran scindé de l'arrivée ajoute 2 (paysage) ou 4 (portrait) à la valeur : le front devient une lame nette, en biais (BIAIS, bascule.js).
export const NUEE =
  BRUIT +
  /* glsl */ `
float nuee(vec2 e){ if(bascule>1.5){ float b=bascule-2., s=e.x-(e.y-.5)*.13; if(b>1.5){ b-=2.; s=1.-e.y+(e.x-.5)*.06; } return smoothstep(-.0007,.0007,s-mix(1.55,-.55,b)); } if(bascule<=0.) return 0.; if(bascule>=1.) return 1.; float b=fbm(vec2(e.x*2.2,e.y*2.6)+temps*.03)-.5; return smoothstep(-.16,.16,e.x+b*.7-mix(1.55,-.55,bascule)); }`;

// nuages calculés en volume (reconstruction/nuages.py) : x = lumière, y = creux, z = opacité. Une lente ondulation les garde vivants.
export const NACRE = /* glsl */ `
vec4 nuage(sampler2D t, vec2 q, float rang, float temps){ vec2 o=vec2(vn(q*vec2(3.1,2.6)+vec2(temps*.030,3.)),vn(q*vec2(3.1,2.6)+vec2(9.,temps*.026)))-.5; vec2 f=vec2(vn(q*9.+temps*.05),vn(q*9.+40.-temps*.045))-.5;
  vec2 e=(q-.5)*.94+.5+o*.022+f*.0035; e=clamp(e,vec2(.0012,.0025),vec2(.9988,.9975)); vec2 r=vec2(e.x/3.,(e.y+rang)*.5); return vec4(texture2D(t,r).r,texture2D(t,r+vec2(1./3.,0.)).r,texture2D(t,r+vec2(2./3.,0.)).r,1.); }
// la nacre : blanc au plus clair, bleu très pâle dans l'ombre, et un souffle de rose et de vert d'eau selon l'épaisseur
vec3 nacre(vec4 k, vec2 q, float plus){ float l=smoothstep(.12,.86,k.x+plus); vec3 c=mix(vec3(.760,.832,.955),vec3(1.),l); c*=mix(.955,1.01,k.y); vec3 iris=cos(6.2831*(k.x*1.35+k.y*.55+q.x*.7-q.y*.35+vec3(.02,.36,.68))); return min(c+iris*vec3(.014,.012,.012)*(1.-.45*l)*k.z,1.); }`;

export async function creerFond() {
  const [b, e, n] = await Promise.all([tex(brumeUrl.src), tex(etoilesUrl.src), tex(nuagesUrl.src)]);
  const u = {
    tB: { value: b },
    tE: { value: e },
    serre: { value: 1 },
    vif: { value: 1.1 },
    tN: { value: n },
    temps: { value: 0 },
    souffle: { value: 0 },
    bascule: { value: 0 },
    ecran: { value: new THREE.Vector2(1, 1) },
    repere: { value: new THREE.Vector4(1, 1, 0, 0) },
    decal: { value: new THREE.Vector2() },
    portrait: { value: 0 },
    suite: { value: 0 },
    voyage: { value: 0 },
  };
  const m = new THREE.ShaderMaterial({
    uniforms: u,
    depthTest: false,
    depthWrite: false,
    vertexShader: `void main(){ gl_Position=vec4(position.xy,1.,1.); }`,
    fragmentShader: /* glsl */ `
precision highp float; uniform sampler2D tB,tE,tN; uniform float temps,souffle,bascule,portrait,suite,voyage,serre,vif; uniform vec2 ecran,decal; uniform vec4 repere;
${NUEE}
${NACRE}
vec3 brume(vec2 q){ vec3 a=texture2D(tB,vec2(q.x,clamp(q.y,.004,.996)*.5)).rgb, b=texture2D(tB,vec2(q.x,.5+clamp(q.y,.004,.996)*.5)).rgb; vec3 c=mix(a,b,souffle); return c*c; }
float grille(vec2 q, float t, float seuil, float r){ vec2 i=floor(q), f=fract(q)-.5; float h=h2(i+7.3); if(h<seuil) return 0.; vec2 o=vec2(h2(i+1.7),h2(i+9.1))-.5; float d=length(f-o*.7); return (1.-smoothstep(0.,r,d))*(.55+.45*sin(t*(.5+h2(i)*1.2)+h*40.)); }
void main(){
  vec2 e=gl_FragCoord.xy/ecran; vec2 px=vec2(gl_FragCoord.x,ecran.y-gl_FragCoord.y);
  vec2 q=(px*repere.x+repere.zw)/vec2(1916.,1080.);        // repère de l'image d'origine
  vec2 loin=q+decal*.5, pres=q+decal*1.1;
  float m=nuee(e); vec3 nuit=vec3(0.), jour=vec3(1.);
  // brume de nuit : inchangée
  vec2 w=vec2(q.x*1.774,q.y); w=mat2(.86,.50,-.50,.86)*w; vec2 p=w*vec2(1.25,2.3)+decal*1.6+vec2(temps*.010,-temps*.003);
  float lieu=(1.-smoothstep(.0,.62,q.x+.25*(q.y-.4)))*.9+smoothstep(.74,1.05,q.x)*.35;
  if(m<1.){ vec2 g=vec2(nue(p*.8+vec2(1.7,temps*.008)),nue(p*.8+vec2(8.3,2.8))); float n=.5+nue(p+g*.85), nu=smoothstep(.40,.82,n); vec3 b=brume(loin); vec3 s=texture2D(tE,vec2(loin.x/.62,loin.y)).rgb; if(loin.x>.62) s=vec3(0.);
    nuit=b+s*s*(1.+.25*sin(temps*.7+q.x*60.)); nuit+=vec3(.010,.030,.085)*nu*lieu*(.55+.45*souffle);
    float t=grille(pres*vec2(1.774,1.)*46.,temps,.965,.09); nuit+=vec3(.30,.45,.75)*t*.55*lieu; nuit=max(nuit,0.)*vif;
    if(suite>0.){ float n2=.5+nue(p*1.1+vec2(4.1,temps*.006)), d=length((q-vec2(1.02,.42))*vec2(1.5,1.)); nuit*=1.-.35*suite; nuit+=suite*(vec3(.150,.006,.046)*exp(-d*d*4.5)*smoothstep(.15,.85,n2)*1.5+vec3(.006,.020,.060)*exp(-pow(length((q-vec2(.12,.35))*vec2(1.3,1.)),2.)*4.)*smoothstep(.2,.8,n2)); } }
  if(m>0.){ // le même lieu en blanc : le ciel garde la clarté de la brume bleue, les nuages suivent sa diagonale
    vec3 b=brume(loin); float br=dot(b,vec3(.2,.5,1.));
    vec3 ciel=mix(vec3(.900,.928,.978),vec3(.945,.955,.985),smoothstep(-.1,1.05,q.x*.8+q.y*.28)); ciel=mix(ciel,vec3(.835,.895,.980),clamp(br*1.1,0.,.6)); ciel=mix(ciel,vec3(.965,.935,.965),smoothstep(.80,1.2,q.x+.22*(q.y-.5))*.5);
    vec4 k; if(voyage<=0.) k=nuage(tN,1.-abs(1.-abs((q+decal*.75)*vec2(1.,serre))),0.,temps); else { // on avance dans le ciel : deux profondeurs du même nuage se relaient sans couture
      float va=voyage+.5, a=fract(va), b=fract(voyage), na=floor(va), nb=floor(voyage)+.5, wa=1.-abs(a*2.-1.); vec2 d=(q+decal*.75)*vec2(1.,serre)-.5; float za=na<.5?exp((a-.5)*.75):1.28*exp(a*.75), zb=1.28*exp(b*.75);
      vec2 da=vec2(na*.5<.5||na>1.5?d.x:-d.x,d.y), db=vec2(-d.x,d.y); vec2 oa=na<.5?vec2(0.):(vec2(h2(vec2(na,3.)),h2(vec2(na,8.)))-.5)*.18, ob=(vec2(h2(vec2(nb,5.)),h2(vec2(nb,2.)))-.5)*.18; vec2 ea,eb; ea=1.-abs(1.-(.5+oa+da/za)); eb=1.-abs(1.-(.5+ob+db/zb)); ea=abs(ea); eb=abs(eb);
      k=mix(nuage(tN,eb,0.,temps),nuage(tN,ea,0.,temps),smoothstep(0.,1.,wa)); }
    jour=mix(ciel,nacre(k,q,.0),k.z*.97); }
  vec3 c=mix(nuit,jour,m); float d=h2(gl_FragCoord.xy+fract(temps))-.5; gl_FragColor=vec4(c+d/200.,1.); }`,
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const mesh = new THREE.Mesh(g, m);
  mesh.frustumCulled = false;
  mesh.renderOrder = -1;
  return { mesh, u };
}
// poussières qui flottent devant et derrière la statue : vraie profondeur, donc vraie parallaxe
export function creerPoussieres(n) {
  const p = new Float32Array(n * 3),
    a = new Float32Array(n * 2);
  let s = 7;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < n; i++) {
    const z = 0.55 + r() * 1.5;
    p[i * 3] = (r() - 0.62) * 0.72 * z;
    p[i * 3 + 1] = (r() - 0.5) * 0.4 * z;
    p[i * 3 + 2] = -z;
    a[i * 2] = 0.5 + r() * r() * 2.2;
    a[i * 2 + 1] = r() * 6.28;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  g.setAttribute('a', new THREE.BufferAttribute(a, 2));
  const u = {
    temps: { value: 0 },
    bascule: { value: 0 },
    ecran: { value: new THREE.Vector2(1, 1) },
    taille: { value: 1 },
    vif: { value: 1.1 },
  };
  const m = new THREE.ShaderMaterial({
    uniforms: u,
    transparent: true,
    depthWrite: false,
    vertexShader: `attribute vec2 a; varying float k; uniform float temps,taille; void main(){ vec3 q=position; q.x+=sin(temps*.11+a.y)*.012; q.y+=sin(temps*.09+a.y*2.)*.010; vec4 v=modelViewMatrix*vec4(q,1.); gl_Position=projectionMatrix*v; gl_PointSize=(1.2+a.x*1.5)*taille/max(-v.z,.3); k=(.25+.75*pow(.5+.5*sin(temps*.6+a.y*3.),2.)); }`,
    fragmentShader: `precision highp float; varying float k; uniform float bascule,temps,vif; uniform vec2 ecran;\n${NUEE}\nvoid main(){ float d=length(gl_PointCoord-.5)*2.; float a=(1.-smoothstep(0.,1.,d)); a*=a; float m=nuee(gl_FragCoord.xy/ecran); gl_FragColor=vec4(mix(vec3(.62,.76,1.),vec3(1.),m),a*k*mix(.42*vif,.85,m)); }`,
  });
  const pts = new THREE.Points(g, m);
  pts.frustumCulled = false;
  pts.renderOrder = 3;
  return { mesh: pts, u };
}

// La lumière en suspension du côté clair : de fins grains semés dans toute la profondeur du ciel. Nets à la distance du regard, ils se défont en disques très pâles
// devant et derrière, comme dans un objectif. Rien n'est une image : taille, flou et éclat se calculent pour chaque grain.
export function creerGrains(n) {
  let s = 11;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647,
    p = new Float32Array(n * 3),
    a = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) {
    const z = 0.28 + Math.pow(r(), 1.15) * 6.2,
      e = Math.min(1.5, 0.38 * z + 0.25);
    p.set([0.12 + (r() - 0.5) * 2 * e, -0.1 - z * 0.05 + (r() - 0.5) * 1.25 * e, -z], i * 3);
    a.set([Math.pow(r(), 3.2), r() * 6.283, r(), r()], i * 4);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  g.setAttribute('a', new THREE.BufferAttribute(a, 4));
  const u = { temps: { value: 0 }, bascule: { value: 0 }, ecran: { value: new THREE.Vector2(1, 1) }, taille: { value: 1 } };
  const m = new THREE.ShaderMaterial({
    uniforms: u,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    vertexShader: `attribute vec4 a; uniform float temps,taille; varying float k,flou,t; varying vec3 c; void main(){ vec3 q=position; q.x+=sin(temps*.10+a.y)*.014; q.y+=sin(temps*.08+a.y*2.3)*.012+mod(temps*.0016*(.4+a.z),.02); vec4 v=modelViewMatrix*vec4(q,1.); gl_Position=projectionMatrix*v; float d=max(-v.z,.05);
      float coc=d<.6?(1./d-1./.6)*11.:max(0.,d-1.6)*.55; float net=(1.15+3.6*a.x)*pow(.8/max(d,.3),.35); float l=min(net+coc,30.); gl_PointSize=(l*2.1+2.)*taille; flou=smoothstep(.5,7.,coc); t=1./(l*2.1+2.);
      float vie=.30+.70*pow(.5+.5*sin(temps*(.35+a.z*.6)+a.y*3.),3.); k=mix(vie*(.62+.38*a.x),.34+.16*a.z,flou)*smoothstep(.10,.26,d)*(1.-smoothstep(3.2,5.5,d)); c=a.w<.46?vec3(1.):a.w<.84?vec3(.40,.57,.92):vec3(.70,.56,.90); c=mix(c,vec3(1.),smoothstep(.3,.8,flou)); }`,
    fragmentShader: `precision highp float; varying float k,flou,t; varying vec3 c; uniform float bascule,temps; uniform vec2 ecran;\n${NUEE}\nvoid main(){ float d=length(gl_PointCoord-.5)*2.; float grain=exp(-d*d*9.)+.20*exp(-d*d*2.4)*(1.-smoothstep(.75,1.,d)); float voile=exp(-d*d*3.2)*(1.-smoothstep(.6,1.,d)); float a=mix(grain,voile,flou); gl_FragColor=vec4(c,a*k*nuee(gl_FragCoord.xy/ecran)); }`,
  });
  const mesh = new THREE.Points(g, m);
  mesh.frustumCulled = false;
  mesh.renderOrder = 41;
  return { mesh, u };
}
// La brume de devant : elle passe sur le pied du logiciel, qui sort ainsi du nuage au lieu d'être collé dessus.
export function creerVoile(tN) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const u = {
    tN: { value: tN },
    temps: { value: 0 },
    bascule: { value: 0 },
    ecran: { value: new THREE.Vector2(1, 1) },
    repere: { value: new THREE.Vector4(1, 1, 0, 0) },
    decal: { value: new THREE.Vector2() },
    monte: { value: 0 },
  };
  const m = new THREE.ShaderMaterial({
    uniforms: u,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    vertexShader: 'void main(){ gl_Position=vec4(position.xy,0.,1.); }',
    fragmentShader: `precision highp float; uniform sampler2D tN; uniform float temps,bascule,monte; uniform vec2 ecran,decal; uniform vec4 repere;\n${NUEE}\n${NACRE}\nvoid main(){ float m=nuee(gl_FragCoord.xy/ecran); if(m<=0.) discard; vec2 q=(vec2(gl_FragCoord.x,ecran.y-gl_FragCoord.y)*repere.x+repere.zw)/vec2(1916.,1080.)+decal*2.2; q.y+=monte; vec4 k=nuage(tN,q,1.,temps*1.3); if(q.y>.80){ vec4 k2=nuage(tN,vec2(.95-q.x*.8,.42+(q.y-.80)*.62),1.,temps); k=vec4(mix(k.xy,k2.xy,smoothstep(.80,1.,q.y)*step(1.0001,ecran.y/ecran.x)),k.zw); } gl_FragColor=vec4(nacre(k,q,.04),k.z*.96*m); }`,
  });
  const mesh = new THREE.Mesh(g, m);
  mesh.frustumCulled = false;
  mesh.renderOrder = 40;
  return { mesh, u };
}
