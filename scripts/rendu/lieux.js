/*
 * Les lieux des pages de l'agence (25/12/2026) : des salles de marbre pâle, calculées une fois par lancer de rayons.
 * Le site ne reçoit que des images. Chargé dans une page vide par lieux.mjs : window.rendreLieu(tache) -> image PNG.
 *
 * Un lieu = une fonction de distance (l'architecture), une liste de feuilles et de tiges (l'olivier, touchées par calcul
 * exact), et des images posées debout (le buste). Lumière : un soleil bas qui passe par les baies, un ciel rose à gauche,
 * bleu à droite, et l'air de la salle, qui s'éclaire là où le soleil le traverse.
 */
(() => {
const COMMUN = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
uniform vec2 uRes, uHalf, uShift; uniform vec3 uCam, uR, uU, uF; uniform int uS, uE, uM, uN, uOct;
uniform sampler2D uPlantes, uPose; uniform ivec4 uNb; // groupes de feuilles, tiges, puis ceux qui ne font que de l'ombre (premier groupe, première tige)
uniform vec4 uPoseA; uniform vec3 uPoseB; // image debout : centre bas (x,y,z), hauteur ; largeur/hauteur, éclat, présence
uniform vec2 uLentille; // ouverture, distance nette
layout(location=0) out vec4 s0; layout(location=1) out vec4 s1; layout(location=2) out vec4 s2;
uint graine;
float rnd(){ graine=graine*747796405u+2891336453u; uint w=((graine>>((graine>>28u)+4u))^graine)*277803737u; return float((w>>22u)^w)/4294967295.; }
float h3(vec3 p){ uvec3 v=uvec3(ivec3(p)+ivec3(4096)); v=v*1664525u+1013904223u; v.x+=v.y*v.z; v.y+=v.z*v.x; v.z+=v.x*v.y; v^=v>>16u; v.x+=v.y*v.z; return float(v.x>>8u)/16777215.; }
float bruit(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
const mat3 TOUR=mat3(.00,.80,.60,-.80,.36,-.48,-.60,-.48,.64);
float fbm(vec3 p){ float a=.5, s=0.; for(int i=0;i<uOct;i++){ s+=a*bruit(p); p=TOUR*p*2.03+vec3(1.7,9.2,3.1); a*=.5; } return s; }
float boite(vec3 p, vec3 b){ vec3 q=abs(p)-b; return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.); }
float doux2(float a, float b, float k){ float h=clamp(.5+.5*(b-a)/k,0.,1.); return mix(b,a,h)-k*h*(1.-h); }
vec3 disque(vec3 d, float ouverture){ float u=rnd(), v=rnd()*6.2831853; float c=mix(cos(ouverture),1.,u), s=sqrt(max(1.-c*c,0.));
  vec3 a=normalize(abs(d.y)<.99?cross(vec3(0,1,0),d):cross(vec3(1,0,0),d)), b=cross(d,a); return normalize(a*cos(v)*s+b*sin(v)*s+d*c); }
vec3 cosinus(vec3 n){ float u=rnd(), v=rnd()*6.2831853, s=sqrt(u);
  vec3 a=normalize(abs(n.y)<.99?cross(vec3(0,1,0),n):cross(vec3(1,0,0),n)), b=cross(n,a); return normalize(a*cos(v)*s+b*sin(v)*s+n*sqrt(1.-u)); }
/* le marbre : une masse presque blanche, à peine nuageuse ; de rares veines en diagonale, brisées, qui se perdent */
float veine(float s, float l){ float f=abs(fract(s)-.5); return 1.-smoothstep(0.,l,f); }
vec3 marbre(vec3 p, float force){
  vec3 g=p*.42+vec3(3.7,1.2,8.1); float w=fbm(g*1.15), w2=fbm(g*2.6+13.);
  float s=dot(g,vec3(.62,.50,.60))*.95+w*1.55+w2*.34, s2=dot(g,vec3(-.35,.86,.36))*1.5+w*1.9+w2*.5+.3;
  float ou=smoothstep(.40,.66,bruit(g*.85+5.)), ou2=smoothstep(.50,.72,bruit(g*1.5+12.));
  float v=veine(s,.006+.014*bruit(g*4.))*ou, ombre=veine(s,.13)*ou; v=max(v,veine(s2,.008)*ou2*.6);
  vec3 c=vec3(.865,.848,.872)*(.93+.12*fbm(p*.7+2.)); c=mix(c,vec3(.80,.77,.84),smoothstep(.45,.75,w)*.35*force);
  c=mix(c,vec3(.64,.61,.69),ombre*.22*force); return mix(c,vec3(.46,.43,.52),v*.5*force); }
`;

/* l'olivier et le buste : touchés par calcul exact, sans avancer pas à pas */
const POSES = `
vec4 pl(int i){ return texelFetch(uPlantes,ivec2(i&1023,i>>10),0); }
// t, et la normale ; mat : 20 feuille dessus, 21 feuille dessous, 22 tige
bool plantes(vec3 o, vec3 d, bool ombre, inout float t, inout vec3 n, inout float mat, inout float teinte){
  bool oui=false;
  for(int g=0;g<uNb.x;g++){ if(!ombre&&g>=uNb.z) break;
    vec4 s=pl(g*2), k=pl(g*2+1); vec3 e=o-s.xyz; float b=dot(e,d), c=dot(e,e)-s.w*s.w; if(b*b-c<0.||(b>0.&&c>0.)) continue;
    int a=int(k.x), z=a+int(k.y)*3;
    for(int i=a;i<z;i+=3){ vec4 q0=pl(i), q1=pl(i+1), q2=pl(i+2);
      float dn=dot(d,q2.xyz); if(abs(dn)<1e-4) continue; float u=dot(q0.xyz-o,q2.xyz)/dn; if(u<1e-3||u>t) continue;
      vec3 r=o+d*u-q0.xyz; float x=dot(r,q1.xyz)/q0.w; if(abs(x)>1.) continue; vec3 bi=cross(q2.xyz,q1.xyz); float y=dot(r,bi)/q1.w;
      float pr=(1.-x*x)*(1.+.22*x)*.96; if(abs(y)>pr) continue;
      t=u; oui=true; float cote=dn<0.?1.:-1.; n=normalize(q2.xyz*cote+bi*(y*.55)+q1.xyz*(x*.30)); mat=dn<0.?20.:21.; teinte=q2.w-.25*smoothstep(.10,.0,abs(y)); }
  }
  int base=uNb.x*2;
  for(int i=0;i<uNb.y;i++){ if(!ombre&&i>=uNb.w) break; vec4 a=pl(base+i*2), b=pl(base+i*2+1); vec3 ba=b.xyz-a.xyz, oa=o-a.xyz; float r=a.w;
    float baba=dot(ba,ba), bard=dot(ba,d), baoa=dot(ba,oa), rdoa=dot(d,oa), oaoa=dot(oa,oa);
    float A=baba-bard*bard, B=baba*rdoa-baoa*bard, C=baba*oaoa-baoa*baoa-r*r*baba, h=B*B-A*C; if(h<0.||A<1e-7) continue;
    float u=(-B-sqrt(h))/A, y=baoa+u*bard; if(u<1e-3||u>t||y<0.||y>baba) continue;
    t=u; oui=true; n=(oa+u*d-ba*y/baba)/r; mat=22.; teinte=0.; }
  return oui; }
bool buste(vec3 o, vec3 d, inout float t, out vec3 c){
  c=vec3(0); if(uPoseB.z<.5||abs(d.z)<1e-4) return false; float u=(uPoseA.z-o.z)/d.z; if(u<1e-3||u>t) return false;
  vec3 p=o+d*u; vec2 q=vec2((p.x-uPoseA.x)/(uPoseA.w*uPoseB.x)+.5,(p.y-uPoseA.y)/uPoseA.w); if(q.x<0.||q.x>1.||q.y<0.||q.y>1.) return false;
  vec4 e=textureLod(uPose,vec2(q.x,1.-q.y),0.); if(e.a<rnd()*.98+.01) return false; t=u; c=pow(e.rgb/max(e.a,.01),vec3(2.2)); return true; }
`;

/* le calcul : un seul appel à la distance par tour de boucle (sinon la puce met des minutes à préparer le programme) */
const CALCUL = `
vec3 normale(vec3 p){ vec3 n=vec3(0); for(int i=0;i<uN;i++){ vec3 k=2.*vec3(float(((i+3)>>1)&1),float((i>>1)&1),float(i&1))-1.; n+=k*scene(p+k*.0016).x; } return normalize(n); }
float marche(vec3 o, vec3 d, float fin, out float m){ float t=0.; m=0.;
  for(int i=0;i<uM;i++){ vec2 s=scene(o+d*t); if(s.x<.0006+t*.00012){ m=s.y; return t; } t+=s.x*.94; if(t>fin) break; } return -1.; }
void main(){
  graine=uint(gl_FragCoord.x)*1973u+uint(gl_FragCoord.y)*9277u+uint(uS)*26699u; rnd(); rnd();
  vec2 uv=(gl_FragCoord.xy+vec2(rnd(),rnd())-.5)/uRes*2.-1.;
  vec3 o=uCam, d=uF+uR*(uv.x*uHalf.x+uShift.x)+uU*(uv.y*uHalf.y+uShift.y);
  if(uLentille.x>0.){ float a=rnd()*6.2831853, r=sqrt(rnd())*uLentille.x; vec3 w=uR*cos(a)*r+uU*sin(a)*r; d=normalize(d*uLentille.y-w); o+=w; } else d=normalize(d);
  vec3 col=vec3(0), flux=vec3(1), direct=vec3(0), reprise=o, suite=d; int etat=0, rebonds=0; float alpha=1.; bool vu=true; // vu : l'oeil ou son reflet
  vec3 av=vec3(0), an=vec3(0); float ap=0., am=0.;
  for(int e=0;e<uE;e++){
    float fin=etat==0?FIN:FIN_OMBRE, m, teinte=0.; vec3 n=vec3(0), bu=vec3(0);
    float t=marche(o,d,fin,m); float tt=t<0.?1e5:t; bool plante=false, statue=false;
    if(plantes(o,d,etat==2,tt,n,m,teinte)) plante=true;
    if(etat==0&&vu&&buste(o,d,tt,bu)){ statue=true; plante=false; }
    if(etat>0){ // vers le soleil : depuis l'air (1) puis depuis la pierre (2)
      if(tt>=1e5) col+=direct*(etat==1?1.:1.);
      if(etat==1){ etat=0; o=reprise; d=suite; continue; }
      etat=0; o=reprise; d=suite; continue; }
    bool vide=tt>=1e5;
#ifdef SEUL
    if(e==0){ float id=statue?30.:vide?0.:m; if(!(SEUL)){ alpha=0.; break; } }
#endif
    vec3 p=o+d*(vide?FIN:tt);
    // l'air de la salle
    float dist=vide?FIN:tt, T=exp(-dist*BRUME(p)); vec3 fluxAir=flux*(1.-T);
    if(e==0||vu) col+=fluxAir*air(o,d,dist);
    flux*=mix(1.,T,(e==0||vu)?1.:0.);
    vec3 surf=vec3(0), dir=vec3(0,1,0), alb=vec3(1); bool stop=false, miroir=false;
    if(vide){ col+=flux*ciel(d); stop=true; alb=vec3(.8); }
    else if(statue){ col+=flux*bu*uPoseB.y; stop=true; alb=bu; n=vec3(0,0,1); m=30.; }
    else {
      if(!plante){ n=normale(p); if(dot(n,d)>0.) n=-n; }
      float brillant=0., rug=0.; alb=plante?(m<20.5?vec3(.36,.43,.37):m<21.5?vec3(.58,.63,.62):vec3(.42,.36,.36))*(.72+.5*teinte):matiere(p,n,m,brillant,rug);
      if(brillant>0.){ float f=brillant+(1.-brillant)*pow(1.-clamp(dot(-d,n),0.,1.),5.); if(rnd()<f){ miroir=true; dir=disque(reflect(d,n),rug); if(dot(dir,n)<0.) dir=reflect(d,n); } }
      if(!miroir){ vu=false; flux*=alb; dir=cosinus(n);
        // une feuille laisse passer un peu de jour
        if(plante&&m<21.5&&rnd()<.28) dir=-dir; }
    }
    if(e==0){ ap=dist; an=n; am=m; av=alb*T+(1.-T)*.8; }
    if(stop) break;
    rebonds++; if(rebonds>=REBONDS) break;
    reprise=p+n*(dot(dir,n)>0.?.004:-.004); suite=dir;
    vec3 force=ECLAT; vec3 l=soleil(p,n,force); l=disque(l,l==SOLEIL?LARGEUR:.012); float nl=dot(n,l);
    // une chance sur deux, on regarde si le soleil traverse l'air devant nous ; sinon, s'il touche la pierre
    if(e==0&&rnd()<.5){ float s=rnd()*dist; vec3 q=uCam+d*s; l=disque(SOLEIL,LARGEUR); direct=2.*ECLAT_AIR*exp(-s*BRUME(q))*BRUME(q)*dist*brumeur(q); o=q; d=l; etat=1; if(!miroir&&nl>0.) col+=vec3(0); }
    else if(!miroir&&nl>0.){ direct=(e==0?2.:1.)*flux*nl*force; o=p+n*.004; d=l; etat=2; }
    else { o=reprise; d=suite; }
  }
  s0=vec4(min(col,vec3(8))*alpha,alpha); s1=vec4(av*alpha,ap*alpha); s2=vec4(an*alpha,am*alpha);
}`;

const LIEUX = {};

/* ---------- Tarifs : la nef très haute, vue du balcon ----------
   y=0 : le dessus du balcon. Travées de 5 m, 12 m de large ; les baies commencent bien plus bas que le regard. */
LIEUX.nef = `
const float FIN=70., FIN_OMBRE=60.; 
#define REBONDS 6
#ifndef FENETRE
#define FENETRE 1.15
#endif
const vec3 SOLEIL=normalize(vec3(-.80,.17,-.56)); const float LARGEUR=.035;
// sous le balcon, le jour vient d'une haute fenêtre derrière nous : une tache claire, l'ombre d'une branche
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ if(p.y>-.36||p.z<2.) return SOLEIL; const vec3 l=normalize(vec3(-.50,.58,.64)); vec2 q=p.xy-l.xy/l.z*(p.z-3.1);
  vec2 w=q-vec2(.55,-3.0); w.x+=w.y*.30; float f=w.y<0.?abs(w.x)-2.1:length(vec2(w.x,w.y*.8))-2.1; float x=1.-smoothstep(-.30,.30,f);
  force=vec3(1.00,.89,.87)*FENETRE*x*smoothstep(-8.6,-5.2,q.y); return l; }
const vec3 ECLAT=vec3(6.9,5.5,5.4), ECLAT_AIR=vec3(2.7,1.95,2.05);
float BRUME(vec3 p){ return .021; }
float brumeur(vec3 q){ return .75+.7*bruit(q*vec3(.5,.35,.5)+3.); }
vec3 ciel(vec3 d){ float g=.5-.5*d.x; vec3 c=mix(vec3(.80,.98,1.52),vec3(1.80,1.18,1.30),smoothstep(.10,.80,g)); c=mix(c,vec3(1.30,1.20,1.32),smoothstep(-.2,.9,d.y)*.5);
  // au bout de la nef, le jour
  c=mix(c,vec3(1.95,1.72,1.80),smoothstep(.86,.995,-d.z));
  // derrière nous, la salle claire continue
  if(d.z>0.) c=mix(c,mix(vec3(.60,.70,1.02),vec3(.98,.80,.86),g)*.66,smoothstep(0.,.3,d.z)); return c*1.25; }
vec3 air(vec3 o, vec3 d, float t){ vec3 p=o+d*min(t,26.); float g=clamp(.5-p.x*.10,0.,1.); return (mix(vec3(.72,.84,1.20),vec3(1.18,.90,.99),g)+vec3(.34,.30,.31)*smoothstep(.975,1.,-d.z))*mix(.82,1.0,smoothstep(-7.,7.,p.y)); }
const float DX=5.6, YS=3.75, RV=5.5, P=5.;
vec2 mini(vec2 a, vec2 b){ return a.x<b.x?a:b; }
float cannele(vec2 q, float r, float n, float a){ float l=length(q); if(l>r+.2) return l-r-.05; float an=atan(q.y,q.x)*n/6.2831853; float f=fract(an)-.5; return (l-r+a*(1.-smoothstep(.0,.42,abs(f))))*.8; }
float corniche(vec3 p, float x0){ // p.x : distance au nu du mur, vers la salle
  float d=boite(p-vec3(x0,3.30,0.),vec3(.34,.13,99.)); d=min(d,boite(p-vec3(x0,3.49,0.),vec3(.44,.045,99.))-.012); return min(d,boite(p-vec3(x0,3.65,0.),vec3(.58,.085,99.))-.015); }
vec2 scene(vec3 p){
  vec2 r=vec2(1e3,1.); float ax=abs(p.x);
#ifndef FOND
  // le balcon : une dalle polie, sa moulure, le mur qui la porte
  { vec3 q=p-vec3(0.,0.,0.); float z=q.z;
    float b=boite(vec3(q.x,q.y+.075,z-2.30),vec3(14.,.060,1.20))-.015;
    float c=boite(vec3(q.x,q.y+.215,z-2.21),vec3(14.,.050,1.15))-.02; c=min(c,boite(vec3(q.x,q.y+.33,z-2.14),vec3(14.,.045,1.10))-.012);
    r=mini(r,vec2(b,2.)); r=mini(r,vec2(c,5.)); r=mini(r,vec2(max(max(z-3.10,q.y+.35),1.1-z),3.)); }
#ifdef SOCLE
  { vec3 q=p-SOCLE; float l=length(q.xz); vec2 w=vec2(l-.64,abs(q.y-.05)-.035); float s=min(max(w.x,w.y),0.)+length(max(w,0.))-.015; s=min(s,length(vec2(l-.50,q.y-.155))-.062); s=min(s,max(l-.50,abs(q.y-.13)-.05)); r=mini(r,vec2(s,5.)); }
#endif
#endif
  if(p.z<3.05){
    float zr=p.z-P*clamp(floor(p.z/P+.5),-9.,0.), zb=p.z+P*.5; zb=zb-P*clamp(floor(zb/P+.5),-8.,1.);
    // le mur et ses baies cintrées
    float mur=max(DX-ax,ax-DX-.95); float baie=p.y<1.35?abs(zb)-1.25:length(vec2(zb,p.y-1.35))-1.25; mur=max(mur,-baie); mur=max(mur,p.y-3.8);
    mur=min(mur,max(max(DX-.09-ax,ax-DX-.2),max(abs(baie-.10)-.10,p.y-3.2))); // l'encadrement de la baie
    r=mini(r,vec2(mur,1.));
    // les demi-colonnes cannelées, leur chapiteau
    { vec2 q=vec2(ax-DX+.06,zr); float f=max(cannele(q,.42,22.,.045),p.y-2.86); float l=length(q);
      float ch=max(l-mix(.40,.60,smoothstep(2.86,3.06,p.y)),max(2.84-p.y,p.y-3.07))*.8; ch=min(ch,boite(vec3(q.x,p.y-3.12,q.y),vec3(.60,.05,.60))-.01); ch=min(ch,length(vec2(l-.42,p.y-2.80))-.035);
      r=mini(r,vec2(min(f,ch),1.)); }
    { float c=corniche(vec3(DX-ax,p.y,p.z),0.); vec3 q=vec3(ax-DX+.06,p.y,zr); float s=boite(q-vec3(0.,3.30,0.),vec3(.47,.13,.47)); s=min(s,boite(q-vec3(0.,3.49,0.),vec3(.55,.045,.55))-.012); s=min(s,boite(q-vec3(0.,3.65,0.),vec3(.67,.085,.67))-.015);
      r=mini(r,vec2(min(c,s),1.)); }
    // la voûte : caissons peu profonds, arcs doubleaux
    { vec2 q=vec2(p.x,p.y-YS); float l=length(q); float v=max(RV-l,l-RV-.6);
      if(abs(v)<.5||v<0.){ float a=atan(q.y,q.x)/3.14159265*7.; float fa=(fract(a)-.5)*3.14159265/7.*RV, zz=abs(mod(p.z,P)-P*.5); vec2 k=abs(vec2(fa,zz-.98)); float c1=max(k.x-.86,k.y-.72), c2=max(k.x-.68,k.y-.54);
        float dedans=RV-l; v=max(v,-max(c1,-dedans-.09)); v=max(v,-max(c2,-dedans-.18)); }
      v=max(v,-q.y); float arc=max(max(RV-.22-l,l-RV-.3),abs(zr)-.46); arc=max(arc,-q.y);
      r=mini(r,vec2(min(v,arc),4.)); }
  } else r.x=min(r.x,max(p.z-2.9,.05));
  return r; }
vec3 matiere(vec3 p, vec3 n, float m, out float brillant, out float rug){ brillant=0.; rug=0.;
  if(m>1.5&&m<2.5&&n.y>.6){ brillant=.20; rug=.008; return marbre(p*1.1+vec3(9.,0.,2.),1.)*.97; }
  if(m>2.5&&m<3.5) return marbre(p*.72+vec3(2.,4.,1.),1.15);
  if(m>3.5&&m<4.5) return marbre(p*.6,.25)*.99;
  return marbre(p*.9,.55); }
`;

const DEBRUIT = `#version 300 es
precision highp float; uniform sampler2D uC, uA, uG; uniform int uPas; uniform float uForce; out vec4 r;
float lum(vec3 c){ return dot(c,vec3(.3,.5,.2)); }
void main(){ ivec2 p=ivec2(gl_FragCoord.xy), T=textureSize(uC,0); vec4 c=texelFetch(uC,p,0), a=texelFetch(uA,p,0), g=texelFetch(uG,p,0); if(c.a<.002){ r=c; return; }
  vec4 s=c; float w=1.; float l=lum(c.rgb); const float K[3]=float[3](1.,.667,.1667);
  for(int j=-2;j<=2;j++) for(int i=-2;i<=2;i++){ if(i==0&&j==0) continue; ivec2 q=p+ivec2(i,j)*uPas; if(q.x<0||q.y<0||q.x>=T.x||q.y>=T.y) continue;
    vec4 d=texelFetch(uC,q,0), b=texelFetch(uA,q,0), h=texelFetch(uG,q,0);
    float k=K[abs(i)]*K[abs(j)]*exp(-abs(lum(d.rgb)-l)/(uForce*(l+.05)))*pow(max(dot(g.xyz,h.xyz),0.)/max(dot(g.xyz,g.xyz),.01),24.)*exp(-abs(b.w-a.w)/(.02*a.w+.02*float(uPas)*.1+.01))*exp(-abs(h.w-g.w)*3.)*step(.5,d.a/max(c.a,.001));
    s+=d*min(k,1.); w+=min(k,1.); }
  r=s/w; }`;

const srgb = (x) => (x <= 0.0031308 ? x * 12.92 : 1.055 * Math.pow(x, 1 / 2.4) - 0.055);

/** Une branche d'olivier : une tige courbe, ses rameaux, ses feuilles par paires. Hasard fixe : la même à chaque calcul. */
function olivier(branches, ombres) {
  const groupes = [], tiges = []; let g = 11;
  const al = () => { g = (g + 0x6d2b79f5) | 0; let t = Math.imul(g ^ (g >>> 15), 1 | g); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const V = { a: (u, v, k = 1) => u.map((x, i) => x + v[i] * k), n: (u) => { const l = Math.hypot(...u) || 1; return u.map((x) => x / l); }, x: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], d: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2] };
  const rameau = (o, dir, long, r, e, tombe, niveau) => {
    let p = o, d = V.n(dir); const pas = 0.085 * e, n = Math.round(long / pas); let feuilles = [];
    let cote = V.n(V.x(d, [0.25, 0.15, 1]));
    for (let i = 0; i < n; i++) {
      const k = i / n, q = V.a(p, d, pas); tiges.push([...p, Math.max(0.006 * e, r * (1 - 0.75 * k)), ...q, 0]);
      d = V.n(V.a(d, [(al() - 0.5) * 0.16, -tombe * (0.4 + k) + (al() - 0.5) * 0.12, (al() - 0.5) * 0.16])); p = q;
      if (niveau > 0 && i > 1 && i % 3 === 0 && k < 0.86) {
        const s = i % 2 ? 1 : -1; cote = V.n(V.x(d, [0.2, 0.1, 1]));
        rameau(p, V.a(V.a(d, cote, s * (0.75 + 0.3 * al())), [0, 0, (al() - 0.5) * 0.7]), long * (0.30 + 0.28 * al()) * (1 - 0.45 * k), r * 0.5, e, tombe * 1.15, niveau - 1);
      }
      if (i > (niveau ? 2 : 0) && i % 2 === 0) for (const s of [1, -1]) {
        if (al() < 0.07) continue;
        cote = V.n(V.x(d, [0.2 + (al() - 0.5) * 0.5, 0.1, 1]));
        const ax = V.n(V.a(V.a(d, cote, s * (0.62 + 0.5 * al())), [0, 0.1 - 0.35 * al(), (al() - 0.5) * 0.9]));
        const L = e * (0.115 + 0.05 * al()) * (1 - 0.25 * k), W = L * (0.17 + 0.05 * al());
        const no = V.n(V.a(V.x(ax, V.n([al() - 0.5, al() - 0.5, al() - 0.5])), [0.05, 0.55, 0.75], 0.8)); const nn = V.n(V.a(no, ax, -V.d(no, ax)));
        feuilles.push([...V.a(p, ax, L * 1.06), L, ...ax, W, ...nn, al()]);
      }
    }
    // la feuille du bout
    const no = V.n(V.a([0, 0.5, 0.8], d, -V.d([0, 0.5, 0.8], d))); feuilles.push([...V.a(p, d, 0.12 * e), 0.13 * e, ...d, 0.026 * e, ...no, al()]);
    for (let i = 0; i < feuilles.length; i += 14) groupes.push(feuilles.slice(i, i + 14));
  };
  const pousse = (b) => rameau(b.o, b.d, b.l, b.r ?? 0.022, b.e ?? 1, b.tombe ?? 0.03, b.n ?? 1);
  branches.forEach(pousse); const vus = [groupes.length, tiges.length]; ombres.forEach(pousse);
  const texels = [], corps = []; let debut = groupes.length * 2 + tiges.length * 2;
  for (const f of groupes) {
    const c = [0, 1, 2].map((k) => f.reduce((s, x) => s + x[k], 0) / f.length), R = Math.max(...f.map((x) => Math.hypot(x[0] - c[0], x[1] - c[1], x[2] - c[2]) + x[3]));
    texels.push(...c, R, debut, f.length, 0, 0); debut += f.length * 3; for (const x of f) corps.push(...x);
  }
  for (const t of tiges) texels.push(...t);
  texels.push(...corps);
  return { donnees: texels, nb: [groupes.length, tiges.length, ...vus], feuilles: groupes.reduce((s, x) => s + x.length, 0) };
}

window.rendreLieu = async (t) => {
  const cv = document.createElement('canvas'); cv.width = 16; cv.height = 16;
  const gl = cv.getContext('webgl2', { powerPreference: 'high-performance' });
  if (!gl.getExtension('EXT_color_buffer_float') || !gl.getExtension('EXT_float_blend')) throw new Error('pas de texture flottante');
  const L = t.largeur, H = t.hauteur, depart = performance.now();
  const compiler = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const programme = (src) => { const p = gl.createProgram(); gl.attachShader(p, compiler(gl.VERTEX_SHADER, '#version 300 es\nvoid main(){ vec2 p=vec2((gl_VertexID<<1)&2, gl_VertexID&2); gl_Position=vec4(p*2.-1.,0,1); }')); gl.attachShader(p, compiler(gl.FRAGMENT_SHADER, src)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); return p; };
  const defs = Object.entries(t.defines ?? {}).map(([n, v]) => `#define ${n} ${v}\n`).join('');
  const prog = programme(COMMUN.replace('#version 300 es\n', () => '#version 300 es\n' + defs) + LIEUX[t.lieu] + POSES + CALCUL);
  gl.useProgram(prog); const u = (n) => gl.getUniformLocation(prog, n);
  const tex = (l, h, donnees) => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, l, h, 0, gl.RGBA, gl.FLOAT, donnees ?? null);
    for (const p of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, p, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return x; };
  // l'olivier
  const pl = olivier(t.branches ?? [], t.ombres ?? []), hl = Math.max(1, Math.ceil(pl.donnees.length / 4096)), tampon = new Float32Array(4096 * hl); tampon.set(pl.donnees);
  gl.activeTexture(gl.TEXTURE1); tex(1024, hl, tampon); gl.uniform1i(u('uPlantes'), 1); gl.uniform4i(u('uNb'), ...pl.nb);
  // le buste
  gl.activeTexture(gl.TEXTURE2);
  if (t.pose) {
    const im = await createImageBitmap(await (await fetch(t.pose.image)).blob(), { premultiplyAlpha: 'premultiply' });
    const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform4f(u('uPoseA'), ...t.pose.pied, t.pose.hauteur); gl.uniform3f(u('uPoseB'), im.width / im.height, t.pose.eclat ?? 1, 1);
  } else { tex(1, 1); gl.uniform3f(u('uPoseB'), 1, 1, 0); }
  gl.uniform1i(u('uPose'), 2);
  gl.activeTexture(gl.TEXTURE0);
  const cibles = [0, 1, 2].map(() => tex(L, H)), fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  cibles.forEach((x, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, x, 0)); gl.drawBuffers([0, 1, 2].map((i) => gl.COLOR_ATTACHMENT0 + i));
  gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  const c = t.camera;
  gl.uniform2f(u('uRes'), L, H); gl.uniform2f(u('uHalf'), ...c.demi); gl.uniform2f(u('uShift'), ...(c.decalage ?? [0, 0])); gl.uniform2f(u('uLentille'), ...(c.lentille ?? [0, 8]));
  gl.uniform3f(u('uCam'), ...c.pos); gl.uniform3f(u('uR'), ...(c.droite ?? [1, 0, 0])); gl.uniform3f(u('uU'), ...(c.haut ?? [0, 1, 0])); gl.uniform3f(u('uF'), ...(c.avant ?? [0, 0, -1]));
  gl.uniform1i(u('uOct'), 5); gl.uniform1i(u('uN'), 4); gl.uniform1i(u('uM'), t.pas ?? 150); gl.uniform1i(u('uE'), t.tours ?? 11);
  gl.viewport(0, 0, L, H); gl.enable(gl.SCISSOR_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
  const cote = t.tuile ?? 256, un = new Float32Array(4); let prepare = 0;
  for (let s = 0; s < t.echantillons; s++) {
    gl.uniform1i(u('uS'), s + (t.graine ?? 0));
    for (let y = 0; y < H; y += cote) for (let x = 0; x < L; x += cote) { gl.scissor(x, y, cote, cote); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.readPixels(x, y, 1, 1, gl.RGBA, gl.FLOAT, un); }
    await new Promise((f) => setTimeout(f, 4));
    if (s === 0) prepare = performance.now() - depart;
    if (s < 2 || s % 16 === 15) console.log('passage ' + (s + 1) + '/' + t.echantillons + ' ' + Math.round((performance.now() - depart) / 1000) + ' s');
    if (gl.isContextLost()) throw new Error('contexte perdu au passage ' + s);
  }
  gl.disable(gl.SCISSOR_TEST); gl.disable(gl.BLEND);
  const n = t.echantillons, lis = (i) => { gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.readBuffer(gl.COLOR_ATTACHMENT0 + i); const b = new Float32Array(L * H * 4); gl.readPixels(0, 0, L, H, gl.RGBA, gl.FLOAT, b); return b; };
  let C = lis(0); const A = lis(1), G = lis(2);
  for (let i = 0; i < L * H * 4; i += 4) { const a = C[i + 3]; const k = a > 0 ? 1 / a : 0; for (let j = 0; j < 3; j++) { A[i + j] = Math.max(0.02, A[i + j] * k); C[i + j] = (C[i + j] * k) / A[i + j]; } C[i + 3] = a / n; A[i + 3] *= k; for (let j = 0; j < 4; j++) G[i + j] *= k; }
  if (t.debruit) {
    const p2 = programme(DEBRUIT); gl.useProgram(p2); const v = (x) => gl.getUniformLocation(p2, x);
    gl.activeTexture(gl.TEXTURE4); tex(L, H, A); gl.activeTexture(gl.TEXTURE5); tex(L, H, G); gl.activeTexture(gl.TEXTURE3);
    const pp = [tex(L, H, C), tex(L, H)], ff = pp.map((x) => { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, x, 0); return f; });
    gl.uniform1i(v('uC'), 3); gl.uniform1i(v('uA'), 4); gl.uniform1i(v('uG'), 5); const tours = t.debruitTours ?? 5;
    for (let i = 0; i < tours; i++) { gl.bindTexture(gl.TEXTURE_2D, pp[i % 2]); gl.bindFramebuffer(gl.FRAMEBUFFER, ff[(i + 1) % 2]); gl.uniform1i(v('uPas'), 1 << i); gl.uniform1f(v('uForce'), t.debruit * Math.pow(0.72, i) * Math.sqrt(40 / n)); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, ff[tours % 2]); C = new Float32Array(L * H * 4); gl.readPixels(0, 0, L, H, gl.RGBA, gl.FLOAT, C);
  }
  // le développement : clair et doux, les hautes lumières s'arrondissent au lieu de brûler
  const e = t.exposition ?? 1, sat = t.saturation ?? 1, sortie = document.createElement('canvas'); sortie.width = L; sortie.height = H;
  const g = sortie.getContext('2d'), img = g.createImageData(L, H), moyenne = [0, 0, 0];
  for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) {
    const i = ((H - 1 - y) * L + x) * 4, j = (y * L + x) * 4, v = [0, 1, 2].map((k) => 1 - Math.exp(-C[i + k] * A[i + k] * e)), m = 0.3 * v[0] + 0.5 * v[1] + 0.2 * v[2], b = Math.random() - 0.5;
    for (let k = 0; k < 3; k++) { const q = srgb(Math.min(1, Math.max(0, m + (v[k] - m) * sat))) * 255; img.data[j + k] = Math.round(q + b); moyenne[k] += q; }
    img.data[j + 3] = Math.round(Math.min(1, C[i + 3]) * 255);
  }
  g.putImageData(img, 0, 0); gl.getExtension('WEBGL_lose_context')?.loseContext();
  return { png: sortie.toDataURL('image/png'), infos: { feuilles: pl.feuilles, premier: Math.round(prepare / 1000), total: Math.round((performance.now() - depart) / 1000), moyenne: moyenne.map((x) => Math.round(x / (L * H))) } };
};
})();
