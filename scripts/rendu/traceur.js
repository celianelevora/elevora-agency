/*
 * Lancer de rayons des images du site (24/12/2026). Tout est calculé ici, une fois ; le site ne reçoit que des images.
 * Scènes : la fiche sous sa cloche (cloche, verre) ; la ruine du temple (temple) et le banc de nuages à son pied (banc), de nuit et à l'aube.
 * Chargé dans la page par rendre.mjs : window.rendre(tache) rend une image PNG (adresse data:).
 */
(() => {
const COMMUN = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
uniform vec2 uRes, uHalf, uShift; uniform vec3 uCam, uR, uU, uF; uniform int uS; uniform float uAube; uniform sampler2D uPrec, uTex;
// bornes de boucle données de l'extérieur : le compilateur de Windows ne les déroule pas
uniform int uOct, uN, uM, uE;
out vec4 sortie;
uint graine;
float rnd(){ graine=graine*747796405u+2891336453u; uint w=((graine>>((graine>>28u)+4u))^graine)*277803737u; return float((w>>22u)^w)/4294967295.; }
float h3(vec3 p){ p=fract(p*.3183099+vec3(.1,.17,.13)); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float bruit(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f);
  return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ float a=.5, s=0.; for(int i=0;i<uOct;i++){ s+=a*bruit(p); p=p*2.03+vec3(1.7,9.2,3.1); a*=.5; } return s; }
float boite(vec3 p, vec3 b){ vec3 q=abs(p)-b; return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.); }
vec3 marbre(vec3 p, vec3 base){
  float t=fbm(p*.55); float v=abs(sin(dot(p,vec3(.9,.45,.7))*1.7+t*7.));
  float veine=pow(1.-v,9.)*.55+pow(1.-abs(sin(dot(p,vec3(-.5,1.1,.3))*3.1+fbm(p*1.9)*6.)),14.)*.3;
  vec3 c=base*(.9+.2*fbm(p*2.6)); c=mix(c,base*vec3(.46,.49,.56),veine*smoothstep(.25,.7,fbm(p*.9+4.)));
  c*=.95+.1*bruit(p*38.); return c; }
vec3 disque(vec3 d, float ouverture){ float u=rnd(), v=rnd()*6.2831853; float c=mix(cos(ouverture),1.,u), s=sqrt(1.-c*c);
  vec3 a=normalize(abs(d.y)<.99?cross(vec3(0,1,0),d):cross(vec3(1,0,0),d)), b=cross(d,a); return normalize(a*cos(v)*s+b*sin(v)*s+d*c); }
vec3 cosinus(vec3 n){ float u=rnd(), v=rnd()*6.2831853, s=sqrt(u);
  vec3 a=normalize(abs(n.y)<.99?cross(vec3(0,1,0),n):cross(vec3(1,0,0),n)), b=cross(n,a); return normalize(a*cos(v)*s+b*sin(v)*s+n*sqrt(1.-u)); }
void rayon(out vec3 o, out vec3 d){ vec2 uv=(gl_FragCoord.xy+vec2(rnd(),rnd())-.5)/uRes*2.-1.;
  o=uCam; d=normalize(uF+uR*(uv.x*uHalf.x+uShift.x)+uU*(uv.y*uHalf.y+uShift.y)); }
void ecrire(vec3 c, float a){ vec4 p=texelFetch(uPrec,ivec2(gl_FragCoord.xy),0); sortie=p+vec4(c,a); }
void demarrer(){ graine=uint(gl_FragCoord.x)*1973u+uint(gl_FragCoord.y)*9277u+uint(uS)*26699u; rnd(); rnd(); }
`;

/* ---------- la fiche sous verre ---------- */
const STUDIO = `
// un atelier clair : ciel doux, deux grandes fenêtres à croisillons
float fenetre(vec3 d, vec3 c, vec2 t){ vec3 a=normalize(cross(vec3(0,1,0),c)), b=cross(c,a); float z=dot(d,c); if(z<=0.) return 0.;
  vec2 q=vec2(dot(d,a),dot(d,b))/z; float m=smoothstep(t.x,t.x-.015,abs(q.x))*smoothstep(t.y,t.y-.015,abs(q.y));
  m*=smoothstep(.008,.022,abs(q.x))*smoothstep(.008,.022,abs(q.y-t.y*.18)); return m; }
vec3 studio(vec3 d){
  vec3 c=mix(vec3(.62,.70,.86),vec3(.92,.95,1.02),smoothstep(-.1,.9,d.y));
  if(d.y<0.) c=mix(vec3(.62,.70,.86),vec3(.42,.47,.60),smoothstep(0.,-.6,d.y));
  c+=vec3(3.2,3.1,2.95)*fenetre(d,normalize(vec3(-.75,.45,.52)),vec2(.30,.44));
  c+=vec3(1.5,1.65,2.0)*fenetre(d,normalize(vec3(.95,.22,.18)),vec2(.14,.52));
  c+=vec3(.9,.9,.95)*fenetre(d,normalize(vec3(.1,.95,-.2)),vec2(.42,.3));
  return c; }
`;
const FICHE = COMMUN + STUDIO + `
const vec3 FC=vec3(-.05,.94,.12);
mat3 tourne(){ float a=.26, b=-.05; mat3 y=mat3(cos(a),0,-sin(a), 0,1,0, sin(a),0,cos(a)); mat3 x=mat3(1,0,0, 0,cos(b),sin(b), 0,-sin(b),cos(b)); return y*x; }
float carte(vec3 p){ vec3 q=vec3(abs(p.x),abs(p.y),p.z); vec2 b=vec2(.694,.879); float r=.085;
  vec2 e=q.xy-b+r; float d2=length(max(e,0.))+min(max(e.x,e.y),0.)-r; vec2 w=vec2(d2,abs(p.z)-.012); return min(max(w.x,w.y),0.)+length(max(w,0.))-.003; }
vec2 mini(vec2 a, vec2 b){ return a.x<b.x?a:b; }
vec2 scene(vec3 p){
  // socle de marbre à deux ressauts, filet bleu, fiche et deux fiches derrière elle
  vec2 dCyl=vec2(length(p.xz)-1.54, abs(p.y+.14)-.11);
  float socle=min(max(dCyl.x,dCyl.y),0.)+length(max(dCyl,0.))-.014;
  vec2 dPied=vec2(length(p.xz)-1.64, abs(p.y+.235)-.022); socle=min(socle,min(max(dPied.x,dPied.y),0.)+length(max(dPied,0.))-.008);
  vec2 r=vec2(socle,1.);
  r=mini(r,vec2(length(vec2(length(p.xz)-1.30,p.y+.026))-.024,2.));
  vec3 q=transpose(tourne())*(p-FC);
  r=mini(r,vec2(carte(q),3.));
  r=mini(r,vec2(carte(q-vec3(.095,.050,-.17)),4.));
  r=mini(r,vec2(carte(q-vec3(.19,.100,-.34)),5.));
  return r; }
vec3 normale(vec3 p){ vec2 k=vec2(1,-1)*.0006; return normalize(k.xyy*scene(p+k.xyy).x+k.yyx*scene(p+k.yyx).x+k.yxy*scene(p+k.yxy).x+k.xxx*scene(p+k.xxx).x); }
float marche(vec3 o, vec3 d, out float m){ float t=0.; for(int i=0;i<140;i++){ vec2 s=scene(o+d*t); if(s.x<.0004*t){ m=s.y; return t; } t+=s.x; if(t>20.) break; } m=0.; return -1.; }
const vec3 SOL=normalize(vec3(-.55,.72,.45));
void main(){
  demarrer(); vec3 o,d; rayon(o,d); float m; float t=marche(o,d,m);
  float tSol=(-.262-o.y)/d.y;
  if(t<0. || (tSol>0. && tSol<t)){
    if(tSol<=0.){ ecrire(vec3(0),0.); return; }
    // sol invisible : seule l'ombre reste
    vec3 p=o+d*tSol; float mm; vec3 n=vec3(0,1,0);
    float a=marche(p+n*.002, cosinus(n), mm)>0.?1.:0.; float s=marche(p+n*.002, disque(SOL,.22), mm)>0.?1.:0.;
    float fondu=smoothstep(1.98,1.60,length(p.xz));
    ecrire(vec3(.016,.030,.075)*(a*.5+s*.3)*fondu, (a*.5+s*.3)*fondu); return; }
  vec3 col=vec3(0), flux=vec3(1); vec3 p=o+d*t;
  for(int k=0;k<4;k++){
    vec3 n=normale(p), alb; float brillant=0., rug=.3;
    if(m<1.5){ alb=marbre(p*2.3,vec3(.74,.75,.80)); brillant=.06; rug=.10; }
    else if(m<2.5){ alb=vec3(.045,.17,.55); brillant=.25; rug=.18; }
    else {
      vec3 q=transpose(tourne())*(p-FC) - (m<3.5?vec3(0):m<4.5?vec3(.095,.050,-.17):vec3(.19,.100,-.34));
      vec2 uv=vec2(q.x/1.3888+.5, q.y/1.7584+.5);
      vec3 img=pow(texture(uTex,vec2(uv.x,1.-uv.y)).rgb,vec3(2.2));
      alb = q.z>0. ? img*(m<3.5?.86:m<4.5?.66:.50) : vec3(.62,.67,.78); }
    if(rnd()<brillant){ d=disque(reflect(d,n),rug); }
    else {
      vec3 l=disque(SOL,.22); float nl=dot(n,l); float mm;
      if(nl>0. && marche(p+n*.0015,l,mm)<0.) col+=flux*alb*nl*vec3(.62,.58,.52);
      flux*=alb; d=cosinus(n); }
    o=p+n*.0015; t=marche(o,d,m);
    if(t<0.){ col+=flux*studio(d)*(d.y<0.?.8:.62); break; }
    p=o+d*t; }
  ecrire(min(col,vec3(6)),1.);
}`;

const VERRE = COMMUN + STUDIO + `
const float R=1.18;
vec3 decor(vec3 p, vec3 r){ if(r.y<-.02){ float t=(-.02-p.y)/r.y; vec3 q=p+r*t; if(length(q.xz)<1.54) return vec3(.55,.60,.72); } return studio(r); }
void paroi(vec3 p, vec3 n, vec3 d, inout vec3 c, inout vec3 tr){
  if(dot(n,d)>0.) n=-n;
  float cv=clamp(dot(-d,n),0.,1.); float f=.04+.96*pow(1.-cv,5.); float rf=2.*f/(1.+f);
  // très légères ondulations du verre soufflé
  vec3 nn=normalize(n+.006*(vec3(bruit(p*3.),bruit(p*3.+7.),bruit(p*3.+13.))-.5));
  vec3 reflet=decor(p,reflect(d,nn)); c+=tr*(reflet+max(reflet-1.3,0.)*2.2)*rf*1.35;
  c+=tr*vec3(.09,.16,.30)*pow(1.-cv,3.)*.45; tr*=1.-.22*pow(1.-cv,4.);
  tr*=(1.-rf)*mix(vec3(1.),vec3(.80,.90,.93),pow(1.-cv,2.2))*.992; }
float bourrelet(vec3 p){ return length(vec2(length(p.xz)-R,p.y-.035))-.034; }
void main(){
  demarrer(); vec3 o,d; rayon(o,d); vec3 c=vec3(0), tr=vec3(1);
  // le bouton : une boule de verre pleine et son col
  vec3 C=vec3(0,2.50,0); float b=dot(o-C,d), disc=b*b-(dot(o-C,o-C)-.135*.135);
  if(disc>0.){ vec3 p=o+d*(-b-sqrt(disc)); vec3 n=normalize(p-C); float f=.04+.96*pow(1.-clamp(dot(-d,n),0.,1.),5.);
    vec3 d1=refract(d,n,1./1.5); vec3 p2=p+d1*(-2.*dot(p-C,d1)); vec3 n2=normalize(p2-C); vec3 d2=refract(d1,-n2,1.5); if(dot(d2,d2)<.1) d2=reflect(d1,-n2);
    c=studio(reflect(d,n))*f*1.3+studio(d2)*(1.-f)*vec3(.72,.86,.95)*.8; ecrire(min(c,vec3(5)),.93); return; }
  // cylindre puis calotte, dans l'ordre du rayon
  float t[4]; vec3 ns[4]; int nb=0;
  float A=dot(d.xz,d.xz), B=dot(o.xz,d.xz), D=B*B-A*(dot(o.xz,o.xz)-R*R);
  if(D>0.) for(int i=0;i<2;i++){ float u=(-B+(i==0?-1.:1.)*sqrt(D))/A; vec3 p=o+d*u; if(p.y>.035 && p.y<=1.2){ t[nb]=u; ns[nb]=vec3(p.x,0,p.z)/R; nb++; } }
  vec3 S=vec3(0,1.2,0); float B2=dot(o-S,d), D2=B2*B2-(dot(o-S,o-S)-R*R);
  if(D2>0.) for(int i=0;i<2;i++){ float u=-B2+(i==0?-1.:1.)*sqrt(D2); vec3 p=o+d*u; if(p.y>1.2 && nb<4){ t[nb]=u; ns[nb]=(p-S)/R; nb++; } }
  for(int i=0;i<nb;i++) for(int j=i+1;j<nb;j++) if(t[j]<t[i]){ float x=t[i]; t[i]=t[j]; t[j]=x; vec3 y=ns[i]; ns[i]=ns[j]; ns[j]=y; }
  for(int i=0;i<nb;i++) paroi(o+d*t[i], ns[i], d, c, tr);
  // le pied épais, plus clair
  float u=4.; for(int i=0;i<90;i++){ float h=bourrelet(o+d*u); if(h<.0006){ vec3 p=o+d*u; vec2 k=vec2(1,-1)*.001;
        vec3 n=normalize(k.xyy*bourrelet(p+k.xyy)+k.yyx*bourrelet(p+k.yyx)+k.yxy*bourrelet(p+k.yxy)+k.xxx*bourrelet(p+k.xxx));
        float f=.12+.88*pow(1.-clamp(dot(-d,n),0.,1.),4.); c+=tr*(studio(reflect(d,n))*f+vec3(.12,.2,.3)*(1.-f)*.35); tr*=vec3(.72,.82,.86)*(1.-f); break; } u+=h; if(u>12.) break; }
  float a=1.-dot(tr,vec3(.333)); ecrire(min(c,vec3(5)), a);
}`;

/* ---------- le temple au-dessus des nuages : une ruine de calcaire, et le banc de nuages qui noie son pied ---------- */
const CIEL_F = `
const vec3 LUNE=normalize(vec3(-.52,.60,.60)), SOLEIL=normalize(vec3(.86,.27,.43));
vec3 ciel(vec3 d){
  float cote=max(dot(normalize(vec3(d.x,0,d.z)+1e-4),normalize(vec3(SOLEIL.x,0,SOLEIL.z))),0.);
  if(d.y<-.03){ // sous l'horizon : la lumière que les nuages renvoient
    return mix(vec3(.020,.034,.085), mix(vec3(.34,.27,.36),vec3(1.05,.66,.44),pow(cote,2.)), uAube); }
  float h=max(d.y,0.);
  vec3 nuit=mix(vec3(.060,.100,.240),vec3(.008,.016,.060),smoothstep(0.,.5,h));
  vec3 aube=mix(mix(vec3(.46,.38,.56),vec3(1.55,.78,.32),pow(cote,2.2)),mix(vec3(.26,.36,.66),vec3(.055,.130,.38),smoothstep(.15,.7,h)),smoothstep(.0,.20,h));
  aube+=vec3(2.6,1.45,.6)*pow(max(dot(d,SOLEIL),0.),40.);
  return mix(nuit,aube,uAube); }
`;

const TEMPLE = COMMUN + CIEL_F + `
const float DX=5.4, X0=-8.15;
// un fût cannelé fait de tambours : joints, arêtes éclatées, cannelures cassées, piqûres
float fut(vec3 p, float R, float g0, float HF){
  float k=floor(p.y/1.06);
  vec3 q=p; q.xz-=(vec2(h3(vec3(k,g0,7.)),h3(vec3(k,g0,11.)))-.5)*.05;
  float y=clamp(p.y/6.,0.,1.); float r=R*(1.-.19*y+.035*sin(3.14159*y));
  float a=atan(q.z,q.x)*20./6.28318+(h3(vec3(k,g0,3.))-.5)*.30; float f=fract(a)-.5;
  float d=length(q.xz)-(r-.090*r*(1.-4.*f*f));
  float j=abs(mod(p.y+.53,1.06)-.53);
  d+=.020*(1.-smoothstep(.004,.024,j));
  if(d<.14){
    float n1=bruit(p*2.3+g0*7.), n2=bruit(p*5.7+g0);
    d+=.060*smoothstep(.54,.84,n1)*(1.-smoothstep(0.,.18,j))*(.4+n2);
    d+=.095*smoothstep(.72,.92,bruit(p*vec3(1.5,.75,1.5)+g0*13.))*(.5+n2);
    d+=.028*smoothstep(.55,.82,bruit(p*vec3(8.,3.,8.)))*smoothstep(.30,.5,abs(f));
    d+=.011*smoothstep(.58,.80,bruit(p*12.));
  }
  return max(d,max(-p.y,p.y-HF))*.6; }
// toutes les colonnes passent par un seul calcul : on ne regarde que la plus proche (centre, rayon, hauteur ; 0 = entière)
float colonnes(vec3 p, out float sorte){
  float i=clamp(floor((p.x-X0)/DX+.5),0.,3.);
  vec4 c=vec4(X0+i*DX,0.,.82,0.); float g0=i+1.; sorte=1.; float pres=length(p.xz-c.xy)-c.z; float dd;
#define ESSAI(C,g,s) dd=length(p.xz-C.xy)-C.z; if(dd<pres){ pres=dd; c=C; g0=g; sorte=s; }
  ESSAI(vec4(-12.55,-.3,.80,2.5),9.,1.)
  ESSAI(vec4(-5.4,-7.2,.62,0.),11.,5.)
  ESSAI(vec4(5.6,-7.2,.62,3.3),12.,5.)
  ESSAI(vec4(11.0,-7.2,.62,1.5),13.,5.)
  bool entiere=c.w==0.; float haut=entiere?5.96:c.w+1.;
  float loin=max(pres-.45,max(-p.y-.1,p.y-(entiere?6.7:haut)));
  if(loin>.2) return loin;
  vec3 q=p-vec3(c.x,0.,c.y);
  float d=fut(q,c.z,g0,haut);
  if(entiere){
    float k=clamp((p.y-5.94)/.34,0.,1.); float ech=max(length(q.xz)-mix(c.z*.80,c.z*1.16,sin(k*1.5708)),max(5.94-p.y,p.y-6.29))*.8;
    float cap=min(ech,boite(q-vec3(0,6.402,0),vec3(c.z*1.32,.11,c.z*1.32))-.018);
    if(cap<.14) cap+=.022*smoothstep(.62,.90,bruit(p*3.1+g0*5.))+.005*bruit(p*13.);
    d=min(d,cap*.75);
  } else d=max(d,(p.y-c.w-.55*bruit(q*1.9+g0)-.35*bruit(q*5.)+.25*q.x)*.6);
  return d; }
vec2 mini(vec2 a, vec2 b){ return a.x<b.x?a:b; }
vec2 scene(vec3 p){
  float sorte; float dc=colonnes(p,sorte); vec2 r=vec2(dc,sorte);
  // un tambour tombé devant à droite, à demi dans les nuages
  { vec3 q=p-vec3(11.55,-.20,2.05); float c=cos(.62),s=sin(.62); q.xz=mat2(c,-s,s,c)*q.xz; c=cos(.20); s=sin(.20); q.xy=mat2(c,-s,s,c)*q.xy;
    float a=atan(q.z,q.y)*20./6.28318; float f=fract(a)-.5; float d=max(length(q.yz)-(.80-.07*(1.-4.*f*f)), abs(q.x)-.66)-.012;
    if(d<.14) d+=.11*smoothstep(.60,.88,bruit(q*2.6))+.012*bruit(q*12.);
    r=mini(r,vec2(d*.75,1.)); }
  // l'entablement, rompu à droite
  float loin=boite(p-vec3(0,7.7,0),vec3(10.6,1.4,1.5)); if(loin>.3) r=mini(r,vec2(loin,1.)); else {
    float n1=bruit(p*1.25+31.), n2=bruit(p*3.4);
    float arc=boite(p-vec3(-.05,7.06,0),vec3(9.45,.56,.93))-.012;
    arc=min(arc,boite(p-vec3(-.05,7.66,0),vec3(9.48,.055,1.0))-.006);
    arc=max(arc,(p.x-(8.95+1.1*n1+.35*n2-.55*(p.y-6.5)))*.3);
    arc=max(arc,(-p.x-(9.25+.5*n1+.25*n2))*.4);
    float tx=mod(p.x+1.35,2.7)-1.35;
    float fri=boite(p-vec3(-.1,8.10,-.06),vec3(9.3,.38,.86));
    float tri=boite(vec3(tx,p.y-8.10,p.z-.84),vec3(.44,.38,.09))-.008; tri=max(tri,-boite(vec3(abs(tx)-.15,p.y-8.06,p.z-.94),vec3(.038,.33,.07)));
    fri=min(fri,max(tri,abs(p.x)-9.2));
    fri=max(fri,(p.x-(5.3+1.6*n1+.6*n2+.9*(8.5-p.y)))*.25);
    float cor=boite(p-vec3(-3.7,8.66,0),vec3(6.1,.15,1.16))-.02;
    cor=min(cor,boite(p-vec3(-3.7,8.85,0),vec3(6.15,.05,1.24))-.008);
    cor=max(cor,(p.x-(.3+2.6*n1+.7*n2-.8*(p.y-8.5)))*.2);
    float ent=min(arc,min(fri,cor));
    if(ent<.12){
      float rive=smoothstep(.30,.56,abs(p.y-7.08))+smoothstep(2.0,5.5,abs(p.x));
      ent+=.030*smoothstep(.62,.92,bruit(p*2.7))*clamp(rive,0.,1.)+.038*smoothstep(.78,.96,bruit(p*1.2+5.))*clamp(rive,0.,1.)+.0035*smoothstep(.55,.8,bruit(p*11.));
    }
    r=mini(r,vec2(ent*.66,4.));
  }
  // trois degrés faits de blocs disjoints
  float deg=boite(p-vec3(-.3,-.19,-3.9),vec3(13.2,.19,5.6))-.02;
  deg=min(deg,boite(p-vec3(-.3,-.57,-3.9),vec3(13.8,.19,6.2))-.02);
  deg=min(deg,boite(p-vec3(-.3,-.95,-3.9),vec3(14.4,.19,6.8))-.02);
  if(deg<.12){ float rg=floor((p.y+.38)/.38); float bx=p.x+rg*.77;
    deg+=.013*(1.-smoothstep(0.,.024,abs(mod(bx,2.3)-1.15)));
    deg+=.038*smoothstep(.62,.90,bruit(p*2.4))*smoothstep(.35,.75,bruit(p*.8+2.))+.006*bruit(p*9.); }
  r=mini(r,vec2(deg*.72,2.));
  return r; }
vec3 normale(vec3 p){ vec3 n=vec3(0); for(int i=0;i<uN;i++){ vec3 k=2.*vec3(float(((i+3)>>1)&1),float((i>>1)&1),float(i&1))-1.; n+=k*scene(p+k*.0035).x; } return normalize(n); }
float marche(vec3 o, vec3 d, float max_, out float m){ float t=0.; m=0.;
  if(o.z>5.){ if(d.z>=0.) return -1.; t=(o.z-5.)/-d.z; }
  for(int i=0;i<uM;i++){ vec3 p=o+d*t; vec2 s=scene(p); if(s.x<.0008+t*.00006){ m=s.y; return t; } t+=s.x; if(t>max_ || (p.y>10. && d.y>0.)) break; } return -1.; }
vec3 matiere(vec3 p, vec3 n, float m){
  vec3 c=vec3(.62,.565,.485);
  c*=.84+.32*fbm(p*1.15);
  // chaque tambour, chaque bloc a sa teinte
  c*=.90+.20*h3(floor(vec3((p.x-X0+2.7)/(m<1.5?5.4:2.3), p.y/(m<1.5?1.06:.6), p.z*.3)));
  // patine de miel, plus forte du côté du levant
  c=mix(c,vec3(.54,.37,.20),smoothstep(.46,.70,fbm(p*.5+11.))*(.40+.45*smoothstep(-.3,.7,n.x)));
  // coulures sous les saillies
  float coul=smoothstep(.54,.80,fbm(vec3(p.x*3.6,p.y*.30,p.z*3.6)));
  c*=1.-.42*coul*(1.-smoothstep(.5,.9,n.y));
  // croûtes grises et lichen
  c=mix(c,vec3(.27,.26,.25),smoothstep(.60,.76,fbm(p*1.7+3.))*.60);
  c=mix(c,vec3(.45,.40,.20),smoothstep(.72,.80,fbm(p*3.9+8.))*.55);
  // poussière et mousse sur les plats et dans les creux des joints
  float j=abs(mod(p.y+.53,1.06)-.53);
  c=mix(c,vec3(.20,.18,.11),max(smoothstep(.6,.95,n.y),m<1.5?1.-smoothstep(.0,.07,j):0.)*smoothstep(.40,.66,fbm(p*2.3+19.))*.85);
  // le pied plus sombre, humide
  c*=mix(.72,1.,smoothstep(-.9,1.3,p.y+fbm(p*2.)*.6));
  // c'est du marbre : des veines longues et fines, les mêmes que sur la paroi d'où l'on vient, puis un grain serré
  // (tourné d'une octave à l'autre, pour que rien ne fasse de carrés quand on a le nez sur la pierre)
  float t=fbm(p*.8);
  float veine=pow(1.-abs(sin(dot(p,vec3(.9,1.7,.7))*2.3+t*9.)),14.)*.8+pow(1.-abs(sin(dot(p,vec3(-1.6,1.1,.3))*6.1+fbm(p*2.6)*9.)),22.)*.6;
  c=mix(c,c*vec3(.55,.56,.66),clamp(veine*smoothstep(.34,.66,fbm(p*.9+4.)),0.,1.));
  vec3 g=vec3(dot(p,vec3(.36,.48,-.80)),dot(p,vec3(-.80,.60,0.)),dot(p,vec3(.48,.64,.60)));
  return c*(.90+.20*bruit(g*27.))*(.93+.14*bruit(p*61.+t*3.))*(.95+.10*bruit(g*139.)); }
// un rayon après l'autre, par un seul appel : vers la pierre, vers l'astre (ombre), puis le rebond
void main(){
  demarrer(); vec3 o,d; rayon(o,d);
  vec3 ASTRE=uAube>.5?SOLEIL:LUNE, ECLAT=uAube>.5?vec3(6.2,3.5,1.55):vec3(.62,.86,1.55);
  vec3 col=vec3(0), flux=vec3(1), teinte=vec3(0); vec3 reprise=vec3(0), dirRebond=vec3(0), direct=vec3(0); float mh=0.; bool ombre=false; int rebonds=0;
  for(int e=0;e<uE;e++){
    float m; float t=marche(o,d,e==0?70.:40.,m);
    if(ombre){
      if(t<0.) col+=direct;
      ombre=false; o=reprise; d=dirRebond; continue; }
    if(t<0.){ if(e==0){ ecrire(vec3(0),0.); return; } col+=flux*ciel(d)*(uAube>.5?1.0:1.7); break; }
    if(e==0) mh=m;
    if(rebonds>=3) break;
    rebonds++;
    vec3 p=o+d*t; vec3 n=normale(p); if(dot(n,d)>0.) n=-n;
    vec3 alb=matiere(p,n,m)*(uAube>.5?.86:1.); if(rebonds==1) teinte=alb;
    vec3 nb=normalize(n+.32*(vec3(bruit(p*15.),bruit(p*15.+5.),bruit(p*15.+9.))-.5)+.22*(vec3(bruit(p*47.),bruit(p*47.+5.),bruit(p*47.+9.))-.5)+.30*(vec3(bruit(p*4.),bruit(p*4.+2.),bruit(p*4.+7.))-.5));
    vec3 l=disque(ASTRE,uAube>.5?.02:.035); float nl=dot(nb,l);
    direct=flux*alb*max(nl,0.)*ECLAT;
    flux*=alb; vec3 dr=cosinus(nb); if(dot(dr,n)<.02) dr=cosinus(n);
    reprise=p+n*.012; dirRebond=dr;
    if(nl>0. && dot(n,l)>0.){ ombre=true; o=p+n*.006; d=l; } else { o=reprise; d=dr; }
  }
  // aucun creux n'est noir : le ciel y entre toujours un peu
  col=max(col,teinte*(uAube>.5?vec3(.16,.13,.19):vec3(.030,.048,.11)));
  // l'air entre les plans
  col=mix(col,uAube>.5?vec3(.52,.44,.56):vec3(.030,.052,.130),mh>4.5?.30:0.);
  ecrire(min(col,vec3(7)),1.);
}`;

/* le banc de nuages devant le seuil : une image à part, en transparence */
const BANC = COMMUN + CIEL_F + `
float dens(vec3 p){
  if(p.y>.9||p.z<.4||p.z>12.) return 0.;
  vec3 q=p*vec3(.46,.74,.46)+vec3(7.,0.,3.);
  float n=fbm(q)+.46*fbm(q*2.9)-.23+.30*(fbm(p*.17+19.)-.5);
  float seuil=.47+(p.y+1.25)*.23;
  return clamp((n-seuil)*5.,0.,1.)*smoothstep(.4,1.6,p.z); }
void main(){
  demarrer(); vec3 o,d; rayon(o,d); if(d.z>=0.){ ecrire(vec3(0),0.); return; }
  vec3 L=uAube>.5?SOLEIL:LUNE;
  vec3 clair=uAube>.5?vec3(1.55,.98,.70):vec3(.090,.140,.310), sombre=uAube>.5?vec3(.24,.24,.42):vec3(.010,.017,.044);
  float t=(o.z-12.)/-d.z, fin=(o.z-.4)/-d.z; t+=rnd()*.14; float acc=0.; vec3 cc=vec3(0);
  for(int i=0;i<uM;i++){ if(t>fin||acc>.99) break; vec3 p=o+d*t; float x=dens(p);
    if(x>0.){ float l=dens(p+L*.40), l2=dens(p+L*1.15), l3=dens(p+vec3(0.,.55,0.)); float e=exp(-2.2*l-1.5*l2-1.1*l3);
      float a=(1.-acc)*clamp(x*.14*2.6,0.,1.); cc+=a*mix(sombre,clair,e*(.35+.65*smoothstep(-4.2,-.2,p.y))); acc+=a; }
    t+=.14; }
  // tout en bas la nappe est pleine : plus rien du sol ne se voit
  vec3 pz=o+d*(o.z/-d.z)*.82; float n=fbm(vec3(pz.x*.55,pz.y*1.1,3.))+.4*fbm(vec3(pz.x*1.6,pz.y*2.9,9.))-.2;
  float plein=smoothstep(-1.5,-2.6,pz.y+(n-.5)*2.0);
  if(plein>0.){ float haut=fbm(vec3(pz.x*.55,(pz.y+.45)*1.1,3.))+.4*fbm(vec3(pz.x*1.6,(pz.y+.45)*2.9,9.))-.2;
    vec3 f=mix(sombre,clair,clamp(.30+(n-haut)*2.6,0.,1.)); float a=(1.-acc)*plein; cc+=a*f; acc+=a; }
  // vers le bas, le banc s'efface : la mer de nuages vivante prend le relais, sans bord
  float reste=smoothstep(-6.9,-2.9,pz.y+(n-.5)*3.4)*smoothstep(-7.2,-5.4,pz.y); cc*=reste; acc*=reste;
  ecrire(cc,acc);
}`;

/* le parvis du temple (partie « pour qui ») : le piédestal de la statue ailée, deux fûts, les degrés rompus ; et le bloc
   couché qui porte le texte. Même pierre, même lumière que le temple : seule la forme change. */
const enPierre = (formes) => TEMPLE.replace(/\/\/ toutes les colonnes[\s\S]*?(?=vec3 normale\()/, () => formes);
const PARVIS = enPierre(`
float fc(vec3 p, vec3 c, float R, float g, float H){ float loin=max(length(p.xz-c.xz)-R-.12, max(c.y-p.y, p.y-c.y-H)-.1); if(loin>.1) return loin; return fut(p-c,R,g,H); }
vec2 mini(vec2 a, vec2 b){ return a.x<b.x?a:b; }
vec2 scene(vec3 p){
  vec3 q=p-vec3(-.36,0,0);
  float ped=boite(q-vec3(0,-.12,0),vec3(1.70,.10,1.20))-.02;
  ped=min(ped,boite(q-vec3(0,-.28,0),vec3(1.60,.06,1.10))-.012);
  float de=boite(q-vec3(0,-1.02,0),vec3(1.46,.70,.98))-.02;
  de=max(de,-(boite(q-vec3(0,-1.02,1.02),vec3(1.12,.46,.05))-.01));
  ped=min(ped,de);
  ped=min(ped,boite(q-vec3(0,-1.76,0),vec3(1.62,.06,1.14))-.015);
  ped=min(ped,boite(q-vec3(0,-1.93,0),vec3(1.78,.10,1.30))-.02);
  if(ped<.12) ped+=.045*smoothstep(.68,.92,bruit(p*2.6))+.004*bruit(p*11.);
  vec2 r=vec2(ped*.72,4.);
  float deg=boite(p-vec3(1.3,-2.34,-2.0),vec3(4.4,.29,3.4))-.02;
  deg=min(deg,boite(p-vec3(1.3,-2.94,-1.6),vec3(4.9,.29,3.9))-.02);
  if(deg<.14){ float bx=p.x+floor((p.y+2.66)/.6)*.9; deg+=.013*(1.-smoothstep(0.,.024,abs(mod(bx,2.3)-1.15)));
    deg+=.05*smoothstep(.60,.90,bruit(p*2.4))+.006*bruit(p*9.); }
  deg=max(deg,(-p.x-2.5-1.3*bruit(p*1.4)-.4*(p.y+2.4))*.5);
  r=mini(r,vec2(deg*.72,2.));
  // le grand fût, rompu avant le haut de l'image : il ne doit jamais finir sur un bord droit
  { vec3 hc=vec3(3.22,-2.05,-3.2); float g=fc(p,hc,.56,3.,7.4); vec3 v=p-hc; g=max(g,(v.y-6.5-.6*bruit(v*1.9+3.)-.4*bruit(v*5.)-.3*v.x)*.6); r=mini(r,vec2(g,1.)); }
  vec3 c=vec3(-2.95,-2.05,-2.7); float st=fc(p,c,.54,7.,3.4); vec3 u=p-c;
  st=max(st,(u.y-2.55-.55*bruit(u*1.9+7.)-.35*bruit(u*5.)+.25*u.x)*.6);
  r=mini(r,vec2(st,1.));
  vec3 t=p-vec3(2.55,-1.62,.35); float a=cos(.7),b=sin(.7); t.xz=mat2(a,-b,b,a)*t.xz; a=cos(.16); b=sin(.16); t.xy=mat2(a,-b,b,a)*t.xy;
  float an=atan(t.z,t.y)*20./6.28318; float fr=fract(an)-.5; float tb=max(length(t.yz)-(.44-.04*(1.-4.*fr*fr)), abs(t.x)-.40)-.01;
  if(tb<.1) tb+=.07*smoothstep(.60,.88,bruit(t*4.))+.008*bruit(t*13.);
  r=mini(r,vec2(tb*.75,1.));
  return r; }
`);
const BLOC = enPierre(`
vec2 scene(vec3 p){
  float face=boite(p-vec3(-4.,-6.,-.9),vec3(8.7,5.70,.90))-.025;
  float bandeau=boite(p-vec3(-4.,-.17,-.78),vec3(8.76,.15,.90))-.02;
  float d=min(face,bandeau);
  if(d<.2){
    float rive=1.-smoothstep(0.,.55,min(abs(p.y),abs(p.x-4.72)));
    d+=(.10*smoothstep(.56,.86,bruit(p*2.2))+.03*smoothstep(.45,.8,bruit(p*7.)))*rive;
    d+=.010*smoothstep(.72,.95,bruit(p*3.1+4.))+.0022*bruit(p*17.);
  }
  // un joint sous le bandeau, et le coin droit éclaté
  d=max(d,(p.x*.55+p.y*.83-2.25-.3*bruit(p*2.5))*.8);
  return vec2(d*.7,4.); }
`);

const FRAGMENTS = { cloche: FICHE, verre: VERRE, temple: TEMPLE, banc: BANC, parvis: PARVIS, bloc: BLOC };

/** La fiche, dessinée à plat puis posée sur la carte (mêmes mots qu'avant). */
function fiche() {
  const c = document.createElement('canvas'); c.width = 900; c.height = 1140;
  const g = c.getContext('2d');
  const css = getComputedStyle(document.querySelector('.cl') ?? document.body);
  const sans = css.getPropertyValue('--font-cl-poppins').trim() || css.fontFamily, serif = css.getPropertyValue('--serif').trim() || 'serif';
  g.fillStyle = '#fff'; g.fillRect(0, 0, 900, 1140);
  g.strokeStyle = '#dbe4f4'; g.lineWidth = 6; g.beginPath(); g.roundRect(9, 9, 882, 1122, 52); g.stroke();
  g.fillStyle = '#2f6fd0'; g.beginPath(); g.roundRect(66, 72, 132, 132, 34); g.fill();
  g.fillStyle = '#fff'; g.font = `600 52px ${sans}`; g.textAlign = 'center'; g.fillText('ÉD', 132, 157); g.textAlign = 'left';
  g.fillStyle = '#14161f'; g.font = `600 64px ${serif}`; g.fillText('Les Épis Dorés', 234, 132);
  g.fillStyle = '#404763'; g.font = `500 36px ${sans}`; g.fillText('Nadia Courtil', 234, 188);
  const l = [['Téléphone', '06 00 00 00 00'], ['E-mail', 'nadia@epis-dores.exemple'], ['Devis en cours', 'Façade de vitrine'], ['Dernier échange', 'Mardi, 16 h 20']];
  l.forEach(([a, b], i) => {
    const y = 300 + i * 150; g.fillStyle = '#d5deef'; g.fillRect(66, y - 44, 768, 3);
    g.fillStyle = '#404763'; g.font = `500 32px ${sans}`; g.fillText(a, 66, y + 12); g.fillStyle = '#0b0d14'; g.font = `700 42px ${sans}`; g.fillText(b, 66, y + 68);
  });
  g.fillStyle = '#d3f2e4'; g.beginPath(); g.roundRect(66, 950, 356, 90, 45); g.fill(); g.fillStyle = '#0a5c40'; g.font = `700 36px ${sans}`; g.fillText('Client fidèle', 124, 1008);
  return c;
}

const aces = (x) => { const v = (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14); return v < 0 ? 0 : v > 1 ? 1 : v; };
const srgb = (x) => (x <= 0.0031308 ? x * 12.92 : 1.055 * Math.pow(x, 1 / 2.4) - 0.055);

/* Moyenne des voisins de couleur proche : le bruit du calcul s'efface, les arêtes et les veines restent. */
function debruiter(a, l, h, n, force) {
  const b = a.slice(), lum = (i) => (b[i] + b[i + 1] + b[i + 2]) / (n * 3);
  for (let y = 2; y < h - 2; y++) for (let x = 2; x < l - 2; x++) {
    const c = (y * l + x) * 4; if (b[c + 3] <= 0) continue;
    const v = lum(c), k = 1 / (force * (v + 0.06)); let s0 = 0, s1 = 0, s2 = 0, w = 0;
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) {
      const p = c + (j * l + i) * 4; if (b[p + 3] < b[c + 3] * 0.5) continue;
      const e = (lum(p) - v) * k, q = Math.exp(-e * e - (i * i + j * j) * 0.16);
      s0 += b[p] * q; s1 += b[p + 1] * q; s2 += b[p + 2] * q; w += q;
    }
    a[c] = s0 / w; a[c + 1] = s1 / w; a[c + 2] = s2 / w;
  }
}

/** @param {{scene:string,largeur:number,hauteur:number,echantillons:number,camera:object,aube?:number,exposition?:number,tuile?:number}} t */
window.rendre = async (t) => {
  { const css = getComputedStyle(document.querySelector('.cl') ?? document.body); const sans = css.getPropertyValue('--font-cl-poppins').trim() || css.fontFamily;
    await Promise.all([500, 600, 700].map((g) => document.fonts.load(g + ' 32px ' + sans, 'Téléphone é'))); }
  await document.fonts.ready;
  const cv = document.createElement('canvas'); cv.width = t.largeur; cv.height = t.hauteur;
  const gl = cv.getContext('webgl2', { powerPreference: 'high-performance' });
  if (!gl.getExtension('EXT_color_buffer_float')) throw new Error('pas de texture flottante');
  const compiler = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, compiler(gl.VERTEX_SHADER, '#version 300 es\nvoid main(){ vec2 p=vec2((gl_VertexID<<1)&2, gl_VertexID&2); gl_Position=vec4(p*2.-1.,0,1); }'));
  gl.attachShader(prog, compiler(gl.FRAGMENT_SHADER, FRAGMENTS[t.scene]));
  gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  gl.useProgram(prog);
  const u = (n) => gl.getUniformLocation(prog, n);
  const texture = (interne, format, type, donnees, filtre) => {
    const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x);
    if (donnees) gl.texImage2D(gl.TEXTURE_2D, 0, interne, format, type, donnees); else gl.texImage2D(gl.TEXTURE_2D, 0, interne, t.largeur, t.hauteur, 0, format, type, null);
    for (const p of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, p, filtre);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return x;
  };
  gl.activeTexture(gl.TEXTURE1);
  if (t.scene === 'cloche') texture(gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, fiche(), gl.LINEAR);
  gl.activeTexture(gl.TEXTURE0);
  const acc = [0, 1].map(() => { const x = texture(gl.RGBA32F, gl.RGBA, gl.FLOAT, null, gl.NEAREST); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, x, 0); return { x, f }; });
  const c = t.camera;
  gl.uniform2f(u('uRes'), t.largeur, t.hauteur); gl.uniform2f(u('uHalf'), c.demi[0], c.demi[1]); gl.uniform2f(u('uShift'), ...(c.decalage ?? [0, 0]));
  gl.uniform3f(u('uCam'), ...c.pos); gl.uniform3f(u('uR'), ...c.droite); gl.uniform3f(u('uU'), ...c.haut); gl.uniform3f(u('uF'), ...c.avant);
  gl.uniform1i(u('uOct'), 5); gl.uniform1i(u('uN'), 4); gl.uniform1i(u('uM'), 230); gl.uniform1i(u('uE'), 6);
  gl.uniform1f(u('uAube'), t.aube ?? 0); gl.uniform1i(u('uPrec'), 0); gl.uniform1i(u('uTex'), 1);
  gl.viewport(0, 0, t.largeur, t.hauteur); gl.enable(gl.SCISSOR_TEST);
  const cote = t.tuile ?? 256, un = new Float32Array(4);
  for (let s = 0; s < t.echantillons; s++) {
    gl.uniform1i(u('uS'), s); gl.bindTexture(gl.TEXTURE_2D, acc[s % 2].x); gl.bindFramebuffer(gl.FRAMEBUFFER, acc[(s + 1) % 2].f);
    for (let y = 0; y < t.hauteur; y += cote) for (let x = 0; x < t.largeur; x += cote) {
      gl.scissor(x, y, cote, cote); gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.readPixels(x, y, 1, 1, gl.RGBA, gl.FLOAT, un);
    }
    await new Promise((f) => setTimeout(f, 4));
    if (s < 2 || s % 6 === 5) console.log('passage ' + (s + 1) + '/' + t.echantillons);
    if (gl.isContextLost()) throw new Error('contexte perdu au passage ' + s);
  }
  const brut = new Float32Array(t.largeur * t.hauteur * 4);
  gl.bindFramebuffer(gl.FRAMEBUFFER, acc[t.echantillons % 2].f); gl.disable(gl.SCISSOR_TEST);
  gl.readPixels(0, 0, t.largeur, t.hauteur, gl.RGBA, gl.FLOAT, brut);
  if (t.debruit) debruiter(brut, t.largeur, t.hauteur, t.echantillons, t.debruit);
  const sortie = document.createElement('canvas'); sortie.width = t.largeur; sortie.height = t.hauteur;
  const g = sortie.getContext('2d'), img = g.createImageData(t.largeur, t.hauteur), e = t.exposition ?? 1, n = t.echantillons;
  for (let y = 0; y < t.hauteur; y++) for (let x = 0; x < t.largeur; x++) {
    const i = ((t.hauteur - 1 - y) * t.largeur + x) * 4, j = (y * t.largeur + x) * 4;
    const a = Math.min(1, brut[i + 3] / n);
    for (let k = 0; k < 3; k++) {
      const lin = a > 0.0005 ? (brut[i + k] / n / a) * e : 0;
      // grain fin pour éviter les bandes dans les ciels
      img.data[j + k] = Math.round(srgb(aces(lin)) * 255 + (Math.random() - 0.5));
    }
    img.data[j + 3] = Math.round(a * 255);
  }
  g.putImageData(img, 0, 0);
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return sortie.toDataURL('image/png');
};
})();
