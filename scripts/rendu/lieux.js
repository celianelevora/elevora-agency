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
#ifndef FEUILLE
#define FEUILLE 1.
#endif
precision highp float; precision highp int; precision highp sampler2D;
uniform vec2 uRes, uHalf, uShift; uniform vec3 uCam, uR, uU, uF; uniform int uS, uE, uM, uN, uOct;
uniform sampler2D uPlantes, uPose; uniform ivec4 uNb; // groupes de feuilles, tiges, puis ceux qui ne font que de l'ombre (premier groupe, première tige)
uniform vec4 uPoseA; uniform vec3 uPoseB; // image debout : centre bas (x,y,z), hauteur ; largeur/hauteur, éclat, présence
uniform vec2 uLentille; // ouverture, distance nette
layout(location=0) out vec4 s0; layout(location=1) out vec4 s1; layout(location=2) out vec4 s2;
uint graine;
// les poses des objets qui bougent (gestes-poses.mjs, 27/12/2026) définissent GESTES ; sans elles, tout ceci s'efface et l'image est celle d'avant
#ifndef VIF
#define VIF 1.
#endif
#ifdef GESTES
#define JEU(x) (x)
// une flamme, q depuis son pied : a sa base, h la hauteur de sa pointe ; uGeste.x elle penche, uGeste.y elle s'allonge
vec3 souffle(vec3 q, float a, float h){ float k=(q.y-a)/(1.+uGeste.y); q.y=a+k; k=clamp(k/h,0.,1.); q.x-=uGeste.x*k*k; return q; }
#else
#define JEU(x) 0.
#define souffle(q,a,h) q
#endif
float portee=1e9; // jusqu'où chercher une ombre : une lampe est plus près que le soleil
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
  float v=veine(s,.0035+.008*bruit(g*4.))*ou, ombre=veine(s,.10)*ou; v=max(v,veine(s2,.005)*ou2*.6);
  vec3 c=vec3(.865,.848,.872)*(.93+.12*fbm(p*.7+2.)); c=mix(c,vec3(.80,.77,.84),smoothstep(.45,.75,w)*.35*force);
  c=mix(c,vec3(.64,.61,.69),ombre*.22*force); return mix(c,vec3(.46,.43,.52),v*.5*force); }
`;

/* les pièces communes : une moulure, un pilastre cannelé, un drap qui tombe */
const PIECES = `
vec2 mini(vec2 a, vec2 b){ return a.x<b.x?a:b; }
float cannele(vec2 q, float r, float n, float a){ float l=length(q); if(l>r+.2) return l-r-.05; float an=atan(q.y,q.x)*n/6.2831853; float f=fract(an)-.5; return (l-r+a*(1.-smoothstep(.0,.42,abs(f))))*.8; }
// q : depuis l'axe du pilastre, z vers nous depuis le nu du mur ; demi-largeur w, saillie e
float pilastre(vec3 q, float w, float e){ float b=boite(vec3(q.x,0.,q.z),vec3(w,1.,e))-.006; if(b>.3) return b; float pas=w*2./5.4; float x=q.x-pas*clamp(floor(q.x/pas+.5),-2.,2.); return max(b,-(length(vec2(x,q.z-e-.008))-pas*.36))*.85; }
// un drap qui tombe : x compté depuis le bord de l'image vers le centre ; serré à mi-hauteur, il s'ouvre au sol et, si l'on veut, en haut
#ifndef DRAP_HAUT
#define DRAP_HAUT 0.
#endif
float drap(vec3 p, float large, float ouvre, float z0, float graine2){
  float y=max(p.y,0.), pied=exp(-y*.95); float w=large+ouvre*pied+DRAP_HAUT*smoothstep(1.6,5.8,y)+.035*sin(y*1.1+graine2); float u=p.x/w;
  float a=u*30.+1.5*sin(u*6.+graine2)+.5*sin(y*.7+u*3.)+.8*pied*sin(u*9.+1.); float am=.030+.045*(.5+.5*sin(u*8.+graine2*2.))+.05*pied;
  float s=sin(a); float z=z0+am*(s*(1.25-.25*s*s))+.016*sin(a*2.1+y*.9)+.75*ouvre*pied*pied*smoothstep(-.1,.9,u);
  float d=(abs(p.z-z)-.012)*.30; return max(d,p.x-w); }
// une colonne cannelée entière : q.y=0 au pied, r le rayon en bas, h la hauteur, base et chapiteau compris
float colonne(vec3 q, float r, float h){
  float l=length(q.xz); if(l>r*2.6) return l-r*2.2; if(q.y>h+.5) return max(q.y-h,l-r*2.2);
  float y=q.y, f=max(cannele(q.xz,r*(1.-.15*y/h),20.,r*.11),max(y-h+r*.9,r*.5-y));
  f=min(f,length(vec2(l-r*1.05,y-r*.36))-r*.20); f=min(f,length(vec2(l-r*1.00,y-r*.66))-r*.10); f=min(f,boite(q-vec3(0.,r*.09,0.),vec3(r*1.34,r*.09,r*1.34))-.006);
  float e=max(l-mix(r*.86,r*1.36,smoothstep(h-r*.95,h-r*.42,y)),abs(y-(h-r*.66))-r*.30)*.72; f=min(f,e); f=min(f,length(vec2(l-r*.90,y-h+r*1.10))-r*.075);
  return min(f,boite(q-vec3(0.,h-r*.18,0.),vec3(r*1.42,r*.17,r*1.42))-.006); }
`;

/* la pierre de près, à appeler dans matiere() : son grain (la lumière accroche, la couleur varie) et l'ombre des creux et des contacts */
const PIERRE = `
float grain(vec3 p){ return .58*bruit(p*34.)+.42*bruit(p*83.+7.); }
vec3 pierre(vec3 p, inout vec3 n, float force){
  float a=clamp(scene(p+n*.045).x/.045,0.,1.), b=clamp(scene(p+n*.17).x/.17,0.,1.), creux=mix(.50,1.,a*.45+b*.55);
  float g=grain(p); const float e=.006; vec3 d=vec3(grain(p+vec3(e,0,0)),grain(p+vec3(0,e,0)),grain(p+vec3(0,0,e)))-g; d/=e; n=normalize(n-force*.0040*(d-dot(d,n)*n));
  vec3 q=TOUR*p; float trou=smoothstep(.60,.88,.7*bruit(q*39.+3.)+.3*bruit(q*97.)); return vec3(creux*(1.+force*(.15*(g-.5)-.17*trou))); }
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
    float fin=etat==0?FIN:min(FIN_OMBRE,portee), m, teinte=0.; vec3 n=vec3(0), bu=vec3(0);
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
    if(vide){ col+=flux*ciel(o,d); stop=true; alb=vec3(.8); }
#ifdef FLAMME
    else if(m>39.5){ if(vu) col+=flux*FLAMME; stop=true; alb=vec3(.9); }
#endif
    else if(statue){ col+=flux*bu*uPoseB.y; stop=true; alb=bu; n=vec3(0,0,1); m=30.; }
    else {
      if(!plante){ n=normale(p); float ra=dot(n,d); if(ra>-.02) n=normalize(n-d*(ra+.05)); } // un regard qui frôle une arête : la pierre reste tournée vers nous, jamais vers l'intérieur (sinon un trait noir)
      float brillant=0., rug=0.; alb=plante?(m<20.5?vec3(.36,.43,.37):m<21.5?vec3(.58,.63,.62):vec3(.42,.36,.36))*(.72+.5*teinte)*FEUILLE:matiere(p,n,m,brillant,rug);
      if(brillant>0.){ float f=brillant+(1.-brillant)*pow(1.-clamp(dot(-d,n),0.,1.),5.); if(rnd()<f){ miroir=true; dir=disque(reflect(d,n),rug); if(dot(dir,n)<0.) dir=reflect(d,n); } }
      if(!miroir){ vu=false; flux*=alb; dir=cosinus(n);
        // une feuille laisse passer un peu de jour
        if(plante&&m<21.5&&rnd()<.28) dir=-dir; }
    }
    if(e==0){ ap=dist; an=n; am=m; av=alb*T+(1.-T)*.8; }
    if(stop) break;
    rebonds++; if(rebonds>=REBONDS) break;
    reprise=p+n*(dot(dir,n)>0.?.004:-.004); suite=dir;
    vec3 force=ECLAT; portee=1e9; vec3 l=soleil(p,n,force);
#ifdef OMBRE
    if(rebonds==1) force=vec3(0.); // à l'ombre : le soleil manque au point vu, sa lumière renvoyée par le décor reste
#endif
    l=disque(l,l==SOLEIL?LARGEUR:.006); float nl=dot(n,l);
    // une chance sur deux, on regarde si le soleil traverse l'air devant nous ; sinon, s'il touche la pierre
    if(e==0&&rnd()<.5){ float s=rnd()*dist; vec3 q=uCam+d*s; l=disque(SOLEIL,LARGEUR); direct=2.*ECLAT_AIR*exp(-s*BRUME(q))*BRUME(q)*dist*brumeur(q); o=q; d=l; etat=1; if(!miroir&&nl>0.) col+=vec3(0); }
    else if(!miroir&&nl>0.){ direct=(e==0?2.:1.)*flux*nl*force; o=p+n*.004; d=l; etat=2; }
    else { o=reprise; d=suite; }
  }
#ifdef CIEL_POIDS
  if(am<.5) alpha*=CIEL_POIDS; // un ciel très clair pèse moins que la pierre dans un pixel de bord : l'arête reste lisse
#endif
  s0=vec4(min(col,vec3(8))*alpha,alpha); s1=vec4(av*alpha,ap*alpha); s2=vec4(an*alpha,am*alpha);
}`;

const LIEUX = {};

/* ---------- Tarifs : la nef très haute, vue du balcon ----------
   y=0 : le dessus du balcon. Travées de 5 m, 12 m de large ; les baies commencent bien plus bas que le regard. */
LIEUX.nef = `
const float FIN=70., FIN_OMBRE=60.; 
#define REBONDS 6
#ifdef SOL
#define ZMAX 13.
#define ZCOL 3.
#else
#define ZMAX 3.05
#define ZCOL 0.
#endif
#ifndef JOINTS
#define JOINTS .16
#endif
#ifndef FENETRE
#define FENETRE 1.15
#endif
#ifndef ARCHE
#define ARCHE vec4(-1.75,-2.55,1.55,4.4)
#endif
#ifndef PENOMBRE
#define PENOMBRE .035
#endif
#ifndef FORCE
#define FORCE 1.
#endif
const vec3 SOLEIL=normalize(vec3(-.80,.17,-.56)); const float LARGEUR=PENOMBRE;
// sous le balcon, le jour vient d'une haute fenêtre derrière nous : une tache claire, l'ombre d'une branche
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ 
#ifdef SOL
  return SOLEIL; }
#else
  if(p.y>-.36||p.z<2.) return SOLEIL; const vec3 l=normalize(vec3(-.50,.58,.64)); vec2 q=p.xy-l.xy/l.z*(p.z-3.1);
  vec2 w=q-ARCHE.xy; w.x+=w.y*.34; float f=w.y<0.?abs(w.x)-ARCHE.z:length(w)-ARCHE.z; float x=(1.-smoothstep(-.35*PENOMBRE,.35*PENOMBRE,f))*(1.-smoothstep(ARCHE.w*.35,ARCHE.w,-w.y));
  force=vec3(1.00,.89,.87)*FENETRE*x; return l; }
#endif
const vec3 ECLAT=vec3(6.9,5.5,5.4)*FORCE, ECLAT_AIR=vec3(2.7,1.95,2.05)*FORCE;
float BRUME(vec3 p){ return .021; }
float brumeur(vec3 q){ return .75+.7*bruit(q*vec3(.5,.35,.5)+3.); }
vec3 ciel(vec3 o, vec3 d){ float g=.5-.5*d.x; vec3 c=mix(vec3(.74,.98,1.72),vec3(1.85,1.14,1.28),smoothstep(.10,.80,g)); c=mix(c,vec3(1.30,1.20,1.32),smoothstep(-.2,.9,d.y)*.5);
  // au bout de la nef, le jour
  c=mix(c,vec3(1.95,1.72,1.80),smoothstep(.86,.995,-d.z));
  // derrière nous, la salle claire continue
  if(d.z>0.) c=mix(c,mix(vec3(.58,.72,1.10),vec3(1.00,.80,.86),g)*.62*(1.+.62*smoothstep(-.35,-1.1,o.y)),smoothstep(0.,.3,d.z)); return c*1.25; }
vec3 air(vec3 o, vec3 d, float t){ vec3 p=o+d*min(t,26.); float g=clamp(.5-p.x*.10,0.,1.); return (mix(vec3(.64,.83,1.30),vec3(1.12,.94,1.00),g)+vec3(.34,.30,.31)*smoothstep(.975,1.,-d.z)+vec3(.95,.12,.26)*smoothstep(.8,-5.5,p.x)*smoothstep(-2.,5.,p.y))*mix(.82,1.0,smoothstep(-7.,7.,p.y)); }
const float DX=5.6, YS=3.75, RV=5.5, P=5.;
float corniche(vec3 p, float x0){ // p.x : distance au nu du mur, vers la salle
  float d=boite(p-vec3(x0,3.30,0.),vec3(.34,.13,99.)); d=min(d,boite(p-vec3(x0,3.49,0.),vec3(.44,.045,99.))-.012); return min(d,boite(p-vec3(x0,3.65,0.),vec3(.58,.085,99.))-.015); }
vec2 scene(vec3 p){
  vec2 r=vec2(1e3,1.); float ax=abs(p.x);
#ifndef FOND
  // le balcon : une dalle polie, sa moulure, le mur qui la porte
  { vec3 q=p-vec3(0.,0.,0.); float z=q.z;
    float b=boite(vec3(q.x,q.y+.075,z-2.30),vec3(14.,.060,1.20))-.015;
    float c=boite(vec3(q.x,q.y+.215,z-2.21),vec3(14.,.050,1.15))-.02; c=min(c,boite(vec3(q.x,q.y+.33,z-2.14),vec3(14.,.045,1.10))-.012);
    r=mini(r,vec2(b,2.)); r=mini(r,vec2(c,5.)); r=mini(r,vec2(max(max(z-3.10,q.y+.35),1.1-z),3.));
    vec3 k=vec3(abs(q.x)-3.94,q.y,z-3.10); float s=max(pilastre(k,.235,.10),q.y+.60); // le pilastre et son chapiteau, sous le balcon
    s=min(s,boite(k-vec3(0.,-.43,0.),vec3(.31,.055,.18))-.012); s=min(s,boite(k-vec3(0.,-.53,0.),vec3(.27,.045,.145))-.012); s=min(s,boite(k-vec3(0.,-.66,0.),vec3(.255,.018,.125))-.012); r=mini(r,vec2(s,6.)); }
#ifdef SOCLE
  { vec3 q=p-SOCLE; float l=length(q.xz); vec2 w=vec2(l-.64,abs(q.y-.05)-.035); float s=min(max(w.x,w.y),0.)+length(max(w,0.))-.015; s=min(s,length(vec2(l-.50,q.y-.155))-.062); s=min(s,max(l-.50,abs(q.y-.13)-.05)); r=mini(r,vec2(s,5.)); }
#endif
#endif
  #ifdef SOL
  r=mini(r,vec2(p.y-(SOL),7.));
  { vec2 q=vec2(ax-DX+.06,p.z-P*floor(p.z/P+.5)); float l=length(q), y=p.y-(SOL); float b=max(l-.62,abs(y-.10)-.12); b=min(b,length(vec2(l-.52,y-.29))-.075); b=min(b,length(vec2(l-.47,y-.43))-.05); r=mini(r,vec2(b*.9,1.)); }
#endif
  if(p.z<ZMAX){
    float zr=p.z-P*clamp(floor(p.z/P+.5),-9.,ZCOL), zb=p.z+P*.5; zb=zb-P*clamp(floor(zb/P+.5),-8.,3.);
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
    { vec2 q=vec2(p.x,p.y-YS); float l=length(q); float v=max(RV-l,l-RV-.8);
      if(abs(v)<.5||v<0.){ float a=atan(q.y,q.x)/3.14159265*7.; float fa=(fract(a)-.5)*3.14159265/7.*RV, zz=abs(mod(p.z,P)-P*.5); vec2 k=abs(vec2(fa,zz-.98)); float c1=max(k.x-.86,k.y-.72), c2=max(k.x-.68,k.y-.54);
        float dedans=RV-l; v=max(v,-max(c1,-dedans-.16)); v=max(v,-max(c2,-dedans-.42)); }
      v=max(v,-q.y); float arc=max(max(RV-.22-l,l-RV-.3),abs(zr)-.46); arc=max(arc,-q.y);
      r=mini(r,vec2(min(v,arc),4.)); }
  } else r.x=min(r.x,max(p.z-ZMAX+.15,.05));
  return r; }
vec3 matiere(vec3 p, inout vec3 n, float m, out float brillant, out float rug){ brillant=0.; rug=0.;
  if(m>6.5){ brillant=.42; vec2 e=vec2(bruit(vec3(p.x*1.2,p.z*2.6,1.))-bruit(vec3(p.x*1.2+.4,p.z*2.6,1.)),bruit(vec3(p.x*1.2,p.z*2.6,7.))-bruit(vec3(p.x*1.2,p.z*2.6+.4,7.)))*.022; n=normalize(vec3(e.x,1.,e.y)); return mix(vec3(.66,.72,.86),vec3(.84,.74,.80),smoothstep(4.,-4.,p.x)); }
  if(m>1.5&&m<2.5&&n.y>.6){ brillant=.20; rug=.008; return marbre(p*1.25+vec3(9.,0.,2.),2.1)*.97; }
  if(m>2.5&&m<3.5){ vec3 c=marbre(p*.72+vec3(2.,4.,1.),.10+1.15*smoothstep(2.5,3.6,abs(p.x)));
    // l'appareil de pierre : de grands blocs, un joint fin et sa lèvre éclairée, à peine visibles
    float y=p.y+.62, rang=floor(y/.98), j=abs(fract(y/.98+.5)-.5)*.98, h=abs(fract(p.x/2.12+.5*mod(rang,2.)+.5)-.5)*2.12, l=min(j,h); float ton=h3(vec3(floor(p.x/2.12+.5*mod(rang,2.)),rang,4.));
    c*=.985+.030*ton; c*=1.-JOINTS*(1.-smoothstep(.002,.0065,l)); return c*(1.+.35*JOINTS*(1.-smoothstep(.001,.005,abs(l-.011)))); }
  if(m>5.5) return marbre(p*.9,.2)*1.02;
  if(m>3.5&&m<4.5) return marbre(p*.6,.25)*.99;
  return marbre(p*.9,.55); }
`;

/* ---------- Une rangée d'arches, vue de face, au bord d'un sol poli ou de l'eau ----------
   z=0 : le nu du mur, vers nous. Une arche tous les ESPACE m, large de 2 DEMI, naissance à NAISS.
   OUVERTE(i) : l'arche i donne sur le jour (ou la nuit) ; les autres sont des niches fermées. */
LIEUX.arches = `
const float FIN=60., FIN_OMBRE=40.;
#define REBONDS 6
#ifndef DECAL
#define DECAL 0.
#endif
#ifndef ARRIERE
#define ARRIERE 80.
#endif
#ifndef OUVERTE
#define OUVERTE(i) true
#endif
#ifndef LUMIERE
#define LUMIERE vec3(-.16,.40,-.90)
#endif
const vec3 SOLEIL=normalize(LUMIERE); const float LARGEUR=.022;
#ifdef JOUR_DERRIERE
const vec3 ECLAT=vec3(7.4,4.3,4.9)*FORCE, ECLAT_AIR=vec3(1.7,.85,1.12)*FORCE; float BRUME(vec3 p){ return p.z<-1.2?0.:.014; }
#elif defined(NUIT)
const vec3 ECLAT=vec3(.95,.44,.62)*FORCE, ECLAT_AIR=vec3(.16,.06,.10)*FORCE; float BRUME(vec3 p){ return .016; }
#else
const vec3 ECLAT=vec3(6.2,4.7,4.8)*FORCE, ECLAT_AIR=vec3(2.6,1.7,1.9)*FORCE; float BRUME(vec3 p){ return .018; }
#endif
float brumeur(vec3 q){ return .7+.7*bruit(q*vec3(.6,.4,.6)+3.); }
float cote(vec3 o, vec3 d){ return o.x+d.x*clamp((-.6-o.z)/min(d.z,-.001),0.,60.); } // par quelle arche sort le regard
vec3 ciel(vec3 o, vec3 d){
#ifdef NUIT
#ifdef JOUR_DERRIERE
  if(d.z>0.) return mix(vec3(.022,.032,.092),vec3(.046,.042,.108),.5-.5*d.x)*(.95+1.5*max(dot(d,vec3(-.62,.60,.50)),0.));
#endif
  if(d.z>0.) return mix(vec3(.030,.040,.115),vec3(.070,.055,.120),.5-.5*d.x)*1.6;
#ifdef JOUR_DERRIERE
  { vec2 k=d.xy/max(-d.z,.05); const vec4 P=PANORAMA; return pow(textureLod(uPose,vec2(P.x-(k.x-P.y)/P.z,P.w-k.y*16./(9.*P.z)),0.).rgb,vec3(2.2))*LUEUR; } // la mer de nuages de l'accueil, à l'envers : le soleil à droite
#endif
  float h=max(d.y+.10,0.); vec3 c=mix(vec3(.42,.120,.215),vec3(.120,.075,.215),smoothstep(.06,.16,h)); c=mix(c,vec3(.034,.050,.165),smoothstep(.12,.26,h)); return mix(c,vec3(.014,.020,.075),smoothstep(.24,.50,h))*LUEUR;
#else
  if(d.z>0.) return mix(vec3(.60,.70,1.0),vec3(.98,.80,.86),.5-.5*d.x)*FOND_CLAIR;
  float x=cote(o,d); vec3 c=mix(TEINTE_G,TEINTE_D,smoothstep(-1.5,1.5,x)); return mix(c*1.25,c+vec3(.12),smoothstep(0.,.5,d.y))*LUEUR;
#endif
}
vec3 air(vec3 o, vec3 d, float t){
#ifdef JOUR_DERRIERE
  return vec3(.026,.031,.086);
#endif
#ifdef NUIT
  return vec3(.050,.055,.150);
#else
  vec3 p=o+d*min(t,14.); return mix(vec3(.74,.84,1.14),vec3(1.10,.88,.96),clamp(.5-p.x*.08,0.,1.))*FOND_CLAIR*1.3;
#endif
}
vec3 soleil(vec3 p, vec3 n, inout vec3 force){
#ifdef LUNE
  if(rnd()<.5){ force=LUNE*2.; return normalize(vec3(-.70,.56,.44)); } force=ECLAT*2.;
#endif
#ifndef NUIT
  float x=p.x+SOLEIL.x*clamp(-p.z/min(SOLEIL.z,-.001),0.,50.); force=ECLAT*mix(TEINTE_G,TEINTE_D,smoothstep(-1.5,1.5,x))/1.1;
#endif
  return SOLEIL; }
float arc(vec2 q, float r){ return q.y<0.?abs(q.x)-r:length(q)-r; }
vec2 scene(vec3 p){
  vec2 r=vec2(p.y,2.);
#ifdef BORD
  { const float A=ARRIERE; float z=p.z+A; float b=boite(vec3(p.x,p.y+.075,z),vec3(90.,.060,A+BORD))-.015, c=boite(vec3(p.x,p.y+.215,z+.05),vec3(90.,.050,A+BORD))-.02; c=min(c,boite(vec3(p.x,p.y+.33,z+.12),vec3(90.,.045,A+BORD))-.012); r=vec2(b,2.); if(c<b) r=vec2(c,1.); }
#endif
  float i=clamp(floor((p.x-DECAL)/ESPACE+.5),-NOMBRE,NOMBRE); vec3 q=vec3(p.x-DECAL-i*ESPACE,p.y,p.z); vec2 a=vec2(q.x,q.y-NAISS);
  float trou=arc(a,DEMI);
  float mur=max(abs(p.z+.45)-.45,-trou); // un mur de 90 cm
  mur=max(mur,-max(trou-.24,-.13-p.z)); mur=min(mur,max(abs(trou-.30)-.035,abs(p.z)-.045)-.012); // l'arche en retrait, puis sa moulure
  if(!(OUVERTE(i))) mur=min(mur,max(max(trou-.05,-p.z-.75),p.z+.55)); // niche fermée
  { float x=abs(q.x); vec3 k=vec3(x-ESPACE*.5,q.y-NAISS,q.z+.44); float l=ESPACE*.5-DEMI+.03; float b=boite(k-vec3(0.,-.10,0.),vec3(l,.05,.50))-.012; b=min(b,boite(k-vec3(0.,-.01,0.),vec3(l+.05,.030,.56))-.012); b=min(b,boite(vec3(k.x,q.y-.14,k.z),vec3(l,.14,.50))-.012); mur=min(mur,b); }
#ifdef BLOCS
  mur=min(mur,max(max(abs(p.z+.42)-.50,p.y-.34),-trou)-.006); // le soubassement
  if(abs(mur)<.08){ // les joints : assises croisées, claveaux autour de chaque arche
    float rang=floor(p.y/.50), j=abs(fract(p.y/.50+.5)-.5)*.50, h=abs(fract(p.x/1.42+.5*mod(rang,2.)+.5)-.5)*1.42; bool tour=a.y>0.&&trou<.60&&p.z>-.20;
    if(tour){ float an=atan(a.x,a.y)/.2618; j=abs(fract(an)-.5)>.5?0.:min(.2618*length(a)*(.5-abs(fract(an)-.5)),9.); } else if(p.z>-.03) j=min(j,h);
    if(a.y>0.&&p.z>-.20) j=min(j,abs(trou-.60));
    mur+=.015*(1.-smoothstep(.002,.018,j))*max(smoothstep(0.,.05,trou),smoothstep(.18,.27,-p.z)*smoothstep(.05,.14,p.z+.90)); }  // un joint s'arrête avant l'arête : pas d'encoche sur le ciel
#endif
#ifndef SANS_CORNICHE
  { float y=p.y-NAISS-DEMI-.95; float c=max(abs(y)-.05,abs(p.z+.40)-.52)-.012; c=min(c,max(abs(y-.15)-.07,abs(p.z+.40)-.62)-.012); c=min(c,max(abs(y-.31)-.05,abs(p.z+.40)-.74)-.012); mur=min(mur,c); }
#endif
  return r.x<mur?r:vec2(mur,1.); }
vec3 sombre(vec3 p, float fv){ vec3 g=p*.42+vec3(3.7,1.2,8.1); float w=fbm(g*1.15), w2=fbm(g*2.6+13.); float s=dot(g,vec3(.62,.50,.60))*.95+w*1.55+w2*.34; float v=veine(s,.010)*smoothstep(.42,.64,bruit(g*.85+5.)); return vec3(.105,.125,.265)*(.7+.6*w)+vec3(.24,.24,.40)*v*fv; }
vec3 matiere(vec3 p, inout vec3 n, float m, out float brillant, out float rug){ brillant=0.; rug=0.;
  if(m>1.5){
#ifdef EAU
    brillant=EAU; float f=exp(-length(p.xz-uCam.xz)*.05); vec2 e=vec2(bruit(vec3(p.x*1.1,p.z*3.2,1.))-bruit(vec3(p.x*1.1+.4,p.z*3.2,1.)),bruit(vec3(p.x*1.1,p.z*3.2,7.))-bruit(vec3(p.x*1.1,p.z*3.2+.4,7.)))*.030*f; n=normalize(vec3(e.x,1.,e.y));
#ifdef NUIT
    return vec3(.030,.042,.12);
#else
    return vec3(.70,.72,.80);
#endif
#else
    brillant=.16; rug=.012;
#ifdef NUIT
    return sombre(p*.8+7.,.55)*.8;
#else
    return marbre(p*1.1+vec3(9.,0.,2.),1.6)*.97;
#endif
#endif
  }
#ifdef NUIT
  return sombre(p,0.);
#else
  return marbre(p*.8,.8);
#endif
}
`;

/* ---------- Un étage de la salle : le mur, deux pilastres, le bord poli du sol, des draps sur les côtés ----------
   y=0 : le sol ; z=0 : le nu du mur ; le sol avance de BORD vers nous, puis s'arrête net sur l'étage du dessous. */
LIEUX.etage = `
const float FIN=60., FIN_OMBRE=30.;
#define REBONDS 6
#ifndef BORD
#define BORD 1.5
#endif
const vec3 SOLEIL=normalize(vec3(-.62,.50,.60)); const float LARGEUR=.010; const vec3 ECLAT=vec3(1.05,.90,.89)*FORCE, ECLAT_AIR=vec3(0.);
float BRUME(vec3 p){ return .010; } float brumeur(vec3 q){ return 1.; }
vec3 ciel(vec3 o, vec3 d){ float g=clamp(.5+.55*d.x-o.x*.10,0.,1.); g=mix(g,clamp(.5-o.x*.12,0.,1.),.75); vec3 c=mix(vec3(.72,.88,1.30),vec3(1.28,.90,1.00),g); c=mix(c,vec3(1.05,1.02,1.08),smoothstep(.1,.95,d.y)*.6); float k=max(dot(d,vec3(-.62,.42,.66)),0.); return c*(.42+1.25*k*k); }
vec3 air(vec3 o, vec3 d, float t){ return vec3(.80,.78,.90); }
vec3 soleil(vec3 p, vec3 n, inout vec3 force){
#ifdef TACHE
  const vec4 T=TACHE; vec2 q=p.xy-SOLEIL.xy/SOLEIL.z*p.z, w=q-T.xy; w.x+=w.y*.34; float f=w.y<0.?abs(w.x)-T.z:length(w)-T.z; force*=(1.-smoothstep(-.03,.03,f))*(1.-smoothstep(T.w*.35,T.w,-w.y));
#endif
  return SOLEIL; }
vec2 scene(vec3 p){
  vec2 r=vec2(max(p.z,-p.y-.3),3.); float ax=abs(p.x); // le mur
  { float z=p.z-BORD*.5+.5, l=BORD*.5+.5; float b=boite(vec3(p.x,p.y+.075,z),vec3(14.,.060,l))-.015, c=boite(vec3(p.x,p.y+.215,z+.05),vec3(14.,.050,l))-.02; c=min(c,boite(vec3(p.x,p.y+.33,z+.12),vec3(14.,.045,l))-.012); r=mini(r,vec2(b,2.)); r=mini(r,vec2(c,5.)); }
  { vec3 k=vec3(ax-3.94,p.y,p.z); float s=max(pilastre(k,.235,.10),.30-p.y); s=min(s,boite(k-vec3(0.,.10,0.),vec3(.33,.10,.20))-.012); s=min(s,boite(k-vec3(0.,.235,0.),vec3(.29,.022,.155))-.018); s=min(s,boite(k-vec3(0.,.30,0.),vec3(.255,.018,.125))-.012);
    s=min(s,boite(vec3(p.x,p.y-.13,p.z),vec3(14.,.13,.035))-.008); s=min(s,boite(vec3(p.x,p.y-.285,p.z),vec3(14.,.018,.05))-.012); r=mini(r,vec2(s,6.)); } // les bases et la plinthe
#ifdef DRAP_G
  r=mini(r,vec2(drap(vec3(p.x+4.55,p.y,p.z),DRAP_G,.85,.27,11.),8.));
#endif
#ifdef DRAP_D
  r=mini(r,vec2(drap(vec3(4.55-p.x,p.y,p.z),DRAP_D,.85,.27,13.),8.));
#endif
  return r; }
vec3 matiere(vec3 p, inout vec3 n, float m, out float brillant, out float rug){ brillant=0.; rug=0.;
  if(m>7.5) return vec3(.90,.885,.91);
  if(m>5.5) return marbre(p*.9,.2)*1.02;
  if(m>4.5) return marbre(p*.9,.5);
  if(m>2.5) return marbre(p*.72+vec3(2.,4.,1.),.10+.9*smoothstep(3.1,3.7,abs(p.x)));
  if(n.y>.6){ brillant=.22; rug=.010; return marbre(p*1.25+vec3(9.,0.,2.),2.1)*.97; } return marbre(p*.9,.5); }
`;

/* ---------- CRM/ERP : la salle des modules ----------
   Cinq niches cintrées dans le mur, un objet de marbre dans chacune. Le mur est nu au-dessus et au-dessous : c'est là que la
   page écrit (retour de Célian du 26/12/2026 : plus de texte sur les piédestaux). z=0 : le nu du mur. */
LIEUX.modules = `
const float FIN=40., FIN_OMBRE=16.;
#define REBONDS 6
#define VERRE 31.
bool sansVerre=false; // l'ampoule du sablier est de verre : voir verre.mjs
const float PAS=1.51, RN=.50, TAB=1.36, NAIS=2.20; // écart des niches, leur rayon, la tablette, la naissance du cintre
const vec3 SOLEIL=normalize(vec3(-.68,.50,.54)); const float LARGEUR=.028; const vec3 ECLAT=vec3(1.62,1.42,1.24)*FORCE, ECLAT_AIR=vec3(0.);
float BRUME(vec3 p){ return .004; } float brumeur(vec3 q){ return 1.; }
vec3 ciel(vec3 o, vec3 d){ float g=clamp(.5+.6*d.x,0.,1.); vec3 c=mix(vec3(1.08,.96,.93),vec3(.76,.88,1.12),g); float k=max(dot(d,vec3(-.74,.34,.58)),0.); return c*(.21+1.10*k*k*k); }
vec3 air(vec3 o, vec3 d, float t){ return vec3(.80,.79,.84); }
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ return SOLEIL; }
mat2 tour(float a){ float c=cos(a), s=sin(a); return mat2(c,-s,s,c); }
float oeuf(vec2 q, vec2 r){ float a=length(q/r), b=length(q/(r*r)); return a*(a-1.)/max(b,1e-4); }
float feuille(vec3 q, vec3 r){ float a=length(q/r), b=length(q/(r*r)); return a*(a-1.)/max(b,1e-4); }
float cyl(vec3 q, float r, float h, float a){ vec2 w=vec2(length(q.xz)-r+a,abs(q.y)-h+a); return min(max(w.x,w.y),0.)+length(max(w,0.))-a; }
float tore(vec3 q, float R, float r){ return length(vec2(length(q.xz)-R,q.y))-r; }
vec2 dore(float d, float o){ return o<d?vec2(o,10.):vec2(d,9.); }
// les clients : une amphore à deux anses
vec2 amphore(vec3 q){ q.xz=tour(.42)*q.xz; float l=length(q.xz);
  float d=oeuf(vec2(l,q.y-.60),vec2(.270,.37)); d=doux2(d,max(l-.072-.055*smoothstep(.98,1.12,q.y),abs(q.y-.99)-.13),.075); d=doux2(d,cyl(q-vec3(0.,.19,0.),.050,.11,.01),.09);
  d=min(d,cyl(q-vec3(0.,.062,0.),.135,.026,.012)); d=min(d,cyl(q-vec3(0.,.020,0.),.165,.020,.008)); d=min(d,tore(q-vec3(0.,1.12,0.),.126,.021));
  vec3 a=vec3(abs(q.x)-.180,q.y-.945,q.z); float h=length(vec2(length(a.xy*vec2(1.,.70))-.118,a.z))-.022; h=max(h,-a.x-.075); d=doux2(d,h*.8,.025);
  return dore(d*.8,tore(q-vec3(0.,1.005,0.),.083,.011)); }
// la facturation : des piles de pièces inégales
vec2 pieces(vec3 q){ float d=1e3, o=1e3; const vec4 P[4]=vec4[4](vec4(-.23,-.10,.150,.946),vec4(.075,-.17,.150,.645),vec4(.265,.07,.145,.387),vec4(-.03,.15,.145,.215)); // x, z, rayon, hauteur
  float n=floor(q.y/.043), f=abs(fract(q.y/.043)-.5);
  for(int i=0;i<4;i++){ vec4 c=P[i]; vec3 k=q-vec3(c.x,c.w*.5,c.y); if(k.y<c.w*.5) k.xz+=.011*vec2(sin(n*2.7+float(i)*1.3),cos(n*3.9+float(i)*2.1)); d=min(d,cyl(k,c.z-.012*smoothstep(.34,.5,f),c.w*.5,.007)); if(i==2) o=tore(q-vec3(c.x+.011*sin(8.*2.7+2.6),c.w-.021,c.y+.011*cos(8.*3.9+4.2)),c.z-.002,.007); }
  { vec3 k=q-vec3(.245,.150,.262); k.yz=tour(.30)*k.yz; d=min(d,length(max(vec2(length(k.xy)-.138,abs(k.z)-.012),0.))-.007); d=min(d,length(vec2(length(k.xy)-.108,abs(k.z)-.019))-.005); } // une pièce debout, appuyée sur la pile
  return dore(d*.75,o); }
// les ressources humaines : une couronne de laurier debout
vec2 laurier(vec3 q){ float s=boite(q-vec3(0.,.040,0.),vec3(.215,.030,.110))-.010; s=min(s,boite(q-vec3(0.,.092,0.),vec3(.165,.014,.080))-.008);
  q.y-=.565; q.yz=tour(-.10)*q.yz; const float R=.37; float l=length(q.xy), b=length(vec2(l-R,q.z))-.15; if(b>.06) return vec2(min(s,b),9.);
  float a=atan(abs(q.x),-q.y); const float pas=.092; float i0=floor(a*R/pas), d=max(length(vec2(l-R,q.z))-.015,(a-2.80)*R), o=1e3; vec2 m=vec2(abs(q.x),q.y);
  for(int j=-1;j<2;j++){ float i=clamp(i0+float(j),0.,10.), c=(i+.35)*pas/R; vec2 rad=vec2(sin(c),-cos(c)), tan2=vec2(cos(c),sin(c)), e=m-rad*R; float u=dot(e,tan2), v=dot(e,rad);
    for(int k=-1;k<2;k++){ float w=float(k)*.62, ca=cos(w), sa=sin(w); d=min(d,feuille(vec3(u*ca+v*sa-.078,(v*ca-u*sa),q.z-(k==0?.034:.004)-.25*(u*ca+v*sa-.078)*(k==0?.5:1.)),vec3(.082,.031,.013))); }
    if(mod(i,3.)==1.) o=min(o,length(vec3(u-.02,v-.040,q.z-.040))-.013); }
  o=min(o,length(vec2(length(vec2(q.y+R,q.z))-.024,q.x))-.015); vec2 r=dore(d*.7,o*.8); return s<r.x?vec2(s,9.):r; }
// le planning : un sablier, deux ampoules de verre et leur sable d'or
#ifdef GESTES
// en marche (sablier.mjs, gestes-poses.mjs) : il coule, ou il sort de sa niche et se retourne autour de son propre axe
float sable(vec3 v, float f){ float l=length(v.xz); if(uGeste2.w>1.5){ vec3 n=vec3(sin(uGeste.y),cos(uGeste.y),0.); float d=dot(v,n); return max(max(f,v.y-.004),d+uGeste.w*length(v-n*d)-uGeste.z); }
  float s=max(f,v.y>0.?v.y-uGeste.x-uGeste.y*l:v.y+uGeste.z+uGeste.w*l); return uGeste2.z>0.?min(s,max(l-uGeste2.z,max(v.y-.012,-uGeste.z-.010-v.y))):s; }
#endif
vec2 sablier(vec3 q){
#ifdef GESTES
  q.yz-=uGeste2.xy;
#endif
  q.xz=tour(.30)*q.xz; q.y-=.560;
#ifdef GESTES
  if(uGeste2.w>1.5) q.xy=tour(uGeste.x)*q.xy;
#endif
  float y=abs(q.y), l=length(q.xz);
  float d=cyl(vec3(q.x,y-.470,q.z),.255,.026,.010); d=min(d,cyl(vec3(q.x,y-.528,q.z),.285,.032,.012)); d=min(d,tore(vec3(q.x,y-.440,q.z),.150,.016));
  float v=oeuf(vec2(l,y-.232),vec2(.178,.222)); v=doux2(v,max(l-.032,y-.12),.07); float s=max(v+.016,y-.430);
  
#ifdef GESTES
  s=sable(q,s);
#else
  s=max(s,q.y>0.?q.y-.170-.20*l:q.y+.235+.55*l); s=min(s,max(l-.0065,abs(q.y+.13)-.17));
#endif
  // un creux en haut, un tas en bas, le filet
  vec2 c=abs(q.xz)-.158; float k=max(length(c)-.017-.012*smoothstep(.10,0.,y)-.006*smoothstep(.36,.42,y),y-.46); d=min(d,k*.9); vec2 r=mini(dore(d*.85,tore(q,.046,.011)),vec2(s*.8,32.)); return sansVerre?r:mini(r,vec2(v*.8,31.)); }
// l'extranet : une grande clé
vec2 clef(vec3 q){ float s=boite(q-vec3(0.,.040,0.),vec3(.185,.030,.120))-.010; s=min(s,boite(q-vec3(0.,.092,0.),vec3(.130,.014,.080))-.008); q.xz=tour(-.38)*q.xz;
  vec3 a=q-vec3(0.,.985,0.); float d=length(vec2(length(a.xy)-.130,a.z))-.031;
  for(int i=0;i<3;i++){ float w=(float(i)-1.)*1.5708; vec2 c=vec2(sin(w),cos(w))*.130; d=min(d,length(vec2(length(a.xy-c*1.42)-.050,a.z))-.021); } // le trèfle
  d=min(d,cyl(q-vec3(0.,.475,0.),.035,.385,.01)); d=min(d,tore(q-vec3(0.,.835,0.),.030,.026)); d=min(d,tore(q-vec3(0.,.715,0.),.030,.020));
  float b=boite(q-vec3(.115,.270,0.),vec3(.092,.105,.020))-.006; b=max(b,-boite(q-vec3(.190,.270,0.),vec3(.070,.016,.1))); b=max(b,-boite(q-vec3(.120,.375,0.),vec3(.018,.040,.1))); b=max(b,-boite(q-vec3(.120,.165,0.),vec3(.018,.040,.1))); d=min(d,b);
  vec2 r=dore(d*.9,tore(q-vec3(0.,.775,0.),.036,.013)); return s<r.x?vec2(s,9.):r; }
vec2 scene(vec3 p){
  float i=clamp(floor(p.x/PAS+.5),-2.,2.); vec3 q=vec3(p.x-i*PAS,p.y,p.z);
  float creux=length(vec3(q.x,max(p.y-NAIS,0.),p.z))-RN; vec2 r=vec2(max(p.z,-max(creux,TAB-p.y)),3.); // le mur et ses niches en demi-coupole
  { float a=p.y<NAIS?abs(q.x)-RN:length(vec2(q.x,p.y-NAIS))-RN; float c=max(abs(a-.062)-.026,abs(p.z)-.030)-.008; c=min(c,max(abs(a-.018)-.012,abs(p.z)-.014)-.006); r=mini(r,vec2(max(c,TAB-p.y),6.));
    float x=abs(q.x); vec3 k=vec3(q.x,p.y-TAB+.034,p.z); float t=boite(k,vec3(.580,.026,.150))-.008; t=min(t,boite(k+vec3(0.,.055,0.),vec3(.556,.020,.115))-.010); t=min(t,boite(k+vec3(0.,.095,0.),vec3(.532,.012,.088))-.008); r=mini(r,vec2(t,6.)); } // la tablette
  { vec3 o=q-vec3(0.,TAB,-.10);
#ifdef GESTES
    float b=boite(o-(i==1.?vec3(0.,.68,.40):vec3(0.,.60,.03)),i==1.?vec3(.70,.72,.78):vec3(.42,.60,.36)); if(i!=1.) r.x=min(r.x,max(abs(p.x-PAS)-PAS*.5+.02,.02)); // une case voisine ne saute pas par-dessus l'objet qui sort
#else
    float b=boite(o-vec3(0.,.60,.03),vec3(.42,.60,.36));
#endif
    if(b>.08) r=mini(r,vec2(b,9.)); else r=mini(r,i<-1.5?amphore(o):i<-.5?pieces(o):i<.5?laurier(o):i<1.5?sablier(o+vec3(0.,0.,.030)):clef(o)); }
  return r; }
const vec3 IVOIRE=vec3(1.035,1.,.925);
vec3 matiere(vec3 p, inout vec3 n, float m, out float brillant, out float rug){ brillant=0.; rug=0.;
  if(m>31.5) return vec3(.80,.60,.31)*(.88+.24*bruit(p*240.));
  if(m>30.5){ brillant=1.; rug=.004; return vec3(1.); }
  if(m>9.5){ brillant=.30; rug=.22; return vec3(.78,.50,.17); }
  if(m>8.5){ brillant=.035; rug=.10; return marbre(p*2.2+vec3(4.,1.,7.),.9)*IVOIRE*1.04; }
  if(m>5.5) return marbre(p*.9+vec3(0.,3.,0.),.7)*IVOIRE*1.01;
  if(m>2.5){ if(p.z<-.02) return marbre(p*1.6+vec3(6.,2.,3.),1.2)*vec3(.60,.635,.76); // le fond des niches, une pierre plus sombre : l'objet s'en détache
    return marbre(p*1.25+vec3(2.,4.,1.),.12)*IVOIRE; }
  return marbre(p*.9,.5)*IVOIRE; }
`;

/* ---------- CRM/ERP : le bas de la salle des modules ----------
   Sous une moulure, la même pierre que le fond des niches, puis le sol poli où l'écran est posé. y=0 : le sol ; z=0 : le mur. */
LIEUX.etabli = `
const float FIN=40., FIN_OMBRE=16.;
#define REBONDS 6
const vec3 SOLEIL=normalize(vec3(-.68,.50,.54)); const float LARGEUR=.028; const vec3 ECLAT=vec3(1.62,1.42,1.24)*FORCE, ECLAT_AIR=vec3(0.);
float BRUME(vec3 p){ return .004; } float brumeur(vec3 q){ return 1.; }
vec3 ciel(vec3 o, vec3 d){ float g=clamp(.5+.6*d.x,0.,1.); vec3 c=mix(vec3(1.08,.96,.93),vec3(.76,.88,1.12),g); float k=max(dot(d,vec3(-.74,.34,.58)),0.); return c*(.21+1.10*k*k*k); }
vec3 air(vec3 o, vec3 d, float t){ return vec3(.80,.79,.84); }
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ return SOLEIL; }
vec2 scene(vec3 p){
  vec2 r=vec2(max(p.z,-p.y-.3),3.); const float H=3.02;
  { float m=boite(vec3(p.x,p.y-H-.06,p.z),vec3(14.,.030,.110))-.010; m=min(m,boite(vec3(p.x,p.y-H,p.z),vec3(14.,.026,.078))-.012); m=min(m,boite(vec3(p.x,p.y-H+.058,p.z),vec3(14.,.012,.050))-.008); m=min(m,max(-p.y+H+.05,p.z-.02)); r=mini(r,vec2(m,6.)); } // la moulure, et le mur clair au-dessus
  { float z=p.z-BORD*.5+.5, l=BORD*.5+.5; float b=boite(vec3(p.x,p.y+.075,z),vec3(14.,.060,l))-.015, c=boite(vec3(p.x,p.y+.215,z+.05),vec3(14.,.050,l))-.02; r=mini(r,vec2(b,2.)); r=mini(r,vec2(c,5.)); }
  { float s=boite(vec3(p.x,p.y-.13,p.z),vec3(14.,.13,.060))-.008; s=min(s,boite(vec3(p.x,p.y-.275,p.z),vec3(14.,.016,.074))-.010); r=mini(r,vec2(s,6.)); }
  return r; }
const vec3 IVOIRE=vec3(1.035,1.,.925), OMBREE=vec3(.55,.595,.76);
vec3 matiere(vec3 p, inout vec3 n, float m, out float brillant, out float rug){ brillant=0.; rug=0.;
  if(m>5.5) return marbre(p*.9+vec3(0.,3.,0.),.7)*(p.y<.4?OMBREE*1.08:IVOIRE*1.01);
  if(m>4.5) return marbre(p*.9,.6)*IVOIRE;
  if(m>2.5) return marbre(p*1.1+vec3(6.,2.,3.),.15)*OMBREE;
  if(n.y>.6){ brillant=.26; rug=.010; vec2 c=vec2(p.x/1.51+.5,p.z/1.30); vec2 e=(.5-abs(fract(c)-.5))*vec2(1.51,1.30); float g=h3(vec3(floor(c),3.)); // les dalles, chacune avec ses veines
    return marbre(p*1.25+vec3(9.+g*7.,0.,2.+g*11.),2.6)*IVOIRE*(.80+.14*g)*mix(.62,1.,smoothstep(.003,.010,min(e.x,e.y))); }
  return marbre(p*.9,.5)*IVOIRE; }
`;

/* ---------- CRM/ERP : le grand escalier ----------
   Quatre paliers de marbre qui montent vers la droite, vus de côté et d'un peu haut, le long d'un grand mur bleu nuit, nu : la
   page écrit dessus, au-dessus des marches. Pierre ivoire sous la lune, ombres bleues ; une petite lampe à huile par palier, pour que l'oeil monte de l'une à l'autre.
   y=0 : la terrasse. */
LIEUX.escalier = `
const float FIN=40., FIN_OMBRE=16.;
#define REBONDS 5
const float X0=-3.62, PALIER=1.495, VOLEE=.42, H0=.42, MARCHE=.14, PROF=1.5;
#define FLAMME vec3(3.4,1.75,.62)
const vec3 SOLEIL=normalize(vec3(-.66,.60,.45)); const float LARGEUR=.02; const vec3 ECLAT=vec3(.37,.40,.52)*FORCE, ECLAT_AIR=vec3(0.);
float BRUME(vec3 p){ return .010; } float brumeur(vec3 q){ return 1.; }
vec3 ciel(vec3 o, vec3 d){ return mix(vec3(.022,.032,.074),vec3(.040,.034,.070),.5+.5*d.x)*(1.+2.*max(dot(d,vec3(-.62,.60,.50)),0.)); }
vec3 air(vec3 o, vec3 d, float t){ return vec3(.020,.028,.078); }
vec3 lampe(float x){ float v=clamp(floor((x-X0+.42)/(PALIER+VOLEE)),0.,3.); return vec3(X0+v*(PALIER+VOLEE)+.30,H0+v*3.*MARCHE,-.42); }
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ if(rnd()<.5){ force=ECLAT*2.; return SOLEIL; }
  bool mur=p.z<.02-PROF; vec3 l=lampe(mur?X0+floor(rnd()*4.)*(PALIER+VOLEE)+.1:p.x)+vec3(0.,.215,0.)+(vec3(rnd(),rnd(),rnd())-.5)*.05-p; float d=length(l); portee=d; force=vec3(1.,.52,.24)*VIF*LAMPES*(mur?56./(d*d+.012):13./(d*d+.16)); return l/d; } // le sol reçoit sa lampe, le mur garde un halo derrière chacune
vec2 scene(vec3 p){
  float z=abs(p.z+PROF*.5)-PROF*.5, s=1e3, nez=1e3;
  for(int i=0;i<10;i++){ int v=(i+2)/3; float k=i==0?0.:float((i-1)-3*(v-1)); float x=X0+(i==0?0.:float(v)*(PALIER+VOLEE)-VOLEE+k*VOLEE*.5), h=H0+float(i)*MARCHE;
    s=min(s,max(x-p.x,p.y-h+.038)); float fin=i==9?30.:x+(i%3==0?PALIER:VOLEE*.5); vec2 q=vec2(max(x-.012-p.x,p.x-fin),abs(p.y-h+.019)-.019); nez=min(nez,min(max(q.x,q.y),0.)+length(max(q,0.))); }
  float bloc=max(s,z); 
  if(abs(bloc)<.06&&p.z>-.03){ float r=floor((p.y+.001)/.42), j=min(abs(fract(p.y/.42+.5)-.5)*.42,abs(fract((p.x-X0)/.92+.5*mod(r,2.)+.5)-.5)*.92); bloc+=.012*(1.-smoothstep(.002,.014,j)); } // l'appareil de pierre
  vec2 r=vec2(bloc,1.); r=mini(r,vec2(p.z+PROF,3.)); r=mini(r,vec2(max(nez,abs(p.z+PROF*.5)-PROF*.5-.012)-.006,6.));
  r=mini(r,vec2(max(max(X0-.03-p.x,p.y-.13),z-.045)-.006,6.)); // la plinthe
  { vec3 q=p-lampe(p.x); float l=length(q.xz); float c=max(l-mix(.034,.066,smoothstep(.012,.070,q.y)),abs(q.y-.036)-.034)-.004; r=mini(r,vec2(c*.8,10.)); // la lampe à huile et sa flamme
    q=souffle(q,.085,.085); l=length(q.xz); float h=clamp((q.y-.085)/.085,0.,1.); r=mini(r,vec2(max(l-.020*sqrt(max(1.-h,0.))*(.55+1.2*h*(1.-h)*2.),abs(q.y-.128)-.043)*.6,40.)); }
  { float l=(BORD+PROF+.5)*.5, c=(BORD-PROF-.5)*.5; float b=boite(vec3(p.x,p.y+.075,p.z-c),vec3(30.,.060,l))-.015, m=boite(vec3(p.x,p.y+.215,p.z-c+.05),vec3(30.,.050,l))-.02; r=mini(r,vec2(b,2.)); r=mini(r,vec2(m,5.)); }
  return r; }
vec3 matiere(vec3 p, inout vec3 n, float m, out float brillant, out float rug){ brillant=0.; rug=0.; const vec3 NUITE=vec3(.97,.88,.75);
  if(m>9.5&&m<10.5){ brillant=.30; rug=.22; return vec3(.70,.44,.17); }
  if(m>1.5&&m<2.5&&n.y>.6){ brillant=.26; rug=.010; return marbre(p*1.1+vec3(9.,0.,2.),1.8)*vec3(.34,.36,.44); }
  if(m>5.5&&n.y>.6){ brillant=.06; rug=.05; return marbre(p*1.2,.9)*NUITE*1.10; }
  if(m>2.5&&m<3.5) return marbre(p*.9+vec3(2.,1.,6.),.25)*vec3(.070,.086,.200);
  if(n.x<-.6&&p.z<-.03) return marbre(p*1.2,.6)*NUITE*1.04; // les contremarches prennent la lune
  return m>5.5?marbre(p*.9+vec3(1.,2.,4.),.5)*vec3(.80,.78,.86):marbre(p*.9+vec3(1.,2.,4.),1.2)*vec3(.36,.39,.60); }
`;

/* ---------- CRM/ERP : les deux portes ----------
   Deux portes de pierre côte à côte, à gauche ; le mur de droite est nu, le tableau de la page y prend place. Le soleil du
   matin ne touche que la seconde. y=0 : le sol ; z=0 : le nu du mur. */
LIEUX.portes = `
const float FIN=40., FIN_OMBRE=16.;
#define REBONDS 6
const float MI=-3.60, CX=1.25, DL=.80, DH=3.06, BAS=.26, RANG=.690; // axe des portes, demi-largeur, hauteur, premier panneau, pas des panneaux
const vec3 SOLEIL=normalize(vec3(-.60,.52,.61)); const float LARGEUR=.016; const vec3 ECLAT=vec3(1.50,1.27,1.05)*FORCE, ECLAT_AIR=vec3(0.);
float BRUME(vec3 p){ return .004; } float brumeur(vec3 q){ return 1.; }
vec3 ciel(vec3 o, vec3 d){ float g=clamp(.5+.6*d.x,0.,1.); vec3 c=mix(vec3(.93,.93,1.12),vec3(1.06,.93,.98),g); float k=max(dot(d,vec3(-.70,.40,.59)),0.); return c*(.43+1.05*k*k*k); }
vec3 air(vec3 o, vec3 d, float t){ return vec3(.80,.79,.84); }
// une haute fenêtre cintrée, derrière nous : sa tache de soleil couvre la porte de droite
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ vec2 q=p.xy-SOLEIL.xy/SOLEIL.z*p.z, w=q-vec2(MI+CX+.10,2.66); w.x+=(w.y)*.16; float f=w.y<0.?abs(w.x)-1.16:length(w)-1.16;
  float croix=min(abs(w.x)-.028,min(abs(w.y+.02)-.028,abs(w.y+1.55)-.028)); force*=(1.-smoothstep(-.02,.02,f))*smoothstep(-.012,.012,croix); return SOLEIL; }
vec2 scene(vec3 p){
  float c=p.x<MI?-1.:1.; vec3 q=vec3(p.x-MI-c*CX,p.y,p.z); vec2 r=vec2(max(max(p.z,-p.y-.3),-max(max(abs(q.x)-DL,p.y-DH),-p.z-.6)),3.);
  { float x=abs(q.x); float a=max(x-DL,p.y-DH); float m=max(abs(a-.075)-.075,abs(p.z)-.045)-.010; m=min(m,max(abs(a-.125)-.022,abs(p.z)-.075)-.012); m=min(m,max(abs(a-.018)-.016,abs(p.z)-.060)-.008); m=max(m,-p.y); // le chambranle
    m=min(m,boite(vec3(q.x,p.y-DH-.27,p.z),vec3(DL+.20,.045,.100))-.012); m=min(m,boite(vec3(q.x,p.y-DH-.355,p.z),vec3(DL+.27,.028,.165))-.012); m=min(m,boite(vec3(q.x,p.y-DH-.405,p.z),vec3(DL+.31,.012,.200))-.008); r=mini(r,vec2(m,6.)); } // la corniche
  { float k=clamp(floor((p.y-BAS)/RANG),0.,3.); vec3 b=vec3(q.x,p.y-BAS-(k+.5)*RANG,p.z+.20); float cr=max(abs(b.x)-DL+.13,abs(b.y)-RANG*.5+.050); // le battant et ses quatre panneaux
    float d=max(max(b.z,abs(q.x)-DL+.012),-b.z-.1); d=max(d,-max(cr,-b.z-.034)); d=min(d,length(vec2(cr+.004,b.z+.002))-.017); d=min(d,max(max(abs(cr+.030)-.012,b.z+.014),-b.z-.05)-.006); r=mini(r,vec2(d,c<0.?11.:12.)); }
  { vec3 h=vec3(q.x-c*(DL-.085),p.y-1.64,p.z+.165); float g=length(h)-.022; g=min(g,length(vec2(length(h.xy+vec2(0.,.050))-.046,h.z-.018))-.009); r=mini(r,vec2(g,10.)); } // l'anneau
  { float z=p.z-BORD*.5+.5, l=BORD*.5+.5; float b=boite(vec3(p.x,p.y+.075,z),vec3(14.,.060,l))-.015, e=boite(vec3(p.x,p.y+.215,z+.05),vec3(14.,.050,l))-.02; r=mini(r,vec2(b,2.)); r=mini(r,vec2(e,5.)); }
  { float hors=max(abs(q.x)-DL-.16,-9.); float s=boite(vec3(p.x,p.y-.13,p.z),vec3(14.,.13,.050))-.008; s=min(s,boite(vec3(p.x,p.y-.275,p.z),vec3(14.,.016,.062))-.010); s=max(s,-hors); r=mini(r,vec2(s,6.)); }
  return r; }
const vec3 IVOIRE=vec3(1.035,1.,.925);
vec3 matiere(vec3 p, inout vec3 n, float m, out float brillant, out float rug){ brillant=0.; rug=0.;
  if(m>10.5){ brillant=.03; rug=.12; float k=clamp(floor((p.y-BAS)/RANG),0.,3.), cr=max(abs(abs(p.x-MI)-CX)-DL+.13,abs(p.y-BAS-(k+.5)*RANG)-RANG*.5+.050); // la gorge autour de chaque panneau garde un peu d'ombre
    float g=1.-.30*(1.-smoothstep(.004,.013,abs(cr+.052)))-.16*(1.-smoothstep(.003,.012,abs(cr-.016))); return m>11.5?marbre(p*1.3+vec3(5.,2.,1.),.55)*vec3(1.05,1.,.90)*g:marbre(p*1.3+vec3(1.,6.,4.),.55)*vec3(.80,.86,1.0)*g; }
  if(m>9.5){ brillant=.32; rug=.20; return vec3(.78,.50,.17); }
  if(m>5.5) return marbre(p*1.1+vec3(0.,3.,0.),1.1)*IVOIRE*1.01;
  if(m>4.5) return marbre(p*.9,.6)*IVOIRE;
  if(m>2.5) return marbre(p*1.0+vec3(3.,7.,2.),.06)*IVOIRE*.97; // le marbre se calme là où la page écrit
  if(n.y>.6){ brillant=.26; rug=.010; vec2 c=vec2(p.x/1.448+.5,p.z/1.10); vec2 e=(.5-abs(fract(c)-.5))*vec2(1.448,1.10); float g=h3(vec3(floor(c),5.));
    return marbre(p*1.25+vec3(9.+g*7.,0.,2.+g*11.),2.4)*IVOIRE*(.80+.14*g)*mix(.62,1.,smoothstep(.003,.010,min(e.x,e.y))); }
  return marbre(p*.9,.5)*IVOIRE; }
`;

/* ---------- CRM/ERP : la galerie, la nuit ----------
   Trois cadres sur un mur de marbre sombre, chacun sous sa lampe. L'image posée (uPose) contient les trois écrans côte à
   côte : le sol poli les reflète. y=0 : le sol ; z=0 : le nu du mur. */
LIEUX.galerie = `
const float FIN=40., FIN_OMBRE=16.;
#define REBONDS 5
const float PAS=2.47, CL=1.05, CB=1.90, CH=3.41; // écart des cadres, demi-largeur de l'écran, son bas, son haut
const vec3 SOLEIL=normalize(vec3(-.10,.80,.59)); const float LARGEUR=.05; const vec3 ECLAT=vec3(.62,.50,.44)*FORCE, ECLAT_AIR=vec3(0.);
float BRUME(vec3 p){ return .006; } float brumeur(vec3 q){ return 1.; }
vec3 ciel(vec3 o, vec3 d){ return mix(vec3(.040,.054,.138),vec3(.066,.056,.132),.5+.5*d.x)*(1.+1.6*max(d.y,0.)); }
vec3 air(vec3 o, vec3 d, float t){ return vec3(.014,.020,.052); }
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ vec2 q=p.xy-SOLEIL.xy/SOLEIL.z*p.z; float x=q.x-PAS*clamp(floor(q.x/PAS+.5),-1.,1.); vec2 e=vec2(x/1.36,(q.y-2.98)/1.65); float k=exp(-dot(e,e)*1.5); force*=k*VIF*smoothstep(4.6,3.9,q.y); return SOLEIL; }
vec2 scene(vec3 p){
  float i=clamp(floor(p.x/PAS+.5),-1.,1.); vec3 q=vec3(p.x-i*PAS,p.y-.5*(CB+CH),p.z); vec2 r=vec2(max(p.z,-p.y-1.6),3.);
  { float a=max(abs(q.x)-CL,abs(q.y)-.5*(CH-CB)); float c=max(abs(a-.058)-.040,abs(p.z-.03)-.040)-.008; c=min(c,max(abs(a-.090)-.014,abs(p.z-.04)-.055)-.008); r=mini(r,vec2(c,6.)); r=mini(r,vec2(max(abs(a-.012)-.010,abs(p.z-.03)-.040)-.003,10.)); r=mini(r,vec2(max(a,abs(p.z-.01)-.02),14.)); }
  { vec3 k=vec3(q.x,p.y-CH-.36,p.z-.20); float l=length(vec2(k.y,k.z)); float x=max(abs(k.x)-.48,l-.030); x=min(x,max(abs(k.x)-.012,boite(vec3(0.,k.y+.02,k.z+.10),vec3(1.,.010,.11)))); r=mini(r,vec2(x*.9,10.)); } // la lampe de tableau
  { float z=p.z-BORD*.5+.5, l=BORD*.5+.5; float b=boite(vec3(p.x,p.y+1.375,z),vec3(14.,.060,l))-.015, e=boite(vec3(p.x,p.y+1.515,z+.05),vec3(14.,.050,l))-.02; r=mini(r,vec2(b,2.)); r=mini(r,vec2(e,5.)); }
  { float s=boite(vec3(p.x,p.y+1.17,p.z),vec3(14.,.13,.050))-.008; s=min(s,boite(vec3(p.x,p.y+1.025,p.z),vec3(14.,.016,.062))-.010); r=mini(r,vec2(s,5.)); }
  return r; }
vec3 matiere(vec3 p, inout vec3 n, float m, out float brillant, out float rug){ brillant=0.; rug=0.; const vec3 NUITE=vec3(.125,.145,.262);
  if(m>13.5){ float i=clamp(floor(p.x/PAS+.5),-1.,1.); vec2 u=vec2((p.x-i*PAS)/(2.*CL)+.5,(CH-p.y)/(CH-CB)); brillant=.03; return pow(textureLod(uPose,vec2((i+1.+clamp(u.x,.004,.996))/3.,u.y),0.).rgb,vec3(2.2))*.95; }
  if(m>9.5){ brillant=.34; rug=.18; return vec3(.74,.47,.17); }
  if(m>5.5) return marbre(p*1.4,.8)*vec3(.74,.74,.80);
  if(m>1.5&&m<2.5&&n.y>.6){ brillant=.34; rug=.012; return marbre(p*1.2+vec3(9.,0.,2.),2.)*NUITE*.7; }
  return marbre(p*.95+vec3(2.,1.,6.),p.y<1.8?.05:1.2)*NUITE; }
`;

/* ---------- CRM/ERP : la niche du prix, au bord du bassin ----------
   Une niche en demi-coupole à droite du mur, le matin ; dedans, la maquette d'un petit temple, sa porte allumée : ce que l'on
   construit pour vous. À gauche, un mur nu où la page écrit. Devant, une margelle puis un bassin.
   y=0 : la margelle ; z=0 : le nu du mur. */
LIEUX.bassin = `
const float FIN=40., FIN_OMBRE=16.;
#define REBONDS 6
#define FLAMME (mix(vec3(1.55,.74,.24),vec3(.86,.34,.13),smoothstep(.62,1.30,p.y))*VIF)
const float XC=2.62, RN=1.22, NAIS=2.02, FOND=.58, TE=1.62; // le rayon de la grande niche, la naissance du cintre, sa profondeur (1 : demi-cercle)
const vec3 SOLEIL=normalize(vec3(-.70,.46,.55)); const float LARGEUR=.020; const vec3 ECLAT=vec3(1.46,1.24,1.08)*FORCE, ECLAT_AIR=vec3(0.);
float BRUME(vec3 p){ return .004; } float brumeur(vec3 q){ return 1.; }
vec3 ciel(vec3 o, vec3 d){ float g=clamp(.5+.6*d.x,0.,1.); vec3 c=mix(vec3(1.12,.95,.96),vec3(.74,.88,1.16),g); if(d.y<-.02&&d.z>0.) c=mix(vec3(.52,.68,1.02),vec3(.86,.88,1.0),smoothstep(-.02,-.6,d.y)); float k=max(dot(d,vec3(-.72,.36,.59)),0.); return c*(.28+1.10*k*k*k); }
vec3 air(vec3 o, vec3 d, float t){ return vec3(.80,.79,.86); }
vec3 soleil(vec3 p, vec3 n, inout vec3 force){
#ifdef FEU
  if(rnd()<.35){ vec3 l=vec3(XC,.92,.16)+(vec3(rnd(),rnd(),rnd())-.5)*vec3(.16,.40,.04)-p; float d=length(l); portee=d; force=vec3(1.,.50,.20)*.42*uGeste.z*FORCE/(d*d+.05)/.35; return l/d; } force/=.65; // la lampe derrière la porte du temple monte
#endif
  return SOLEIL; }
vec2 scene(vec3 p){
  p.x-=XC; vec3 e=vec3(p.x,max(p.y-NAIS,0.),p.z/FOND); float creux=(length(e)-RN)*.55; vec2 r=vec2(max(max(p.z,-p.y-1.),-max(creux,.30-p.y)),3.);
  { float a=p.y<NAIS?abs(p.x)-RN:length(vec2(p.x,p.y-NAIS))-RN; float c=max(abs(a-.115)-.050,abs(p.z)-.050)-.012; c=min(c,max(abs(a-.185)-.022,abs(p.z)-.075)-.012); c=min(c,max(abs(a-.030)-.022,abs(p.z)-.025)-.008); r=mini(r,vec2(max(c,.30-p.y),6.));
    vec3 k=vec3(p.x,p.y-NAIS-RN-.08,p.z); float w=.080+.05*k.y; r=mini(r,vec2((boite(k,vec3(w,.15,.100))-.012)*.9,6.)); } // la clef de l'arc
  { vec3 t=(p-vec3(0.,.30,-.07))/TE; float hors=boite(t-vec3(0.,.60,0.),vec3(.60,.62,.24)); if(hors>.10) r=mini(r,vec2(hors*TE,9.)); else { // le petit temple
    float d=boite(t-vec3(0.,.045,0.),vec3(.585,.045,.225))-.004; for(int i=0;i<3;i++){ float f=float(i); d=min(d,boite(t-vec3(0.,.112+f*.040,0.),vec3(.550-f*.028,.018,.205-f*.020))-.002); }
    vec3 c=vec3(t.x-clamp(floor(t.x/.29),-2.,1.)*.29-.145,t.y-.210,abs(t.z)-.125); d=min(d,colonne(c,.044,.60)); d=min(d,colonne(vec3(abs(t.x)-.435,t.y-.210,t.z),.044,.60));
    float cella=max(boite(t-vec3(0.,.51,-.01),vec3(.30,.30,.085)),-(max(abs(t.x)-.075,max(t.y-.60,-t.z+.045)))); d=min(d,cella);
    d=min(d,boite(t-vec3(0.,.836,0.),vec3(.495,.024,.180))-.003); d=min(d,boite(t-vec3(0.,.884,0.),vec3(.485,.020,.170))-.003); d=min(d,boite(t-vec3(0.,.920,0.),vec3(.535,.010,.215))-.004);
    vec2 g=vec2(abs(t.x),t.y-.930); float pente=dot(g-vec2(0.,.185),normalize(vec2(.185,.535))); float fronton=max(max(pente,-g.y),abs(t.z)-.200); fronton=max(fronton,-max(max(pente+.034,-g.y+.020),.178-t.z)); d=min(d,fronton);
    r=mini(r,vec2(d*TE*.9,9.)); r=mini(r,vec2(boite(t-vec3(0.,.405,.050),vec3(.072,.190,.006))*TE,40.)); } } p.x+=XC;
  { float m=boite(vec3(p.x,p.y+.02,p.z-.16),vec3(14.,.075,.42))-.014; m=min(m,boite(vec3(p.x,p.y-.17,p.z-.02),vec3(14.,.115,.10))-.010); m=min(m,boite(vec3(p.x,p.y-.295,p.z),vec3(14.,.016,.135))-.010); m=min(m,max(p.z-.52,p.y+.06)); r=mini(r,vec2(m,6.)); } // la margelle et le soubassement
  r=mini(r,vec2(max(p.y+.26,p.z-BORD),2.));
  return r; }
const vec3 IVOIRE=vec3(1.035,1.,.935);
vec3 matiere(vec3 p, inout vec3 n, float m, out float brillant, out float rug){ brillant=0.; rug=0.;
  if(m>8.5){ brillant=.035; rug=.10; return marbre(p*2.2+vec3(4.,1.,7.),.6)*IVOIRE*1.05; }
  if(m>5.5) return marbre(p*1.1+vec3(0.,3.,0.),1.)*IVOIRE*1.01;
  if(m>2.5){ if(p.z<-.02) return marbre(p*.9+vec3(6.,2.,3.),.5)*vec3(.62,.655,.78); return marbre(p*1.1+vec3(5.,4.,1.),.08)*IVOIRE*.97; }
  if(p.z>BORD-.004) return vec3(.55,.68,.86);
  brillant=.36; vec2 e=vec2(bruit(vec3(p.x*1.6,p.z*4.2,1.))-bruit(vec3(p.x*1.6+.4,p.z*4.2,1.)),bruit(vec3(p.x*1.6,p.z*4.2,7.))-bruit(vec3(p.x*1.6,p.z*4.2+.4,7.)))*.034; n=normalize(vec3(e.x,1.,e.y)); return mix(vec3(.20,.44,.68),vec3(.38,.50,.74),smoothstep(3.,-3.,p.x)); }
`;

/* ---------- CRM/ERP : la bibliothèque, la nuit ----------
   Un casier de marbre rempli de livres reliés et de quelques parchemins à pommeau doré, à gauche, sous une lumière chaude ; à
   droite, un mur bleu nuit, nu, pour les questions et leurs réponses. y=0 : le sol ; z=0 : le nu du mur. */
LIEUX.bibliotheque = `
const float FIN=40., FIN_OMBRE=16.;
#define REBONDS 5
const float S=.52, CREUX=.236, NX=7., NY=8., XD=-1.02, YB=.44; // la case, sa demi-ouverture, leur nombre, le bord droit du casier, son bas
const vec3 SOLEIL=normalize(vec3(.16,.42,.89)); const float LARGEUR=.045; const vec3 ECLAT=vec3(1.75,1.22,.80)*FORCE, ECLAT_AIR=vec3(0.);
float BRUME(vec3 p){ return .006; } float brumeur(vec3 q){ return 1.; }
vec3 ciel(vec3 o, vec3 d){ return mix(vec3(.046,.060,.150),vec3(.066,.060,.140),.5+.5*d.x)*(1.+1.4*max(d.y,0.)); }
vec3 air(vec3 o, vec3 d, float t){ return vec3(.014,.020,.052); }
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ vec2 q=p.xy-SOLEIL.xy/SOLEIL.z*p.z; vec2 e=vec2((q.x+2.85)/1.75,(q.y-2.35)/1.95); float k=exp(-dot(e,e)*1.35); force*=k*smoothstep(-.60,-1.6,q.x); return SOLEIL; }
float hh(vec2 c, float k){ return h3(vec3(c+20.,k*3.+1.)); }
float gT=0., gY=0.; int gG=0; // le dernier livre rencontré : sa teinte, la hauteur dans son dos, son genre (0 debout, 1 couché, 2 parchemin)
vec2 casier(vec3 p, out vec2 c){ vec2 o=vec2(XD-NX*S,YB), u=(p.xy-o)/S; c=clamp(floor(u),vec2(0.),vec2(NX-1.,NY-1.)); return p.xy-o-(c+.5)*S; }
// ce que contient la case c ; q depuis son centre. x : la distance, y : 9 la matière, 10 le laiton
vec2 contenu(vec2 c, vec2 q, float z){
  float g=hh(c,40.), sol=-CREUX, d=1e3, o=1e3; if(g<.07) return vec2(d,9.);
  if(g<.20){ for(int k=0;k<6;k++){ float f=float(k), r=.050; vec2 m=k<3?vec2((f-1.)*.112-.03,sol+r):k<5?vec2((f-3.5)*.112-.03,sol+r+.095):vec2(-.03,sol+r+.190); // des parchemins, un pommeau doré au bout
      vec2 v=q-m; float l=length(v), av=-.075-.05*hh(c,f+3.), e=max(l-r+.004,abs(z-(av-.45)*.5)-(av+.45)*.5)-.004; e=min(e,max(abs(l-r-.001)-.003,abs(z-av+.055)-.007)); if(e<d){ d=e; gT=hh(c,f+9.)*.12+.62; gY=l/r; gG=2; }
      o=min(o,min(max(l-.012,abs(z-av)-.030),length(vec3(v,z-av-.036))-.019)); } return d<o?vec2(d,9.):vec2(o,10.); }
  if(g<.34){ float y=sol; for(int k=0;k<4;k++){ float f=float(k), e=.026+.012*hh(c,f+3.), w=.150+.045*hh(c,f+13.); vec3 b=abs(vec3(q.x+.02-.03*(hh(c,f+23.)-.5),q.y-y-e,z+.24-.03*hh(c,f+33.)))-vec3(w,e-.003,.165); float x=length(max(b,0.))+min(max(b.x,max(b.y,b.z)),0.)-.005; if(k<2+int(g*30.)%3&&x<d){ d=x; gT=hh(c,f+43.); gY=(q.x+w)/(2.*w); gG=1; } y+=2.*e+.002; } return vec2(d,9.); } // des livres couchés
  const float L=.0605; float n0=floor((q.x+CREUX)/L), plein=3.+6.*hh(c,41.); // des livres debout
  for(int k=-1;k<2;k++){ float f=clamp(n0+float(k),0.,6.); if(f>plein) continue; float w=.0215+.0075*hh(c,f+3.), h=.145+.065*hh(c,f+13.), av=-.050-.05*hh(c,f+23.);
    vec3 b=vec3(abs(q.x+CREUX-(f+.5)*L)-w,abs(q.y-sol-h)-h+.002,abs(z-(av-.36)*.5)-(av+.36)*.5); b.z+=.010*pow(clamp(1.+b.x/w,0.,1.),2.); float x=length(max(b+.006,0.))+min(max(b.x,max(b.y,b.z))+.006,0.)-.006;
    float y=(q.y-sol)/(2.*h); x-=.0022*step(.5,hh(c,f+53.))*(1.-smoothstep(.006,.011,min(abs(y-.16),min(abs(y-.36),min(abs(y-.62),abs(y-.84))))))*step(0.,z-av+.03); if(x<d){ d=x; gT=hh(c,f+43.); gY=y; gG=0; } }
  return vec2(d*.9,9.); }
vec2 scene(vec3 p){
  vec2 c, q=casier(p,c); float creux=max(max(abs(q.x),abs(q.y))-CREUX,-p.z-.50); vec2 r=vec2(max(max(p.z,-p.y-.3),-creux),3.);
  if(p.z>=.02) r.x=min(r.x,p.z+.015); // devant une case ouverte, avancer jusqu'aux livres, pas au travers
  { vec2 m=vec2(XD-NX*S*.5,YB+NY*S*.5), b=abs(p.xy-m)-vec2(NX,NY)*S*.5; float a=max(b.x,b.y); // l'encadrement du casier, sa corniche
    float d=max(abs(a-.075)-.075,abs(p.z)-.050)-.010; d=min(d,max(abs(a-.125)-.022,abs(p.z)-.080)-.012); d=min(d,max(max(a,-creux),abs(p.z)-.012)-.003);
    float h=p.y-YB-NY*S; d=min(d,boite(vec3(p.x-m.x,h-.21,p.z),vec3(NX*S*.5+.20,.045,.110))-.012); d=min(d,boite(vec3(p.x-m.x,h-.29,p.z),vec3(NX*S*.5+.27,.028,.170))-.012); r=mini(r,vec2(d,6.)); }
  if(p.z<.02&&creux<.05) r=mini(r,contenu(c,q,p.z));
  { float z=p.z-BORD*.5+.5, l=BORD*.5+.5; float b=boite(vec3(p.x,p.y+.075,z),vec3(14.,.060,l))-.015, e=boite(vec3(p.x,p.y+.215,z+.05),vec3(14.,.050,l))-.02; r=mini(r,vec2(b,2.)); r=mini(r,vec2(e,5.)); }
  { float s=boite(vec3(p.x,p.y-.13,p.z),vec3(14.,.13,.060))-.008; s=min(s,boite(vec3(p.x,p.y-.275,p.z),vec3(14.,.016,.074))-.010); r=mini(r,vec2(s,5.)); }
  return r; }
vec3 cuir(float t){ return t<.20?vec3(.085,.115,.27):t<.36?vec3(.30,.045,.125):t<.50?vec3(.33,.165,.085):t<.62?vec3(.13,.21,.27):t<.75?vec3(.70,.60,.46):t<.87?vec3(.50,.27,.31):vec3(.16,.13,.24); }
vec3 matiere(vec3 p, inout vec3 n, float m, out float brillant, out float rug){ brillant=0.; rug=0.; const vec3 NUITE=vec3(.125,.145,.262), OR=vec3(.78,.50,.17);
  if(m>9.5){ brillant=.34; rug=.18; return OR; }
  if(m>8.5){ brillant=.05; rug=.25; if(gG==2) return n.z>.6?mix(vec3(.52,.36,.20),vec3(.80,.64,.42),smoothstep(.15,.40,abs(fract(gY*3.5)-.5))):vec3(.74,.58,.38)*(.85+.3*gT);
    vec3 k=cuir(gT)*(.85+.3*bruit(p*40.)); float y=gY; if(n.z>.5){ float t2=fract(gT*37.); float f=gG==0?min(abs(y-.12),min(abs(y-.88),t2<.5?abs(y-.70):1.)):min(abs(y-.10),abs(y-.90)); if(f<(gG==0?.010:.007)) { brillant=.20; rug=.25; k=OR*.95; } // les filets dorés du dos
      if(gG==0&&t2<.5&&y>.74&&y<.84) k=mix(k,OR,.35); } return k; }
  if(m>5.5) return marbre(p*1.4,.6)*vec3(.74,.74,.80);
  if(m>4.5) return marbre(p*1.1,.6)*NUITE*1.25;
  if(m<2.5&&n.y>.6){ brillant=.34; rug=.012; return marbre(p*1.2+vec3(9.,0.,2.),2.)*NUITE*.7; }
  if(m>2.5&&p.z<-.02) return marbre(p*1.4,.5)*vec3(.40,.40,.52); // le fond et les côtés des cases
  if(m>2.5) return marbre(p*.95+vec3(2.,1.,6.),.05)*NUITE;
  return marbre(p*1.2,.5)*NUITE*1.6; }
`;

/* ============================================================
   MÉTHODE : un chemin, puis quatre endroits et une dernière porte (26/12/2026)
   L'objet est toujours à droite, le mur nu à gauche ; pas de ciel : il n'y en a qu'un par page, dans le pied.
   ============================================================ */

/* ---------- L'ouverture : le chemin ----------
   Un grand mur calme ; à droite, quatre portes cintrées l'une derrière l'autre (une par étape), le jour au bout.
   y=0 : le sol ; z=0 : le nu du premier mur ; les suivants tous les PAS mètres. L'oeil est dans l'axe des portes. */
LIEUX.chemin = `
const float FIN=70., FIN_OMBRE=40.;
#define REBONDS 7
const float CX=3.72, RI=1.20, NA=1.98, PAS=3.3, EP=.50;
const vec3 SOLEIL=normalize(vec3(-.035,.150,-.98)); const float LARGEUR=.020; const vec3 ECLAT=vec3(6.4,4.1,3.7)*FORCE, ECLAT_AIR=vec3(1.0,.62,.66)*FORCE;
float BRUME(vec3 p){ return p.z>.2?.001:.0035; } float brumeur(vec3 q){ return .8+.4*bruit(q*vec3(.9,.6,.9)); }
vec3 ciel(vec3 o, vec3 d){ if(d.z>0.&&o.z>-.6) return mix(vec3(1.08,.86,.96),vec3(.74,.80,1.16),.5+.5*d.x)*(.36+.36*max(d.y,0.));
  float k=max(dot(d,SOLEIL),0.); return mix(vec3(1.42,1.16,1.20),vec3(.84,.86,1.20),smoothstep(0.,.8,d.y))+vec3(1.1,.66,.56)*pow(k,14.); }
vec3 air(vec3 o, vec3 d, float t){ return d.z<0.?vec3(1.16,.98,1.08):vec3(.9); }
// deux lumières : le jour du bout, qui suit l'axe des portes ; et, devant, un jour de côté qui dessine les moulures
const vec3 COTE=normalize(vec3(-.66,.55,.51));
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ if(rnd()<.5){ force=ECLAT*2.; return SOLEIL; } force=(p.z>-.7?vec3(1.02,.86,.84):vec3(.34,.27,.32))*2.*FORCE; return COTE; }
float arc(vec2 q){ return q.y<NA?abs(q.x)-RI:length(vec2(q.x,q.y-NA))-RI; }
vec2 scene(vec3 p){
  float i=clamp(floor(-p.z/PAS+.5),0.,3.); vec3 q=vec3(p.x-CX,p.y,p.z+i*PAS); float a=arc(q.xy), z=q.z+EP*.5;
  vec2 r=vec2(max(max(abs(z)-EP*.5,p.y-8.),-a),3.);
  { float c=max(abs(a-.115)-.095,abs(z)-EP*.5-.035)-.012; c=min(c,max(abs(a-.235)-.022,abs(z)-EP*.5-.070)-.010); c=min(c,max(abs(a-.030)-.020,abs(z)-EP*.5-.055)-.008); r=mini(r,vec2(max(c,-p.y),6.)); } // l'encadrement
  { vec3 k=vec3(q.x,q.y-NA-RI-.13,z); r=mini(r,vec2((boite(k,vec3(.115+.09*k.y,.215,EP*.5+.085))-.012)*.9,6.)); } // la clef
  { float s=boite(vec3(p.x,p.y-.13,z),vec3(40.,.13,EP*.5+.050))-.008; s=min(s,boite(vec3(p.x,p.y-.275,z),vec3(40.,.016,EP*.5+.062))-.010); r=mini(r,vec2(max(s,.27-a),5.)); }
  { float l=(BORD+60.)*.5, g=p.z-BORD+l; r=mini(r,vec2(boite(vec3(p.x,p.y+.075,g),vec3(40.,.060,l))-.015,2.)); r=mini(r,vec2(boite(vec3(p.x,p.y+.215,g+.05),vec3(40.,.050,l))-.02,5.)); }
  return r; }
const vec3 IVOIRE=vec3(1.03,.985,.985);
vec3 matiere(vec3 p, inout vec3 n, float m, out float brillant, out float rug){ brillant=0.; rug=0.;
  if(m<2.5&&n.y>.6){ brillant=.20; rug=.012; vec2 c=vec2((p.x-CX)/1.30+.5,p.z/1.30); vec2 e=(.5-abs(fract(c)-.5))*1.30; float g=h3(vec3(floor(c),5.));
    return marbre(p*1.1+vec3(9.+g*7.,0.,2.+g*11.),1.6)*IVOIRE*(.92+.08*g)*mix(.74,1.,smoothstep(.003,.012,min(e.x,e.y))); }
  if(m>5.5) return marbre(p*1.1,.7)*IVOIRE*1.03;
  if(m>4.5) return marbre(p*.9,.4)*IVOIRE;
  float k=clamp(floor(-p.z/PAS+.5),0.,3.); return marbre(p*.7+vec3(5.,3.,1.),p.z>-.1?.06:.5)*IVOIRE*(k<.5?vec3(1.,.97,.985):k<1.5?vec3(.86,.72,.82):k<2.5?vec3(.80,.70,.90):vec3(.94,.78,.80)); } // chaque salle a sa teinte
`;

/* ---------- Étape 1 : la montée ----------
   Contre le mur, un grand escalier de profil qui monte vers la droite et sort de l'image ; une bille de marbre, à mi-hauteur.
   Le soleil vient de la gauche : l'escalier se dessine une seconde fois, en ombre. y=0 : le sol ; z=0 : le nu du mur. */
LIEUX.montee = `
const float FIN=50., FIN_OMBRE=24.;
#define REBONDS 6
const float X0=1.72, PM=.50, HM=.335, LZ=1.55; // la première contremarche, la profondeur et la hauteur d'une marche, la largeur de l'escalier
const vec3 SOLEIL=normalize(vec3(-.74,.60,.31)); const float LARGEUR=.012; const vec3 ECLAT=vec3(1.95,1.36,1.22)*FORCE, ECLAT_AIR=vec3(0.);
float BRUME(vec3 p){ return .002; } float brumeur(vec3 q){ return 1.; }
vec3 ciel(vec3 o, vec3 d){ return mix(vec3(1.02,.80,1.02),vec3(.54,.58,1.16),.5+.5*d.x)*(.34+.42*max(d.y,0.)); }
vec3 air(vec3 o, vec3 d, float t){ return vec3(1.1,.95,1.15); }
// le soleil gagne la pièce peu à peu, de la gauche du mur vers l'escalier : aucune ligne derrière le texte
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ vec2 q=p.xy-SOLEIL.xy/SOLEIL.z*p.z; force*=.10+.90*smoothstep(-2.4,3.4,q.x); return SOLEIL; }
vec2 scene(vec3 p){
  vec2 r=vec2(p.z,3.); r=mini(r,vec2(p.y,2.)); { float s=boite(vec3(p.x,p.y-.13,p.z),vec3(14.,.13,.050))-.008; s=min(s,boite(vec3(p.x,p.y-.275,p.z),vec3(14.,.016,.062))-.010); r=mini(r,vec2(s,5.)); }
  float s=1e3, nez=1e3, z=abs(p.z-LZ*.5)-LZ*.5;
  for(int i=0;i<11;i++){ float k=float(i), a=X0+PM*k, h=HM*(k+1.); s=min(s,max(a-p.x,p.y-h+.052)); vec2 w=vec2(max(a-.030-p.x,p.x-a-PM*1.2),abs(p.y-h+.026)-.026); nez=min(nez,min(max(w.x,w.y),0.)+length(max(w,0.))); }
  float b=max(s,z); if(abs(b)<.06&&p.z>LZ-.03){ float g=floor(p.y/(HM*2.)), j=min(abs(fract(p.y/(HM*2.)+.5)-.5)*HM*2.,abs(fract((p.x-X0)/1.30+.5*mod(g,2.)+.5)-.5)*1.30); b+=.012*(1.-smoothstep(.002,.014,j)); } // l'appareil de pierre
  r=mini(r,vec2(b,1.)); r=mini(r,vec2(max(nez,z-.030)-.007,6.));
  r=mini(r,vec2(max(max(X0-.06-p.x,p.y-.10),z-.06)-.006,6.));
  r=mini(r,vec2(length(p-vec3(X0+PM*4.52,HM*5.+.318,LZ-.62))-.31,8.)); // la bille
  return r; }
const vec3 LILAS=vec3(.985,.915,1.04);
vec3 matiere(vec3 p, inout vec3 n, float m, out float brillant, out float rug){ brillant=0.; rug=0.;
  if(m>7.5){ vec3 g=pierre(p,n,1.); brillant=.045; rug=.09; return marbre(p*2.1+vec3(4.,1.,7.),1.9)*vec3(1.03,.96,1.00)*g; } // la bille : un marbre veiné, à peine poli
  if(m>5.5) return marbre(p*1.1,.7)*vec3(1.06,1.,1.05)*pierre(p,n,.8);
  if(m>4.5) return marbre(p*.9,.4)*LILAS;
  if(m>2.5) return marbre(p*.7+vec3(5.,3.,1.),.06)*vec3(.80,.70,.90);
  if(m>1.5){ brillant=.16; rug=.014; return marbre(p*1.1+vec3(9.,0.,2.),1.2)*LILAS*.96; }
  return marbre(p*.95+vec3(1.,2.,4.),.9)*vec3(1.03,.97,1.03)*pierre(p,n,.8); }
`;

/* ---------- Étape 2 : la rive, la nuit ----------
   Une salle inondée : une arche seule sur deux colonnes, debout dans l'eau noire ; une lueur rose monte derrière elle, sur
   le mur. y=0 : l'eau ; le mur est à z=MUR. */
LIEUX.rive = `
const float FIN=60., FIN_OMBRE=26.;
#define REBONDS 5
const float RI=1.08, NA=2.30, MUR=-2.3; const vec3 PIED=vec3(5.0,0.,0.), FOYER=vec3(5.85,.50,-1.55);
const vec3 SOLEIL=normalize(vec3(-.58,.50,.64)); const float LARGEUR=.045; const vec3 ECLAT=vec3(.62,.78,1.50)*FORCE, ECLAT_AIR=vec3(0.);
float BRUME(vec3 p){ return .004; } float brumeur(vec3 q){ return 1.; }
vec3 ciel(vec3 o, vec3 d){ return mix(vec3(.052,.070,.200),vec3(.070,.056,.180),.5+.5*d.x)*(1.+1.5*max(d.y,0.)); }
vec3 air(vec3 o, vec3 d, float t){ return vec3(.020,.032,.110); }
// la lune, à gauche, par une haute fenêtre ; ou la lueur rose, tout près du mur
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ if(rnd()<.5){ vec2 q=p.xy-SOLEIL.xy/SOLEIL.z*p.z; float k=p.z<MUR+.12?.10*smoothstep(-2.,6.,q.x):.55; force=ECLAT*2.*k; return SOLEIL; }
  vec3 l=FOYER+vec3(1.9*(rnd()-.5),.5*(rnd()-.5),0.)-p; float d=length(l); portee=d; force=vec3(1.75,.40,.92)*5.2*FORCE/(d*d+.55); return l/d; }
mat2 tour(float a){ float c=cos(a), s=sin(a); return mat2(c,-s,s,c); }
vec2 scene(vec3 p){
  vec2 r=vec2(p.y,7.); r=mini(r,vec2(p.z-MUR,3.)); vec3 q=p-PIED; q.xz=tour(-.30)*q.xz; float ax=abs(q.x);
  { float s=boite(vec3(p.x,p.y-.10,p.z-MUR),vec3(20.,.16,.055))-.008; s=min(s,boite(vec3(p.x,p.y-.275,p.z-MUR),vec3(20.,.016,.068))-.010); r=mini(r,vec2(s,5.)); }
  float loin=boite(q-vec3(0.,2.1,0.),vec3(2.1,2.4,.7)); if(loin>.6) r=mini(r,vec2(loin-.12,1.)); else {
    float m=colonne(vec3(ax-RI-.26,q.y,q.z),.27,NA-.22); m=min(m,boite(vec3(ax-RI-.26,q.y-NA+.13,q.z),vec3(.40,.085,.42))-.012); m=min(m,boite(vec3(ax-RI-.26,q.y-NA+.015,q.z),vec3(.45,.030,.47))-.010);
    vec2 a=vec2(ax,q.y-NA); float l=a.y<0.?1e3:length(a); float e=max(abs(l-RI-.27)-.27,abs(q.z)-.33)-.010; e=min(e,max(abs(l-RI-.56)-.045,abs(q.z)-.40)-.012); e=min(e,max(abs(l-RI-.16)-.022,abs(q.z)-.365)-.008); e=min(e,max(abs(l-RI-.36)-.022,abs(q.z)-.365)-.008); if(a.y>-.02) m=min(m,max(e,-a.y));
    r=mini(r,vec2(m,1.)); }
  return r; }
vec3 matiere(vec3 p, inout vec3 n, float m, out float brillant, out float rug){ brillant=0.; rug=0.;
  if(m>6.5){ brillant=.44; vec2 e=vec2(bruit(vec3(p.x*1.4,p.z*4.0,1.))-bruit(vec3(p.x*1.4+.4,p.z*4.0,1.)),bruit(vec3(p.x*1.4,p.z*4.0,7.))-bruit(vec3(p.x*1.4,p.z*4.0+.4,7.)))*.026; n=normalize(vec3(e.x,1.,e.y)); return vec3(.006,.012,.050); }
  if(m>4.5) return marbre(p*.9,.5)*vec3(.17,.20,.40);
  if(m>2.5) return marbre(p*.7+vec3(2.,1.,6.),.05)*vec3(.135,.160,.330);
  float bas=smoothstep(.0,.22,p.y+.05*bruit(p*6.)); return marbre(p*1.3+vec3(3.,1.,2.),1.7)*vec3(.82,.88,1.02)*mix(.50,1.,bas)*pierre(p,n,1.); } // le pied des colonnes, mouillé
`;

/* ---------- Étape 3 : le chantier ----------
   Dans la cour d'un atelier : trois colonnes qui se montent, un premier tambour, une moitié, une finie ; un bloc que l'on
   hisse. Plein jour, ombres nettes sur le mur. y=0 : le sol ; z=0 : le nu du mur. */
LIEUX.chantier = `
const float FIN=50., FIN_OMBRE=24.;
#define REBONDS 6
const float X1=1.86, PAS=1.30, ZC=1.02, RC=.300, HC=2.98, SO=.17; // la première colonne, l'écart, leur plan, le rayon, la hauteur, le socle
const vec3 SOLEIL=normalize(vec3(-.60,.60,.53)); const float LARGEUR=.010; const vec3 ECLAT=vec3(2.35,1.90,1.36)*FORCE, ECLAT_AIR=vec3(0.);
float BRUME(vec3 p){ return .002; } float brumeur(vec3 q){ return 1.; }
vec3 ciel(vec3 o, vec3 d){ return mix(vec3(1.04,.96,.92),vec3(.52,.68,1.16),.5+.5*d.x)*(.28+.46*max(d.y,0.)); }
vec3 air(vec3 o, vec3 d, float t){ return vec3(1.1); }
// le soleil gagne la cour peu à peu, de la gauche vers les colonnes
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ vec2 q=p.xy-SOLEIL.xy/SOLEIL.z*p.z; force*=.16+.84*smoothstep(-2.8,2.0,q.x); return SOLEIL; }
vec2 scene(vec3 p){
  vec2 r=vec2(p.z,3.); r=mini(r,vec2(p.y,2.)); { float s=boite(vec3(p.x,p.y-.13,p.z),vec3(14.,.13,.050))-.008; s=min(s,boite(vec3(p.x,p.y-.275,p.z),vec3(14.,.016,.062))-.010); r=mini(r,vec2(s,5.)); }
  r=mini(r,vec2(boite(vec3(p.x-X1-8.+.62,p.y-SO*.5,p.z-ZC),vec3(8.,SO*.5-.006,.62))-.006,6.)); // le socle des colonnes
  float i=clamp(floor((p.x-X1)/PAS+.5),0.,2.); vec3 k=vec3(p.x-X1-i*PAS,p.y-SO,p.z-ZC); float t;
  if(i<1.5){ float h=i<.5?.62:1.86; t=max(cannele(k.xz,RC*(1.-.15*k.y/HC),20.,RC*.11),max(k.y-h,.12-k.y)); float j=abs(fract(k.y/.62+.5)-.5)*.62; t+=.010*(1.-smoothstep(.002,.012,j)); // des tambours empilés
    t=min(t,length(vec2(length(k.xz)-RC*1.05,k.y-RC*.36))-RC*.20); t=min(t,length(vec2(length(k.xz)-RC,k.y-RC*.66))-RC*.10); t=min(t,boite(k-vec3(0.,RC*.09,0.),vec3(RC*1.34,RC*.09,RC*1.34))-.006); }
  else t=colonne(k,RC,HC);
  r=mini(r,vec2(t,1.));
  { vec3 b=p-vec3(X1+.62,.30,ZC+1.02); float c=cos(.35), s=sin(.35); b.xz=vec2(b.x*c-b.z*s,b.x*s+b.z*c); r=mini(r,vec2(max(cannele(b.xz,RC*1.05,20.,RC*.11),abs(b.y)-.30),1.)); } // un tambour qui attend
  { vec3 b=p-vec3(X1+PAS,SO+2.62,ZC); float g=boite(b,vec3(.44,.055,.44))-.008; float u=clamp((b.y+.27)/.21,0.,1.); g=min(g,max(length(b.xz)-mix(.27,.42,u),abs(b.y+.165)-.105)*.7); // le chapiteau que l'on hisse
    float c=min(length(vec2(abs(b.x)-.40*max(0.,1.-(b.y-.06)/.62),b.z)),1e3); c=max(c-.010,max(.05-b.y,b.y-.69)); c=min(c,max(length(b.xz)-.011,.67-b.y)); c=min(c,length(vec3(b.x,b.y-.69,b.z))-.030); r=mini(r,vec2(g,1.)); r=mini(r,vec2(c*.9,12.)); }
  return r; }
const vec3 CREME=vec3(1.05,.995,.905);
vec3 matiere(vec3 p, inout vec3 n, float m, out float brillant, out float rug){ brillant=0.; rug=0.;
  if(m>11.5) return vec3(.46,.35,.25);
  if(m>5.5) return marbre(p*1.0,.7)*CREME*pierre(p,n,.7);
  if(m>4.5) return marbre(p*.9,.4)*CREME*.98;
  if(m>2.5) return marbre(p*.7+vec3(5.,3.,1.),.06)*CREME*vec3(.93,.87,.80);
  if(m>1.5) return marbre(p*1.0+vec3(9.,0.,2.),.9)*CREME*.94;
  return marbre(p*.9+vec3(2.,3.,1.),.9)*CREME*1.02*pierre(p,n,.8); }
`;

/* ---------- Étape 4 : l'amphore ----------
   Une pièce de pierre rose au soleil couchant : une niche, un drap, une amphore plus haute qu'un homme sur son socle.
   y=0 : le sol ; z=0 : le nu du mur. */
LIEUX.amphore = `
const float FIN=40., FIN_OMBRE=18.;
#define REBONDS 6
const float CX=3.55, RN=1.30, NAIS=2.05, SO=.62; // l'axe, le rayon de la niche, sa naissance, la hauteur du socle
const vec3 SOLEIL=normalize(vec3(-.66,.40,.64)); const float LARGEUR=.018; const vec3 ECLAT=vec3(2.35,1.42,1.10)*FORCE, ECLAT_AIR=vec3(0.);
float BRUME(vec3 p){ return .004; } float brumeur(vec3 q){ return 1.; }
vec3 ciel(vec3 o, vec3 d){ float g=clamp(.5+.6*d.x,0.,1.); vec3 c=mix(vec3(1.22,.80,.78),vec3(.92,.74,.92),g); float k=max(dot(d,vec3(-.68,.36,.64)),0.); return c*(.46+1.0*k*k*k); }
vec3 air(vec3 o, vec3 d, float t){ return vec3(.96,.74,.74); }
// une haute fenêtre cintrée derrière nous : sa tache de soleil tombe sur la niche
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ vec2 q=p.xy-SOLEIL.xy/SOLEIL.z*(p.z-.3), w=q-vec2(CX+.10,2.05); w.x+=w.y*.10; float f=w.y<0.?abs(w.x)-1.62:length(w)-1.62; force*=.12+.88*(1.-smoothstep(-.03,.03,f)); return SOLEIL; }
float oeuf(vec2 q, vec2 r){ float a=length(q/r), b=length(q/(r*r)); return a*(a-1.)/max(b,1e-4); }
float amphore(vec3 q){ float l=length(q.xz), a=atan(q.z,q.x); const float K=2.02; vec3 s=q/K; float ls=l/K; // la même que celle de CRM/ERP, en bien plus grand, le ventre godronné
  float god=.0065*(1.-abs(sin(a*14.)))*smoothstep(.30,.42,s.y)*smoothstep(.86,.74,s.y);
  float d=oeuf(vec2(ls,s.y-.60),vec2(.262,.37))+god; d=doux2(d,max(ls-.070-.060*smoothstep(.98,1.12,s.y),abs(s.y-.99)-.13),.075); d=doux2(d,max(ls-.050,abs(s.y-.19)-.11),.09);
  d=min(d,max(ls-.130,abs(s.y-.060)-.026)-.006); d=min(d,max(ls-.160,abs(s.y-.020)-.018)-.004); d=min(d,length(vec2(ls-.128,s.y-1.12))-.022); d=min(d,length(vec2(ls-.086,s.y-1.0))-.012); d=min(d,length(vec2(ls-.150,s.y-.900))-.008);
  vec3 h=vec3(abs(s.x)-.185,s.y-.930,s.z); float an=length(vec2(length(h.xy*vec2(1.,.62))-.120,h.z))-.021; an=max(an,-h.x-.075); d=doux2(d,an*.75,.022); return d*K*.72; }
vec2 scene(vec3 p){
  vec3 q=vec3(p.x-CX,p.y,p.z); float ax=abs(q.x); vec3 e=vec3(q.x,max(p.y-NAIS,0.),p.z/.62); float creux=(length(e)-RN)*.55; vec2 r=vec2(max(max(p.z,-p.y-.3),-max(creux,-p.y)),3.);
  { float a=p.y<NAIS?ax-RN:length(vec2(q.x,p.y-NAIS))-RN; float c=max(abs(a-.110)-.055,abs(p.z)-.045)-.012; c=min(c,max(abs(a-.190)-.020,abs(p.z)-.075)-.010); c=min(c,max(abs(a-.028)-.020,abs(p.z)-.022)-.008); r=mini(r,vec2(max(c,-p.y),6.)); }
  { vec3 b=vec3(q.x,p.y,p.z-.62); float s=boite(b-vec3(0.,SO*.5,0.),vec3(.60,SO*.5-.02,.54))-.010; s=min(s,boite(b-vec3(0.,SO-.03,0.),vec3(.68,.028,.62))-.012); s=min(s,boite(b-vec3(0.,.05,0.),vec3(.68,.05,.62))-.012); r=mini(r,vec2(s,11.)); } // son socle
  { vec3 b=vec3(q.x-.08,p.y-SO,p.z-.62); float g=boite(b-vec3(0.,1.40,0.),vec3(.85,1.45,.72)); r=mini(r,g>.25?vec2(g-.02,9.):vec2(amphore(b),9.)); }
  r=mini(r,vec2(drap(vec3(6.05-p.x,p.y,p.z),.62,.85,.30,5.),8.));
  { float s=boite(vec3(p.x,p.y-.13,p.z),vec3(14.,.13,.050))-.008; s=min(s,boite(vec3(p.x,p.y-.275,p.z),vec3(14.,.016,.062))-.010); s=max(s,-(ax-RN-.21)<0.?-9.:.0+RN+.21-ax); r=mini(r,vec2(s,5.)); }
  r=mini(r,vec2(p.y,2.)); return r; }
vec3 matiere(vec3 p, inout vec3 n, float m, out float brillant, out float rug){ brillant=0.; rug=0.; const vec3 ROSE=vec3(1.04,.835,.795);
  if(m>10.5) return marbre(p*.9+vec3(1.,5.,2.),.3)*vec3(1.05,.93,.915);
  if(m>8.5){ vec3 g=pierre(p,n,.8); brillant=.035; rug=.12; return marbre(p*1.3+vec3(4.,1.,7.),1.4)*vec3(1.08,.96,.94)*g; }
  if(m>7.5) return vec3(.93,.66,.68);
  if(m>5.5) return marbre(p*1.1,.7)*vec3(1.06,.91,.88);
  if(m>4.5) return marbre(p*.9,.5)*vec3(1.05,.87,.835);
  if(m>2.5) return marbre(p*.7+vec3(11.,2.,6.),p.z<-.02?.35:.06)*ROSE*(p.z<-.02?.93:1.);
  brillant=.22; rug=.014; return marbre(p*1.1+vec3(9.,0.,2.),1.8)*vec3(1.03,.85,.815)*.96; }
`;

/* ---------- La dernière porte ----------
   Une pièce sombre, une haute porte entrouverte, la lumière rose qui entre et traverse le sol. y=0 : le sol ; z=0 : le mur. */
LIEUX.entrouverte = `
const float FIN=40., FIN_OMBRE=20.;
#define REBONDS 7
const float XA=1.95, XB=3.75, HP=3.62; // la baie : ses deux bords, sa hauteur
const vec3 SOLEIL=normalize(vec3(.44,.27,-.86)); const float LARGEUR=.030; const vec3 ECLAT=vec3(8.2,2.7,4.7)*FORCE, ECLAT_AIR=vec3(1.9,.55,1.10)*FORCE;
float BRUME(vec3 p){ return p.z<-.4?0.:.020; } float brumeur(vec3 q){ return .8+.5*bruit(q*vec3(1.2,.8,1.2)); }
vec3 ciel(vec3 o, vec3 d){ if(d.z>0.) return mix(vec3(.022,.036,.110),vec3(.040,.034,.110),.5+.5*d.x)*(1.+1.4*max(d.y,0.)); return mix(vec3(2.6,1.35,1.90),vec3(1.9,1.25,1.95),smoothstep(.0,.6,d.y)); }
vec3 air(vec3 o, vec3 d, float t){ return vec3(.030,.040,.125); }
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ return SOLEIL; }
vec2 scene(vec3 p){
  vec2 r=vec2(p.y,2.); vec2 b=vec2(abs(p.x-.5*(XA+XB))-.5*(XB-XA),p.y-HP); float trou=max(b.x,b.y);
  float mur=max(abs(p.z+.16)-.16,-trou); mur=min(mur,max(abs(trou-.095)-.085,abs(p.z)-.050)-.010); mur=min(mur,max(abs(trou-.165)-.022,abs(p.z)-.080)-.010); mur=min(mur,boite(vec3(p.x-.5*(XA+XB),p.y-HP-.30,p.z),vec3(1.06,.050,.12))-.012); mur=min(mur,boite(vec3(p.x-.5*(XA+XB),p.y-HP-.39,p.z),vec3(1.16,.028,.18))-.010); r=mini(r,vec2(mur,3.));
  { vec3 q=p-vec3(XB-.02,0.,.02); const float A=1.02; q.xz=vec2(q.x*cos(A)-q.z*sin(A),q.x*sin(A)+q.z*cos(A)); q.x+=.5*(XB-XA); // le battant, ouvert vers nous
    float l=.5*(XB-XA)-.02; float k=clamp(floor((p.y-.16)/1.12),0.,2.); float cr=max(abs(q.x)-l+.17,abs(p.y-.16-(k+.5)*1.12)-.43); float d=boite(q-vec3(0.,HP*.5,0.),vec3(l,HP*.5-.015,.035))-.004; d=max(d,-max(cr,.018-abs(q.z))); d=min(d,length(vec2(cr,abs(q.z)-.036))-.014);
    d=min(d,length(vec3(q.x+l-.10,p.y-1.62,abs(q.z)-.085))-.040); r=mini(r,vec2(d*.9,length(vec3(q.x+l-.10,p.y-1.62,abs(q.z)-.085))<.05?10.:11.)); }
  { float s=boite(vec3(p.x,p.y-.13,p.z),vec3(14.,.13,.040))-.008; s=max(s,-(trou-.18)); r=mini(r,vec2(s,3.)); }
  return r; }
vec3 matiere(vec3 p, inout vec3 n, float m, out float brillant, out float rug){ brillant=0.; rug=0.;
  if(m>10.5) return vec3(.42,.44,.62);
  if(m>9.5){ brillant=.34; rug=.20; return vec3(.78,.50,.17); }
  if(m>2.5) return marbre(p*.8+vec3(2.,1.,6.),1.2)*vec3(.20,.24,.46);
  brillant=.20; rug=.030; return marbre(p*1.0+vec3(9.,0.,2.),1.6)*vec3(.30,.32,.54); }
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
  const prog = programme(COMMUN.replace('#version 300 es\n', () => '#version 300 es\n' + defs) + PIECES + LIEUX[t.lieu].replace(/^vec3 matiere\(/m, (x) => (LIEUX[t.lieu].includes("pierre(p,n") ? PIERRE : "") + x) + POSES + CALCUL);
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
    gl.uniform4f(u('uPoseA'), ...(t.pose.pied ?? [0, 0, 0]), t.pose.hauteur ?? 1); gl.uniform3f(u('uPoseB'), im.width / im.height, t.pose.eclat ?? 1, t.pose.ciel ? 0 : 1);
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
    for (let y = 0; y < H; y += cote) { for (let x = 0; x < L; x += cote) { gl.scissor(x, y, cote, cote); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.readPixels(x, y, 1, 1, gl.RGBA, gl.FLOAT, un); } await new Promise((f) => setTimeout(f, 6)); } // une pause par rangée : le PC reste utilisable
    await new Promise((f) => setTimeout(f, 4));
    if (s === 0) prepare = performance.now() - depart;
    if (s < 2 || s % 16 === 15) console.log('passage ' + (s + 1) + '/' + t.echantillons + ' ' + Math.round((performance.now() - depart) / 1000) + ' s');
    if (gl.isContextLost()) throw new Error('contexte perdu au passage ' + s);
  }
  gl.disable(gl.SCISSOR_TEST); gl.disable(gl.BLEND);
  const n = t.echantillons, lis = (i) => { gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.readBuffer(gl.COLOR_ATTACHMENT0 + i); const b = new Float32Array(L * H * 4); gl.readPixels(0, 0, L, H, gl.RGBA, gl.FLOAT, b); return b; };
  let C = lis(0); const A = lis(1), G = lis(2);
  for (let i = 0; i < L * H * 4; i += 4) { const a = C[i + 3]; const k = a > 0 ? 1 / a : 0; for (let j = 0; j < 3; j++) { A[i + j] = Math.max(0.02, A[i + j] * k); C[i + j] = (C[i + j] * k) / A[i + j]; } C[i + 3] = t.defines?.CIEL_POIDS ? 1 : a / n; A[i + 3] *= k; for (let j = 0; j < 4; j++) G[i + j] *= k; }
  if (t.debruit) { // un pixel isolé, plus sombre ou plus clair que toute la pierre autour, rejoint ses voisins
    const lu = new Float32Array(L * H); for (let i = 0; i < L * H; i++) lu[i] = 0.3 * C[i * 4] + 0.5 * C[i * 4 + 1] + 0.2 * C[i * 4 + 2];
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < L - 1; x++) { const i = y * L + x, m = G[i * 4 + 3]; if (m < 0.5 || m > 19) continue; let bas = 1e9, haut = 0, nb = 0;
      for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) { if (!j && !k) continue; const q = i + j * L + k; if (Math.abs(G[q * 4 + 3] - m) > 0.1 || G[q * 4] * G[i * 4] + G[q * 4 + 1] * G[i * 4 + 1] + G[q * 4 + 2] * G[i * 4 + 2] < 0.9) continue; nb++; if (lu[q] < bas) bas = lu[q]; if (lu[q] > haut) haut = lu[q]; }
      if (nb < 5) continue; const f = lu[i] < bas ? bas / Math.max(lu[i], 1e-4) : lu[i] > haut ? haut / lu[i] : 1; if (f !== 1) for (let k = 0; k < 3; k++) C[i * 4 + k] *= f; } }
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
