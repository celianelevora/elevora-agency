/*
 * Lancer de rayons des images du site (24/12/2026). Tout est calculé ici, une fois ; le site ne reçoit que des images.
 * Scènes : la fiche sous sa cloche (cloche, verre), et la même vue à travers le verre givré (givre) ; la fiche des six questions (planche, planche-givre) ; la colonne rebâtie (chantier) ; la ruine du temple (temple) et le banc de nuages à son pied (banc), de nuit et à l'aube.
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
// pierre bleu nuit polie : une masse nuageuse, de grandes veines claires qui se perdent, d'autres plus fines
vec3 pierre(vec3 p){
  vec3 q=p*1.15+vec3(3.1,.7,1.9); float masse=fbm(q*1.6);
  vec3 c=mix(vec3(.007,.016,.052),vec3(.022,.056,.158),smoothstep(.28,.72,masse));
  float v1=abs(sin(dot(q,vec3(1.3,.4,.9))*1.35+fbm(q*1.1+4.)*6.2)), v2=abs(sin(dot(q,vec3(-.7,.6,1.6))*2.1+fbm(q*2.3+8.)*5.));
  float large=smoothstep(.060,.004,v1)*smoothstep(.36,.58,fbm(q*1.7+11.)), fine=smoothstep(.030,.002,v2)*.55*smoothstep(.42,.62,fbm(q*2.1+2.));
  c=mix(c,vec3(.10,.19,.40),smoothstep(.42,.0,v1)*.40);
  return mix(c,vec3(.66,.74,.90),clamp(large*.85+fine,0.,1.))*(.94+.12*bruit(p*60.)); }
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
// ce que voit le métal poli : la même pièce, mais avec du sombre à l'horizon et sous l'objet ; sans lui, le laiton paraît plat
vec3 piece(vec3 d){ float s=smoothstep(.02,.42,d.y); return studio(d)*mix(vec3(.10,.12,.19),vec3(1.05),s)+vec3(.30,.33,.42)*smoothstep(-.35,-.8,d.y); }
`;
/* Le givre de la cloche et de la planche : la matière est poussée une fois en image (voir pousserGivre), puis posée sur le verre.
   Dans l'image : rouge = blancheur, vert = épaisseur du voile, bleu = éclats de lumière. */
const GEL = `
uniform sampler2D uGel; uniform vec4 uCadre; // le cadre de l'image : gauche, bas, droite, haut
const vec3 GLACE=vec3(.30,.50,.92); // ce qui traverse la glace en ressort bleu : sans cela, le papier crème donne un gris terne
// la lumière à calculer pour obtenir cette couleur à l'écran, une fois l'image développée (exposition 1,3)
vec3 vue(vec3 c){ vec3 y=min(pow(c,vec3(2.2)),.95), b=.03-.59*y, a=2.51-2.43*y; return (-b+sqrt(b*b+.56*y*a))/(2.*a)/1.3; }
vec3 blancGivre(vec3 g){ return vue(min(mix(mix(vec3(.115,.225,.505),vec3(.545,.670,.865),min(g.r*2.,1.)),vec3(.965,.980,1.),max(g.r*2.-1.,0.))+g.b*.35,1.)); }
vec3 givreEn(vec2 u){ return texture(uGel,(u-uCadre.xy)/(uCadre.zw-uCadre.xy)).rgb; }
`;
const FICHE = COMMUN + STUDIO + GEL + `
const vec3 FC=vec3(-.05,.94,.12);
mat3 tourne(){ float a=.26, b=-.05; mat3 y=mat3(cos(a),0,-sin(a), 0,1,0, sin(a),0,cos(a)); mat3 x=mat3(1,0,0, 0,cos(b),sin(b), 0,-sin(b),cos(b)); return y*x; }
float carte(vec3 p){ vec3 q=vec3(abs(p.x),abs(p.y),p.z); vec2 b=vec2(.694,.879); float r=.085;
  vec2 e=q.xy-b+r; float d2=length(max(e,0.))+min(max(e.x,e.y),0.)-r; vec2 w=vec2(d2,abs(p.z)-.012); return min(max(w.x,w.y),0.)+length(max(w,0.))-.003; }
vec2 mini(vec2 a, vec2 b){ return a.x<b.x?a:b; }
vec2 scene(vec3 p){
  // socle de pierre tourné : un plateau aux bords doux, une gorge de laiton, un pied ; un jonc de laiton où se pose la cloche
  float rayon=length(p.xz);
  vec2 dCyl=vec2(rayon-1.525, abs(p.y+.092)-.036);
  float socle=min(max(dCyl.x,dCyl.y),0.)+length(max(dCyl,0.))-.036;
  vec2 dGorge=vec2(rayon-1.50, abs(p.y+.185)-.03); float gorge=min(max(dGorge.x,dGorge.y),0.)+length(max(dGorge,0.))-.004;
  vec2 dPied=vec2(rayon-1.625, abs(p.y+.225)-.012); socle=min(socle,min(max(dPied.x,dPied.y),0.)+length(max(dPied,0.))-.024);
  vec2 r=mini(vec2(socle,1.),vec2(gorge,2.));
  r=mini(r,vec2(length(vec2(rayon-1.30,p.y+.026))-.020,2.));
  vec3 q=transpose(tourne())*(p-FC);
  // le porte-fiches de laiton, et un trombone sur la première fiche
  r=mini(r,vec2(boite(q-vec3(.09,-.912,-.17),vec3(.45,.020,.185))-.046,2.));
  { vec3 t=q-vec3(.47,.80,.0); vec2 a=abs(t.xy)-vec2(.0,.115); float grand=length(max(a,0.))+min(max(a.x,a.y),0.)-.052;
    vec2 b=abs(t.xy+vec2(0.,.022))-vec2(.0,.095); float petit=length(max(b,0.))+min(max(b.x,b.y),0.)-.033;
    float z=t.z-.024; r=mini(r,vec2(min(length(vec2(grand,z)),length(vec2(petit,z)))-.0068,2.)); }
  r=mini(r,vec2(carte(q),3.));
  r=mini(r,vec2(carte(q-vec3(.095,.050,-.17)),4.));
  r=mini(r,vec2(carte(q-vec3(.19,.100,-.34)),5.));
  return r; }
vec3 normale(vec3 p){ vec2 k=vec2(1,-1)*.0006; return normalize(k.xyy*scene(p+k.xyy).x+k.yyx*scene(p+k.yyx).x+k.yxy*scene(p+k.yxy).x+k.xxx*scene(p+k.xxx).x); }
float marche(vec3 o, vec3 d, out float m){ float t=0.; for(int i=0;i<140;i++){ vec2 s=scene(o+d*t); if(s.x<.0004*t){ m=s.y; return t; } t+=s.x; if(t>20.) break; } m=0.; return -1.; }
const vec3 SOL=normalize(vec3(-.55,.72,.45));
/* le givre blanchit le verre et disperse ce qu'on voit derrière ; les fougères montent du socle et des côtés */
uniform int uGivre; float voile=0.; vec3 blanc=vec3(0);
bool givrer(inout vec3 o, inout vec3 d){
  const float R=1.18; float A=dot(d.xz,d.xz), B=dot(o.xz,d.xz), D=B*B-A*(dot(o.xz,o.xz)-R*R), t=1e9; vec3 n;
  if(D>0.){ float u=(-B-sqrt(D))/A; vec3 p=o+d*u; if(p.y>.02 && p.y<=1.2){ t=u; n=vec3(p.x,0,p.z)/R; } }
  vec3 S=vec3(0,1.2,0); float B2=dot(o-S,d), D2=B2*B2-(dot(o-S,o-S)-R*R);
  if(D2>0.){ float u=-B2-sqrt(D2); vec3 p=o+d*u; if(p.y>1.2 && u<t){ t=u; n=(p-S)/R; } }
  if(t>1e8) return false;
  // le verre déroulé depuis la face avant : rien ne se pince au sommet du dôme
  vec3 p=o+d*t; float e=acos(clamp(n.z,-1.,1.)); vec2 u=vec2(0,min(p.y-1.2,0.))+R*e*n.xy/max(length(n.xy),1e-4);
  vec3 g=givreEn(u); voile=g.g; blanc=blancGivre(g)*(.70+.42*max(dot(n,SOL),0.));
  d=disque(normalize(d+.10*(vec3(bruit(p*26.),bruit(p*26.+9.),bruit(p*26.+17.))-.5)),.12+.10*g.r);
  o=p-n*.003; return true; }
void poser(vec3 c, float a){ ecrire(c*(1.-voile)*mix(vec3(1),GLACE,min(voile*2.,1.))+blanc*voile, a*(1.-voile)+voile); }
void main(){
  demarrer(); vec3 o,d; rayon(o,d); if(uGivre==1 && !givrer(o,d)){ ecrire(vec3(0),0.); return; }
  float m; float t=marche(o,d,m);
  float tSol=(-.262-o.y)/d.y;
  if(t<0. || (tSol>0. && tSol<t)){
    if(tSol<=0.){ poser(vec3(0),0.); return; }
    // sol invisible : seule l'ombre reste
    vec3 p=o+d*tSol; float mm; vec3 n=vec3(0,1,0);
    float a=marche(p+n*.002, cosinus(n), mm)>0.?1.:0.; float s=marche(p+n*.002, disque(SOL,.22), mm)>0.?1.:0.;
    float fondu=smoothstep(1.98,1.60,length(p.xz));
    poser(vec3(.016,.030,.075)*(a*.5+s*.3)*fondu, (a*.5+s*.3)*fondu); return; }
  vec3 col=vec3(0), flux=vec3(1); vec3 p=o+d*t; float poli=0.;
  for(int k=0;k<4;k++){
    vec3 n=normale(p), alb, metal=vec3(1.); float brillant=0., rug=.3; float eclat=0.;
    // la pierre polie reflète la fiche en vue rasante ; le laiton renvoie la pièce, teintée
    if(m<1.5){ alb=pierre(p); brillant=.045+.955*pow(1.-clamp(dot(-d,n),0.,1.),5.); rug=.022; eclat=.62; }
    else if(m<2.5){ alb=vec3(.40,.25,.09); metal=vec3(1.,.69,.32); brillant=.93; rug=.10; eclat=1.1; }
    else {
      vec3 q=transpose(tourne())*(p-FC) - (m<3.5?vec3(0):m<4.5?vec3(.095,.050,-.17):vec3(.19,.100,-.34));
      vec2 uv=vec2(q.x/1.3888+.5, q.y/1.7584+.5);
      vec3 img=pow(texture(uTex,vec2(uv.x,1.-uv.y)).rgb,vec3(2.2));
      alb = q.z>0. ? img*(m<3.5?.95:m<4.5?.74:.58) : vec3(.62,.67,.78);
      // le papier est blanc : la lumière de la pièce le traverse un peu
      if(q.z>0. && m<3.5) col+=flux*img*.52; }
    if(rnd()<brillant){ d=disque(reflect(d,n),rug); flux*=metal; if(dot(d,n)<0.) d=reflect(d,n); poli=eclat; }
    else {
      vec3 l=disque(SOL,.22); float nl=dot(n,l); float mm;
      if(nl>0. && marche(p+n*.0015,l,mm)<0.) col+=flux*alb*nl*vec3(.62,.58,.52);
      flux*=alb; d=cosinus(n); poli=0.; }
    o=p+n*.0015; t=marche(o,d,m);
    if(t<0.){ col+=flux*(poli>0.?piece(d)*poli:studio(d)*(d.y<0.?.8:.62)); break; }
    p=o+d*t; }
  poser(min(col,vec3(6)),1.);
}`;

const VERRE = COMMUN + STUDIO + `
const float R=1.18;
vec3 decor(vec3 p, vec3 r){ if(r.y<-.02){ float t=(-.02-p.y)/r.y; vec3 q=p+r*t; if(length(q.xz)<1.54) return pierre(q)*1.1+.01; } return mix(studio(r),piece(r),.75); }
void paroi(vec3 p, vec3 n, vec3 d, inout vec3 c, inout vec3 tr){
  if(dot(n,d)>0.) n=-n;
  float cv=clamp(dot(-d,n),0.,1.); float f=.04+.96*pow(1.-cv,5.); float rf=2.*f/(1.+f);
  // très légères ondulations du verre soufflé
  vec3 nn=normalize(n+.006*(vec3(bruit(p*3.),bruit(p*3.+7.),bruit(p*3.+13.))-.5));
  vec3 reflet=decor(p,reflect(d,nn)); c+=tr*(reflet+max(reflet-1.3,0.)*2.2)*rf*1.35;
  c+=tr*vec3(.05,.10,.22)*pow(1.-cv,3.)*.40; tr*=mix(vec3(1.),vec3(.26,.40,.60),pow(1.-cv,3.));
  tr*=(1.-rf)*mix(vec3(1.),vec3(.80,.90,.93),pow(1.-cv,2.2))*.992; }
float bourrelet(vec3 p){ return length(vec2(length(p.xz)-R,p.y-.035))-.034; }
float fondre(float a, float b, float k){ float h=clamp(.5+.5*(b-a)/k,0.,1.); return mix(b,a,h)-k*h*(1.-h); }
float bouton(vec3 p){ float r=length(p.xz); float boule=length(p-vec3(0,2.56,0))-.125;
  vec2 col=vec2(r-.045,abs(p.y-2.42)-.05), plaque=vec2(r-.125,abs(p.y-2.388)-.010);
  float x=min(max(col.x,col.y),0.)+length(max(col,0.)), y=min(max(plaque.x,plaque.y),0.)+length(max(plaque,0.))-.008;
  return min(fondre(boule,x,.03),y); }
void main(){
  demarrer(); vec3 o,d; rayon(o,d); vec3 c=vec3(0), tr=vec3(1);
  // le bouton de laiton poli : une boule sur son col, vissé au sommet du verre
  float v=5.; for(int i=0;i<80;i++){ float h=bouton(o+d*v); if(h<.0005){ vec3 p=o+d*v; vec2 k=vec2(1,-1)*.0008;
        vec3 n=normalize(k.xyy*bouton(p+k.xyy)+k.yyx*bouton(p+k.yyx)+k.yxy*bouton(p+k.yxy)+k.xxx*bouton(p+k.xxx)); float f=pow(1.-clamp(dot(-d,n),0.,1.),5.);
        c=piece(disque(reflect(d,n),.06))*mix(vec3(1.,.69,.32),vec3(1.),f)*1.15; ecrire(min(c,vec3(5)),1.); return; } v+=h; if(v>12.) break; }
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

const PLANCHE = COMMUN + STUDIO + GEL + `
/* la planche des six questions : une plaque de pierre, la fiche et ses copies, une vitre tenue par quatre plots de laiton.
   Repère : la plaque fait 2 de large et 3,226 de haut ; les trois hauteurs interrogées sont à 27, 55 et 83 % depuis le haut. */
uniform int uGivre; float voile=0.; vec3 blanc=vec3(0);
const float ZV=.30, Y1=.742, Y2=-.161, Y3=-1.064; const vec2 CARTE=vec2(.79,1.37); const float CX=.05;
vec2 mini(vec2 a, vec2 b){ return a.x<b.x?a:b; }
float rect(vec2 p, vec2 b, float r){ vec2 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
float plaque(vec3 p, vec2 b, float r, float e, float a){ vec2 w=vec2(rect(p.xy,b,r)+a, abs(p.z)-e+a); return min(max(w.x,w.y),0.)+length(max(w,0.))-a; }
float tambour(vec3 p, float r, float e, float a){ vec2 w=vec2(length(p.xy)-r+a, abs(p.z)-e+a); return min(max(w.x,w.y),0.)+length(max(w,0.))-a; }
vec2 scene(vec3 p){
  vec2 r=vec2(plaque(p,vec2(1.,1.613),.075,.080,.024),1.);
  // les quatre plots : une tige, une tête bombée par-dessus la vitre
  vec3 q=vec3(abs(p.x)-.905,abs(p.y)-1.518,p.z);
  r=mini(r,vec2(min(tambour(q-vec3(0,0,.19),.030,.13,.004),max(length(q-vec3(0,0,.255))-.098,-(q.z-ZV-.012))),2.));
  // les copies, décalées à gauche, puis la fiche
  r=mini(r,vec2(plaque(p-vec3(CX-.128,-.02,.090),CARTE-vec2(0,.075),.05,.007,.003),5.));
  r=mini(r,vec2(plaque(p-vec3(CX-.066,-.01,.108),CARTE-vec2(0,.038),.05,.007,.003),4.));
  r=mini(r,vec2(plaque(p-vec3(CX,0,.126),CARTE,.05,.007,.003),3.));
  if(p.z<.13) return r;
  // l'équipe : trois pastilles d'émail
  float e=min(min(tambour(p-vec3(.3439,Y1,.150),.086,.014,.006),tambour(p-vec3(.4893,Y1,.162),.086,.014,.006)),tambour(p-vec3(.6346,Y1,.174),.086,.014,.006));
  // le mot de passe, le repère de l'IA, le bouton d'export
  e=min(e,plaque(p-vec3(-.345,Y2,.142),vec2(.284,.088),.040,.012,.005));
  e=min(e,plaque(p-vec3(.524,Y2,.142),vec2(.205,.082),.026,.012,.005));
  e=min(e,plaque(p-vec3(.459,Y3,.150),vec2(.270,.088),.088,.022,.012));
  r=mini(r,vec2(e,6.));
  // le cadenas de laiton, posé sur le mot de passe
  { vec3 c=p-vec3(-.535,Y2-.022,.200); float corps=plaque(c,vec2(.090,.074),.022,.042,.014);
    vec2 s=vec2(length(vec2(c.x,max(c.y-.095,0.)))-.050,c.z); float anse=c.y<.095?length(vec2(abs(c.x)-.050,c.z))-.0145:length(s)-.0145; if(c.y<.05) anse=max(anse,.05-c.y);
    r=mini(r,vec2(min(corps,anse),2.)); }
  return r; }
vec3 normale(vec3 p){ vec2 k=vec2(1,-1)*.0005; return normalize(k.xyy*scene(p+k.xyy).x+k.yyx*scene(p+k.yyx).x+k.yxy*scene(p+k.yxy).x+k.xxx*scene(p+k.xxx).x); }
float marche(vec3 o, vec3 d, out float m){ float t=0.; for(int i=0;i<150;i++){ vec2 s=scene(o+d*t); if(s.x<.00025){ m=s.y; return t; } t+=s.x*.95; if(t>18.) break; } m=0.; return -1.; }
const vec3 SOL=normalize(vec3(-.50,.62,.72));
void poser(vec3 c, float a){ ecrire(c*(1.-voile)*mix(vec3(1),GLACE,min(voile*2.,1.))+blanc*voile, a*(1.-voile)+voile); }
void main(){
  demarrer(); vec3 o,d; rayon(o,d); vec3 vitre=vec3(0), filtre=vec3(1);
  float tv=(ZV-o.z)/d.z; vec3 pv=o+d*tv; float bord=rect(pv.xy,vec2(.962,1.575),.05);
  if(uGivre==1){
    // les têtes des plots sont devant la vitre : elles ne se givrent pas
    float md; float td=marche(o,d,md); if(bord>0. || (td>0. && td<tv)){ ecrire(vec3(0),0.); return; }
    vec3 g=givreEn(pv.xy); voile=g.g; blanc=blancGivre(g); o=pv; d=disque(d,.55+.2*g.r); }
  float m; float t=marche(o,d,m);
  // la vitre : la fenêtre de l'atelier s'y reflète à peine, sa tranche accroche la lumière
  if(uGivre==0 && bord<0. && (t<0. || t>tv)){
    vec3 r=normalize(vec3(d.xy+pv.xy*.10,-d.z)); vec2 f=vec2(dot(r.xy,vec2(.94,.34)),dot(r.xy,vec2(-.34,.94)))-vec2(.115,.100);
    float carreau=smoothstep(.062,.058,abs(f.x))*smoothstep(.105,.101,abs(f.y))*smoothstep(.0016,.0040,abs(f.x))*smoothstep(.0016,.0040,abs(f.y-.02));
    // (reflet retenu au-dessus du papier : il effacerait le nom)
    vitre=vec3(.105,.110,.120)*carreau*(.55+.45*smoothstep(-.1,.1,f.y))*(m>2.5?.16:1.)+vec3(.012,.016,.024);
    float tranche=smoothstep(-.013,-.009,bord); vitre+=vec3(.30,.40,.50)*tranche*(.55+.45*smoothstep(-1.,1.,pv.y-pv.x)); filtre=mix(vec3(.985,.99,.995),vec3(.60,.74,.82),tranche); }
  float tMur=(-.26-o.z)/d.z;
  if(t<0.){
    // mur invisible : seule l'ombre de la plaque reste
    vec3 p=o+d*tMur, n=vec3(0,0,1); float mm;
    float a=marche(p+n*.002,cosinus(n),mm)>0.?1.:0., s=marche(p+n*.002,disque(SOL,.16),mm)>0.?1.:0.;
    float fondu=smoothstep(.26,.02,rect(p.xy-vec2(.03,-.05),vec2(1.,1.613),.1)), k=(a*.38+s*.34)*fondu;
    poser(vec3(.016,.034,.085)*k, k); return; }
  vec3 col=vec3(0), flux=vec3(1); vec3 p=o+d*t; float poli=0.;
  for(int k=0;k<4;k++){
    vec3 n=normale(p), alb, metal=vec3(1.); float brillant=0., rug=.3, eclat=0.;
    if(m<1.5){ alb=pierre(p*1.25+vec3(4.2,1.3,.4)); brillant=.045+.955*pow(1.-clamp(dot(-d,n),0.,1.),5.); rug=.03; eclat=.9; }
    else if(m<2.5){ alb=vec3(.40,.25,.09); metal=vec3(1.,.69,.32); brillant=.93; rug=.12; eclat=1.15;
      vec2 s=p.xy-vec2(-.535,Y2-.030); if(p.z>.15 && rect(p.xy-vec2(-.535,Y2-.022),vec2(.1,.084),.02)<0.){ brillant=.50; rug=.26; alb=vec3(.92,.63,.24); }
      if(p.z>.236 && min(length(s-vec2(0,.010))-.0135,rect(s-vec2(0,-.012),vec2(.0055,.020),.003))<0.){ alb=vec3(.02,.016,.012); brillant=.03; } }
    else {
      vec2 dec=m>5.5||m<3.5?vec2(0):m<4.5?vec2(-.066,-.01):vec2(-.128,-.02);
      vec2 uv=vec2((p.x-dec.x-CX)/(2.*CARTE.x)+.5, .5-(p.y-dec.y)/(2.*CARTE.y));
      vec3 img=m>3.5&&m<5.5?vec3(.80,.86,.96):pow(texture(uTex,uv).rgb,vec3(2.2));
      alb=img*(m<3.5||m>5.5?.95:m<4.5?.80:.66);
      if(n.z>.5 && (m<3.5||m>5.5)) col+=flux*img*.46;
      if(m>5.5){ brillant=.05+.6*pow(1.-clamp(dot(-d,n),0.,1.),4.); rug=.10; eclat=1.; } }
    if(rnd()<brillant){ d=disque(reflect(d,n),rug); flux*=metal; if(dot(d,n)<0.) d=reflect(d,n); poli=eclat; }
    else {
      vec3 l=disque(SOL,.16); float nl=dot(n,l); float mm;
      if(nl>0. && marche(p+n*.0012,l,mm)<0.) col+=flux*alb*nl*vec3(.66,.62,.55);
      flux*=alb; d=cosinus(n); poli=0.; }
    o=p+n*.0012; t=marche(o,d,m);
    // le métal voit la fenêtre en face de lui : sans elle, ses têtes seraient mates
    if(t<0.){ col+=flux*(poli>0.?(piece(normalize(d+vec3(0,.12,0)))+vec3(2.4,2.3,2.15)*fenetre(d,normalize(vec3(-.42,.50,.76)),vec2(.22,.30)))*poli:studio(d)*(d.y<0.?.8:.62)); break; }
    p=o+d*t; }
  poser(min(col,vec3(6))*filtre+vitre,1.);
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

/* ---------- la colonne qu'on rebâtit (partie « méthode ») ----------
   La colonne rompue à gauche du temple, au même endroit et de la même pierre, vue de trois quarts. Chaque état du
   chantier est une image : ce qui est présent se choisit par des #define (voir rendre.mjs, ETATS). */
const CHANTIER_FORMES = `
const vec3 C=vec3(-12.55,0.,-.3), SOLDRUM=vec3(-14.95,0.,.75);
const float RC=.82, HT=1.06;
float cyl(vec3 p, float r, float h){ vec2 d=abs(vec2(length(p.xz),p.y))-vec2(r,h); return min(max(d.x,d.y),0.)+length(max(d,0.)); }
float barre(vec3 p, vec3 a, vec3 b, float r){ vec3 pa=p-a, ba=b-a; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.); return length(pa-ba*h)-r; }
/* le tracé gravé au pied : deux cercles, huit rayons, les deux axes */
float trace(vec3 p){ vec2 q=p.xz-C.xz; float r=length(q), a=atan(q.y,q.x);
  float l=min(abs(r-1.08),abs(r-1.62));
  float ray=abs(mod(a+.3927,.7854)-.3927)*r; if(r>.9 && r<1.62) l=min(l,ray);
  if(r<2.45) l=min(l,min(abs(q.x),abs(q.y)));
  return 1.-smoothstep(.026,.052,l); }
/* un tambour neuf : posé sur son axe, base à la hauteur 0 */
float tambour(vec3 q, float g){ float h=HT-.006;
  float y=clamp(q.y,0.,h); float a=atan(q.z,q.x)*20./6.28318+g*.37; float f=fract(a)-.5; float r=RC*(1.-.04*g);
  float d=length(q.xz)-(r-.085*r*(1.-4.*f*f));
  d=max(d,max(-q.y+.008,q.y-h));
  // le lit de pose : un anneau dressé au bord, le centre à peine creusé, et le trou carré du goujon
  if(q.y>h-.06){ float rr=length(q.xz); d=max(d, q.y-h+.014*(1.-smoothstep(r*.56,r*.60,rr)));
    d=max(d,-boite(q-vec3(0.,h,0.),vec3(.15,.09,.15))); }
  if(d<.1) d+=.07*smoothstep(.68,.92,bruit(q*5.3+g*3.))*smoothstep(.2,.45,abs(f))+.045*smoothstep(.60,.9,bruit(q*3.3+g*9.))*(1.-smoothstep(0.,.11,min(q.y,h-q.y)))+.012*smoothstep(.55,.8,bruit(q*9.+g))+.004*bruit(q*23.);
  return d*.75; }
float colonne(vec3 p, float g0, float y1){
  vec3 q=p-C; if(length(q.xz)>RC+.2) return length(q.xz)-RC-.1;
  return max(fut(q,RC,g0,6.),p.y-y1); }
float chapiteau(vec3 p){ vec3 q=p-C;
  float k=clamp((p.y-5.94)/.34,0.,1.); float ech=max(length(q.xz)-mix(RC*.80,RC*1.16,sin(k*1.5708)),max(5.94-p.y,p.y-6.29))*.8;
  float c=min(ech,boite(q-vec3(0,6.402,0),vec3(RC*1.32,.11,RC*1.32))-.018);
  if(c<.14) c+=.014*smoothstep(.66,.92,bruit(p*3.1+5.))+.004*bruit(p*13.);
  return c*.75; }
vec2 mini(vec2 a, vec2 b){ return a.x<b.x?a:b; }
/* l'élingue : deux brins qui descendent du crochet et ceignent le tambour (q : repère du tambour) */
float elingue(vec3 q){
  float d=min(barre(q,vec3(-.86,.55,0),vec3(0,2.05,0),.035), barre(q,vec3(.86,.55,0),vec3(0,2.05,0),.035));
  d=min(d,length(vec2(length(q.xz)-.835,q.y-.55))-.04);
  return d; }
vec2 chantier(vec3 p){
  float loin=boite(p-vec3(C.x-.3,4.3,-.9),vec3(4.3,4.9,3.6)); if(loin>.3) return vec2(loin,1.);
  vec2 r=vec2(colonne(p,21.,2.12),1.);
#ifdef CASSE
  { vec3 q=p-C; float haut=2.12+.62*bruit(q*1.7+3.)+.34*bruit(q*4.6)+.30*q.x-.05;
    float c=max(colonne(p,21.,3.4),max(2.12-p.y,(p.y-haut)*.6)); r=mini(r,vec2(c,1.));
    // les morceaux tombés au pied
    vec3 m=p-C-vec3(-1.55,.34,.95); float a=.7, co=cos(a), si=sin(a); m.xz=mat2(co,-si,si,co)*m.xz; co=cos(.35); si=sin(.35); m.xy=mat2(co,-si,si,co)*m.xy;
    float t=max(length(m.yz)-.50, abs(m.x)-.42); float an=atan(m.z,m.y)*20./6.28318; t+=.05*(1.-4.*pow(fract(an)-.5,2.));
    t=max(t,(m.x-.24-.5*bruit(m*3.))*.7); r=mini(r,vec2(t*.7,1.));
    vec3 e=p-C-vec3(1.45,.18,1.05); e.xz=mat2(.8,-.6,.6,.8)*e.xz; float ec=boite(e,vec3(.34,.16,.22))-.02; ec+=.09*bruit(e*5.); r=mini(r,vec2(ec*.6,1.)); }
#endif
#if POSES>0
  for(int k=0;k<POSES;k++){ float g=float(k); r=mini(r,vec2(tambour(p-C-vec3(0.,2.12+g*HT,0.),g*.13),10.+g)); }
#endif
#ifdef CHAPITEAU
  r=mini(r,vec2(chapiteau(p),14.));
#endif
#ifdef SUSPENDU
  { vec3 q=p-C-vec3(0.,HAUT,0.); float g=float(SUSPENDU);
    r=mini(r,vec2(tambour(q,g*.13),10.+g));
    r=mini(r,vec2(elingue(q),15.)); }
#endif
  // le tambour qui attend, sur ses deux cales, à côté de la colonne
#ifdef ATTENTE
  { vec3 q=p-SOLDRUM; r=mini(r,vec2(tambour(q-vec3(0.,.17,0.),0.),20.));
    float cale=min(boite(q-vec3(-.45,.08,0.),vec3(.14,.08,1.0)),boite(q-vec3(.45,.08,0.),vec3(.14,.08,1.0)))-.015; r=mini(r,vec2(cale,6.)); }
#endif
#ifdef OUTILS
  { // le maillet, les ciseaux sur une planche, l'équerre contre la pierre, le compas, les éclats
    vec3 q=p-C-vec3(-1.05,0.,1.85);
    float mail=cyl((q-vec3(0.,.17,0.)).yxz,.17,.25)-.015; r=mini(r,vec2(mail,6.));
    r=mini(r,vec2(barre(q,vec3(0.,.17,.0),vec3(.12,.06,.72),.048),6.));
    vec3 s=p-C-vec3(-.05,0.,2.15); s.xz=mat2(.96,-.28,.28,.96)*s.xz;
    r=mini(r,vec2(boite(s-vec3(0.,.035,0.),vec3(.52,.03,.34))-.008,6.));
    for(int i=0;i<4;i++){ float z=-.22+float(i)*.15; float x=(h3(vec3(float(i),2.,5.))-.5)*.18;
      r=mini(r,vec2(barre(s,vec3(x-.30,.10,z),vec3(x+.14,.10,z+.03),.030),8.));
      r=mini(r,vec2(barre(s,vec3(x+.14,.10,z+.03),vec3(x+.36,.10,z+.045),.044),6.)); }
    r=mini(r,vec2(barre(p-C,vec3(1.05,.02,1.35),vec3(1.05,1.02,.95),.038),6.));
    r=mini(r,vec2(barre(p-C,vec3(1.05,.04,1.35),vec3(1.75,.04,1.55),.038),6.));
    r=mini(r,vec2(barre(p-C,vec3(.55,.02,1.95),vec3(.86,.86,1.78),.026),9.));
    r=mini(r,vec2(barre(p-C,vec3(1.18,.02,1.95),vec3(.86,.86,1.78),.026),9.));
    // les éclats de taille, autour du tambour qui attend
    vec2 z=p.xz-SOLDRUM.xz-vec2(.1,.55);
    if(length(z)<1.55 && p.y<.3){ vec2 cel=floor(z/.26); float h=h3(vec3(cel,9.));
      if(h>.56){ vec3 m=vec3(z.x-(cel.x+.3+.4*h3(vec3(cel,1.)))*.26, p.y-.02, z.y-(cel.y+.3+.4*h3(vec3(cel,4.)))*.26);
        float co=cos(h*40.), si=sin(h*40.); m.xz=mat2(co,-si,si,co)*m.xz;
        r=mini(r,vec2((boite(m,vec3(.05*h+.012,.022*h,.035))-.01)*.8,21.)); } }
    // deux blocs équarris qui attendent leur tour
    vec3 b=p-C-vec3(-2.55,.34,-2.0);
    vec3 b1=b, b2=b-vec3(.12,.61,.05); b2.xz=mat2(.98,.2,-.2,.98)*b2.xz;
    float bl=min(boite(b1,vec3(.72,.33,.46))-.02, boite(b2,vec3(.56,.27,.40))-.02);
    // les tenons de levage, restés sur les faces
    bl=min(bl,boite(vec3(abs(b1.x)-.36,b1.y+.02,b1.z-.50),vec3(.09,.09,.06))-.03);
    bl=min(bl,boite(vec3(b2.x,b2.y,b2.z-.43),vec3(.11,.08,.05))-.03);
    if(bl<.1) bl+=.05*smoothstep(.6,.9,bruit(b*4.))+.016*bruit(b*13.)+.006*bruit(b*34.); r=mini(r,vec2(bl*.75,22.));
  }
#endif
  // la grue de bois : deux mâts inclinés, leurs jambes arrière, la traverse, la poulie, le treuil et les cordes
  { vec3 q=p-C;
    for(int i=0;i<2;i++){ float s=i==0?-1.:1.;
      vec3 pied=vec3(s*2.25,0.,.05), tete=vec3(s*1.32,8.42,0.), arriere=vec3(s*1.75,0.,-3.1);
      r=mini(r,vec2(barre(q,pied,tete,.115)-.004*sin(q.y*9.),6.));
      r=mini(r,vec2(barre(q,arriere,tete-vec3(0.,.25,0.),.085),6.));
      r=mini(r,vec2(barre(q,mix(pied,tete,.30),mix(arriere,tete,.30),.05),6.));
      r=mini(r,vec2(barre(q,tete,vec3(s*4.1,0.,-2.2),.017),7.));
      // les ligatures de corde aux têtes
      vec3 l=q-mix(pied,tete,.965); r=mini(r,vec2(length(vec2(length(l.xz)-.125,l.y-.028*sin(atan(l.z,l.x)*3.)))-.035,7.));
      r=mini(r,vec2(length(vec2(length(l.xz)-.125,l.y+.09))-.032,7.)); }
    r=mini(r,vec2(boite(q-vec3(0.,8.45,0.),vec3(1.66,.115,.13))-.025,6.));
    // la poulie : sa chape de bois, sa roue de bronze
    r=mini(r,vec2(boite(q-vec3(0.,8.10,0.),vec3(.19,.24,.11))-.02,6.));
    { vec3 w=q-vec3(0.,7.92,0.); float ro=max(length(w.xy)-.215,abs(w.z)-.05); r=mini(r,vec2(ro-.012,9.)); }
    // la corde : du treuil, le long du mât droit, par la poulie
    r=mini(r,vec2(barre(q,vec3(1.93,.78,.30),vec3(1.30,8.16,.17),.024),7.));
    r=mini(r,vec2(barre(q,vec3(1.30,8.16,.17),vec3(.19,7.98,0.),.024),7.));
#ifdef SUSPENDU
    r=mini(r,vec2(barre(q,vec3(-.02,7.92,0.),vec3(0.,HAUT+2.05,0.),.028),7.));
    r=mini(r,vec2(length(vec2(length((q-vec3(0.,HAUT+2.1,0.)).xy)-.08,q.z))-.028,8.));
#else
#ifndef SANSCORDE
    r=mini(r,vec2(barre(q,vec3(-.21,7.92,0.),vec3(-1.62,5.3,.1),.022),7.));
    r=mini(r,vec2(barre(q,vec3(-1.62,5.3,.1),vec3(-2.02,1.6,.22),.022),7.));
#endif
#endif
    // le treuil : deux montants, un tambour de bois, quatre barres
    { vec3 t=q-vec3(2.35,.78,.55);
      r=mini(r,vec2(cyl(t.yxz,.17,.44)-.012,6.));
      r=mini(r,vec2(boite(vec3(abs(t.x)-.50,t.y+.28,t.z),vec3(.055,.50,.09))-.015,6.));
      r=mini(r,vec2(boite(vec3(abs(t.x)-.50,t.y+.72,t.z),vec3(.08,.055,.46))-.015,6.));
      vec3 u=t-vec3(.62,0.,0.);
      r=mini(r,vec2(min(barre(u,vec3(0,-.5,-.2),vec3(0,.5,.2),.036),barre(u,vec3(0,.2,-.5),vec3(0,-.2,.5),.036)),6.));
      r=mini(r,vec2(length(vec2(length(t.yz)-.19,abs(t.x)-.12+.05*sin(atan(t.y,t.z))))-.03,7.)); }
    // la corde de réserve, lovée sur la dalle
    for(int i=0;i<4;i++){ vec3 l=q-vec3(2.3+.02*float(i),.035+.055*float(i),1.75); r=mini(r,vec2(length(vec2(length(l.xz)-.42+.035*float(i),l.y))-.032,7.)); }
  }
  return r; }
`;
const CHANTIER = enPierre(CHANTIER_FORMES + TEMPLE.match(/\/\/ toutes les colonnes[\s\S]*?(?=vec3 normale\()/)[0]
    // la colonne rompue est rebâtie par chantier(), et la dalle s'élargit à gauche et devant pour le porter
    .replace('ESSAI(vec4(-12.55,-.3,.80,2.5),9.,1.)', '')
    .replace('float colonnes(', 'float colonnesT(').replace(/float boite[^\n]*\n/g, '')
    .replace('vec2 mini(vec2 a, vec2 b){ return a.x<b.x?a:b; }\n', '')
    .replace('vec2 scene(vec3 p){\n  float sorte; float dc=colonnes(p,sorte);', 'vec2 scene(vec3 p){\n  float sorte; float dc=colonnesT(p,sorte);')
    .replace('vec3(-.3,-.19,-3.9),vec3(13.2,.19,5.6)', 'vec3(-2.3,-.19,-3.15),vec3(15.2,.19,6.35)')
    .replace('vec3(-.3,-.57,-3.9),vec3(13.8,.19,6.2)', 'vec3(-2.3,-.57,-3.15),vec3(15.8,.19,6.95)')
    .replace('vec3(-.3,-.95,-3.9),vec3(14.4,.19,6.8)', 'vec3(-2.3,-.95,-3.15),vec3(16.4,.19,7.55)')
    .replace("deg+=.038*smoothstep", "\n#ifdef TRACE\n    if(p.y>-.1) deg+=.032*trace(p);\n#endif\n    deg+=.038*smoothstep")
    .replace('r=mini(r,vec2(deg*.72,2.));\n  return r; }', 'r=mini(r,vec2(deg*.72,2.));\n  r=mini(r,chantier(p));\n  return r; }'))
  // les matières du chantier : marbre neuf, bois, corde, fer, bronze, et l'ocre au fond du tracé
  .replace('vec3 matiere(vec3 p, vec3 n, float m){', 'vec3 pierreT(vec3 p, vec3 n, float m){')
  .replace("// un rayon après l'autre", `vec3 matiere(vec3 p, vec3 n, float m){
  if(m>5.5 && m<6.5){ float fil=bruit(p*vec3(23.,2.1,23.)+bruit(p*3.)*2.); vec3 c=mix(vec3(.205,.112,.052),vec3(.42,.255,.125),fil); return c*(.72+.5*fbm(p*2.2))*(.9+.2*bruit(p*40.)); }
  if((m>6.5 && m<7.5) || (m>14.5 && m<15.5)){ float brin=.5+.5*sin((p.y*1.3+p.x*.7+p.z*.7)*95.); return vec3(.47,.34,.18)*(.70+.45*brin)*(.85+.3*bruit(p*30.)); }
  if(m>7.5 && m<8.5) return vec3(.105,.10,.10)*(.8+.6*bruit(p*30.));
  if(m>8.5 && m<9.5) return vec3(.42,.25,.09)*(.75+.5*bruit(p*24.));
  if(m>9.5){ // le marbre fraîchement taillé : les mêmes veines, sans patine ni mousse
    vec3 c=vec3(.56,.48,.375)*(.72+.56*fbm(p*1.6)); float t=fbm(p*.9);
    c=mix(c,vec3(.52,.37,.22),smoothstep(.50,.72,fbm(p*.7+21.))*.55);
    // le lit du marbre, les coups de ciseau en petits traits, la poussière
    c*=.90+.20*bruit(vec3(p.x*1.3,p.y*13.,p.z*1.3));
    c*=.90+.20*smoothstep(.35,.65,bruit(vec3(p.x*34.+p.y*21.,p.y*9.,p.z*34.-p.y*21.)));
    c=mix(c,vec3(.31,.25,.19),smoothstep(.62,.80,fbm(p*5.+2.))*.45);
    float veine=pow(1.-abs(sin(dot(p,vec3(.9,1.7,.7))*2.3+t*9.)),14.)*.75;
    c=mix(c,c*vec3(.60,.60,.68),clamp(veine*smoothstep(.34,.66,fbm(p*.9+4.)),0.,1.));
    return c*(.93+.14*bruit(p*31.))*(.95+.10*bruit(p*93.)); }
  vec3 c=pierreT(p,n,m);
#ifdef TRACE
  if(m>1.5 && m<2.5 && p.y>-.06) c=mix(c,vec3(.40,.052,.022),trace(p));
#endif
  return c; }
// un rayon après l'autre`)
  .replace('if(e==0) mh=m;', 'if(e==0){ mh=m;\n#ifdef SEUL\n      float id=floor(m+.5); if(id!=float(SEUL) && id!=15.){ ecrire(vec3(0),0.); return; }\n#endif\n    }')
  .replace('mh>4.5?.30:0.', 'mh>4.5&&mh<5.5?.30:0.')
  .replace('SOLEIL=normalize(vec3(.86,.27,.43))', 'SOLEIL=normalize(vec3(.72,.46,.52))')
  .replace('vec3(6.2,3.5,1.55)', '\n#ifdef CHAUD\n    vec3(8.4,4.5,1.6)\n#else\n    vec3(6.3,4.0,2.15)\n#endif\n    ');

/* ---------- la fin du jour (parties « questions » et « votre projet ») ----------
   La face d'une grande pierre sous une lumière rasante ; la mer de nuages du soir et de la nuit ; le temple vu
   du large, sa colonne rebâtie debout. */
const PIERRE = COMMUN + `
float haut(vec2 q){ vec3 p=vec3(q,0.);
  float h=.034*(fbm(p*.9)-.5)+.014*(fbm(p*3.7+5.)-.5);
  h-=.015*smoothstep(.70,.95,bruit(vec3(mat2(.8,.6,-.6,.8)*q*9.+3.,bruit(p*5.)*2.)))*smoothstep(.45,.72,fbm(p*1.6+7.));
  h-=.004*smoothstep(.72,.90,fbm(p*14.));
  // les coups de ciseau, en petits traits de biais
  h+=.006*(fbm(vec3(q.x*3.+q.y*11.,q.y*2.3-q.x*.7,5.))-.5);
  h+=.0014*fbm(p*41.);
  return h; }
void main(){
  demarrer(); vec2 q=(gl_FragCoord.xy+vec2(rnd(),rnd())-.5)/uRes.y*4.2;
  float e=.0028; float h=haut(q);
  vec3 n=normalize(vec3(haut(q-vec2(e,0))-haut(q+vec2(e,0)), haut(q-vec2(0,e))-haut(q+vec2(0,e)), 2.*e));
  vec3 L=disque(normalize(vec3(-.72,.52,.34)),.04);
  float ombre=1.; for(int i=1;i<uN*4;i++){ float t=float(i)*float(i)*.00075; if(haut(q+L.xy*t)>h+L.z*t){ ombre=.28; break; } }
  vec3 p=vec3(q,0.);
  vec3 c=vec3(.66,.585,.475)*(.86+.28*fbm(p*1.15));
  c=mix(c,vec3(.60,.42,.23),smoothstep(.48,.72,fbm(p*.5+11.))*.45);
  c=mix(c,vec3(.33,.31,.29),smoothstep(.62,.78,fbm(p*1.7+3.))*.35);
  float t=fbm(p*.8);
  float veine=pow(1.-abs(sin(dot(p,vec3(.9,1.7,.7))*2.3+t*9.)),14.)*.7+pow(1.-abs(sin(dot(p,vec3(-1.6,1.1,.3))*6.1+fbm(p*2.6)*9.)),22.)*.45;
  c=mix(c,c*vec3(.60,.58,.62),clamp(veine*smoothstep(.34,.66,fbm(p*.9+4.)),0.,1.));
  c*=(.90+.20*bruit(vec3(q*27.,0.)))*(.93+.14*bruit(vec3(q*71.,3.)));
  vec3 col=c*(max(dot(n,L),0.)*ombre*vec3(1.85,1.42,.92)+vec3(.34,.31,.33)*(.55+.45*n.z));
  ecrire(col,1.); }`;

/* la mer de nuages, vue d'un peu plus haut : le couchant puis la nuit. uAube=1 le soir, 0 la nuit. */
const MER = COMMUN + `
const vec3 COUCHANT=normalize(vec3(-.40,.045,-.92)), ASTRE_NUIT=normalize(vec3(-.45,.34,-.82));
vec3 ciel(vec3 d){
  float h=max(d.y,0.);
  vec3 dh=normalize(vec3(d.x,0,d.z)+1e-4);
  if(uAube>.5){
    float cote=max(dot(dh,normalize(vec3(COUCHANT.x,0,COUCHANT.z))),0.);
    vec3 horizon=mix(vec3(.62,.30,.42),vec3(1.75,.80,.26),pow(cote,3.));
    vec3 c=mix(horizon,vec3(.70,.32,.40),smoothstep(.01,.09,h));
    c=mix(c,vec3(.23,.14,.38),smoothstep(.06,.19,h));
    c=mix(c,vec3(.028,.035,.14),smoothstep(.17,.42,h));
    float s=max(dot(d,COUCHANT),0.);
    c+=vec3(3.6,1.8,.55)*pow(s,380.)+vec3(.85,.38,.14)*pow(s,26.);
    // de longs voiles de nuages hauts, pris par le dessous
    float v=fbm(vec3(d.x*3.2,d.y*26.,d.z*3.2)+vec3(3.,1.,7.));
    float voile=smoothstep(.54,.78,v)*smoothstep(.03,.10,h)*(1.-smoothstep(.16,.30,h));
    c=mix(c,mix(vec3(.50,.20,.34),vec3(2.0,.82,.34),pow(cote,2.)),voile*.75);
    return c; }
  vec3 c=mix(vec3(.052,.076,.20),vec3(.020,.028,.098),smoothstep(0.,.14,h));
  c=mix(c,vec3(.0045,.007,.030),smoothstep(.12,.45,h));
  float s=max(dot(d,ASTRE_NUIT),0.); c+=vec3(.10,.15,.30)*pow(s,30.)+vec3(.05,.07,.13)*pow(s,6.);
  // les étoiles : rares, de tailles inégales
  vec3 g=d*260.; vec3 i=floor(g); float a=h3(i);
  if(a>.9925 && d.y>.02){ vec3 f=g-i-.5-.5*(vec3(h3(i+1.),h3(i+2.),h3(i+3.))-.5); float r=length(f);
    c+=mix(vec3(.75,.82,1.),vec3(1.,.9,.78),h3(i+9.))*smoothstep(.42,.05,r)*(.25+2.2*pow(h3(i+4.),6.))*smoothstep(.02,.12,h); }
  return c; }
float dens(vec3 p){
  if(p.y>.9||p.y<-2.4) return 0.;
  vec3 q=p*vec3(.30,.55,.30);
  float grande=fbm(p*.055+vec3(19.,0.,4.));
  float n=fbm(q+fbm(q*.7)*.9)+.34*fbm(q*2.9+3.)-.17;
  float seuil=.53+p.y*.20-(grande-.5)*.75;
  return clamp((n-seuil)*4.2,0.,1.); }
void main(){
  demarrer(); vec3 o,d; rayon(o,d);
  vec3 L=uAube>.5?normalize(vec3(-.42,.15,-.89)):ASTRE_NUIT;
  vec3 fond=ciel(d);
  if(d.y>-.001){ ecrire(fond,1.); return; }
  vec3 clair=uAube>.5?vec3(2.1,.88,.42):vec3(.080,.118,.28), sombre=uAube>.5?vec3(.095,.060,.205):vec3(.006,.010,.032);
  float t=(.9-o.y)/d.y; t+=rnd()*max(.14,t*.014); float acc=0., loin=0.; vec3 cc=vec3(0);
  for(int i=0;i<uM;i++){
    vec3 p=o+d*t; if(acc>.985||p.y<-2.4||t>240.) break;
    float pas=max(.13,t*.016);
    float x=dens(p);
    if(x>0.){ float l=dens(p+L*.35), l2=dens(p+L*1.1), l3=dens(p+vec3(0.,.5,0.));
      float e=exp(-1.9*l-1.4*l2-1.0*l3);
      float a=(1.-acc)*clamp(x*pas*2.4,0.,1.);
      vec3 s=mix(sombre,clair,e*(.30+.70*smoothstep(-1.7,.5,p.y)));
      cc+=a*s; loin+=a*t; acc+=a; }
    t+=pas; }
  // sous la nappe, le creux d'ombre ; au loin, les nuages se fondent dans l'air de l'horizon
  float dist=acc>.01?loin/acc:t;
  vec3 col=cc+(1.-acc)*sombre*1.15;
  vec3 air=ciel(normalize(vec3(d.x,.002,d.z)));
  col=mix(col,air,1.-exp(-max(dist-14.,0.)*.016));
  col=mix(col,air,smoothstep(-.035,-.001,d.y));
  ecrire(min(col,vec3(7)),1.);
}`;

/* le temple vu du large : la même ruine, la colonne rompue rebâtie et coiffée, plus claire que les anciennes */
const SOIR = TEMPLE
  .replace('ESSAI(vec4(-12.55,-.3,.80,2.5),9.,1.)', 'ESSAI(vec4(-12.55,-.3,.82,0.),9.,1.)')
  .replace("// le pied plus sombre, humide", "// la colonne neuve : sans patine\n  if(p.x<-11.3 && m<1.5 && p.y>0.) c=mix(c,vec3(.66,.585,.47)*(.86+.28*fbm(p*1.6)),.55);\n  // le pied plus sombre, humide")
  .replace('SOLEIL=normalize(vec3(.86,.27,.43))', 'SOLEIL=normalize(vec3(-.84,.19,.50))')
  .replace('vec3(6.2,3.5,1.55)', 'vec3(7.4,3.2,1.35)')
  .replace('vec3(.52,.44,.56):vec3(.030,.052,.130),mh>4.5?.30:0.', 'vec3(.46,.24,.40):vec3(.030,.052,.130),mh>4.5?.34:.06');

const FRAGMENTS = { pierre: PIERRE, mer: MER, soir: SOIR, cloche: FICHE, givre: FICHE, verre: VERRE, planche: PLANCHE, 'planche-givre': PLANCHE, temple: TEMPLE, banc: BANC, parvis: PARVIS, bloc: BLOC, chantier: CHANTIER };

/** La fiche, dessinée à plat puis posée sur la carte. Teintes plus foncées qu'à l'écran : la lumière de la scène les éclaircit. */
function fiche() {
  const c = document.createElement('canvas'); c.width = 900; c.height = 1140;
  const g = c.getContext('2d');
  const css = getComputedStyle(document.querySelector('.cl') ?? document.body);
  const sans = css.getPropertyValue('--font-cl-poppins').trim() || css.fontFamily, serif = css.getPropertyValue('--serif').trim() || 'serif';
  g.fillStyle = '#fff'; g.fillRect(0, 0, 900, 1140);
  g.strokeStyle = '#dbe4f4'; g.lineWidth = 6; g.beginPath(); g.roundRect(9, 9, 882, 1122, 52); g.stroke();
  g.fillStyle = '#1a4aa8'; g.beginPath(); g.roundRect(66, 72, 132, 132, 34); g.fill();
  g.fillStyle = '#fff'; g.font = `600 52px ${sans}`; g.textAlign = 'center'; g.fillText('ÉD', 132, 157); g.textAlign = 'left';
  g.fillStyle = '#14161f'; g.font = `600 64px ${serif}`; g.fillText('Les Épis Dorés', 234, 132);
  g.fillStyle = '#2b3250'; g.font = `500 36px ${sans}`; g.fillText('Nadia Courtil', 234, 188);
  const l = [['Téléphone', '06 00 00 00 00'], ['E-mail', 'nadia@epis-dores.exemple'], ['Devis en cours', 'Façade de vitrine'], ['Dernier échange', 'Mardi, 16 h 20']];
  l.forEach(([a, b], i) => {
    const y = 300 + i * 150; g.fillStyle = '#d5deef'; g.fillRect(66, y - 44, 768, 3);
    g.fillStyle = '#2b3250'; g.font = `500 32px ${sans}`; g.fillText(a, 66, y + 12); g.fillStyle = '#0b0d14'; g.font = `700 44px ${sans}`; g.fillText(b, 66, y + 70);
  });
  // en bas : qui suit cette cliente, et son étiquette
  g.fillStyle = '#d5deef'; g.fillRect(66, 906, 768, 3);
  g.fillStyle = '#0c4d36'; g.beginPath(); g.arc(114, 1002, 48, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = `600 36px ${sans}`; g.textAlign = 'center'; g.fillText('SB', 114, 1015); g.textAlign = 'left';
  g.fillStyle = '#2b3250'; g.font = `500 30px ${sans}`; g.fillText('Suivie par', 184, 988); g.fillStyle = '#0b0d14'; g.font = `600 35px ${sans}`; g.fillText('Sami Brossard', 184, 1032);
  g.fillStyle = '#a5e0c6'; g.beginPath(); g.roundRect(560, 962, 274, 80, 40); g.fill(); g.fillStyle = '#04352a'; g.font = `700 33px ${sans}`; g.textAlign = 'center'; g.fillText('Client fidèle', 697, 1014); g.textAlign = 'left';
  return c;
}

/** La fiche de la planche : la même cliente, avec de la place aux endroits interrogés (1000 x 1734 px pour 1,58 x 2,74). */
function fichePlanche() {
  const c = document.createElement('canvas'); c.width = 1000; c.height = 1734;
  const g = c.getContext('2d');
  const css = getComputedStyle(document.querySelector('.cl') ?? document.body);
  const sans = css.getPropertyValue('--font-cl-poppins').trim() || css.fontFamily, serif = css.getPropertyValue('--serif').trim() || 'serif', titre = css.getPropertyValue('--sans').trim() || 'sans-serif';
  const ecrire = (texte, x, y, police, couleur, cale = 'left') => { g.fillStyle = couleur; g.font = police; g.textAlign = cale; g.fillText(texte, x, y); };
  g.fillStyle = '#fff'; g.fillRect(0, 0, 1000, 1734);
  g.fillStyle = '#23498f'; g.beginPath(); g.roundRect(70, 72, 136, 136, 36); g.fill();
  ecrire('ÉD', 138, 159, `600 53px ${sans}`, '#fff', 'center');
  ecrire('Les Épis Dorés', 242, 140, `600 76px ${serif}`, '#14161f'); ecrire('Nadia Courtil', 244, 200, `500 38px ${sans}`, '#2b3250');
  // les deux cachets, encrés à la main : l'encre manque par endroits
  const cachet = (x, y, mot, couleur, tour) => {
    const k = document.createElement('canvas'); k.width = k.height = 260; const h = k.getContext('2d');
    h.translate(130, 130); h.rotate(tour); h.strokeStyle = h.fillStyle = couleur;
    h.lineWidth = 7; h.beginPath(); h.arc(0, 0, 102, 0, 7); h.stroke(); h.lineWidth = 3; h.beginPath(); h.arc(0, 0, 87, 0, 7); h.stroke();
    h.font = `700 34px ${titre}`; h.textAlign = 'center'; h.letterSpacing = '3px'; h.fillText(mot, 1, 12);
    for (const s of [-1, 1]) { h.beginPath(); h.moveTo(-34, s * 38); h.lineTo(34, s * 38); h.stroke(); }
    h.globalCompositeOperation = 'destination-out'; let n = 7;
    const r = () => (n = (n * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 520; i++) { h.globalAlpha = r() * 0.6; h.beginPath(); h.arc(r() * 260 - 130, r() * 260 - 130, r() * 2.6, 0, 7); h.fill(); }
    g.drawImage(k, x - 130, y - 130);
  };
  cachet(172, 397, 'PARIS', '#1f427f', -0.16); cachet(362, 405, 'SUISSE', '#6b2b49', 0.12);
  // l'équipe
  [['SB', '#124a38'], ['LM', '#6e2a4c'], ['VR', '#23498f']].forEach(([n, k], i) => { const x = 686 + i * 92; g.fillStyle = k; g.beginPath(); g.arc(x, 397, 55, 0, 7); g.fill(); g.lineWidth = 5; g.strokeStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(x, 397, 47, 0, 7); g.stroke(); ecrire(n, x, 410, `600 36px ${sans}`, '#fff', 'center'); });
  const champ = (y, nom, valeur) => { g.fillStyle = '#d5deef'; g.fillRect(70, y - 62, 860, 3); ecrire(nom, 70, y, `500 34px ${sans}`, '#2b3250'); ecrire(valeur, 70, y + 56, `700 45px ${sans}`, '#0b0d14'); };
  champ(610, 'Téléphone', '06 00 00 00 00'); champ(755, 'E-mail', 'nadia@epis-dores.exemple');
  champ(1160, 'Devis en cours', 'Façade de vitrine'); champ(1305, 'Dernier échange', 'Mardi, 16 h 20');
  // le mot de passe (le cadenas est en relief), le repère envoyé à l'IA, l'export
  g.fillStyle = '#0b1838'; g.beginPath(); g.roundRect(69, 912, 362, 114, 26); g.fill();
  for (let i = 0; i < 6; i++) { g.fillStyle = '#e6eeff'; g.beginPath(); g.arc(236 + i * 31, 969, 9, 0, 7); g.fill(); }
  g.fillStyle = '#a9c4f7'; g.beginPath(); g.roundRect(669, 916, 262, 106, 17); g.fill(); ecrire('PERSONNE 1', 800, 983, `700 37px ${sans}`, '#0a1d49', 'center');
  g.fillStyle = '#23498f'; g.beginPath(); g.roundRect(587, 1483, 344, 114, 57); g.fill(); ecrire('Tout exporter', 735, 1553, `600 37px ${sans}`, '#fff', 'center');
  g.strokeStyle = '#fff'; g.lineWidth = 5; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(888, 1520); g.lineTo(888, 1550); g.moveTo(875, 1538); g.lineTo(888, 1551); g.lineTo(901, 1538); g.moveTo(870, 1562); g.lineTo(906, 1562); g.stroke();
  return c;
}

/* ---------- la matière du givre ----------
 * Des tiges de glace partent des bords, se courbent, se ramifient et s'arrêtent là où une autre est déjà passée : c'est cette concurrence
 * qui donne des fougères de toutes les tailles, sans trame. Un tapis de fines fougères, de grandes fougères par-dessus, quelques cristaux nets.
 * Hasard fixe : la même image à chaque calcul. */
const GIVRE_DENSITE = 600; // points par unité de la scène
function flouter(s, l, h, r) {
  const passe = (a) => {
    const t = new Float32Array(a.length), u = new Float32Array(a.length), w = 2 * r + 1, borne = (v, m) => (v < 0 ? 0 : v > m ? m : v);
    for (let y = 0; y < h; y++) { let k = 0; const o = y * l; for (let i = -r; i <= r; i++) k += a[o + borne(i, l - 1)]; for (let x = 0; x < l; x++) { t[o + x] = k / w; k += a[o + borne(x + r + 1, l - 1)] - a[o + borne(x - r, l - 1)]; } }
    for (let x = 0; x < l; x++) { let k = 0; for (let i = -r; i <= r; i++) k += t[borne(i, h - 1) * l + x]; for (let y = 0; y < h; y++) { u[y * l + x] = k / w; k += t[borne(y + r + 1, h - 1) * l + x] - t[borne(y - r, h - 1) * l + x]; } }
    return u;
  };
  return passe(passe(s));
}
/** @param {{graine:number,echelle:number,courbe:number,rameaux:number,etoiles:number,germes:Function,vides:number[][]}} o */
function fougeres(l, h, o) {
  let g = o.graine;
  const al = () => { g = (g + 0x6d2b79f5) | 0; let t = Math.imul(g ^ (g >>> 15), 1 | g); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const nor = () => Math.sqrt(-2 * Math.log(al() + 1e-9)) * Math.cos(6.2831853 * al()), log = (m, s) => m * Math.exp(s * nor());
  const pris = new Int32Array(l * h), arete = new Float32Array(l * h); let vives = [], num = 0;
  // n : 1 tige, 2 branche, 3 brindille ; e : échelle ; L : longueur ; v : vitesse ; vif : éclat de la nervure
  const germer = (x, y, a, n, e, L, v, pere = 0, vif = 0.45 + 0.55 * al()) => vives.push({ x, y, a, n, e, L, v, pere, vif, id: ++num, s: 0, r: 0, ph: al() * 9, c: (nor() * (n === 1 ? o.courbe : 0.004)) / e, cote: al() < 0.5 ? 1 : -1, suite: (n === 1 ? 5 + 5 * al() : 4) * e, ouv: 0.86 + 0.22 * al() });
  const poser = (x, y, w, k) => { const R = Math.ceil(w * 2.1); for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
    const X = Math.round(x) + i, Y = Math.round(y) + j; if (X < 0 || Y < 0 || X >= l || Y >= h) continue;
    const v = k * Math.exp(-((X - x) ** 2 + (Y - y) ** 2) / (w * w)); if (v > arete[Y * l + X]) arete[Y * l + X] = v; } };
  const pousser = (b) => {
    b.c = (b.c + (nor() * 0.00025) / b.e) * 0.998; b.a += b.c + nor() * 0.012; const X = b.x + Math.cos(b.a), Y = b.y + Math.sin(b.a);
    if (X < -4 || Y < -4 || X > l + 3 || Y > h + 3 || b.s > b.L) return false;
    const porte = [0, 3.4, 2.8, 2.2][b.n] * b.e;
    for (const q of [0, -0.6, 0.6]) for (const f of [0.55, 1]) { const u = Math.round(X + Math.cos(b.a + q) * porte * f), w = Math.round(Y + Math.sin(b.a + q) * porte * f); if (u < 0 || w < 0 || u >= l || w >= h) continue;
      const p = pris[w * l + u]; if (p && p !== b.id && !(p === b.pere && b.s < 9 * b.e)) return false; }
    b.x = X; b.y = Y; b.s++;
    const fin = 1 - Math.min(1, b.s / b.L), onde = 0.72 + 0.28 * Math.sin(b.ph + (b.s * 0.11) / b.e) * Math.sin(b.ph * 3 + (b.s * 0.037) / b.e);
    poser(X, Y, [0, 1.25, 0.95, 0.72][b.n] * Math.sqrt(b.e) * (0.6 + 0.4 * fin), [0, 0.95, 0.8, 0.62][b.n] * b.vif * onde * (0.35 + 0.65 * Math.min(1, fin * 3)));
    const xi = Math.round(X), yi = Math.round(Y); if (xi >= 0 && yi >= 0 && xi < l && yi < h) pris[yi * l + xi] = b.id;
    if (--b.suite <= 0 && b.n < 3) {
      const reste = b.L - b.s;
      if (b.n === 1) {
        for (const c of al() < 0.75 ? [1, -1] : [b.cote]) { if (al() < 0.06) continue; const libre = al() < o.rameaux && reste > 60 * b.e;
          germer(X, Y, b.a + c * b.ouv * (0.94 + 0.12 * al()), libre ? 1 : 2, libre ? b.e * (0.7 + 0.25 * al()) : b.e, libre ? log(reste * 0.7, 0.35) : Math.min(reste * (0.55 + 0.25 * al()), log(58, 0.4) * b.e), b.v * (libre ? 0.9 : 0.62), b.id, b.vif * (0.55 + 0.6 * al())); }
        b.suite = (6.2 + 3.6 * al()) * b.e;
      } else {
        for (const c of [1, -1]) if (al() < 0.86) germer(X, Y, b.a + c * (0.92 + 0.16 * al()), 3, b.e, Math.min(reste * 0.42, 15 * b.e) * (0.6 + 0.6 * al()), b.v * 0.6, b.id, b.vif * (0.5 + 0.6 * al()));
        b.suite = (4.4 + 1.8 * al()) * b.e;
      }
      b.cote = -b.cote;
    }
    return true;
  };
  const croitre = () => { while (vives.length) { const n = vives.length, gardes = []; for (let i = 0; i < n; i++) { const b = vives[i]; b.r += b.v; let ok = true; while (ok && b.r >= 1) { b.r--; ok = pousser(b); } if (ok) gardes.push(b); } for (let i = n; i < vives.length; i++) gardes.push(vives[i]); vives = gardes; } };
  o.germes({ al, nor, log, germer, e: o.echelle }); croitre();
  // dans les vides : de petites touffes, et de rares étoiles
  const vide = (x, y, r) => { for (let j = -r; j <= r; j += 3) for (let i = -r; i <= r; i += 3) { if (i * i + j * j > r * r) continue; const X = Math.round(x + i), Y = Math.round(y + j); if (X >= 0 && Y >= 0 && X < l && Y < h && pris[Y * l + X]) return false; } return true; };
  for (const [essais, rayon, e, L] of o.vides) for (let k = 0; k < essais; k++) { const x = al() * l, y = al() * h; if (!vide(x, y, rayon * o.echelle)) continue;
    const a = al() * 6.283, bras = al() < o.etoiles ? 6 : 1 + Math.floor(al() * 2.4), ee = o.echelle * e * (0.8 + 0.4 * al());
    for (let i = 0; i < bras; i++) germer(x, y, a + i * (bras === 6 ? 1.0472 : 2.6), 1, ee, log(L * o.echelle, 0.4), 1);
    croitre(); }
  return arete;
}
/** Le givre d'un verre, en image. forme.cadre : gauche, bas, droite, haut ; forme.contour : les bords d'où partent les tiges, en unités de la scène ; forme.bord(x, y) : 0 au milieu, 1 au bord. */
function pousserGivre(forme) {
  const D = GIVRE_DENSITE, [gauche, pied, droite, sommet] = forme.cadre, l = Math.round((droite - gauche) * D), h = Math.round((sommet - pied) * D), N = l * h;
  // la première ligne de l'image est le bas du verre
  const X = (x) => (x - gauche) * D, Y = (y) => (y - pied) * D, xy = (i) => [(i % l) / D + gauche, Math.floor(i / l) / D + pied];
  const bords = (pas, longueur, ecart) => ({ al, nor, log, germer, e }) => forme.contour.forEach(([x0, y0, x1, y1, force = 1]) => {
    const L = Math.hypot(x1 - x0, y1 - y0) * D, a = Math.atan2(y1 - y0, x1 - x0) + Math.PI / 2; // l'intérieur est à gauche du trait
    for (let p = al() * pas * Math.min(1, L / pas); p < L; p += log(pas, 0.6)) germer(X(x0) + ((x1 - x0) * D * p) / L, Y(y0) + ((y1 - y0) * D * p) / L, a + nor() * ecart, 1, e * log(1, 0.3), log(longueur, 0.55) * force, 0.75 + 0.5 * al());
  });
  const fines = fougeres(l, h, { graine: forme.graine, echelle: 1.05, courbe: 0.0045, rameaux: 0.05, etoiles: 0.03, germes: bords(34, 190, 0.6), vides: [[900, 16, 1.25, 120], [2600, 9, 1, 60], [9000, 5, 0.75, 26]] });
  const grandes = fougeres(l, h, { graine: forme.graine + 1, echelle: 1.75, courbe: 0.004, rameaux: 0.1, etoiles: 0.3, germes: bords(135, 640, 0.5), vides: [[60, 34, 0.95, 46], [160, 20, 0.62, 22]] });
  let g = 3; const hasard = () => { const a = new Float32Array(N); for (let i = 0; i < N; i++) { g = (Math.imul(g, 1103515245) + 12345) & 0x7fffffff; a[i] = g / 0x7fffffff; } return a; };
  const douxA = flouter(fines, l, h, 4), douxB = flouter(grandes, l, h, 5), massB = flouter(grandes, l, h, 11), ombre = flouter(grandes, l, h, 26), pile = hasard(), grain = flouter(pile, l, h, 1), nues = flouter(hasard(), l, h, 70);
  let bas = 9, haut = 0; for (const v of nues) { if (v < bas) bas = v; if (v > haut) haut = v; }
  const borne = (v) => (v < 0 ? 0 : v > 1 ? 1 : v), couvre = massB.map((v) => borne(v * 5.5)), relief = new Float32Array(N), image = new ImageData(l, h);
  for (let i = 0; i < N; i++) relief[i] = fines[i] * 0.42 * (1 - couvre[i] * 0.85) + douxA[i] * 0.9 * (1 - couvre[i] * 0.8) + grandes[i] * 0.62 + douxB[i] * 1.5 + massB[i] * 2.2;
  for (let i = 0; i < N; i++) {
    const x = i % l, y = Math.floor(i / l), c = couvre[i], bord = borne(forme.bord(...xy(i)));
    // la lumière vient d'en haut à gauche : elle accroche un côté des nervures, l'autre reste dans l'ombre
    const gx = relief[y * l + Math.min(l - 1, x + 1)] - relief[y * l + Math.max(0, x - 1)], gy = relief[Math.min(h - 1, y + 1) * l + x] - relief[Math.max(0, y - 1) * l + x], jour = gx * 0.6 - gy * 0.8;
    let k = 0.16 + 0.26 * ((nues[i] - bas) / (haut - bas)) + 0.3 * bord + 0.3 * fines[i] * (1 - c * 0.85) + 0.75 * douxA[i] * (1 - c * 0.7) + 0.5 * grandes[i] + 1.45 * douxB[i] + 0.7 * massB[i] - 0.26 * (borne(ombre[i] * 6) - c) * (1 - c);
    k = Math.max(0, (k + jour * (jour > 0 ? 0.75 : 0.6)) * (1 + 0.32 * (grain[i] - 0.5)));
    const blanc = borne((1.12 * k) / (1 + 0.28 * k * k) * 1.2 - 0.13);
    image.data[i * 4] = 255 * blanc; image.data[i * 4 + 1] = 255 * (0.84 + 0.08 * bord + 0.07 * blanc); image.data[i * 4 + 2] = jour > 0.2 && pile[i] > 0.985 ? 255 : 0; image.data[i * 4 + 3] = 255;
  }
  return image;
}
// la vitre de la planche : quatre bords
const GIVRE_PLANCHE = { graine: 48, cadre: [-0.98, -1.59, 0.98, 1.59], contour: [[-0.962, -1.575, 0.962, -1.575], [0.962, -1.575, 0.962, 1.575, 0.8], [0.962, 1.575, -0.962, 1.575, 0.8], [-0.962, 1.575, -0.962, -1.575, 0.8]], bord: (x, y) => Math.pow(Math.max(Math.abs(x) / 0.962, Math.abs(y) / 1.575), 2.6) };
// le verre de la cloche, déroulé : le pied, les deux côtés, le dôme ; le givre monte surtout du pied, là où le verre est le plus froid
const DOME = Array.from({ length: 24 }, (_, i) => { const p = (k) => [1.86 * Math.cos((Math.PI * k) / 24), 1.86 * Math.sin((Math.PI * k) / 24)]; return [...p(i), ...p(i + 1), 0.75]; });
const GIVRE_CLOCHE = { graine: 33, cadre: [-1.95, -1.22, 1.95, 2.1], contour: [[-1.86, -1.18, 1.86, -1.18, 1.25], [1.86, -1.18, 1.86, 0, 0.75], ...DOME, [-1.86, 0, -1.86, -1.18, 0.75]], bord: (x, y) => Math.pow(Math.max((y > 0 ? Math.hypot(x, y) : Math.abs(x)) / 1.86, y < 0 ? 0.35 - y * 0.55 : 0), 2.6) };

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
  gl.attachShader(prog, compiler(gl.FRAGMENT_SHADER, FRAGMENTS[t.scene].replace('#version 300 es\n', () => '#version 300 es\n' + Object.entries(t.defines ?? {}).map(([n, v]) => `#define ${n} ${v}\n`).join(''))));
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
  if (FRAGMENTS[t.scene] === FICHE) texture(gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, fiche(), gl.LINEAR);
  if (FRAGMENTS[t.scene] === PLANCHE) texture(gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, fichePlanche(), gl.LINEAR);
  if (/givre$/.test(t.scene)) { const forme = FRAGMENTS[t.scene] === FICHE ? GIVRE_CLOCHE : GIVRE_PLANCHE; gl.activeTexture(gl.TEXTURE2); texture(gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pousserGivre(forme), gl.LINEAR); gl.uniform4f(u('uCadre'), ...forme.cadre); }
  gl.activeTexture(gl.TEXTURE0);
  const acc = [0, 1].map(() => { const x = texture(gl.RGBA32F, gl.RGBA, gl.FLOAT, null, gl.NEAREST); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, x, 0); return { x, f }; });
  const c = t.camera;
  gl.uniform2f(u('uRes'), t.largeur, t.hauteur); gl.uniform2f(u('uHalf'), c.demi[0], c.demi[1]); gl.uniform2f(u('uShift'), ...(c.decalage ?? [0, 0]));
  gl.uniform3f(u('uCam'), ...c.pos); gl.uniform3f(u('uR'), ...c.droite); gl.uniform3f(u('uU'), ...c.haut); gl.uniform3f(u('uF'), ...c.avant);
  gl.uniform1i(u('uOct'), 5); gl.uniform1i(u('uN'), 4); gl.uniform1i(u('uM'), 230); gl.uniform1i(u('uE'), 6);
  gl.uniform1i(u('uGivre'), /givre$/.test(t.scene) ? 1 : 0); gl.uniform1f(u('uAube'), t.aube ?? 0); gl.uniform1i(u('uPrec'), 0); gl.uniform1i(u('uTex'), 1); gl.uniform1i(u('uGel'), 2);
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
