// La statue : un vrai maillage (profondeur retrouvée par stéréo multi-vues), éclairé en temps réel.
// Au repos, l'éclairage recalculé vaut l'éclairage d'origine : l'image rendue est l'image d'origine.
import * as THREE from 'three';
import { NUEE } from './fond';
import couleurUrl from '../donnees/couleur.webp';
import normaleUrl from '../donnees/normale.webp';
import lumiereUrl from '../donnees/lumiere.webp';
import visUrl from '../donnees/visibilites.webp';
import profondeurUrl from '../donnees/profondeur.webp';
import bC from '../donnees/buste-couleur.webp';
import bN from '../donnees/buste-normale.webp';
import bL from '../donnees/buste-lumiere.webp';
import bP from '../donnees/buste-profondeur.webp';
import B from '../donnees/buste-mesures.json';
import MT from '../donnees/mesures.json';
// deux maillages de la même statue, dans le même espace : le visage de près (image validée) et le buste entier (image de fin du film d'origine)
const TETE = { M: MT, c: couleurUrl.src, n: normaleUrl.src, l: lumiereUrl.src, p: profondeurUrl.src, v: visUrl.src };
export const BUSTE = { M: B, c: bC.src, n: bN.src, l: bL.src, p: bP.src, v: visUrl.src };

const image = async (url, donnees) => {
  const b = await (await fetch(url)).blob();
  return createImageBitmap(b, donnees ? { premultiplyAlpha: 'none', colorSpaceConversion: 'none' } : { premultiplyAlpha: 'none' });
};
const texture = (img, mip) => {
  const t = new THREE.Texture(img);
  t.colorSpace = THREE.NoColorSpace;
  t.flipY = false;
  t.premultiplyAlpha = false;
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  t.minFilter = mip ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter;
  t.generateMipmaps = !!mip;
  if (mip) t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
};

export const MESURES = MT;
export const couleurs = (M) => ({
  bleu: new THREE.Vector3(...M.col[0]),
  rose: new THREE.Vector3(...M.col[1]),
  dBleu: new THREE.Vector3(...M.d[0]),
  dRose: new THREE.Vector3(...M.d[1]),
});

export async function creerStatue(leger, jeu = TETE) {
  const M = jeu.M,
    COULEURS = couleurs(M);
  const [c, n, l, p, vi] = await Promise.all([image(jeu.c), image(jeu.n, 1), image(jeu.l, 1), image(jeu.p, 1), image(jeu.v, 1)]);
  const w = p.width,
    h = p.height,
    k = document.createElement('canvas');
  k.width = w;
  k.height = h;
  const x = k.getContext('2d', { willReadFrequently: true, colorSpace: 'srgb' });
  x.drawImage(p, 0, 0);
  const d = x.getImageData(0, 0, w, h).data;
  const pas = leger ? 3 : 2,
    nx = Math.floor((w - 1) / pas) + 1,
    ny = Math.floor((h - 1) / pas) + 1;
  const pos = new Float32Array(nx * ny * 3),
    uv = new Float32Array(nx * ny * 2);
  const prof = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) prof[i] = M.zmin + ((d[i * 4] * 256 + d[i * 4 + 1]) / 65535) * (M.zmax - M.zmin);
  for (let j = 0, o = 0; j < ny; j++)
    for (let i = 0; i < nx; i++, o++) {
      const a = Math.min(i * pas, w - 1),
        b = Math.min(j * pas, h - 1),
        z = prof[b * w + a];
      const u = (a + 0.5) / w,
        v = (b + 0.5) / h;
      const px = M.x0 + u * M.l - 958,
        py = (M.y0 ?? 0) + v * M.h - 540;
      pos[o * 3] = (px / M.f) * z;
      pos[o * 3 + 1] = (-py / M.f) * z;
      pos[o * 3 + 2] = -z;
      uv[o * 2] = u;
      uv[o * 2 + 1] = v;
    }
  const idx = new Uint32Array((nx - 1) * (ny - 1) * 6);
  let q = 0;
  for (let j = 0; j < ny - 1; j++)
    for (let i = 0; i < nx - 1; i++) {
      const a = j * nx + i,
        b = a + 1,
        e = a + nx,
        f = e + 1;
      idx[q++] = a;
      idx[q++] = e;
      idx[q++] = b;
      idx[q++] = b;
      idx[q++] = e;
      idx[q++] = f;
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  const u = {
    tC: { value: texture(c, 1) },
    tN: { value: texture(n, 1) },
    tL: { value: texture(l) },
    tV: { value: texture(vi) },
    d0: { value: new THREE.Matrix3().set(...M.d[0], ...M.d[1], 0, 0, 0).transpose() },
    dA: { value: COULEURS.dBleu.clone() },
    dB: { value: COULEURS.dRose.clone() },
    cA: { value: COULEURS.bleu.clone() },
    cB: { value: COULEURS.rose.clone() },
    cA0: { value: COULEURS.bleu.clone() },
    cB0: { value: COULEURS.rose.clone() },
    dA0: { value: COULEURS.dBleu.clone() },
    dB0: { value: COULEURS.dRose.clone() },
    sh0: { value: new THREE.Vector3(...M.sh0) },
    sh1: { value: new THREE.Matrix3().set(...M.sh1.flat()) },
    bouge: { value: 0 },
    relief: { value: 0 },
    present: { value: 1 },
    foyer: { value: new THREE.Vector4(0.5, 0.5, 0.2, 0) },
    ambiance: { value: 1 },
    pied: { value: 0 },
    comP: { value: [0, 1, 2].map(() => new THREE.Vector3()) },
    comC: { value: [0, 1, 2].map(() => new THREE.Vector3()) },
    comete: { value: 0 },
    fondu: { value: 0 },
    bas: { value: 0 },
    bascule: { value: 0 },
    temps: { value: 0 },
    vue: { value: new THREE.Vector3() },
    ecran: { value: new THREE.Vector2(1, 1) },
    cadre: { value: new THREE.Vector4(M.x0, M.l, M.h, M.f) },
    bruit: { value: 0 },
  };
  const m = new THREE.ShaderMaterial({
    uniforms: u,
    transparent: true,
    depthWrite: true,
    side: THREE.DoubleSide,
    vertexShader: `varying vec2 v; varying vec3 p; void main(){ v=uv; p=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: /* glsl */ `
precision highp float; varying vec2 v; varying vec3 p;
uniform sampler2D tC,tN,tL,tV; uniform vec3 dA,dB,cA,cB,dA0,dB0,cA0,cB0,sh0,vue; uniform mat3 sh1; uniform vec4 cadre; uniform vec2 ecran; uniform float bouge,relief,fondu,bas,bascule,temps,present,ambiance,pied,comete; uniform vec4 foyer; uniform vec3 comP[3],comC[3];
float doux(float x){ return log(1.+exp(x*14.))/14.; }
float hasard(vec2 q){ return fract(52.9829189*fract(dot(q,vec2(.06711056,.00583715)))); }
// ombres douces calculées d'avance (reconstruction/visi.py) pour quatre positions des lampes, fondues l'une dans l'autre
vec2 visible(float k){ vec2 s=texture2D(tL,v).rg; if(k>.5){ float c=(k-1.+clamp(v.x,.001,.999))*.25, y=clamp(v.y,.002,.998)*.5; s=vec2(texture2D(tV,vec2(c,y)).r,texture2D(tV,vec2(c,y+.5)).r); } return s; }
vec3 lampes(vec3 n, vec3 a, vec3 b, vec3 ca, vec3 cb, vec2 vis, float occ, float or){ vec3 am=max(sh0+sh1*n,0.); float x=doux(dot(n,a)), y=doux(dot(n,b)); x=mix(x,.55*x+.3*(.5+.5*dot(n,a)),or); y=mix(y,.55*y+.3*(.5+.5*dot(n,b)),or); return (am+x*vis.x*ca+y*vis.y*cb)*occ; }
//NUEE
void main(){
  vec4 c=texture2D(tC,v); float a=c.a; if(a<.004) discard;
  // netteté : l'image de départ fait 1 080 points de haut ; agrandie sur un grand écran, le détail du marbre est rendu plus franc
  { vec2 q=1./vec2(textureSize(tC,0)); vec4 g=texture2D(tC,v-vec2(q.x,0.)), d=texture2D(tC,v+vec2(q.x,0.)), h=texture2D(tC,v-vec2(0.,q.y)), b=texture2D(tC,v+vec2(0.,q.y));
    float dedans=min(min(g.a,d.a),min(h.a,b.a))*a; vec3 fin=c.rgb*4.-g.rgb-d.rgb-h.rgb-b.rgb; c.rgb=clamp(c.rgb+clamp(fin*NETTETE*dedans,-.09,.09),0.,1.); }
  vec3 I=pow(c.rgb,vec3(2.2)); vec4 nn=texture2D(tN,v); vec3 n=vec3(nn.xy*2.-1.,0.); n.z=-sqrt(max(1.-dot(n.xy,n.xy),.0004)); vec4 L=texture2D(tL,v); float or=step(.5,nn.b); float occ=L.b;
  vec3 E0=lampes(n,dA0,dB0,cA0,cB0,L.rg,occ,or); vec2 vis=L.rg;
  if(bouge>.001){ float k=min(bouge*4.,3.9999), e=floor(k); vis=mix(visible(e),visible(e+1.),k-e); }
  vec3 E1=lampes(n,dA,dB,cA,cB,vis,occ,or);
  float l0=dot(E0,vec3(.34,.33,.33)), l1=dot(E1,vec3(.34,.33,.33)), li=dot(I,vec3(.34,.33,.33));
  // marbre débarrassé de sa lumière, puis rééclairé ; le reste (veines, reflets) suit l'intensité
  float al=clamp(li/(l0+.0025),0.,1.5); vec3 teinte=mix(vec3(al),I/(max(E0,vec3(.004))+.01),or*0.); if(or>.5) teinte=al*vec3(1.35,.95,.42)*1.1;
  vec3 r=I-teinte*E0; vec3 o=max(teinte*E1+r*min(1.,(l1+.001)/(l0+.001)),0.);
  // reflets : seulement ce qui change par rapport au repos
  vec3 oeil=normalize(vec3(p.x-vue.x,-(p.y-vue.y),-(p.z-vue.z))); vec3 oeil0=normalize(vec3(p.x,-p.y,-p.z)); float ex=mix(38.,26.,or), f=mix(.10,.55,or)*al;
  vec3 s1=pow(max(dot(n,normalize(dA-oeil)),0.),ex)*vis.x*cA+pow(max(dot(n,normalize(dB-oeil)),0.),ex)*vis.y*cB, s0=pow(max(dot(n,normalize(dA0-oeil0)),0.),ex)*L.r*cA0+pow(max(dot(n,normalize(dB0-oeil0)),0.),ex)*L.g*cB0;
  o=max(o+(s1-s0)*f*occ*(or>.5?vec3(1.5,1.05,.5):vec3(1.)),o*.55);
  // les comètes du cadran : trois petites lampes qui passent, chacune dépose sa couleur puis s'en va
  if(comete>0.){ for(int i=0;i<3;i++){ vec3 l=comP[i]-p; l=vec3(l.x,-l.y,-l.z); float d2=dot(l,l); l/=sqrt(d2); float k=max(dot(n,l)*.86+.14,0.)/(1.+d2*70.)*smoothstep(.9,.1,d2); float br=pow(max(dot(n,normalize(l-oeil)),0.),ex)*f; o+=comete*comC[i]*(al*k*.85+br*k*1.5)*occ*mix(1.,.2,smoothstep(.05,.6,n.y))*(or>.5?vec3(1.5,1.05,.5):vec3(1.)); } }
  if(relief>0.){ vec3 g=vec3(.62)*(.07+.95*max(dot(n,normalize(vec3(-.55,-.55,-.62))),0.)+.22*max(dot(n,normalize(vec3(.8,-.1,-.5))),0.)); o=mix(o,g,relief); }
  // la lumière se resserre sur un détail (la main sur le cœur), et le pied du buste se perd dans la nuit
  { vec2 k=(v-foyer.xy)*vec2(cadre.y/cadre.z,1.)/foyer.z; o*=mix(1.,.30+1.0*exp(-dot(k,k)),foyer.w)*ambiance; if(pied>0.) o*=mix(1.,1.-smoothstep(.62,.95,v.y)*.7,pied); }
  o=pow(o,vec3(1./2.2));
  a*=mix(1.,smoothstep(0.,.035,v.y),fondu)*mix(1.,(1.-smoothstep(.955,1.,v.y)),fondu)*mix(1.,(1.-smoothstep(.72,1.,v.y)),bas);
  if(pied>0.) a*=mix(1.,1.-smoothstep(.66,.93,v.y+.05*sin(v.x*13.+temps*.12)*sin(v.x*5.+1.)),pied);
  a*=1.-smoothstep(.925,.995,v.x)*step(.5,cadre.x/600.)*step(cadre.x,400.);
  a*=present*(1.-nuee(gl_FragCoord.xy/ecran));
  gl_FragColor=vec4(o+(hasard(gl_FragCoord.yx+7.)-.5)/255.,a);
}`.replace('//NUEE', NUEE).replace('NETTETE', '.45'),
  });
  const mesh = new THREE.Mesh(g, m);
  mesh.frustumCulled = false;
  mesh.renderOrder = 2;
  // le buste est décrit dans le repère de la caméra de fin : on le ramène dans l'espace de la première image
  if (M.R) {
    const D = new THREE.Matrix4().makeScale(1, -1, -1),
      R = M.R,
      T = new THREE.Matrix4().set(R[0][0], R[1][0], R[2][0], 0, R[0][1], R[1][1], R[2][1], 0, R[0][2], R[1][2], R[2][2], 0, 0, 0, 0, 1),
      t = new THREE.Matrix4().makeTranslation(-M.t[0], -M.t[1], -M.t[2]);
    mesh.matrix.copy(D.clone().multiply(T).multiply(t).multiply(D));
    mesh.matrixAutoUpdate = false;
    mesh.updateMatrixWorld(true);
  }
  return { mesh, u, triangles: idx.length / 3, coul: COULEURS, inverse: mesh.matrix.clone().invert() };
}
