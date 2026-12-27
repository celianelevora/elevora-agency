/**
 * La mer de nuages de la dernière scène : de vrais nuages en volume, calculés par la carte graphique, sans image
 * ni bibliothèque.
 *  1. au départ : un bruit en trois dimensions (Perlin et Worley) et une carte des sommets, peints une fois ;
 *  2. à chaque image, en petit : des rayons traversent la couche de nuages, chaque point reçoit la lumière du
 *     soleil filtrée par les nuages placés devant lui (marche) ;
 *  3. l'image précédente est replacée selon le mouvement de la caméra et mélangée (memoire) : le grain disparaît ;
 *  4. en grand : ciel, soleil, rayons, titre, voiles proches et nuit sont assemblés (tableau).
 * Unités : 1 = un kilomètre environ. p : 0 dans la brume, 1 au-dessus des nuages. n : 0 lever du jour, 1 nuit.
 */

const SOMMET = `#version 300 es
in vec2 a; void main(){ gl_Position = vec4(a,0.,1.); }`;

const TETE = `#version 300 es
precision highp float; precision highp sampler3D;
#define sat(x) clamp(x,0.,1.)
float lie(float v,float a,float b,float c,float d){ return c+(v-a)/(b-a)*(d-c); }
`;

/** Bruits répétables : Perlin et Worley, en 3D. */
const BRUITS = `
vec3 h33(vec3 p){ uvec3 q=uvec3(ivec3(p))*uvec3(1597334673u,3812015801u,2798796415u); q=(q.x^q.y^q.z)*uvec3(1597334673u,3812015801u,2798796415u); return -1.+2.*vec3(q)*(1./float(0xffffffffu)); }
float perlin(vec3 x,float f){ vec3 p=floor(x),w=fract(x),u=w*w*w*(w*(w*6.-15.)+10.); float r=0.;
  for(int i=0;i<8;i++){ vec3 o=vec3(i&1,(i>>1)&1,(i>>2)&1); vec3 k=mix(1.-u,u,o); r+=dot(h33(mod(p+o,f)),w-o)*k.x*k.y*k.z; } return r; }
float worley(vec3 x,float f){ vec3 id=floor(x),w=fract(x); float m=1e4;
  for(int i=0;i<27;i++){ vec3 o=vec3(i%3,(i/3)%3,i/9)-1.; vec3 h=h33(mod(id+o,vec3(f)))*.5+.5+o; vec3 d=w-h; m=min(m,dot(d,d)); } return 1.-m; }
float wfbm(vec3 p,float f){ return worley(p*f,f)*.625+worley(p*f*2.,f*2.)*.25+worley(p*f*4.,f*4.)*.125; }
float pfbm(vec3 p,float f,int o){ float g=exp2(-.85),a=1.,n=0.; for(int i=0;i<o;i++){ n+=a*perlin(p*f,f); f*=2.; a*=g; } return n; }
`;

const VOLUME = TETE + BRUITS + `uniform float z; uniform float n; out vec4 o;
void main(){ vec3 p=vec3(gl_FragCoord.xy/n,z);
  float pf=mix(1.,pfbm(p,4.,6),.5); pf=abs(pf*2.-1.);
  float g=wfbm(p,4.),b=wfbm(p,8.),a=wfbm(p,16.);
  o=vec4(sat(lie(pf,0.,1.,g,1.)),g,b,a); }`;

/** Carte vue du ciel : r = épaisseur du tapis, g = hauteur des sommets, b = voile d'altitude. */
const CARTE = TETE + BRUITS + `uniform float n; out vec4 o;
void main(){ vec3 p=vec3(gl_FragCoord.xy/n,.37);
  float w=worley(p*7.,7.)*.6+worley(p*15.,15.)*.3+worley(p*31.,31.)*.1;
  float g=pfbm(p+.11,3.,4)*.5+.5;
  float t=worley(vec3(p.xy,.71)*5.,5.);
  float s=pfbm(vec3(p.x*1.,p.y*1.,.2),6.,5)*.5+.5;
  o=vec4(sat(w*.72+g*.42-.12), sat(pow(t,3.2)*smoothstep(.32,.66,g)*1.15), s, 1.); }`;

/** La caméra, partagée : position, repère, ouverture. */
const CAMERA = `
uniform vec3 cam; uniform mat3 rep; uniform vec2 ouv; uniform vec3 sol; uniform float nuit; uniform float t;
vec3 rayon(vec2 u){ return normalize(rep*vec3((u*2.-1.)*ouv,1.)); }
const float COURBE=.00042;
`;

const CIEL = `
vec3 ciel(vec3 d){
  float e=max(d.y+2.*sqrt(COURBE*max(cam.y,.2))*.8,0.), m=max(dot(d,sol),0.), j=1.-nuit;
  vec3 hor=mix(vec3(.34,.55,.98),vec3(.020,.040,.115),smoothstep(0.,.9,nuit));
  vec3 mil=mix(vec3(.044,.128,.440),vec3(.0040,.0100,.0420),smoothstep(0.,.85,nuit));
  vec3 zen=mix(vec3(.011,.038,.180),vec3(.0012,.0028,.0130),smoothstep(0.,.8,nuit));
  vec3 c=mix(hor,mil,1.-exp(-e*mix(11.,20.,nuit)));
  c=mix(c,zen,1.-exp(-e*2.4));
  // l'aube : une bande chaude très mince sur l'horizon, plus large sous le soleil
  float cote=.22+.78*pow(m,5.);
  float bande=exp(-e*mix(30.,30.,nuit))*cote;
  vec3 chaud=mix(vec3(1.,.60,.38),vec3(1.,.38,.18),smoothstep(0.,.55,nuit));
  c=mix(c,chaud*mix(.95,.55,nuit),bande*mix(.60,.80,smoothstep(0.,.35,nuit))*(1.-smoothstep(.55,1.,nuit)*.45));
  c+=vec3(.16,.34,1.)*exp(-e*13.)*.13*smoothstep(.35,.9,nuit)*(.30+.70*pow(m,2.));
  // la lumière diffusée autour du soleil
  c+=vec3(1.,.50,.27)*(pow(m,15.)*.075+pow(m,70.)*.18)*j*j;
  return c;
}`;

const MARCHE = TETE + CAMERA + CIEL + `
uniform sampler3D V; uniform sampler2D M; uniform vec2 R; uniform float img; uniform float loinTitre; uniform int pasMax;
layout(location=0) out vec4 o; layout(location=1) out vec4 av; layout(location=2) out vec4 pr;
const float HAUT=2.75;
vec3 vent(){ return vec3(t*.006,0.,t*.004); }
float dens(vec3 p,float lod,bool fin){
  vec2 q=p.xz-cam.xz; float y=p.y+dot(q,q)*COURBE;
  if(y<0.||y>HAUT) return 0.;
  vec3 m=textureLod(M,p.xz*.0215,0.).rgb;
  float tour=smoothstep(.52,1.,m.g); float top=.42+.30*m.r+.62*m.g+1.42*tour*tour;
  float h=y/top; if(h>1.) return 0.;
  vec3 s=(p+vent())*vec3(.205,.235,.205);
  vec4 v=textureLod(V,s,lod);
  float f=v.g*.625+v.b*.25+v.a*.125;
  float b=sat(lie(v.r,f-1.,1.,0.,1.));
  float prof=1.-pow(h,1.9);
  float c=sat(m.r*.42+.42+(.40-h)*.55)*prof;
  float d=sat(lie(b,1.-c,1.,0.,1.));
  if(!fin||d<=0.) return d;
  // les bosses : on creuse le bord avec deux bruits de plus en plus fins
  float k=1.-d*.55;
  vec3 e=textureLod(V,s*vec3(3.1,2.9,3.3)+vec3(.13,.41,.27),lod+.3).gba;
  float g=1.-(e.x*.58+e.y*.29+e.z*.13);
  d=sat(lie(d,g*.62*k,1.,0.,1.));
  if(lod<1.6&&d>0.){ vec3 e2=textureLod(V,s*vec3(11.3,10.7,12.1)+vec3(.57,.21,.73),lod+1.1).gba; float g2=1.-(e2.x*.6+e2.y*.4); d=sat(lie(d,g2*.30*(1.-d*.8)*(1.-lod*.6),1.,0.,1.)); }
  return d;
}
float hg(float c,float g){ float k=g*g; return (1.-k)/(12.566*pow(1.+k-2.*g*c,1.5)); }
void main(){
  vec2 u=(gl_FragCoord.xy)/R; vec3 d=rayon(u);
  // traversée de la couche, avec la courbure de la Terre
  float A=COURBE*(d.x*d.x+d.z*d.z), B=d.y, C=cam.y-HAUT, D=cam.y;
  float ta=0., tb=60.;
  if(C>0.){ float q=B*B-4.*A*C; if(q<0.||B>0.){ o=vec4(0,0,0,1); av=o; pr=vec4(900.); return; } ta=(-B-sqrt(q))/(2.*A); }
  else { float q=B*B-4.*A*C; tb=min(tb,(-B+sqrt(max(q,0.)))/(2.*A)); }
  { float q=B*B-4.*A*D; if(q>0.&&B<0.&&D>0.) tb=min(tb,(-B-sqrt(q))/(2.*A)); }
  float g=fract(52.9829189*fract(dot(gl_FragCoord.xy+5.588238*mod(img,64.),vec2(.06711056,.00583715))));
  float T=1.,x=ta,pas=.03,mu=dot(d,sol),pd=0.,pw=0.; vec3 L=vec3(0.); vec4 devant=vec4(0,0,0,1); bool passe=false;
  float jour=1.-smoothstep(0.,.62,nuit);
  vec3 so=mix(vec3(1.,.655,.40)*9.2,vec3(1.,.34,.20)*9.,smoothstep(0.,.4,nuit))*jour;
  vec3 ah=mix(vec3(.105,.190,.460),vec3(.0100,.0170,.0480),smoothstep(0.,.78,nuit));
  vec3 ab=mix(vec3(.012,.030,.125),vec3(.0022,.0036,.0100),smoothstep(0.,.78,nuit));
  float ph1=mix(hg(mu,.78),hg(mu,-.18),.42), ph2=mix(hg(mu,.40),hg(mu,-.10),.45), ph3=.0796;
  x+=g*max(.03,x*.03);
  float vide=0.;
  for(int i=0;i<pasMax;i++){
    if(x>tb||T<.015) break;
    if(!passe&&x>loinTitre){ devant=vec4(L,T); passe=true; }
    float base=clamp(x*.0165,.016,.55)*150./float(pasMax);
    float lod=clamp(log2(max(x,.4)*.085),0.,4.);
    vec3 q=cam+d*x;
    float n=dens(q,lod,x<26.);
    if(n>.003){
      pas=base; vide=0.;
      vec2 k=q.xz-cam.xz; float y=q.y+dot(k,k)*COURBE;
      // la lumière qui arrive jusqu'ici : ce que les nuages placés vers le soleil laissent passer
      float od=0., s=.045+.02*g, l=0.;
      for(int j=0;j<5;j++){ vec3 r=q+sol*(l+s*.5)+vec3(0.,.012,0.)*float(j); od+=dens(r,lod+.6*float(j),j<2&&x<8.)*s; l+=s; s*=2.05; }
      od*=19.;
      float eclat=exp(-od)*ph1+.52*exp(-od*.38)*ph2+.30*exp(-od*.12)*ph3;
      float poudre=1.-exp(-n*9.-.35); 
      float hh=sat(y/1.15);
      vec3 S=so*eclat*mix(.65,1.,poudre)+mix(ab,ah,smoothstep(.05,.95,hh))*(1.-.55*sat(n*1.3)*(1.-hh));
      float ex=n*21.*mix(.55,1.,sat(hh*3.)), tr=exp(-ex*pas);
      // la brume au loin : la couleur du ciel juste au-dessus de l'horizon
      float br=1.-exp(-max(x-2.5,0.)*.036);
      vec3 af=ciel(normalize(vec3(d.x,.018,d.z)));
      S=mix(S,af*.93,br*br*.96);
      L+=T*S*(1.-tr); pd+=T*(1.-tr)*x; pw+=T*(1.-tr); T*=tr;
      x+=pas;
    } else { vide+=1.; x+=base*min(1.4+vide*.35,3.2); }
  }
  if(!passe) devant=vec4(L,T);
  o=vec4(L,T); av=devant; pr=vec4(pw>.02?pd/pw:900.);
}`;

const MEMOIRE = TETE + CAMERA + `
uniform sampler2D C0,C1,C2,H0,H1; uniform vec2 R; uniform vec3 cam0; uniform mat3 rep0; uniform float part;
layout(location=0) out vec4 o; layout(location=1) out vec4 av;
void main(){
  ivec2 i=ivec2(gl_FragCoord.xy); vec2 u=gl_FragCoord.xy/R;
  vec4 a=texelFetch(C0,i,0), b=texelFetch(C1,i,0); float z=texelFetch(C2,i,0).x;
  vec4 m1=vec4(0),m2=vec4(0),k1=vec4(0),k2=vec4(0);
  for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){ ivec2 q=clamp(i+ivec2(x,y),ivec2(0),ivec2(R)-1); vec4 s=texelFetch(C0,q,0),r=texelFetch(C1,q,0); m1+=s; m2+=s*s; k1+=r; k2+=r*r; z=min(z,texelFetch(C2,q,0).x); }
  m1/=9.; k1/=9.; m2=sqrt(max(m2/9.-m1*m1,0.)); k2=sqrt(max(k2/9.-k1*k1,0.));
  vec3 p=cam+rayon(u)*z, d=transpose(rep0)*(p-cam0);
  vec2 v=d.xy/d.z/ouv*.5+.5;
  float f=part;
  if(d.z<=0.||any(lessThan(v,vec2(0.)))||any(greaterThan(v,vec2(1.)))) f=1.;
  vec4 h=textureLod(H0,v,0.), g=textureLod(H1,v,0.);
  h=clamp(h,m1-m2*1.6-.004,m1+m2*1.6+.004); g=clamp(g,k1-k2*1.6-.004,k1+k2*1.6+.004);
  o=mix(h,a,f); av=mix(g,b,f);
}`;

const TABLEAU = TETE + CAMERA + CIEL + `
uniform sampler2D N0,N1,TI,M,TS,TN; uniform vec2 R,r; uniform float p,arrive,titre,lisiere,voie,tmpl; uniform vec4 texte,cadre; uniform vec3 page,bas;
out vec4 o;
vec4 doux(sampler2D s,vec2 u){ // agrandissement sans marches
  vec2 q=u*r-.5,f=fract(q); q-=f; vec2 f2=f*f,f3=f2*f;
  vec2 w0=(1.-f)*(1.-f)*(1.-f)/6.,w1=(4.-6.*f2+3.*f3)/6.,w3=f3/6.,w2=1.-w0-w1-w3;
  vec2 g0=w0+w1,g1=w2+w3,h0=(q+w1/g0-.5)/r,h1=(q+w3/g1+1.5)/r;
  return (textureLod(s,vec2(h0.x,h0.y),0.)*g0.x+textureLod(s,vec2(h1.x,h0.y),0.)*g1.x)*g0.y+(textureLod(s,vec2(h0.x,h1.y),0.)*g0.x+textureLod(s,vec2(h1.x,h1.y),0.)*g1.x)*g1.y; }
float al(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
vec3 film(vec3 x){ x*=.90; x=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14); float l=dot(x,vec3(.2126,.7152,.0722)); return sat(mix(vec3(l),x,1.13)); }
void main(){
  vec2 u=gl_FragCoord.xy/R; vec3 d=rayon(u);
  vec4 c=doux(N0,u), f=doux(N1,u);
  float m=max(dot(d,sol),0.), j=1.-smoothstep(0.,.5,nuit);
  vec3 fond=ciel(d);
  // filaments d'altitude, étirés, au-dessus de tout
  if(d.y>.02){ vec2 q=cam.xz*.02+d.xz/(d.y+.09)*vec2(.045,.13)+t*.0004; float s=textureLod(M,q,0.).b*textureLod(M,q*2.7+.3,0.).b; float ci=smoothstep(.24,.52,s)*smoothstep(.02,.16,d.y)*smoothstep(.75,.3,d.y);
    fond+=mix(vec3(.30,.40,.62),vec3(1.,.70,.52),pow(m,5.))*ci*.10*mix(1.,.05,smoothstep(0.,.8,nuit)); }
  // les étoiles
  if(nuit>.25&&d.y>0.){ vec2 q=vec2(atan(d.x,d.z),asin(d.y))*170.; vec2 id=floor(q); float h=al(id); vec2 e=fract(q)-.5-(vec2(al(id+3.1),al(id+7.7))-.5)*.7; float g=smoothstep(.955,1.,h);
    float sc=.35+.65*sin(t*(.5+h*1.3)+h*90.)*.5+.32; fond+=vec3(.80,.88,1.)*g*g*exp(-dot(e,e)*62.)*1.25*sc*smoothstep(.45,1.,nuit)*smoothstep(.02,.30,d.y); }
  // une voie lactée discrète, seulement pour qui la demande (voie, nulle par défaut)
  if(voie>0.&&nuit>.25&&d.y>0.){ float k=dot(d,normalize(vec3(.45,.85,-.27))); float bande=exp(-k*k*46.); vec2 q=vec2(atan(d.x,d.z),asin(d.y)); float g=textureLod(M,q*.9+.31,0.).b*.62+textureLod(M,q*3.3,0.).b*.38;
    fond+=mix(vec3(.20,.27,.55),vec3(.55,.52,.66),smoothstep(.55,.8,g))*bande*smoothstep(.34,.72,g)*voie*.20*smoothstep(.45,1.,nuit)*smoothstep(.02,.20,d.y); }
  // le soleil : ce qu'on en voit derrière les nuages, son halo, puis ses rayons
  vec3 sl=transpose(rep)*sol; vec2 su=sl.xy/sl.z/ouv*.5+.5; float vu=0.;
  for(int i=0;i<8;i++){ float a=float(i)*.785; vu+=textureLod(N0,su+vec2(cos(a),sin(a)*ouv.x/ouv.y)*.012,0.).a; } vu/=8.;
  float bord=1.-m;
  fond+=vec3(1.,.80,.56)*min(4.6e-4/(bord+2.2e-5),18.)*j;
  vec3 av=f.rgb, tout=c.rgb+c.a*fond;
  // le titre est entre les nuages du fond et ceux de devant
  vec4 ti=textureLod(TI,vec2(u.x,1.-u.y)+vec2(0.,titre),0.);
  float a=ti.a*smoothstep(.03,.45,f.a)*smoothstep(.30,.60,p);
  vec3 encre=mix(vec3(.93,.965,1.05),vec3(1.12,.99,.86),pow(m,7.)*j);
  float rayons=0.; vec2 pas=(su-u)/18.; float g=al(gl_FragCoord.xy+fract(t)*61.); vec2 q=u+pas*g;
  for(int i=0;i<18;i++){ rayons+=textureLod(N0,q,0.).a; q+=pas; } rayons/=18.;
  float halo=pow(m,1400.)*1.1+pow(m,190.)*.30+pow(m,30.)*.09;
  tout+=vec3(1.,.70,.46)*halo*j*(.12+.88*vu);
  tout+=vec3(1.,.74,.56)*pow(m,24.)*smoothstep(.15,1.,rayons)*.17*j;
  // le ciel est plus profond derrière la phrase, pour qu'elle se lise sans effort (surtout du côté du soleil)
  { vec2 q=(u-texte.xy)/texte.zw; float k=exp(-dot(q,q)*.62)*(1.-smoothstep(.2,.6,nuit))*smoothstep(.5,.85,p); float l=dot(tout,vec3(.2126,.7152,.0722)); tout=mix(tout,vec3(.030,.100,.330)*(.7+.3*min(l,1.)),k*smoothstep(.04,.34,l)*.95); }
  // les voiles qui frôlent la caméra pendant la montée
  float v=0.; float elan=sin(3.14159*sat(p*1.08))*(1.-smoothstep(.86,1.,p));
  for(int i=0;i<3;i++){ float k=float(i); vec2 w=(u-.5)*vec2(ouv.x/ouv.y,1.)*(.10-.026*k)+vec2(.31*k+t*.0012,p*(.95+.5*k)+.17*k);
    float s=textureLod(M,w,0.).b*.62+textureLod(M,w*2.9+.4,0.).b*.38; v=1.-(1.-v)*(1.-smoothstep(.50,.80,s)*(.62-.14*k)); }
  v*=elan;
  vec3 vc=mix(vec3(.66,.84,1.30),vec3(1.95,1.76,1.62),sat(.25+pow(m,3.)*.8));
  tout=mix(tout,vc,v*.86);
  vec3 col=pow(film(tout),vec3(1./2.2));
  // un temple debout dans la mer (pied de page de l'agence) : même horizon, même air, les nuages de devant (f) le voilent
  if(tmpl>.5){
    float cf=1.-f.a; vec3 nue=pow(film(f.rgb/max(cf,.02)),vec3(1./2.2));
    vec3 air=pow(film(ciel(normalize(vec3(d.x,.02,d.z)))),vec3(1./2.2));
    vec2 q=(u-cadre.xy)/cadre.zw;
    // la brume du pied a toujours la lumière des nuages voisins, relevée dans l'image. Tant qu'elle prenait le bleu du ciel (de
    // jour), elle peignait un voile bleu sur le bas des colonnes et le temple semblait voler (Célian, 26/12/2026)
    if(q.y<1.){
      vec3 la=vec3(0.);
      for(int i=0;i<6;i++){ vec4 s=textureLod(N0,vec2(u.x+(float(i%3)-1.)*.03,cadre.y*(.70-.18*float(i/3))),0.); la+=s.rgb/max(1.-s.a,.25); }
      air=mix(air,pow(film(la/6.),vec3(1./2.2)),.86);
    }
    // son ombre sur la brume, à l'opposé du soleil, puis sa lueur la nuit
    vec2 o=(u-vec2(cadre.x+cadre.z*.40,cadre.y+cadre.w*.03))/vec2(cadre.z*.62,cadre.w*.28);
    col*=1.-.24*exp(-dot(o,o)*1.6)*(1.-cf)*(1.-smoothstep(.35,.9,nuit));
    col+=vec3(.040,.068,.155)*exp(-dot(o,o)*.6)*smoothstep(.45,1.,nuit);
    if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){
      vec2 uvt=vec2(1.-q.x,mix(938./1440.,39./1440.,q.y)); // retourné : éclairé du côté du soleil
      float lod=max(0.,log2(float(textureSize(TS,0).x)/(cadre.z*R.x))-.35);
      float w=smoothstep(.12,.70,nuit);
      vec4 s=textureLod(TS,uvt,lod), nu=textureLod(TN,uvt,lod);
      vec4 ta=mix(s*vec4(mix(vec3(.97),vec3(.88,.62,.68),smoothstep(.02,.40,nuit)),1.),nu*vec4(.52,.60,.84,1.),w);
      vec3 tc=ta.rgb/max(ta.a,.001);
      tc=mix(tc,air,.10+.32*(1.-smoothstep(0.,.55,q.y)));
      float n2=textureLod(M,vec2(q.x*.42+t*.0007,q.y*.16+.3),0.).b, n3=textureLod(M,vec2(q.x*1.35-t*.0011,q.y*.5),0.).b;
      // un nuage dense devant la pierre a la couleur de l'image déjà peinte : avec sa seule couleur d'ombre, il dessinait des colonnes
      // bleues par-dessus les nuages quand le regard passe au ras de la mer (téléphone, début de la scène)
      col=mix(col,mix(tc,mix(nue,col,smoothstep(.12,.55,cf)),cf),ta.a*smoothstep(.0,.20,q.y+(n2-.5)*.24+(n3-.5)*.10)); // la pierre reste pleine jusqu'au banc, qui la couvre
    }
    // une nappe de brume passe devant son pied
    vec2 o2=(u-vec2(cadre.x+cadre.z*.5,cadre.y+cadre.w*.13))/vec2(cadre.z*.60,cadre.w*.17);
    float nappe=exp(-dot(o2,o2)*1.3)*smoothstep(.28,.70,textureLod(M,vec2(u.x*1.1+t*.0016,u.y*1.7),0.).b+.10);
    col=mix(col,mix(air,nue,.35*cf)*1.04,sat(nappe*.88));
    // de jour comme de nuit, un banc de nuages passe devant sa base : la mer juste en dessous, remontée d'un cran, donc à la même lumière
    if(q.y<.6&&u.y>cadre.y*.42){
      vec2 z=vec2(u.x*ouv.x/ouv.y,u.y);
      float gros=textureLod(M,z*vec2(.50,.85)+vec2(t*.0012,.10),0.).r, fin=textureLod(M,z*vec2(1.5,2.2)+vec2(t*.0021,.40),0.).r, grain=textureLod(M,z*vec2(3.7,4.6)+vec2(t*.003,.77),0.).r;
      float large=smoothstep(-.45,0.,q.x)*(1.-smoothstep(.95,1.7,q.x));
      float crete=-.20+large*(.35+.30*(gros-.5)+.17*(fin-.5)+.08*(grain-.5));
      // toujours dans l'image (le banc s'arrête à .42) ; retournée sur téléphone, où l'on reconnaîtrait le même nuage deux fois
      vec4 s=doux(N0,vec2(R.x<R.y?1.-u.x:u.x,u.y-cadre.y*.40));
      vec3 banc=mix(pow(film(s.rgb/max(1.-s.a,.3)),vec3(1./2.2)),air,.18*smoothstep(crete-.22,crete,q.y));
      col=mix(col,banc,smoothstep(crete+.045,crete-.045,q.y)*smoothstep(cadre.y*.44,cadre.y*.78,u.y)*smoothstep(.2,.7,1.-s.a));
    }
  }
  // les lettres se mélangent après la mise en lumière : leur bord reste net ; brume et halo passent dessus
  float nuee=(1.-f.a)*.9; vec3 lettre=mix(encre,pow(film(f.rgb/max(1.-f.a,.02)),vec3(1./2.2)),nuee); lettre=mix(lettre,vec3(1.,.97,.92),sat(halo*j*vu*2.));
  lettre=mix(lettre,pow(film(vc),vec3(1./2.2)),v*.7);
  col=mix(col,sat(lettre),a);
  col=mix(col,vec3(.86,.885,.965),.62*(1.-smoothstep(.02,.34,p)));
  // départ : la couleur de la page au-dessus, qui se déchire
  float n1=textureLod(M,(u-.5)*vec2(ouv.x/ouv.y,1.)*.11+vec2(.2,p*.5),0.).b;
  float br=1.-smoothstep(0.,.34,arrive*2.35-.10-n1*.55-u.y*.12);
  // la page au-dessus se dissout dans la scène à partir de son bord même : la brume est accrochée à ce bord, elle sort de l'écran avec lui.
  // lisiere : la place de ce bord, en écrans depuis le haut de la toile (0 tant qu'il est visible, puis négatif)
  // ce bord est court et déchiré en volutes : le ciel paraît tout de suite (au-delà, un demi-écran pâle suivait le contenu ; Célian, 27/12/2026)
  float sous=(1.-u.y)-lisiere, ar=ouv.x/ouv.y;
  float vol=textureLod(M,vec2(u.x*ar*.30+.2,sous*.38+.1),0.).b*.6+textureLod(M,vec2(u.x*ar*.85,sous*1.1+.4),0.).r*.4;
  br=max(br,1.-smoothstep(0.,.05+.32*smoothstep(.28,.72,vol),sous));
  col=mix(col,page,br);
  // arrivée : la terre dans l'ombre, de la couleur du pied de page
  float so=smoothstep(.34,1.,nuit);
  col=mix(col,bas,so*smoothstep(mix(.02,.30,so),0.,u.y));
  col+=(al(gl_FragCoord.xy+fract(t)*17.)-.5)/200.;
  o=vec4(col,1.);
}`;

const FOV = 0.46;
/** Le temple (rapport hauteur sur largeur de sa découpe, lignes 39 à 938 d'une image 2560 x 1440) et sa distance, en km. */
const TEMPLE = { rapport: 899 / 2560, loin: 9 };
const lisse = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };

/** Où se trouve la caméra, et où est le soleil, pour une avancée donnée. */
function pose(e, w, h) {
  const { t, p, n, x, y } = e;
  const haut = h > w;
  const m = lisse(0, 1, p);
  const alt = 0.26 + 1.79 * Math.pow(m, 1.2) + 1.6 * n;
  // l'inclinaison place l'horizon : bas dans l'image de jour, presque au pied la nuit
  // `site` imposé : une autre scène (le temple de l'agence) place l'horizon où sa composition le demande
  const site = e.site ?? (haut ? 0.2 : 0.195) + (1 - m) * 0.2 + n * (haut ? 0.13 : 0.125) * (e.bascule ?? 1) + y * 0.012;
  const lacet = x * 0.022;
  const cs = Math.cos(site), ss = Math.sin(site), cl = Math.cos(lacet), sl = Math.sin(lacet);
  // colonnes : droite, haut, avant
  const rep = new Float32Array([cl, 0, -sl, -sl * ss, cs, -cl * ss, sl * cs, ss, cl * cs]);
  const oy = haut ? FOV * 1.12 : FOV;
  const ouv = [oy * (w / h), oy];
  const az = haut ? 0.17 : Math.min(0.6, ouv[0] * 0.74);
  const el = (haut ? 0.066 : 0.088) - 0.2 * lisse(0, 0.62, n);
  const sol = [Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)];
  return { cam: [7 + x * 0.05, alt + y * 0.02, 18 + t * 0.016], rep, ouv, sol, site, lacet, haut, alt };
}

/** La place du temple à l'écran (u, v depuis le bas à gauche) : posé sur l'horizon, à gauche du texte (au milieu sur téléphone). */
function cadreTemple(c, w, h) {
  const large = c.haut ? 0.92 : 0.33;
  const horizon = 0.5 - Math.tan(c.site + 1.6 * Math.sqrt(0.00042 * c.alt)) / (2 * c.ouv[1]);
  const centre = (c.haut ? 0.5 : 0.14) - Math.tan(c.lacet) / (2 * c.ouv[0]);
  return [centre - large / 2, horizon - 0.028, large, large * (w / h) * TEMPLE.rapport];
}

/**
 * @param {HTMLCanvasElement} toile
 * @param {{ page: number[], bas: number[] }} teintes couleurs (0 à 1) de la page au-dessus et du pied de page
 */
export function creerMer(toile, teintes) {
  const gl = toile.getContext('webgl2', { antialias: false, alpha: false, depth: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true });
  if (!gl || !gl.getExtension('EXT_color_buffer_float')) return null;
  const parallele = gl.getExtension('KHR_parallel_shader_compile');
  const tri = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, tri);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const programme = (code) => {
    const p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, SOMMET], [gl.FRAGMENT_SHADER, code]]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      gl.attachShader(p, s);
    }
    gl.bindAttribLocation(p, 0, 'a');
    gl.linkProgram(p);
    const lieux = {};
    return { p, u: (n) => (n in lieux ? lieux[n] : (lieux[n] = gl.getUniformLocation(p, n))) };
  };
  const prog = { volume: programme(VOLUME), carte: programme(CARTE), marche: programme(MARCHE), memoire: programme(MEMOIRE), tableau: programme(TABLEAU) };

  const texture = (cible, filtre, bord) => {
    const x = gl.createTexture();
    gl.bindTexture(cible, x);
    gl.texParameteri(cible, gl.TEXTURE_MIN_FILTER, filtre);
    gl.texParameteri(cible, gl.TEXTURE_MAG_FILTER, filtre === gl.NEAREST ? gl.NEAREST : gl.LINEAR);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, ...(cible === gl.TEXTURE_3D ? [gl.TEXTURE_WRAP_R] : [])]) gl.texParameteri(cible, k, bord);
    return x;
  };
  const NV = 128, NC = 512;
  const V = texture(gl.TEXTURE_3D, gl.LINEAR_MIPMAP_LINEAR, gl.REPEAT);
  gl.texStorage3D(gl.TEXTURE_3D, 6, gl.RGBA8, NV, NV, NV);
  const M = texture(gl.TEXTURE_2D, gl.LINEAR_MIPMAP_LINEAR, gl.REPEAT);
  gl.texStorage2D(gl.TEXTURE_2D, 8, gl.RGBA8, NC, NC);
  const TI = texture(gl.TEXTURE_2D, gl.LINEAR, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
  const atelier = gl.createFramebuffer();
  // le temple, au soir et de nuit : vides tant qu'aucune scène ne le demande
  const [TS, TN] = [0, 1].map(() => {
    const x = texture(gl.TEXTURE_2D, gl.LINEAR, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    return x;
  });
  let aTemple = false;

  const lier = (g, nom, unite, cible, tex) => {
    gl.activeTexture(gl.TEXTURE0 + unite);
    gl.bindTexture(cible, tex);
    gl.uniform1i(g.u(nom), unite);
  };
  const trace = () => gl.drawArrays(gl.TRIANGLES, 0, 3);

  // --- toiles de travail (petites), avec leur mémoire
  let k = 0.5, pasMax = 150, w = 0, h = 0, cibles = null, tour = 0, img = 0, avant = null, neuf = 0;
  const jeu = (n) => {
    const tx = Array.from({ length: n }, (_, i) => {
      const x = texture(gl.TEXTURE_2D, i === 2 ? gl.NEAREST : gl.LINEAR, gl.CLAMP_TO_EDGE);
      gl.texStorage2D(gl.TEXTURE_2D, 1, i === 2 ? gl.R16F : gl.RGBA16F, w, h);
      return x;
    });
    const f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    tx.forEach((x, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, x, 0));
    gl.drawBuffers(tx.map((_, i) => gl.COLOR_ATTACHMENT0 + i));
    return { f, tx };
  };
  const jeter = () => cibles?.forEach((c) => { gl.deleteFramebuffer(c.f); c.tx.forEach((x) => gl.deleteTexture(x)); });
  const taille = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt((k < 0.3 ? 1.1e6 : k < 0.45 ? 2.6e6 : 5.2e6) / Math.max(1, toile.clientWidth * toile.clientHeight)));
    const L = Math.max(2, Math.round(toile.clientWidth * dpr)), H = Math.max(2, Math.round(toile.clientHeight * dpr));
    if (toile.width !== L || toile.height !== H) { toile.width = L; toile.height = H; }
    const nw = Math.max(16, Math.round(toile.clientWidth * k)), nh = Math.max(16, Math.round(toile.clientHeight * k));
    if (nw !== w || nh !== h) { jeter(); w = nw; h = nh; cibles = [jeu(3), jeu(2), jeu(2)]; avant = null; neuf = 0; }
  };

  const camera = (g, c, e) => {
    gl.uniform3fv(g.u('cam'), c.cam);
    gl.uniformMatrix3fv(g.u('rep'), false, c.rep);
    gl.uniform2fv(g.u('ouv'), c.ouv);
    gl.uniform3fv(g.u('sol'), c.sol);
    gl.uniform1f(g.u('nuit'), e.n);
    gl.uniform1f(g.u('t'), e.t);
  };

  /**
   * Attend les programmes sans bloquer la page, puis peint le bruit par petites tranches. `pause` est attendue avant chaque
   * étape qui occupe la carte graphique d'un bloc : celui qui appelle peut attendre que la page soit immobile.
   */
  async function preparer(continuer, pause) {
    const image = () => new Promise((r) => requestAnimationFrame(r));
    const souffle = async () => { await image(); if (pause) await pause(); return continuer() && !gl.isContextLost(); };
    for (const { p } of Object.values(prog)) {
      while (parallele && !gl.isContextLost() && !gl.getProgramParameter(p, parallele.COMPLETION_STATUS_KHR)) { await image(); if (!continuer()) return false; }
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
        console.info('Scène finale sans WebGL : ' + (gl.getProgramInfoLog(p) || '') + (gl.getAttachedShaders(p) || []).map((s) => gl.getShaderInfoLog(s) || '').join(' '));
        return false;
      }
    }
    const peindreTranches = (a, b) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, atelier);
      gl.viewport(0, 0, NV, NV);
      gl.useProgram(prog.volume.p);
      gl.uniform1f(prog.volume.u('n'), NV);
      for (let z = a; z < b; z++) {
        gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, V, 0, z);
        gl.uniform1f(prog.volume.u('z'), (z + 0.5) / NV);
        trace();
      }
    };
    for (let z = 0; z < NV; z += 8) {
      peindreTranches(z, z + 8);
      gl.flush();
      await image();
      if (!continuer() || gl.isContextLost()) return false;
    }
    gl.bindTexture(gl.TEXTURE_3D, V);
    gl.generateMipmap(gl.TEXTURE_3D);
    gl.bindFramebuffer(gl.FRAMEBUFFER, atelier);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, M, 0);
    gl.viewport(0, 0, NC, NC);
    gl.useProgram(prog.carte.p);
    gl.uniform1f(prog.carte.u('n'), NC);
    trace();
    gl.bindTexture(gl.TEXTURE_2D, M);
    gl.generateMipmap(gl.TEXTURE_2D);
    taille();
    // un programme n'est vraiment construit qu'à son premier dessin : un pixel chacun, à part, avant que la scène soit à l'écran
    for (const [g, cible] of [[prog.marche, cibles[0].f], [prog.memoire, cibles[1].f], [prog.tableau, null]]) {
      if (!(await souffle())) return false;
      gl.bindFramebuffer(gl.FRAMEBUFFER, cible);
      gl.viewport(0, 0, 1, 1);
      gl.useProgram(g.p);
      if (g === prog.marche) { lier(g, 'V', 0, gl.TEXTURE_3D, V); lier(g, 'M', 1, gl.TEXTURE_2D, M); gl.uniform2f(g.u('R'), w, h); gl.uniform1i(g.u('pasMax'), 1); }
      else if (g === prog.memoire) ['C0', 'C1', 'C2'].forEach((nom, i) => lier(g, nom, i, gl.TEXTURE_2D, cibles[0].tx[i]));
      if (g === prog.memoire) ['H0', 'H1'].forEach((nom, i) => lier(g, nom, i + 3, gl.TEXTURE_2D, cibles[2].tx[i]));
      if (g === prog.tableau) [['N0', cibles[1].tx[0]], ['N1', cibles[1].tx[1]], ['TI', TI], ['M', M], ['TS', TS], ['TN', TN]].forEach(([nom, tx], i) => lier(g, nom, i, gl.TEXTURE_2D, tx));
      trace();
      gl.flush();
    }
    return souffle();
  }

  return {
    preparer,
    taille,
    /** 1 = le plus beau, 0 = le plus léger. */
    finesse(q) {
      k = 0.2 + 0.3 * q;
      pasMax = Math.round(70 + 80 * q);
      taille();
    },
    titre(source) {
      gl.bindTexture(gl.TEXTURE_2D, TI);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    },
    /** Le temple debout dans la mer : deux images détourées de même cadrage, 0 le soir puis 1 la nuit, déjà multipliées par leur transparence. */
    temple(rang, image) {
      gl.bindTexture(gl.TEXTURE_2D, rang ? TN : TS);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      if (rang) aTemple = true;
    },
    /** e : { t, p, n, x, y, arrive, titre, lisiere } ; lisiere : le bas de la page du dessus, en écrans (0 s'il est encore visible, négatif une fois sorti). */
    image(e) {
      // avec le temple, la nuit bascule moins : il reste sur l'horizon, au-dessus du pied de page
      const c = pose(aTemple ? { ...e, bascule: 0.45 } : e, toile.width, toile.height);
      img++;
      gl.viewport(0, 0, w, h);
      // 1. les nuages de cette image
      gl.bindFramebuffer(gl.FRAMEBUFFER, cibles[0].f);
      let g = prog.marche;
      gl.useProgram(g.p);
      camera(g, c, e);
      lier(g, 'V', 0, gl.TEXTURE_3D, V);
      lier(g, 'M', 1, gl.TEXTURE_2D, M);
      gl.uniform2f(g.u('R'), w, h);
      gl.uniform1f(g.u('img'), img);
      gl.uniform1f(g.u('loinTitre'), aTemple ? TEMPLE.loin : 3.2);
      // tant que la couleur de la page couvre la scène, la moitié des calculs suffit : personne ne voit la différence
      gl.uniform1i(g.u('pasMax'), Math.round(pasMax * (0.5 + 0.5 * lisse(0.08, 0.45, e.arrive ?? 1))));
      trace();
      // 2. mélangés à ce qu'on savait déjà
      const ici = cibles[1 + tour], la = cibles[2 - tour];
      gl.bindFramebuffer(gl.FRAMEBUFFER, ici.f);
      g = prog.memoire;
      gl.useProgram(g.p);
      camera(g, c, e);
      const a = avant || c;
      gl.uniform3fv(g.u('cam0'), a.cam);
      gl.uniformMatrix3fv(g.u('rep0'), false, a.rep);
      gl.uniform2f(g.u('R'), w, h);
      neuf++;
      gl.uniform1f(g.u('part'), avant ? Math.max(0.075, 1 / neuf) : 1);
      [['C0', cibles[0].tx[0]], ['C1', cibles[0].tx[1]], ['C2', cibles[0].tx[2]], ['H0', la.tx[0]], ['H1', la.tx[1]]].forEach(([nom, tx], i) => lier(g, nom, i, gl.TEXTURE_2D, tx));
      trace();
      // 3. le tableau, en grand
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, toile.width, toile.height);
      g = prog.tableau;
      gl.useProgram(g.p);
      camera(g, c, e);
      lier(g, 'N0', 0, gl.TEXTURE_2D, ici.tx[0]);
      lier(g, 'N1', 1, gl.TEXTURE_2D, ici.tx[1]);
      lier(g, 'TI', 2, gl.TEXTURE_2D, TI);
      lier(g, 'M', 3, gl.TEXTURE_2D, M);
      lier(g, 'TS', 4, gl.TEXTURE_2D, TS);
      lier(g, 'TN', 5, gl.TEXTURE_2D, TN);
      gl.uniform1f(g.u('tmpl'), aTemple ? 1 : 0);
      gl.uniform4fv(g.u('cadre'), aTemple ? cadreTemple(c, toile.width, toile.height) : [0, 0, 1, 1]);
      gl.uniform2f(g.u('R'), toile.width, toile.height);
      gl.uniform2f(g.u('r'), w, h);
      gl.uniform1f(g.u('p'), e.p);
      gl.uniform1f(g.u('arrive'), e.arrive);
      gl.uniform1f(g.u('titre'), e.titre);
      gl.uniform1f(g.u('lisiere'), e.lisiere ?? -9);
      gl.uniform1f(g.u('voie'), e.voie || 0);
      gl.uniform4fv(g.u('texte'), e.texte || [0.5, 0.5, 0.3, 0.12]);
      gl.uniform3fv(g.u('page'), teintes.page);
      gl.uniform3fv(g.u('bas'), teintes.bas);
      trace();
      tour = 1 - tour;
      avant = c;
    },
    detruire() {
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
