/*
 * Lancer de rayons des images du site (24/12/2026). Tout est calculé ici, une fois ; le site ne reçoit que des images.
 * Scènes : la fiche sous sa cloche (cloche, verre) et le temple au-dessus des nuages (temple, ciel), de nuit et à l'aube.
 * Chargé dans la page par rendre.mjs : window.rendre(tache) rend une image PNG (adresse data:).
 */
(() => {
const COMMUN = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
uniform vec2 uRes, uHalf, uShift; uniform vec3 uCam, uR, uU, uF; uniform int uS; uniform float uAube; uniform sampler2D uPrec, uTex;
out vec4 sortie;
uint graine;
float rnd(){ graine=graine*747796405u+2891336453u; uint w=((graine>>((graine>>28u)+4u))^graine)*277803737u; return float((w>>22u)^w)/4294967295.; }
float h3(vec3 p){ p=fract(p*.3183099+vec3(.1,.17,.13)); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float bruit(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f);
  return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ float a=.5, s=0.; for(int i=0;i<5;i++){ s+=a*bruit(p); p=p*2.03+vec3(1.7,9.2,3.1); a*=.5; } return s; }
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

/* ---------- le temple au-dessus des nuages ---------- */
const CIEL_F = `
const vec3 LUNE=normalize(vec3(-.45,.62,.65)), SOLEIL=normalize(vec3(-.86,.20,.46)), LUEUR=normalize(vec3(-.55,.07,-.83));
vec3 ciel(vec3 d){
  float h=max(d.y,0.);
  vec3 nuit=mix(vec3(.050,.085,.21),vec3(.006,.012,.048),smoothstep(0.,.45,h));
  nuit+=vec3(.05,.07,.16)*exp(-h*14.);
  float cote=max(dot(normalize(vec3(d.x,0,d.z)+1e-4),normalize(vec3(LUEUR.x,0,LUEUR.z))),0.);
  vec3 aube=mix(mix(vec3(.60,.27,.33),vec3(1.25,.52,.22),pow(cote,3.)),mix(vec3(.20,.16,.38),vec3(.035,.085,.28),smoothstep(.11,.24,h)),smoothstep(.0,.13,h));
  aube+=vec3(.55,.24,.24)*exp(-h*26.)*.5+vec3(1.4,.8,.4)*pow(max(dot(d,LUEUR),0.),90.);
  return mix(nuit,aube,uAube); }

`;
const CIEL = COMMUN + CIEL_F + `
float dens(vec3 p){ float h=(p.y+13.)/11.4; if(h<0.||h>1.) return 0.; vec3 q=p*.13+vec3(3.,0.,11.);
  float n=fbm(q)+.28*fbm(q*3.3)-.14; return clamp((n-.30-h*h*.50)*6.,0.,1.); }
void main(){
  demarrer(); vec3 o,d; rayon(o,d); vec3 c=ciel(d);
  if(uAube<.5 && d.y>0.){ vec2 s=vec2(atan(d.x,-d.z),d.y)*520.; vec2 i=floor(s); float e=h3(vec3(i,3.));
    if(e>.9955) c+=vec3(.8,.85,1.)*smoothstep(.45,.0,length(fract(s)-.5))*(e-.9955)*170.*smoothstep(.02,.2,d.y); }
  if(d.y<-.004){
    vec3 L=uAube>.5?normalize(vec3(-.8,.35,-.3)):LUNE;
    vec3 clair=uAube>.5?vec3(1.45,.70,.46):vec3(.20,.27,.50), sombre=uAube>.5?vec3(.13,.085,.24):vec3(.008,.014,.048);
    float t=(-1.6-o.y)/d.y; t+=rnd()*max(.4,t*.012); float acc=0.; vec3 cc=vec3(0); float loin=t;
    for(int i=0;i<120;i++){ vec3 p=o+d*t; if(p.y<-13.||acc>.98||t>900.) break;
      float x=dens(p); float pas=max(.45,t*.016);
      if(x>0.){ float l=dens(p+L*.9), l2=dens(p+L*2.6); float e=exp(-2.6*l-1.6*l2);
        float a=(1.-acc)*clamp(x*pas*.55,0.,1.); cc+=a*mix(sombre,clair,e*smoothstep(-11.,-2.5,p.y)); acc+=a; loin=t; }
      t+=pas; }
    vec3 fond=uAube>.5?vec3(.26,.15,.30):vec3(.012,.022,.065);
    vec3 mer=cc+(1.-acc)*fond; float brume=1.-exp(-loin*.0042);
    c=mix(mer,ciel(normalize(vec3(d.x,0.,d.z))),clamp(brume+smoothstep(-.02,-.004,d.y),0.,1.)); }
  ecrire(c,1.);
}`;

const TEMPLE = COMMUN + CIEL_F + `
const float X1=2.75, X2=8.15;
float fut(vec3 p, float R){
  float y=clamp(p.y/6.,0.,1.); float r=R*(1.-.19*y+.04*sin(3.14159*y));
  float a=atan(p.z,p.x)*20./6.28318; float f=fract(a)-.5;
  float d=length(p.xz)-(r-.075*r*(1.-4.*f*f));
  float g=abs(mod(p.y+.75,1.5)-.75); d+=.014*(1.-smoothstep(0.,.016,g));
  if(d<.1) d+=.035*smoothstep(.62,.86,bruit(p*2.4))*smoothstep(.45,.95,bruit(p*.9+7.));
  return max(d,max(-p.y,p.y-6.))*.75; }
float colonne(vec3 p, float R){
  float borne=max(length(p.xz)-R*1.9, max(-p.y-.1,p.y-6.9)); if(borne>.4) return borne;
  float d=fut(p,R);
  float q=clamp((p.y-6.)/.40,0.,1.); d=min(d,max(length(p.xz)-mix(R*.80,R*1.24,sin(q*1.5708)),max(6.-p.y,p.y-6.40))*.8);
  d=min(d,boite(p-vec3(0,6.61,0),vec3(R*1.30,.19,R*1.30))-.02);
  return d; }
vec2 mini(vec2 a, vec2 b){ return a.x<b.x?a:b; }
vec2 scene(vec3 p){
  float ax=abs(p.x);
  // les quatre colonnes de face, puis une seconde rangée plus loin
  vec2 r=vec2(colonne(vec3(ax-(ax<(X1+X2)*.5?X1:X2),p.y,p.z),.80),1.);
  float xa=ax-clamp(floor(ax/5.4+.5),0.,1.)*5.4;
  r=mini(r,vec2(colonne(vec3(xa,p.y,p.z+8.6),.62),1.));
  // entablement
  float loinEnt=boite(p-vec3(0,8.1,0),vec3(X2+1.9,1.4,1.45)); if(loinEnt>.3) r=mini(r,vec2(loinEnt,1.)); else {
  float ent=boite(p-vec3(0,7.34,0),vec3(X2+1.25,.54,.98))-.012;
  ent=min(ent,boite(p-vec3(0,7.94,0),vec3(X2+1.32,.06,1.05))-.006);
  float tx=mod(p.x+1.35,2.7)-1.35;
  float tri=boite(vec3(tx,p.y-8.38,p.z-.93),vec3(.40,.38,.10))-.008;
  tri=max(tri,-(boite(vec3(abs(tx)-.14,p.y-8.34,p.z-1.04),vec3(.035,.34,.06))));
  ent=min(ent,max(tri,ax-(X2+1.2)));
  ent=min(ent,boite(p-vec3(0,8.38,-.05),vec3(X2+1.2,.38,.92)));
  ent=min(ent,boite(p-vec3(0,8.92,0),vec3(X2+1.75,.16,1.30))-.02);
  if(ent<.1) ent+=.02*smoothstep(.66,.88,bruit(p*2.2))*smoothstep(.45,.9,bruit(p*.8));
  r=mini(r,vec2(ent,1.));
  }
  // le seuil : trois degrés ébréchés
  
  float deg=boite(p-vec3(0,-.19,-4.6),vec3(X2+2.0,.19,6.2))-.025;
  deg=min(deg,boite(p-vec3(0,-.57,-4.6),vec3(X2+2.7,.19,6.9))-.025);
  deg=min(deg,boite(p-vec3(0,-.95,-4.6),vec3(X2+3.4,.19,7.6))-.025);
  float ebr=deg<.1?.035*smoothstep(.62,.86,bruit(p*2.4))*smoothstep(.4,.85,bruit(p*.7+2.)):0.;
  float joint=1.-smoothstep(0.,.02,abs(mod(p.x+1.1,2.2)-1.1)); deg+=ebr+.008*joint;
  r=mini(r,vec2(deg,2.));
  // l'île de roche, effilée vers le bas, qui se perd dans les nuages
  float bas=clamp((-.9-p.y)/5.5,0.,1.); float roc=boite(p-vec3(0,-3.8,-4.6),vec3((X2+3.55)*(1.-.45*bas),2.8,7.75*(1.-.35*bas)));
  if(roc<1.3) roc+=(fbm(p*vec3(.55,1.1,.55))-.47)*1.9*smoothstep(0.,.35,bas)+(bruit(p*3.)-.5)*.18*smoothstep(0.,.12,bas); r=mini(r,vec2(roc*.55,4.));
  // deux braseros de bronze
  vec3 b=vec3(ax-5.45,p.y,p.z-.9);
  float pied=max(length(b.xz)-(.07+.10*smoothstep(.35,0.,b.y)+.05*smoothstep(.75,1.,b.y)),max(-b.y,b.y-1.05));
  float vasque=max(abs(length(b-vec3(0,1.42,0))-.42)-.028, b.y-1.30);
  r=mini(r,vec2(min(pied,vasque),3.));
  return r; }
vec3 normale(vec3 p){ vec2 k=vec2(1,-1)*.0025; return normalize(k.xyy*scene(p+k.xyy).x+k.yyx*scene(p+k.yyx).x+k.yxy*scene(p+k.yxy).x+k.xxx*scene(p+k.xxx).x); }
float marche(vec3 o, vec3 d, float max_, out float m){ float t=0.;
  // on saute le vide devant la façade
  if(o.z>6.){ if(d.z>=0.) { m=0.; return -1.; } t=(o.z-6.)/-d.z; }
  for(int i=0;i<210;i++){ vec2 s=scene(o+d*t); if(s.x<.0007+t*.00006){ m=s.y; return t; } t+=s.x*.85; if(t>max_) break; } m=0.; return -1.; }
// deux flammes en goutte, et leur halo
vec3 flammes(vec3 o, vec3 d, float loin){ vec3 c=vec3(0);
  for(int s=0;s<2;s++){ vec3 F=vec3(s==0?-5.45:5.45,1.55,.9); float u=dot(F-o,d); if(u>loin+.5) continue; vec3 q=o+d*u-F;
    float y=q.y-.12; float larg=.20*(1.-smoothstep(-.1,.75,y))+.01; float ond=(bruit(vec3(q.x*9.,y*5.,float(s)*7.))-.5)*.14*max(y,0.);
    float f=smoothstep(larg,larg*.2,abs(q.x+ond))*smoothstep(-.22,.02,y)*smoothstep(.75,.2,y);
    c+=vec3(5.,1.9,.45)*f+vec3(1.,.42,.12)*exp(-dot(q.xy,q.xy)*2.6)*(uAube>.5?.10:.28); }
  return c; }
void main(){
  demarrer(); vec3 o,d; rayon(o,d); float m; float t=marche(o,d,90.,m);
  if(t<0.){ vec3 f=flammes(o,d,200.); float af=clamp(dot(f,vec3(.33))*.5,0.,1.); ecrire(f,af); return; }
  vec3 col=vec3(0), flux=vec3(1); vec3 p=o+d*t; vec3 ph=p;
  vec3 ASTRE=uAube>.5?SOLEIL:LUNE, ECLAT=uAube>.5?vec3(3.9,2.0,.95):vec3(.36,.52,1.0);
  for(int k=0;k<3;k++){
    vec3 n=normale(p), alb; float brillant=0., rug=.2;
    if(m<1.5){ alb=marbre(p*1.35,vec3(.60,.56,.51)); alb*=mix(vec3(.62,.55,.46),vec3(1),smoothstep(0.,2.6,p.y+fbm(p*1.7)));
      float coulee=smoothstep(.52,.78,fbm(vec3(p.x*3.1,p.y*.35,p.z*3.1))); alb*=1.-.28*coulee; alb*=.86+.28*h3(floor(vec3(p.x*.45,p.y/1.5,p.z))); brillant=.03; rug=.18; }
    else if(m<2.5){ alb=marbre(p,vec3(.40,.39,.41)); alb*=.85+.3*h3(floor(vec3(p.x/2.2,p.y/.38,p.z/2.2))); brillant=n.y>.9?.14:.02; rug=.05; }
    else if(m<3.5){ alb=vec3(.23,.13,.05); brillant=.45; rug=.28; }
    else alb=vec3(.20,.17,.16)*(.6+.8*fbm(p*2.));
    if(rnd()<brillant){ d=disque(reflect(d,n),rug); if(m>2.5) flux*=vec3(.8,.55,.28); }
    else {
      float mm; vec3 l=disque(ASTRE,uAube>.5?.03:.05); float nl=dot(n,l);
      if(nl>0. && marche(p+n*.004,l,40.,mm)<0.) col+=flux*alb*nl*ECLAT;
      // les braseros éclairent la pierre
      vec3 F=vec3((p.x>0.?5.45:-5.45),1.55,.9)+(vec3(rnd(),rnd(),rnd())-.5)*.28; vec3 v=F-p; float dist=length(v); l=v/dist; nl=dot(n,l);
      if(nl>0.){ float s=marche(p+n*.004,l,dist-.45,mm); if(s<0.||(mm>2.5&&mm<3.5)) col+=flux*alb*nl*vec3(1.,.42,.12)*(uAube>.5?4.:9.)/(1.+dist*dist); }
      flux*=alb; d=cosinus(n); }
    o=p+n*.008; t=marche(o,d,40.,m);
    if(t<0.){ col+=flux*(d.y>-.05?ciel(d):(uAube>.5?vec3(.42,.28,.36):vec3(.025,.04,.10)))*(uAube>.5?1.05:1.6); break; }
    p=o+d*t; }
  // l'île se dissout dans les nuages
  vec3 q0; vec3 d0; { vec2 uv=gl_FragCoord.xy/uRes*2.-1.; d0=normalize(uF+uR*(uv.x*uHalf.x+uShift.x)+uU*(uv.y*uHalf.y+uShift.y)); }
  float a=smoothstep(-5.2,-1.6,ph.y+fbm(ph*.8)*1.4-.7);
  col=mix(uAube>.5?vec3(.55,.30,.40):vec3(.035,.055,.14),col,a*.6+.4);
  col+=flammes(uCam,d0,length(ph-uCam));
  ecrire(min(col,vec3(7))*a,a);
}`;

const FRAGMENTS = { cloche: FICHE, verre: VERRE, temple: TEMPLE, ciel: CIEL };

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
