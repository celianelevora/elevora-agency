/*
 * Les lieux d'Agence, de Contact et de Démarrer un projet (26/12/2026). Même moteur que lieux.js, qui n'est pas modifié :
 * lieux-agence.mjs charge ces scènes dans window.LIEUX_SUITE, puis lieux.js les prend à la place des siennes.
 * Partout : y=0 le sol, z=0 le nu du mur du fond, z vers nous. Aucun ciel : par les ouvertures entre une clarté, jamais des
 * nuages (le seul ciel de la page est celui du pied commun).
 */
(() => {
const L = (window.LIEUX_SUITE = {});

/* communs à mes pièces : le soleil découpé par une fenêtre cintrée (dessinée sur le mur), les dalles, la pierre brute */
const SALLE = `
#ifndef FORCE
#define FORCE 1.
#endif
const float FIN=46., FIN_OMBRE=22.;
#define REBONDS 6
float fenetre(vec2 w, float r, float h, float croisillon){ float f=w.y<0.?abs(w.x)-r:length(w)-r; f=max(f,-w.y-h); float c=croisillon>0.?min(abs(w.x)-croisillon,min(abs(w.y+.02)-croisillon,abs(w.y+h*.5)-croisillon)):1.; return (1.-smoothstep(-.02,.02,f))*smoothstep(-.012,.012,c); }
vec3 dalles(vec3 p, vec2 pas, float force, out float joint){ vec2 c=p.xz/pas+.5, e=(.5-abs(fract(c)-.5))*pas; float g=h3(vec3(floor(c),5.)); joint=smoothstep(.003,.010,min(e.x,e.y)); return marbre(p*1.25+vec3(9.+g*7.,0.,2.+g*11.),force)*(.84+.14*g)*mix(.66,1.,joint); }
float brut(vec3 p, float a){ return a*(1.6*bruit(p*2.3)+.8*bruit(p*5.7+4.)+.35*bruit(p*14.+9.)-1.37); }
mat2 tourne(float a){ float c=cos(a), s=sin(a); return mat2(c,-s,s,c); }
float sol(vec3 p){ return p.y; }
`;

/* retours 8 (26/12/2026) : plus réaliste, côté visuel plus rempli. contact() : l'ombre là où deux choses se touchent (pied d'un objet,
   angle du mur et du sol), que le jour très clair de ces salles effaçait. casse() : la pierre éclatée au ciseau. pot() : un pot à lèvre. */
const OUTILS = `
vec2 scene(vec3 p);
float contact(vec3 p, vec3 n){ return mix(.40,1.,.45*clamp(scene(p+n*.05).x/.05,0.,1.)+.55*clamp(scene(p+n*.28).x/.28,0.,1.)); }
/* sur un mur : seulement près du sol. Plus haut, les distances approchées des objets y dessineraient des bandes */
float plinthe(vec3 p, vec3 n){ return mix(1.,contact(p,n),smoothstep(.62,.30,p.y)); }
float al(float n){ return fract(sin(n*91.3458)*47453.5453); }
float coin(vec3 i){ return fract(sin(dot(i,vec3(127.1,311.7,74.7)))*43758.5453); }
float eclat(vec3 p){ vec3 i=floor(p), f=fract(p); vec3 g=step(f.yzx,f), l=1.-g, a=min(g,l.zxy), b=max(g,l.zxy);
  float u=dot(f,a), v=dot(f,b-a), w=dot(f,1.-b); return coin(i)*(1.-u)+coin(i+a)*(u-v)+coin(i+b)*(v-w)+coin(i+1.)*w; }
float casse(vec3 q, vec3 b, float graine){ vec3 e=abs(q)-b; float d=max(e.x,max(e.y,e.z)); if(d>.12) return boite(q,b)-.06;
  for(int i=0;i<14;i++){ float f=graine+float(i)*3.17; vec3 n=normalize(vec3(al(f),al(f+1.3),al(f+2.9))*2.-1.); d=max(d,dot(q,n)-dot(abs(n),b)*(.79+.17*al(f+5.1))); }
  vec3 k=mat3(.80,.36,-.48,-.60,.48,-.64,0.,.80,.60)*q+graine; return (d+(eclat(k*5.2)-.5)*.070+(eclat(k*13.+4.)-.5)*.018)*.44; }
float pot(vec3 q, float R, float h){ float l=length(q.xz), y=q.y; if(l>R*2.) return l-R*1.5; float d=max(l-mix(R*.66,R*.95,clamp(y/h,0.,1.)),max(-y,y-h))*.9; d=min(d,max(l-R*1.05,abs(y-h*.90)-h*.09)-.005); return max(d,-max(l-R*.84,h*.88-y)); }
float terreau(vec3 q, float R, float h){ return max(abs(q.y-h*.86)-.012,length(q.xz)-R*.85); }
float baton(vec3 p, vec3 a, vec3 b, float r){ vec3 pa=p-a, ba=b-a; return length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.))-r; }
float ovale(vec3 p, vec3 r){ float k=length(p/r); return k*(k-1.)/max(length(p/(r*r)),1e-4); }
/* la terre cuite : un grain, des coulures plus claires, un pied plus sombre */
vec3 cuite(vec3 p){ float v=fbm(p*5.+3.); return mix(vec3(.52,.27,.185),vec3(.70,.44,.33),smoothstep(.30,.70,v))*(.90+.16*bruit(p*40.)); }
`;

/* ---------- Agence, ouverture : l'atelier, le matin ----------
   Un établi de chêne, la maquette du temple de l'accueil ; une colonne n'est pas encore posée. Trois ciseaux : trois personnes. */
L.atelier = SALLE + OUTILS + `
const vec3 SOLEIL=normalize(vec3(-.74,.46,.50)); const float LARGEUR=.012; const vec3 ECLAT=vec3(3.05,2.28,1.72)*FORCE, ECLAT_AIR=vec3(0.);
float BRUME(vec3 p){ return .003; } float brumeur(vec3 q){ return 1.; }
vec3 ciel(vec3 o, vec3 d){ float g=clamp(.5-.6*d.x,0.,1.); vec3 c=mix(vec3(.80,.90,1.20),vec3(1.20,.96,.98),g); float k=max(dot(d,vec3(-.72,.40,.56)),0.); return c*(.29+1.10*k*k*k); }
vec3 air(vec3 o, vec3 d, float t){ return vec3(.80,.79,.84); }
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ if(p.y>.70&&p.z>.40) return SOLEIL; vec2 q=p.xy-SOLEIL.xy/SOLEIL.z*p.z, w=q-vec2(1.62,1.62); w.x+=w.y*.14; float f=fenetre(w,.80,2.6,.022); w.x-=1.94; force*=max(f,fenetre(w,.80,2.6,.022)); return SOLEIL; } // deux baies jumelles
const vec3 TABLE=vec3(1.50,.86,1.45); const float ECH=.86, A=.60, B=.60, H=.56;
float colonne(vec3 q, float h){ float y=clamp(q.y/h,0.,1.), r=mix(.054,.043,y); float d=max(cannele(q.xz,r,16.,.007),max(-q.y,q.y-h)); d=min(d,max(length(q.xz)-mix(.044,.064,smoothstep(h,h+.022,q.y)),max(h-q.y,q.y-h-.022))*.8); return min(d,boite(q-vec3(0.,h+.032,0.),vec3(.064,.010,.064))-.002); }
float temple(vec3 p){ float gros=boite(p-vec3(0.,.50,0.),vec3(A+.13,.52,B+.13)); if(gros>.25) return gros-.05;
  float d=1e3; for(int i=0;i<3;i++){ float k=float(i); d=min(d,boite(p-vec3(0.,.022+k*.044,0.),vec3(A+.125-k*.030,.0215,B+.125-k*.030))-.001); }
  vec3 q=p-vec3(0.,.132,0.); float xi=clamp(floor((q.x+A)/.24+.5),0.,5.)*.24-A, zi=clamp(floor((q.z+B)/.24+.5),0.,5.)*.24-B; float zf=q.z>0.?B:-B, xf=q.x>0.?A:-A;
  float c=1e3; if(!(xi<-A+.05&&zf>0.)) c=colonne(q-vec3(xi,0.,zf),H-.044); if(!(xf<0.&&zi>B-.05)) c=min(c,colonne(q-vec3(xf,0.,zi),H-.044)); // la colonne d'angle manque
  if(xi<-A+.05&&zf>0.) c=min(c,colonne(q-vec3(-A+.24,0.,B),H-.044)); if(xf<0.&&zi>B-.05) c=min(c,colonne(q-vec3(-A,0.,B-.24),H-.044));
  d=min(d,c); d=min(d,boite(p-vec3(0.,.40,0.),vec3(A-.20,.29,B-.20)));
  float y0=.132+H; d=min(d,boite(p-vec3(0.,y0+.034,0.),vec3(A+.050,.033,B+.050))-.001); d=min(d,boite(p-vec3(0.,y0+.078,0.),vec3(A+.060,.006,B+.060))-.002); d=min(d,boite(p-vec3(0.,y0+.112,0.),vec3(A+.046,.030,B+.046))-.001);
  { float t=.24*.5; vec3 g=vec3(mod(p.x+t*.5,t)-t*.5,p.y-y0-.112,abs(p.z)-B-.046); if(abs(p.x)<A+.05) d=min(d,boite(g,vec3(.022,.029,.007))-.001); g=vec3(mod(p.z+t*.5,t)-t*.5,p.y-y0-.112,abs(p.x)-A-.046); if(abs(p.z)<B+.05) d=min(d,boite(g,vec3(.022,.029,.007))-.001); } // les triglyphes
  d=min(d,boite(p-vec3(0.,y0+.154,0.),vec3(A+.100,.010,B+.100))-.003);
  { float W=A+.103, HT=.215, l=sqrt(W*W+HT*HT); vec2 nn=vec2(HT,W)/l; float y=p.y-y0-.166, plan=dot(vec2(abs(p.x),y),nn)-HT*W/l; float r=max(max(plan,-y),abs(p.z)-B-.103); r=max(r,-max(max(plan+.030,.016-y),B+.072-abs(p.z))); d=min(d,r-.002); } // le toit et son fronton creusé
  return d; }
float ciseau(vec3 p, vec3 a, float an){ p-=a; p.xz=tourne(an)*p.xz; float l=clamp(p.x,-.17,.13); float d=length(p-vec3(l,0.,0.))-.0125; return min(d,max(length(p.yz)-.020,abs(p.x+.17)-.035)-.003); }
vec2 scene(vec3 p){
  vec2 r=vec2(p.z,3.); r=mini(r,vec2(sol(p),2.));
  { float s=boite(vec3(p.x,p.y-.13,p.z),vec3(14.,.13,.045))-.008; s=min(s,boite(vec3(p.x,p.y-.275,p.z),vec3(14.,.016,.058))-.010); r=mini(r,vec2(s,6.)); }
  { vec3 k=vec3(abs(p.x-.2)-4.15,p.y,p.z); float s=pilastre(k,.26,.12); s=min(s,boite(k-vec3(0.,.17,0.),vec3(.35,.17,.22))-.012); r=mini(r,vec2(s,6.)); }
  vec3 q=p-TABLE; float gros=boite(q-vec3(0.,.1,0.),vec3(1.6,1.0,1.1)); if(gros>.4) return mini(r,vec2(gros-.1,1.));
  r=mini(r,vec2(boite(q+vec3(0.,.045,0.),vec3(1.42,.040,.88))-.005,9.)); // le plateau, sa ceinture, ses pieds
  { vec3 k=vec3(abs(q.x)-1.22,q.y+.48,abs(q.z)-.70); float s=boite(k,vec3(.058,.385,.058))-.006; s=min(s,boite(vec3(q.x,q.y+.15,abs(q.z)-.72),vec3(1.20,.060,.022))-.004); s=min(s,boite(vec3(abs(q.x)-1.24,q.y+.15,q.z),vec3(.022,.060,.70))-.004); s=min(s,boite(vec3(q.x,q.y+.66,q.z),vec3(1.20,.032,.050))-.004); r=mini(r,vec2(s,9.)); }
  { vec3 t=q-vec3(.18,0.,-.10); t.xz=tourne(-.16)*t.xz; r=mini(r,vec2(temple(t/ECH)*ECH*.9,1.)); }
  r=mini(r,vec2(colonne((q-vec3(-.86,0.,.52))/ECH,H-.044)*ECH*.9,1.)); // la colonne qui attend
  // sur l'établi : deux plans roulés, une feuille de plan à plat, un maillet
  { vec3 k=q-vec3(-.95,.040,-.34); k.xz=tourne(.22)*k.xz; float a=max(abs(length(k.yz)-.034)-.003,abs(k.x)-.36); k=q-vec3(-.90,.040,-.22); k.xz=tourne(.14)*k.xz; a=min(a,max(abs(length(k.yz)-.033)-.003,abs(k.x)-.33)); k=q-vec3(-.93,.103,-.29); k.xz=tourne(.30)*k.xz; a=min(a,max(abs(length(k.yz)-.030)-.003,abs(k.x)-.30)); r=mini(r,vec2(a*.8,14.)); }
  { vec3 k=q-vec3(-.36,.004,.40); k.xz=tourne(-.12)*k.xz; r=mini(r,vec2(boite(k,vec3(.30,.0015,.20)),15.)); }
  { vec3 k=q-vec3(.86,.062,.70); k.xz=tourne(-.32)*k.xz; float a=max(length(k.xy)-.058,abs(k.z)-.080)-.004; r=mini(r,vec2(a,9.)); r=mini(r,vec2(baton(k,vec3(.05,0.,0.),vec3(.40,-.040,0.),.014),10.)); }
  // au sol : deux blocs bruts sous l'établi
  { vec3 k=p-vec3(1.55,.24,.95); k.xz=tourne(.5)*k.xz; float a=casse(k,vec3(.34,.24,.28),11.); k=p-vec3(2.36,.17,1.06); k.xz=tourne(-.3)*k.xz; a=min(a,casse(k,vec3(.30,.17,.24),23.)); r=mini(r,vec2(a,8.)); }
  { float c=ciseau(q,vec3(-.62,.022,.79),.10); c=min(c,ciseau(q,vec3(-.22,.022,.77),-.06)); c=min(c,ciseau(q,vec3(.18,.022,.79),.04)); r=mini(r,vec2(c,10.)); }
  return r; }
vec3 matiere(vec3 p, inout vec3 n, float m, out float brillant, out float rug){ brillant=0.; rug=0.;
  float k=contact(p,n);
  if(m>14.5){ vec3 q=p-TABLE-vec3(-.36,0.,.40); q.xz=tourne(-.12)*q.xz; vec2 w=q.xz; float t=min(abs(abs(w.x)-.24),abs(abs(w.y)-.14)); t=min(t,abs(w.y-.06)+step(.24,abs(w.x))); for(int i=0;i<5;i++) t=min(t,max(abs(w.x+.16-float(i)*.08)-.0,abs(w.y+.02)-.08)); return mix(vec3(.30,.36,.56),vec3(.86,.82,.74),smoothstep(.0014,.0034,t))*k; }
  if(m>13.5) return vec3(.86,.80,.70)*k;
  if(m>9.5){ brillant=.34; rug=.16; return vec3(.70,.46,.18)*k; }
  if(m>7.5&&m<8.5){ n=normalize(n+(vec3(bruit(p*70.),bruit(p*70.+7.),bruit(p*70.+13.))-.5)*.30); return vec3(.82,.74,.68)*(.80+.36*fbm(p*4.6+2.))*(.88+.22*bruit(p*34.))*k; }
  if(m>6.5&&m<7.5){ brillant=.05; rug=.12; return marbre(p*1.9+vec3(2.,p.x<.6?1.:6.,3.),2.4)*(p.z<.36?vec3(.93,.90,.90):vec3(.80,.76,.80))*k; }
  if(m>8.5){ vec3 g=p*vec3(1.1,9.,9.); if(p.y<TABLE.y-.12) g=p.yxz*vec3(1.1,9.,9.); float v=fbm(g+vec3(0.,3.,1.)), f=bruit(p*vec3(3.,60.,60.)); brillant=.035; rug=.20; return mix(vec3(.36,.225,.135),vec3(.60,.43,.285),smoothstep(.30,.68,v))*(.84+.22*f)*k; }
  if(m>5.5) return marbre(p*1.1+vec3(0.,3.,0.),.8)*vec3(1.03,1.,.96)*k;
  if(m>2.5){ n=normalize(n+(vec3(bruit(p*11.),bruit(p*11.+7.),0.)-.5)*.030); return marbre(p*.8+vec3(3.,7.,2.),.25+.8*smoothstep(1.2,3.4,p.x))*vec3(1.0,.955,.925)*(.96+.05*bruit(p*30.))*plinthe(p,n); }
  if(m>1.5){ float j; vec3 c=dalles(p,vec2(1.30,1.30),1.8,j); brillant=.20*j; rug=.03; return c*vec3(.98,.95,.91)*k; }
  return marbre(p*2.6+vec3(4.,1.,7.),.45)*vec3(1.02,.99,.96)*mix(.55,1.,k); }
`;

/* ---------- Agence, « D'où vient Elevora » : la carrière ----------
   De grands gradins de marbre brut, sciés, le jour qui rase ; devant, un seul bloc taillé net : la première pierre. */
L.carriere = SALLE + `
/* un soleil rasant venu de la droite : les faces de gauche restent a l'ombre, les blocs se detachent par leurs ombres portees */
const vec3 SOLEIL=normalize(vec3(.74,.40,.50)); const float LARGEUR=.006; const vec3 ECLAT=vec3(2.55,1.95,1.55)*FORCE, ECLAT_AIR=vec3(0.);
float BRUME(vec3 p){ return .002+.005*exp(-p.y*1.1); } float brumeur(vec3 q){ return 1.; }
vec3 ciel(vec3 o, vec3 d){ float g=clamp(.5-.6*d.x,0.,1.); vec3 c=mix(vec3(1.12,.98,1.04),vec3(.72,.80,1.20),g); float k=max(dot(d,vec3(.55,.66,.51)),0.); return c*(.30+.34*k*k); }
vec3 air(vec3 o, vec3 d, float t){ return vec3(.86,.78,.86); }
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ return SOLEIL; }
/* la meme pierre taillee au ciseau que pour les Trois temps : des plans de cassure, puis des facettes droites */
float al(float n){ return fract(sin(n*91.3458)*47453.5453); }
float coin(vec3 i){ return fract(sin(dot(i,vec3(127.1,311.7,74.7)))*43758.5453); }
float eclat(vec3 p){ vec3 i=floor(p), f=fract(p); vec3 g=step(f.yzx,f), l=1.-g, a=min(g,l.zxy), b=max(g,l.zxy);
  float u=dot(f,a), v=dot(f,b-a), w=dot(f,1.-b); return coin(i)*(1.-u)+coin(i+a)*(u-v)+coin(i+b)*(v-w)+coin(i+1.)*w; }
vec3 tournee(vec3 q){ return mat3(.80,.36,-.48,-.60,.48,-.64,0.,.80,.60)*q; }
/* deux grilles tournees autrement et deformees par la meme fonction a facettes : des cassures irregulieres, aux aretes droites */
float taille(vec3 p){ vec3 k=tournee(p)+.55*vec3(eclat(p*.8),eclat(p*.8+5.),eclat(p*.8+9.)); vec3 j=tournee(tournee(k.zxy));
  return (min(eclat(k*1.35),eclat(j*1.10+3.))-.34)*.22+(eclat(j*3.9+4.)-.5)*.045; }
/* q : depuis le centre du bloc ; coupe : ce que les cassures laissent (1 = rien n'a saute) */
float bloc(vec3 q, vec3 b, float graine, float coupe, float relief){ vec3 e=abs(q)-b; float d=max(e.x,max(e.y,e.z)); if(d>.30) return boite(q,b)-.13;
  for(int i=0;i<12;i++){ float f=graine+float(i)*3.17; vec3 n=normalize(vec3(al(f),al(f+1.3),al(f+2.9))*2.-1.); d=max(d,dot(q,n)-dot(abs(n),b)*(coupe+(1.-coupe)*al(f+5.1))); }
  return (d+taille(q+graine)*relief)*.40; }
vec2 scene(vec3 p){
  // la paroi : calme a gauche, derriere le texte ; taillee a droite, derriere les blocs
  float w=p.z; if(w<.22) w=(w+taille(p*.8+11.)*mix(.03,.60,smoothstep(-1.5,3.5,p.x)))*.55; else w-=.09;
  vec2 r=vec2(w,1.);
  r=mini(r,vec2(bloc(p-vec3(7.4,2.45,.5),vec3(4.4,2.43,1.2),3.,.935,1.),4.));
  r=mini(r,vec2(bloc(p-vec3(8.9,6.9,.1),vec3(4.4,2.06,.9),17.,.930,1.),5.));
  r=mini(r,vec2(bloc(p-vec3(8.5,1.72,2.3),vec3(4.4,1.70,1.0),29.,.925,1.),6.));
  r=mini(r,vec2(bloc(p-vec3(9.6,1.02,3.9),vec3(4.4,1.00,1.0),41.,.915,1.),7.));
  r=mini(r,vec2(bloc(p-vec3(2.95,.60,.5),vec3(1.0,.60,1.1),53.,.860,1.),8.));
  { float s=p.y+brut(p*vec3(.7,1.,.7),.014); r=mini(r,vec2(s*.9,2.)); }
  { vec3 q=p-vec3(2.75,.56,5.6); q.xz=tourne(.42)*q.xz; r=mini(r,vec2(bloc(q,vec3(.92,.54,.56),67.,.945,.48),3.)); } // la première pierre
  { vec3 q=p-vec3(1.12,.05,6.0); float e=bloc(q,vec3(.11,.07,.09),71.,.80,.30); q=p-vec3(.78,.035,5.5); e=min(e,bloc(q,vec3(.07,.05,.07),83.,.80,.25)); q=p-vec3(4.05,.07,6.1); e=min(e,bloc(q,vec3(.14,.09,.11),97.,.80,.35)); r=mini(r,vec2(e,9.)); }
  return r; }
/* aucune veine : un grain fin, et chaque bloc a sa propre teinte */
vec3 matiere(vec3 p, inout vec3 n, float m, out float brillant, out float rug){ brillant=0.; rug=0.;
  float nuage=fbm(p*1.3+m*7.), grain=bruit(p*24.+m*3.);
  n=normalize(n+(vec3(bruit(p*19.),bruit(p*19.+7.),bruit(p*19.+13.))-.5)*(m<1.5?.10*smoothstep(-1.,3.,p.x):m<2.5?.06:.24));
  vec3 c = m<1.5 ? vec3(.80,.72,.70) : m<2.5 ? vec3(.80,.75,.74) : m<3.5 ? vec3(.93,.87,.81) : m<4.5 ? vec3(.80,.70,.62) : m<5.5 ? vec3(.72,.65,.62) : m<6.5 ? vec3(.86,.77,.69) : m<7.5 ? vec3(.77,.69,.64) : m<8.5 ? vec3(.88,.80,.72) : vec3(.82,.74,.68);
  float net=step(2.5,m)*step(m,3.5); return c*mix(.91+.18*nuage,.96+.08*nuage,net)*(.94+.12*grain); } // la pierre taillée : une teinte plus franche
`;

/* ---------- Agence, les fondateurs : la machine, la nuit ----------
   Trois roues dentées de bronze qui s'entraînent, comme dans la machine d'Anticythère. */
L.machine = SALLE + OUTILS + `
const vec3 SOLEIL=normalize(vec3(.46,.62,.64)); const float LARGEUR=.03; const vec3 ECLAT=vec3(1.62,1.22,.80)*FORCE, ECLAT_AIR=vec3(0.);
float BRUME(vec3 p){ return .006; } float brumeur(vec3 q){ return 1.; }
vec3 ciel(vec3 o, vec3 d){
  if(o.z>.30){ float k=dot(d,normalize(vec3(-.42,.40,.82))), h=dot(d,normalize(vec3(.10,.97,.22))); return vec3(.060,.036,.022)+vec3(.86,.52,.21)*smoothstep(.66,.99,k)*.62+vec3(1.10,.72,.34)*smoothstep(.70,.95,h)+vec3(.05,.07,.19)*smoothstep(.2,.9,d.x); } // la lampe, le plafond, le bord froid
  vec3 c=mix(vec3(.050,.066,.175),vec3(.110,.052,.120),smoothstep(-.6,.8,d.x)); float k=max(dot(d,vec3(-.80,.30,.52)),0.); return c*(.9+1.6*max(d.y,0.))+vec3(.42,.10,.24)*k*k*k*k*.55; }
vec3 air(vec3 o, vec3 d, float t){ return vec3(.014,.019,.050); }
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ vec2 e=(p.xy-vec2(-2.7,-1.45))/vec2(1.9,1.10); force*=exp(-dot(e,e)*1.2); return SOLEIL; }
float roue(vec3 p, vec3 c, float R, float n, float rot, float ep, float rayons){ p-=c; float l=length(p.xy); if(l>R+.4) return l-R-.2; float a=atan(p.y,p.x)+rot; float t=abs(fract(a*n/6.2831853)-.5)*2.; float d=(l-R-.052*(t-.5))*.72;
  float jante=R-.17, moyeu=max(R*.20,.13); float sect=6.2831853/rayons, b=mod(a,sect)-sect*.5; float perp=abs(l*sin(b)); float trou=max(max(moyeu-l,l-jante),(.052+.030*(1.-l/R))-perp); if(cos(b)<0.) trou=max(moyeu-l,l-jante); d=max(d,-trou+.0);
  float z=max(d,abs(p.z)-ep)-.004; z=min(z,max(abs(l-R+.085)-.016,abs(p.z)-ep-.014)-.003); z=min(z,max(abs(l-jante-.006)-.010,abs(p.z)-ep-.010)-.003); z=min(z,max(l-moyeu*.62,abs(p.z)-ep-.050)-.006); return min(z,max(l-moyeu*.24,abs(p.z)-ep-.095)-.004); }
vec2 scene(vec3 p){
  vec2 r=vec2(p.z,3.);
  // deux roues de l'autre train, dans l'ombre des premières, et les axes qui les portent
  r=mini(r,vec2(roue(p,vec3(-2.52,-1.10,.150),.80,41.,.15,.030,5.),13.));
  r=mini(r,vec2(roue(p,vec3(-1.34,-1.02,.150),.40,21.,.05,.030,4.),13.));
  { float a=min(baton(p,vec3(-1.775,-1.61,.05),vec3(-1.775,-1.61,.50),.055),baton(p,vec3(-1.92,-.825,.05),vec3(-1.92,-.825,.50),.045)); r=mini(r,vec2(a,10.)); }
  r=mini(r,vec2(roue(p,vec3(-3.50,-1.90,.34),1.25,63.,.42,.040,4.),10.));
  r=mini(r,vec2(roue(p,vec3(-1.775,-1.61,.34),.50,25.,.20,.040,4.),10.));
  r=mini(r,vec2(roue(p,vec3(-1.92,-.825,.34),.29,15.,.10,.036,3.),11.));
  return r; }
vec3 matiere(vec3 p, inout vec3 n, float m, out float brillant, out float rug){ brillant=0.; rug=0.;
  float k=contact(p,n);
  if(m>9.5){ float u=fbm(p*5.2+2.), v=bruit(p*22.), v2=bruit(p*vec3(70.,70.,9.)); float vieux=smoothstep(.56,.88,u+.16*v+.30*(1.-k)+(m>12.5?.06:0.)); brillant=mix(.60,.20,vieux)*mix(.35,1.,k)*(m>12.5?.30:1.); rug=mix(.085,.26,vieux)+.03*v2;
    n=normalize(n+(vec3(bruit(p*31.),bruit(p*31.+7.),bruit(p*31.+13.))-.5)*.10*vieux);
    return mix(vec3(.30,.170,.058),vec3(.135,.098,.062),vieux)*(m>12.5?vec3(1.05,.72,.40):vec3(1.))*(.80+.30*v)*mix(.35,1.,k); } // le creux des dents se ternit : c'est là que la patine se voit
  brillant=.03; rug=.10; return marbre(p*.62+vec3(2.,1.,6.),.35)*vec3(.074,.094,.200)*mix(.5,1.,k); }
`;

/* ---------- Agence, « Trois temps, une exigence » : la même pierre, trois fois ----------
   Brute, à moitié taillée, debout. Le texte est au-dessus, sur le mur nu. */
L.temps = SALLE + OUTILS + `
const vec3 SOLEIL=normalize(vec3(-.84,.44,.32)); const float LARGEUR=.005; const vec3 ECLAT=vec3(3.40,2.50,1.90)*FORCE, ECLAT_AIR=vec3(0.);
float BRUME(vec3 p){ return .003; } float brumeur(vec3 q){ return 1.; }
vec3 ciel(vec3 o, vec3 d){ float g=clamp(.5-.6*d.x,0.,1.); vec3 c=mix(vec3(.82,.92,1.22),vec3(1.22,.97,.98),g); float k=max(dot(d,vec3(-.82,.46,.34)),0.); return c*(.26+.66*k*k*k); }
vec3 air(vec3 o, vec3 d, float t){ return vec3(.86,.84,.92); }
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ float y=p.y-SOLEIL.y/SOLEIL.z*p.z; force*=1.-smoothstep(-.34,-.04,y); return SOLEIL; } // une longue fenêtre basse : le mur du texte reste sans tache
const float Z=2.25;
float fut(vec3 q, float r, float h){ float d=max(cannele(q.xz,mix(r,r*.86,clamp(q.y/h,0.,1.)),20.,.030),max(-q.y,q.y-h)); return d*.9; }
/* al, coin, eclat, casse : dans OUTILS */
vec2 scene(vec3 p){
  vec2 r=vec2(p.z,3.); r=mini(r,vec2(sol(p),2.));
  { float s=boite(vec3(p.x,p.y-.10,p.z),vec3(14.,.10,.040))-.008; r=mini(r,vec2(s,6.)); }
  // le banc de pierre au pied du mur : l'atelier a une épaisseur, et chaque objet son ombre
  { float s=boite(p-vec3(0.,.155,.20),vec3(14.,.155,.24))-.008; s=min(s,boite(p-vec3(0.,.330,.21),vec3(14.,.026,.29))-.008); r=mini(r,vec2(s,6.)); }
  // les outils : un maillet et deux ciseaux près du bloc, un pot d'olivier au bout
  { vec3 q=p-vec3(-2.72,.075,Z+.52); q.xz=tourne(.5)*q.xz; r=mini(r,vec2(max(length(q.xy)-.072,abs(q.z)-.105)-.005,9.)); r=mini(r,vec2(baton(q,vec3(.06,0.,0.),vec3(.52,-.052,0.),.017),9.)); }
  { vec3 q=p-vec3(-2.36,.018,Z+.30); q.xz=tourne(-.25)*q.xz; float a=baton(q,vec3(-.20,0.,0.),vec3(.12,0.,0.),.015); a=min(a,boite(q-vec3(.18,-.004,0.),vec3(.07,.006,.022))-.002); q=p-vec3(-2.40,.018,Z+.14); q.xz=tourne(.05)*q.xz; a=min(a,baton(q,vec3(-.18,0.,0.),vec3(.18,0.,0.),.015)); r=mini(r,vec2(a,10.)); }
  { vec3 q=p-vec3(1.10,.356,.24); float a=boite(q-vec3(0.,.045,0.),vec3(.30,.045,.16))-.004; q.xz=tourne(.12)*q.xz; a=min(a,boite(q-vec3(-.02,.130,0.),vec3(.26,.038,.14))-.004); r=mini(r,vec2(a,7.)); } // deux carreaux de marbre, au repos sur le banc
  { vec3 q=p-vec3(-2.05,.356,.24); r=mini(r,vec2(pot(q,.15,.26),12.)); r=mini(r,vec2(terreau(q,.15,.26),13.)); }
  { vec3 q=p-vec3(4.42,.356,.26); r=mini(r,vec2(pot(q,.19,.30),12.)); r=mini(r,vec2(terreau(q,.19,.30),13.)); }
  { vec3 q=p-vec3(-3.58,.43,Z); q.xz=tourne(.30)*q.xz; r=mini(r,vec2(casse(q,vec3(.52,.42,.43),3.),1.)); }
  { vec3 q=p-vec3(-.82,0.,Z); q.xz=tourne(-.22)*q.xz; float b=casse(q-vec3(0.,.33,0.),vec3(.43,.34,.40),8.); float f=fut(q,.315,1.18); float t=min(b,f); // au sommet, il reste un peu de pierre brute
    t=min(t,casse(q-vec3(.04,1.20,0.),vec3(.32,.12,.31),21.)); r=mini(r,vec2(t,1.)); }
  { vec3 q=p-vec3(2.34,0.,Z); float l=length(q.xz); float d=boite(q-vec3(0.,.055,0.),vec3(.40,.055,.40))-.006; d=min(d,max(l-.30,max(.16-q.y,q.y-.262))); d=min(d,max(l-.26,max(.10-q.y,q.y-.30))); d=min(d,max(l-.21,abs(q.y-1.325)-.03)); /* un noyau : aucun jour entre la base et le fût */ d=min(d,length(vec2(l-.315,q.y-.165))-.055); d=min(d,length(vec2(l-.285,q.y-.255))-.030); d=min(d,fut(q-vec3(0.,.27,0.),.272,1.05));
    d=min(d,length(vec2(l-.236,q.y-1.325))-.016); d=min(d,max(l-mix(.236,.350,smoothstep(1.33,1.44,q.y)),max(1.33-q.y,q.y-1.44))*.75); d=min(d,boite(q-vec3(0.,1.485,0.),vec3(.365,.038,.365))-.006); r=mini(r,vec2(d,1.)); }
  { float e=casse(p-vec3(-1.54,.03,Z+.42),vec3(.07,.035,.055),31.); e=min(e,casse(p-vec3(-.10,.028,Z+.50),vec3(.055,.032,.045),47.)); e=min(e,casse(p-vec3(-.24,.016,Z+.72),vec3(.038,.022,.033),59.)); r=mini(r,vec2(e,1.)); } // les éclats
  return r; }
vec3 matiere(vec3 p, inout vec3 n, float m, out float brillant, out float rug){ brillant=0.; rug=0.;
  float k=contact(p,n);
  if(m>12.5) return vec3(.13,.095,.075)*(.7+.6*bruit(p*60.))*k; if(m>11.5) return cuite(p)*k;
  if(m>9.5){ brillant=.40; rug=.14; return vec3(.60,.40,.17)*k; }
  if(m>8.5){ float f=bruit(p*vec3(6.,50.,50.)); return mix(vec3(.38,.235,.14),vec3(.58,.41,.27),f)*k; }
  if(m>6.5) return marbre(p*2.2+vec3(1.,4.,2.),2.2)*vec3(.86,.83,.86)*k;
  if(m>5.5) return marbre(p*1.1+vec3(0.,3.,0.),.8)*vec3(.985,.95,.93)*k;
  if(m>2.5) return marbre(p*.7+vec3(3.,7.,2.),.18)*vec3(.985,.95,.94)*(.965+.05*bruit(p*28.))*plinthe(p,n);
  if(m>1.5){ float j; vec3 c=dalles(p,vec2(1.55,1.55),1.6,j); brillant=.20*j; rug=.02; return c*vec3(.96,.92,.90)*k; }
  float fini=smoothstep(1.3,1.6,p.x), grain=bruit(p*34.), tache=fbm(p*4.6+2.); // la pierre : brute et grenue à gauche, polie une fois debout
  n=normalize(n+(vec3(bruit(p*70.),bruit(p*70.+7.),bruit(p*70.+13.))-.5)*.34*(1.-fini)+(vec3(grain,bruit(p*34.+5.),bruit(p*34.+11.))-.5)*.10);
  return marbre(p*1.9+vec3(4.,1.,7.),mix(1.9,1.3,fini))*mix(vec3(.80,.685,.60)*(.76+.46*tache)*(.90+.20*grain),vec3(.93,.855,.79),fini)*mix(.62,1.,k); }
`;

/* ---------- Agence, « On a une réponse à chacune » : le cloître ----------
   Un mur nu à gauche ; à droite, une grande arche ouvre sur une galerie où le jour entre six fois, par six arches. */
L.cloitre = SALLE + OUTILS + `
const vec3 SOLEIL=normalize(vec3(-.93,.27,.06)); const float LARGEUR=.012; const vec3 ECLAT=vec3(5.2,2.95,2.05)*FORCE, ECLAT_AIR=vec3(0.);
float BRUME(vec3 p){ return p.z<-.7?.022:.003; } float brumeur(vec3 q){ return 1.; }
const float XA=3.70, RA=1.50, NA=2.28, XD=5.55, TR=2.9, DX=.60; // DX : toute la galerie a glissé vers la droite, le mur nu porte deux colonnes de texte
vec3 ciel(vec3 o, vec3 d){ float g=clamp(.5-.6*d.x,0.,1.); vec3 c=mix(vec3(.90,.84,1.10),vec3(1.26,.95,.96),g); return c*(o.z<-.6&&d.x<0.?1.05:.60); }
vec3 air(vec3 o, vec3 d, float t){ return vec3(1.10,.86,.88); }
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ if(p.z>-.55){ force*=0.; return SOLEIL; } float t=(p.x-1.2-DX)/(-SOLEIL.x); vec3 q=p+SOLEIL*t; float z=q.z+1.9, k=z-TR*clamp(floor(z/TR+.5),-5.,0.); force*=fenetre(vec2(k,q.y-2.35),1.02,4.,0.); return SOLEIL; }
vec2 scene(vec3 p){
  vec2 a=vec2(p.x-XA,p.y-NA); float trou=a.y<0.?abs(a.x)-RA:length(a)-RA; vec2 r=vec2(max(abs(p.z+.30)-.30,-trou),3.);
  { float m=max(abs(trou-.10)-.055,abs(p.z)-.050)-.012; m=min(m,max(abs(trou-.19)-.022,abs(p.z)-.078)-.012); vec3 k=vec3(abs(a.x)-RA-.10,a.y,p.z); m=max(m,-(max(abs(k.y+.02)-.07,k.z-.2))); m=min(m,boite(k-vec3(0.,-.02,0.),vec3(.17,.050,.100))-.012); m=min(m,boite(k-vec3(0.,-NA+.17,0.),vec3(.16,.17,.085))-.010); r=mini(r,vec2(m,6.)); }
  r=mini(r,vec2(sol(p),2.));
  { float s=boite(vec3(p.x,p.y-.13,p.z),vec3(14.,.13,.040))-.008; s=max(s,-(abs(a.x)-RA-.22)*-1.<0.?s:s); if(abs(a.x)>RA+.22) r=mini(r,vec2(s,6.)); else r.x=min(r.x,max(RA+.0-abs(a.x),.02)+.3); }
  if(p.z<-.3){ float w=XD-p.x; float zz=p.z+.45, k=zz-TR*clamp(floor(zz/TR+.5),-6.,0.); float s=w; s=min(s,pilastre(vec3(k,p.y,w),.20,.11)); s=min(s,boite(vec3(k,p.y-.17,w),vec3(.27,.17,.19))-.012); s=min(s,boite(vec3(k,p.y-3.42,w),vec3(.28,.07,.20))-.012); s=min(s,boite(vec3(0.,p.y-3.62,w),vec3(1.,.09,.16))-.012);
    float v=1e3; { vec2 q=vec2(p.x-3.05-DX,p.y-3.70); v=q.y>-.2?2.02-length(q):1e3; float arc=max(1.86-length(q),abs(k)-.24); if(q.y>-.2) v=min(v,arc); } // la voûte et ses arcs
    v=max(v,1.02+DX-p.x); s=min(s,v*.9); { float f=p.z+18.3; vec2 q=vec2(p.x-3.05-DX,p.y-2.1); float t2=q.y<0.?abs(q.x)-.86:length(q)-.86; s=min(s,max(f,-max(t2,-f-.35))); } r=mini(r,vec2(s,1.)); }
  // une jarre au pied de l'arche, un banc de pierre et ses livres, des pots le long de la galerie
  { vec3 q=p-vec3(XA-RA+.52,0.,.34); float l=length(q.xz), y=q.y; if(l>.6) r=mini(r,vec2(l-.45,12.)); else { float R=y<.62?.13+.155*sin(clamp((y+.06)/.86,0.,1.)*3.14159):.10; float d=max(l-R,max(-y,y-.62))*.7; d=min(d,max(l-mix(.135,.088,smoothstep(.60,.72,y)),abs(y-.70)-.10)*.8); d=min(d,length(vec2(l-.112,y-.80))-.022); d=min(d,length(vec2(l-.13,y-.02))-.020);
      vec3 k=vec3(abs(q.x)-.165,y-.64,q.z); d=min(d,length(vec2(length(k.xy)-.080,k.z))-.016); d=max(d,-max(l-.075,.5-y)); r=mini(r,vec2(d,12.)); } }
  if(p.z<-.4){ float zz=p.z+1.62, k=zz-TR*clamp(floor(zz/TR+.5),-4.,0.); vec3 q=vec3(p.x-XD+.42,p.y,k); r=mini(r,vec2(pot(q,.22,.40),11.)); r=mini(r,vec2(terreau(q,.22,.40),13.)); }
  return r; }
vec3 matiere(vec3 p, inout vec3 n, float m, out float brillant, out float rug){ brillant=0.; rug=0.; float k=contact(p,n);
  if(m>12.5) return vec3(.13,.095,.075)*k; if(m>11.5){ brillant=.03; rug=.2; return cuite(p*.8)*vec3(1.10,1.,.95)*k*(abs(p.y-.42)<.012||abs(p.y-.36)<.005?.62:1.); } if(m>10.5) return cuite(p)*k;
  if(m>5.5) return marbre(p*1.1+vec3(0.,3.,0.),.8)*vec3(1.02,.955,.93)*k;
  if(m>2.5) return marbre(p*.7+vec3(3.,7.,2.),.18+.7*smoothstep(1.6,3.2,p.x))*vec3(1.01,.945,.93)*(.965+.05*bruit(p*28.))*plinthe(p,n);
  if(m>1.5){ float j; vec3 c=dalles(p-vec3(XA,0.,0.),vec2(1.0,1.45),1.5,j); brillant=.26*j; rug=.02; return c*vec3(.97,.90,.87)*k; }
  return marbre(p*.9,.8)*vec3(.99,.91,.88)*k; }
`;

/* ---------- Agence, « Trois valeurs non négociables » : le fil à plomb, sous l'oculus ----------
   Une rotonde de nuit. Un seul rai de lumière tombe par l'ouverture ronde du dôme sur un fil à plomb : la verticale ne se discute pas. */
L.plomb = SALLE + `
const vec3 SOLEIL=normalize(vec3(.04,.92,.35)); const float LARGEUR=.012; const vec3 ECLAT=vec3(5.8,4.2,3.6)*FORCE, ECLAT_AIR=vec3(0.), RAI=vec3(2.6,1.95,2.15)*FORCE;
float BRUME(vec3 p){ return .030; } float brumeur(vec3 q){ return .65+.7*bruit(q*vec3(.9,.5,.9)+3.); }
const vec3 F=vec3(-.68,0.,2.2); const float PLAF=6.;
vec3 ciel(vec3 o, vec3 d){ return mix(vec3(.052,.066,.175),vec3(.125,.070,.150),.5+.5*d.x)*(1.0+1.2*max(d.y,0.)); }
/* le rai : la poussière éclairée, additionnée le long du regard. Aucun tirage au sort, donc aucun grain */
vec3 air(vec3 o, vec3 d, float t){ const int N=110; float pas=t/float(N), depart=fract(sin(dot(d.xy,vec2(1271.1,3117.7)))*43758.5453), somme=0.;
  for(int i=0;i<N;i++){ float s=(float(i)+depart)*pas; vec3 q=o+d*s; vec2 h=q.xz-(F.xz+SOLEIL.xz/SOLEIL.y*q.y); float dans=(1.-smoothstep(.16,.44,length(h)))*step(q.y,PLAF); if(dans>0.) somme+=dans*brumeur(q)*exp(-s*.030); }
  return vec3(.016,.022,.062)+RAI*somme*pas*.030/max(1.-exp(-t*.030),.01); }
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ return SOLEIL; }
float colonnette(vec3 q, float R){ float l=length(q.xz); if(l>R+.45) return l-R-.3; float d=max(cannele(q.xz,mix(R,R*.86,clamp(q.y/4.,0.,1.)),20.,.022),abs(q.y-2.2)-2.05); d=min(d,boite(q-vec3(0.,.05,0.),vec3(R+.09,.05,R+.09))-.006); d=min(d,length(vec2(l-R-.02,q.y-.15))-.05); return d*.9; }
float goutte(vec3 q){ float l=length(q.xz); float y=q.y; float R=y<0.?.118*pow(clamp(1.+y/.34,0.,1.),.72):.118*sqrt(max(1.-y*y/.0225,0.)); float d=(l-R)*.62; d=max(d,max(-y-.345,y-.15)); d=min(d,max(l-.034,abs(y-.155)-.030)-.004); d=min(d,max(l-.052,abs(y-.128)-.008)-.004); return min(d,max(l-.105,abs(y-.035)-.006)-.010); }
vec2 scene(vec3 p){
  vec2 r=vec2(p.y,2.); vec3 q=p-F; float l=length(q.xz);
  { float c=length(p.xz-vec2(-.86,.2)); r=mini(r,vec2(p.z>3.4?max((6.4-c)*.9,.4):(6.4-c)*.9,3.)); if(p.z<3.4) r=mini(r,vec2(max(6.32-c,p.y-.30)-.012,3.)); }
  { vec3 o=q+SOLEIL*0.; vec2 h=p.xz-(F.xz+SOLEIL.xz/SOLEIL.y*PLAF); float t=max(abs(p.y-PLAF)-.12,.35-length(h)); r=mini(r,vec2(t,3.)); } // le dôme n'est jamais vu : il ne fait que percer la lumière
  { float m=max(abs(l-.98)-.13,abs(p.y-.045)-.045)-.014; m=min(m,length(vec2(l-.98,p.y-.10))-.035); r=mini(r,vec2(m,6.)); if(l<.86) r=mini(r,vec2(max(p.y-.055,l-.90),7.)); } // la margelle ronde et son eau
  { vec3 k=q-vec3(0.,.70,0.); r=mini(r,vec2(goutte(k),10.)); r=mini(r,vec2(max(l-.0095,.86-p.y),11.)); }
  r=mini(r,vec2(colonnette(vec3(abs(p.x)-2.99,p.y,p.z-2.0),.19),8.)); // deux colonnes aux bords
  r=mini(r,vec2(colonnette(vec3(abs(p.x+1.36)-.80,p.y,p.z+4.2),.20),8.)); // deux au fond, de part et d'autre du fil
  return r; }
vec3 matiere(vec3 p, inout vec3 n, float m, out float brillant, out float rug){ brillant=0.; rug=0.; const vec3 NUITE=vec3(.115,.135,.262);
  if(m>10.5) return vec3(.80,.66,.46);
  if(m>7.5&&m<8.5){ brillant=.06; rug=.10; return marbre(p*1.3+vec3(3.,1.,2.),.7)*vec3(.62,.54,.78); }
  if(m>9.5){ brillant=.46; rug=.07; return vec3(.80,.53,.20); }
  if(m>6.5){ brillant=.30; vec2 q=p.xz-F.xz; float l=length(q); float o=.05*sin(l*46.)*exp(-l*4.2); n=normalize(vec3(q.x/max(l,.01)*o,1.,q.y/max(l,.01)*o)); return vec3(.030,.042,.11); }
  if(m>5.5) return marbre(p*1.2,.9)*mix(NUITE*1.7,vec3(.42,.40,.48),step(length(p.xz-F.xz),1.3));
  if(m>1.5&&m<2.5){ float j; vec3 c=dalles(p,vec2(1.2,1.2),1.6,j); brillant=.24*j; rug=.02; return c*NUITE*1.05; }
  return marbre(p*.8+vec3(2.,1.,6.),1.)*NUITE; }
`;

/* ---------- Agence, « Trois valeurs non négociables » : le portique du musée, la nuit (retours 8, A3) ----------
   Quatre colonnes, trois travées de même largeur : une valeur par travée, écrite sur le mur nu, et sous elle ce qui la dit.
   I. deux tables gravées, dressées face à nous : tout est écrit. II. trois volumes purs. III. une lampe à huile qui reste allumée.
   1 vw de la page = .096 : les colonnes tombent aux mêmes places que les colonnes de texte (equipe.css, .eq-valeurs). */
L.portique = SALLE + OUTILS + `
#define FLAMME vec3(4.6,2.3,.75)
const vec3 SOLEIL=normalize(vec3(-.62,.42,.66)); const float LARGEUR=.03; const vec3 ECLAT=vec3(1.)*FORCE, ECLAT_AIR=vec3(0.);
const float W=2.726, YE=2.02, ZO=.62; const vec3 FEU=vec3(W+.325,.425,ZO);
float BRUME(vec3 p){ return .006; } float brumeur(vec3 q){ return 1.; }
vec3 ciel(vec3 o, vec3 d){ return mix(vec3(.050,.064,.175),vec3(.120,.070,.155),.5+.5*d.x)*(1.0+1.5*max(d.y,0.)); }
vec3 air(vec3 o, vec3 d, float t){ return vec3(.016,.022,.062); }
/* trois lumières, tirées au sort : la nuit bleue de côté, le projecteur de la travée, et la flamme pour la troisième */
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ float u=rnd(), b=clamp(floor(p.x/W+.5),-1.,1.); bool feu=b>.5;
  if(u<.34){ force=vec3(.115,.130,.265)/.34; return SOLEIL; }
  if(feu&&u<.62){ vec3 v=FEU+vec3(0.,.05,0.)-p; float r2=dot(v,v); portee=sqrt(r2)-.07; force=vec3(.34,.165,.055)/(r2+.05)/.28; return v/sqrt(r2); }
  float pr=feu?.38:.66; vec3 L=vec3(b*W+.35,2.95,3.1), v=L-p, axe=normalize(L-vec3(b*W,.30,ZO)); float r=length(v); v/=r; portee=r; float c=dot(v,axe);
  force=vec3(1.75,1.30,1.02)*(feu?.50:1.)*smoothstep(.972,.996,c)/pr; return v; }
vec2 scene(vec3 p){
  vec2 r=vec2(p.z,3.); r=mini(r,vec2(p.y,2.));
  { float x=p.x-W*(clamp(floor(p.x/W),-2.,1.)+.5); r=mini(r,vec2(colonne(vec3(x,p.y,p.z-.34),.128,YE),6.)); }
  { float s=boite(p-vec3(0.,YE+.100,.20),vec3(14.,.100,.29))-.005; s=min(s,boite(p-vec3(0.,YE+.105,.50),vec3(14.,.012,.012))-.004); s=min(s,boite(p-vec3(0.,YE+.222,.25),vec3(14.,.022,.39))-.008); r=mini(r,vec2(s,6.)); } // l'entablement
  r=mini(r,vec2(boite(p-vec3(0.,.065,0.),vec3(14.,.065,.045))-.008,6.));
  float b=clamp(floor(p.x/W+.5),-1.,1.); vec3 q=p-vec3(b*W,0.,ZO); { float g=boite(q-vec3(0.,.35,0.),vec3(.62,.36,.34)); if(g>.25) return mini(r,vec2(g-.1,7.)); }
  r=mini(r,vec2(min(boite(q-vec3(0.,.050,0.),vec3(.58,.050,.30))-.006,boite(q-vec3(0.,.112,0.),vec3(.54,.012,.27))-.004),7.));
  q.y-=.128;
  if(b<-.5){ vec3 k=vec3(abs(q.x)-.012,q.y,q.z+.03); k.xz=tourne(.30)*k.xz; k.yz=tourne(.10)*k.yz; float d=boite(k-vec3(.215,.265,0.),vec3(.200,.262,.020))-.005; d=max(d,-(max(max(abs(k.x-.215)-.168,abs(k.y-.265)-.228),.018-k.z))); r=mini(r,vec2(d*.9,1.)); }
  else if(b<.5){ vec3 k=q-vec3(-.20,.140,-.02); k.xz=tourne(.42)*k.xz; float d=boite(k,vec3(.138))-.003; d=min(d,length(q-vec3(-.20,.283+.125,-.02))-.125); d=min(d,max(length(q.xz-vec2(.13,-.06))-.092,abs(q.y-.21)-.21)-.003); { vec3 e=q-vec3(.335,0.,.09); float l=length(e.xz); d=min(d,max(dot(vec2(l,e.y-.27),normalize(vec2(.27,.125))),-e.y)*.95); } r=mini(r,vec2(d,1.)); }
  else { vec3 e=q-vec3(0.,.195,0.); float d=ovale(e,vec3(.215,.078,.135)); d=min(d,max(length(e.xz-vec2(-.02,0.))-.062,abs(e.y-.070)-.014)-.006); d=doux2(d,baton(e,vec3(.12,0.,0.),vec3(.315,.055,0.),.030),.05); d=max(d,-max(length(e.xz-vec2(.318,0.))-.017,-e.y+.03)); d=min(d,length(vec2(length(e.xy-vec2(-.245,.03))-.070,e.z))-.013); // l'anse
    d=min(d,max(length(e.xz)-mix(.030,.12,smoothstep(-.10,-.19,e.y)),max(-e.y-.195,e.y+.05))*.7); r=mini(r,vec2(d*.8,10.)); vec3 f=p-FEU-vec3(0.,.050,0.); float h=clamp(f.y/.075,-1.,1.); r=mini(r,vec2((length(f.xz)-.021*(1.-h)*sqrt(max(1.-h*h*.6,0.))-.001)*.5+max(abs(f.y)-.075,0.),40.)); }
  return r; }
vec3 matiere(vec3 p, inout vec3 n, float m, out float brillant, out float rug){ brillant=0.; rug=0.; float k=contact(p,n); const vec3 NUITE=vec3(.115,.135,.262);
  if(m>9.5){ float v=fbm(p*9.+2.); brillant=mix(.52,.30,smoothstep(.4,.7,v)); rug=.10; return mix(vec3(.62,.39,.14),vec3(.30,.22,.13),smoothstep(.45,.75,v))*k; }
  if(m>6.5) return marbre(p*1.6+vec3(3.,1.,5.),1.2)*vec3(.50,.47,.58)*k;
  if(m>5.5){ n=normalize(n+(vec3(bruit(p*40.),bruit(p*40.+7.),bruit(p*40.+13.))-.5)*.06); return marbre(p*1.4+vec3(3.,1.,2.),1.)*vec3(.54,.49,.60)*k; }
  if(m>2.5){ brillant=.025; rug=.12; return marbre(p*.62+vec3(2.,1.,6.),.35)*vec3(.105,.120,.215)*plinthe(p,n); }
  if(m>1.5){ float j; vec3 c=dalles(p+vec3(W*.25,0.,0.),vec2(W*.5,1.1),1.6,j); brillant=.26*j; rug=.03; return c*NUITE*1.15*k; }
  vec3 c=marbre(p*2.4+vec3(4.,1.,7.),.7)*vec3(.96,.90,.86)*k;
  if(p.x<-1.4){ vec3 q=p-vec3(-W,.128,ZO); float s=q.x<0.?-1.:1.; vec3 e=vec3(abs(q.x)-.012,q.y,q.z+.03); e.xz=tourne(.30)*e.xz; e.yz=tourne(.10)*e.yz; vec2 w=e.xy-vec2(.215,.265);
    if(abs(w.x)<.160&&abs(w.y)<.222&&e.z>.0){ float y=w.y/.044, i=floor(y); float f=abs(fract(y)-.5)*.044, bout=(i==4.?.02:.135-.075*al(i+s*7.)); float mot=smoothstep(.10,.22,bruit(vec3(w.x*46.+i*9.,i*3.,s*5.))); float t=(1.-smoothstep(.0050,.0072,f))*step(-.140,w.x)*step(w.x,bout)*mot; c=mix(c,vec3(.34,.20,.07)*k,t*.92); } } // les lignes gravées, dorées
  return c; }
`;

/* ---------- Agence, l'hébergement : l'orangerie ----------
   Un mur vert sauge très pâle ; à droite, une haute baie, un rideau que l'air soulève, un jeune olivier dans son pot. */
L.orangerie = SALLE + OUTILS + `
const vec3 SOLEIL=normalize(vec3(-.70,.48,.53)); const float LARGEUR=.014; const vec3 ECLAT=vec3(2.05,1.86,1.34)*FORCE, ECLAT_AIR=vec3(0.);
float BRUME(vec3 p){ return p.z<-.5?.05:.004; } float brumeur(vec3 q){ return 1.; }
const float XB=2.42, RB=1.05, NB=2.10, YB=.60, TR=3.44;
vec3 ciel(vec3 o, vec3 d){ if(o.z<-.2||d.z<0.) return vec3(1.30,1.42,1.24)*1.25; float g=clamp(.5-.6*d.x,0.,1.); vec3 c=mix(vec3(.88,1.00,.98),vec3(1.06,1.04,.94),g); float k=max(dot(d,vec3(-.70,.42,.58)),0.); return c*(.28+.80*k*k*k); }
vec3 air(vec3 o, vec3 d, float t){ return vec3(1.20,1.30,1.12); }
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ vec2 q=p.xy-SOLEIL.xy/SOLEIL.z*p.z, w=q-vec2(4.2,1.55); w.x+=w.y*.20; force*=p.z>.8&&p.y>.3?1.:fenetre(w,1.75,3.,.028); return SOLEIL; }
float voile(vec3 p){ float y=TR-p.y, h=clamp(y/3.36,0.,1.), k=h*h*sqrt(h); vec3 q=p-vec3(XB-RB-.30,0.,.17); float souffle=.55*k; float l=.40+.34*k-.05*sin(h*3.14159), u=(q.x-souffle*.62)/l; float a=u*24.+1.7*sin(u*4.+h*1.4)+.9*sin(h*2.6); float z=q.z-souffle*.62-(.040+.030*k)*(sin(a)+.28*sin(a*2.+1.)); return max(max((abs(z)-.005)*.30,(abs(u-.5)-.5)*l*.7),max(-y,y-3.36)); }
vec2 scene(vec3 p){
  vec2 a=vec2(p.x-XB,p.y-NB); float trou=max(a.y<0.?abs(a.x)-RB:length(a)-RB,YB-p.y); vec2 r=vec2(max(abs(p.z+.30)-.30,-trou),3.);
  { float m=max(abs(trou-.085)-.050,abs(p.z)-.045)-.012; m=min(m,max(abs(trou-.155)-.018,abs(p.z)-.066)-.010); m=min(m,boite(vec3(a.x,p.y-YB+.045,p.z-.03),vec3(RB+.26,.045,.17))-.012); r=mini(r,vec2(m,6.)); }
  { float b=min(abs(a.x)-.016,abs(a.y)-.016); b=min(b,abs(p.y-YB-.86)-.012); b=max(max(b,trou),abs(p.z+.20)-.022); r=mini(r,vec2(b,6.)); } // la menuiserie de la baie
  { vec3 k=vec3(p.x-XB,p.y-TR-.012,p.z-.17); float s=max(length(k.yz)-.014,abs(k.x)-RB-.42); s=min(s,length(vec3(abs(k.x)-RB-.44,k.yz))-.030); r=mini(r,vec2(s,10.)); } // la tringle
  r=mini(r,vec2(sol(p),2.)); { float s=boite(vec3(p.x,p.y-.13,p.z),vec3(14.,.13,.040))-.008; r=mini(r,vec2(s,6.)); }
  // une longue banquette de pierre sous la baie ; dessus l'olivier dans son pot, deux pots de terre, l'arrosoir de cuivre
  { float s=boite(p-vec3(3.62,.185,.42),vec3(1.50,.185,.30))-.010; s=min(s,boite(p-vec3(3.62,.392,.42),vec3(1.56,.030,.37))-.010); r=mini(r,vec2(s,7.)); }
  { vec3 q=p-vec3(2.98,.43,.42); r=mini(r,vec2(pot(q,.225,.38),12.)); r=mini(r,vec2(terreau(q,.225,.38),13.)); }
  { vec3 q=p-vec3(3.62,.43,.52); r=mini(r,vec2(pot(q,.135,.21),11.)); r=mini(r,vec2(terreau(q,.135,.21),13.)); q=p-vec3(3.95,.43,.34); r=mini(r,vec2(pot(q,.17,.29),11.)); r=mini(r,vec2(terreau(q,.17,.29),13.)); }
  { vec3 q=p-vec3(2.38,.43,.50); float l=length(q.xz), y=q.y; float a=max(l-mix(.115,.098,clamp(y/.20,0.,1.)),max(-y,y-.20))-.004; a=max(a,-max(l-.080,.02-y)); a=min(a,baton(q,vec3(-.09,.04,0.),vec3(-.29,.225,0.),.017)); a=min(a,max(length(q-vec3(-.305,.24,0.))-.042,-(q.y-.215))); vec3 k=q-vec3(.10,.15,0.); a=min(a,length(vec2(length(k.xy)-.098,k.z))-.010); r=mini(r,vec2(a*.85,10.)); }
#ifdef VOILE
  r=mini(r,vec2(voile(p),8.));
#endif
  return r; }
vec3 matiere(vec3 p, inout vec3 n, float m, out float brillant, out float rug){ brillant=0.; rug=0.; const vec3 SAUGE=vec3(.90,.945,.855); float k=contact(p,n);
  if(m>12.5) return vec3(.13,.10,.075)*(.7+.6*bruit(p*60.))*k; if(m>11.5) return marbre(p*2.,.9)*vec3(.99,.95,.88)*k; if(m>10.5) return cuite(p)*k;
  if(m>9.5){ brillant=.42; rug=.13; return vec3(.66,.40,.22)*k; }
  if(m>7.5) return vec3(.90,.91,.87)*mix(.6,1.,k);
  if(m>6.5) return marbre(p*1.3+vec3(5.,1.,2.),1.2)*vec3(.94,.95,.89)*k;
  if(m>5.5) return marbre(p*1.1+vec3(0.,3.,0.),.8)*vec3(.97,.985,.93)*k;
  if(m>2.5) return marbre(p*.7+vec3(3.,7.,2.),.16)*SAUGE*vec3(.95,.985,.925)*(.965+.05*bruit(p*28.))*plinthe(p,n);
  if(m>1.5){ float j; vec3 c=dalles(p,vec2(1.30,1.30),1.4,j); brillant=.18*j; rug=.02; return c*SAUGE*k; }
  return marbre(p,.5)*SAUGE*k; }
`;

/* les objets des décors de Méthode, de Contact et de Démarrer (27/12/2026) */
const CHOSES = `
float cuir(vec3 p){ return .5*bruit(p*90.)+.5*bruit(p*37.+3.); }
/* un livre à plat, le dos vers -x : la couverture (id), et les pages un peu en retrait (17) */
vec2 livre(vec3 q, vec3 b, float id){ float c=min(boite(q-vec3(0.,b.y-.006,0.),vec3(b.x,.005,b.z)),boite(q+vec3(0.,b.y-.006,0.),vec3(b.x,.005,b.z))); c=min(c,boite(q+vec3(b.x-.004,0.,0.),vec3(.007,b.y,b.z)))-.002; float g=boite(q,vec3(b.x-.012,b.y-.010,b.z-.012)); return mini(vec2(c,id),vec2(g,17.)); }
/* un plan roulé, creux, de a vers b */
float plan(vec3 p, vec3 a, vec3 b, float r){ vec3 q=p-a, d=b-a; float L=length(d); d/=L; float h=dot(q,d), l=length(q-d*h); return max(max(abs(l-r)-.0035,abs(h-L*.5)-L*.5),-1.)*.8; }
/* une jarre à anses : K sa hauteur */
float galbe(vec2 q, vec2 r){ float a=length(q/r), b=length(q/(r*r)); return a*(a-1.)/max(b,1e-4); }
float jarre(vec3 q, float K, float god){ vec3 s=q/K; float ls=length(s.xz), a=atan(s.z,s.x); if(ls>.62||s.y>1.5||s.y<-.4) return (length(max(vec3(ls-.40,s.y-1.18,-s.y),0.))+.02)*K;
  float d=galbe(vec2(ls,s.y-.60),vec2(.262,.37))+god*.0065*(1.-abs(sin(a*14.)))*smoothstep(.30,.42,s.y)*smoothstep(.86,.74,s.y); d=doux2(d,max(ls-.070-.060*smoothstep(.98,1.12,s.y),abs(s.y-.99)-.13),.075); d=doux2(d,max(ls-.050,abs(s.y-.19)-.11),.09);
  d=max(d,-max(ls-.092,1.02-s.y)); d=min(d,max(ls-.130,abs(s.y-.060)-.026)-.006); d=min(d,max(ls-.160,abs(s.y-.020)-.018)-.004); d=min(d,length(vec2(ls-.128,s.y-1.12))-.022); d=min(d,length(vec2(ls-.086,s.y-1.0))-.012); d=min(d,length(vec2(ls-.150,s.y-.900))-.008);
  vec3 h=vec3(abs(s.x)-.185,s.y-.930,s.z); float an=length(vec2(length(h.xy*vec2(1.,.62))-.120,h.z))-.021; an=max(an,-h.x-.075); d=doux2(d,an*.75,.022); return d*K*.72; }
/* un maillet couché et un ciseau */
float maillet(vec3 q){ return min(max(length(q.xy)-.066,abs(q.z)-.100)-.005,baton(q,vec3(.05,0.,0.),vec3(.46,-.046,0.),.016)); }
/* les matières communes ; ok : cette matière en faisait partie */
vec3 communs(vec3 p, inout vec3 n, float m, float k, inout float brillant, inout float rug, out bool ok){ ok=true;
  if(m>18.5){ brillant=.05; rug=.35; return vec3(.62,.10,.24)*(.86+.24*bruit(p*60.))*k; } // le ruban, la cire
  if(m>17.5){ float s=bruit(p*160.); return mix(vec3(.80,.58,.40),vec3(.95,.78,.58),s)*k; } // le sable
  if(m>16.5){ float f=bruit(p*vec3(9.,420.,9.)); return vec3(.90,.84,.73)*(.80+.26*f)*k; } // la tranche des pages
  if(m>15.5){ brillant=.03; rug=.25; return vec3(.130,.165,.330)*(.80+.40*cuir(p))*k; }
  if(m>14.5){ brillant=.03; rug=.25; return vec3(.50,.150,.235)*(.80+.40*cuir(p))*k; }
  if(m>13.5) return vec3(.90,.84,.74)*(.95+.08*bruit(p*22.))*k;
  if(m>12.5) return vec3(.13,.095,.075)*(.7+.6*bruit(p*60.))*k;
  if(m>11.5) return cuite(p)*k;
  if(m>10.5||(m>8.5&&m<9.5)){ vec3 g=m>10.5?p.yxz:p; float v=fbm(g*vec3(1.1,9.,9.)+vec3(0.,3.,1.)), f=bruit(g*vec3(3.,60.,60.)); brillant=.03; rug=.22; return mix(vec3(.27,.155,.085),vec3(.52,.350,.215),smoothstep(.30,.68,v))*(.84+.22*f)*k; } // le bois : 9 couché, 11 debout
  if(m>9.5){ brillant=.30; rug=.07; return vec3(.40,.205,.040)*(.90+.2*bruit(p*30.))*k; } // le laiton
  if(m>7.5){ n=normalize(n+(vec3(bruit(p*70.),bruit(p*70.+7.),bruit(p*70.+13.))-.5)*.28); return vec3(.86,.79,.74)*(.80+.34*fbm(p*4.6+2.))*(.90+.18*bruit(p*34.))*k; } // la pierre brute
  ok=false; return vec3(1.); }
/* la plinthe basse, la même dans toutes ces pièces */
float bas(vec3 p){ return min(boite(vec3(p.x,p.y-.075,p.z),vec3(14.,.075,.040))-.006,boite(vec3(p.x,p.y-.158,p.z),vec3(14.,.012,.050))-.008); }
vec3 mur(vec3 p, inout vec3 n, vec3 teinte){ n=normalize(n+(vec3(bruit(p*11.),bruit(p*11.+7.),0.)-.5)*.030); return marbre(p*.7+vec3(3.,7.,2.),.10+.5*smoothstep(1.6,4.,p.x))*teinte*(.965+.05*bruit(p*28.))*plinthe(p,n); }
`;

/* ---------- Contact et Démarrer un projet : la loggia, le matin ----------
   Un mur clair au centre (le formulaire). D'un côté, une arche et sa balustrade ; de l'autre, une plante (Contact) ou la pierre
   qui attend sur sa sellette (Démarrer un projet : SENS -1. et PIERRE). */
L.loggia = SALLE + OUTILS + CHOSES + `
#ifndef SENS
#define SENS 1.
#endif
const vec3 SOLEIL=normalize(vec3(-.66,.50,.56)); const float LARGEUR=.013; const vec3 ECLAT=vec3(1.70,1.26,1.04)*FORCE, ECLAT_AIR=vec3(0.);
float BRUME(vec3 p){ return p.z<-.7?.045:.004; } float brumeur(vec3 q){ return 1.; }
const float XL=-3.90, RL=.82, NL=1.90; // l'arche et la tache de fenêtre restent hors du titre (21 à 79 % de la largeur)
vec3 ciel(vec3 o, vec3 d){ if(d.z<0.) return mix(vec3(2.10,1.62,1.52),vec3(1.62,1.58,1.80),smoothstep(-.05,.30,d.y))*1.25; float g=clamp(.5-.6*d.x,0.,1.); vec3 c=mix(vec3(.84,.92,1.20),vec3(1.16,.96,1.00),g); float k=max(dot(d,vec3(-.68,.44,.58)),0.); return c*(.40+.95*k*k*k); }
vec3 air(vec3 o, vec3 d, float t){ return vec3(1.18,1.02,1.08); }
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ vec2 q=p.xy-SOLEIL.xy/SOLEIL.z*p.z, w=q-vec2(TACHE_X,1.66); w.x+=w.y*.20; force*=fenetre(w,.86,3.2,.022); return SOLEIL; }
float balustre(vec3 q){ float l=length(q.xz), y=q.y; float R=.030+.042*exp(-pow((y-.22)/.10,2.))+.016*exp(-pow((y-.47)/.05,2.)); return max(l-R,max(-y,y-.60))*.75; }
vec2 scene(vec3 p){
  vec3 o=p; p.x*=SENS; vec2 a=vec2(p.x-XL,p.y-NL); float trou=a.y<0.?abs(a.x)-RL:length(a)-RL; vec2 r=vec2(max(abs(p.z+.32)-.32,-trou),3.);
  { float m=max(abs(trou-.090)-.052,abs(p.z)-.050)-.012; m=min(m,max(abs(trou-.170)-.020,abs(p.z)-.074)-.012); vec3 k=vec3(abs(a.x)-RL-.10,a.y,p.z); m=min(m,boite(k-vec3(-.02,-.02,0.),vec3(.17,.048,.105))-.012); m=min(m,boite(k-vec3(0.,-NL+.17,0.),vec3(.15,.17,.080))-.010); r=mini(r,vec2(m,6.)); }
  { vec3 q=vec3(p.x-XL,p.y,p.z+.42); float x=q.x-.235*clamp(floor(q.x/.235+.5),-3.,3.); float b=balustre(vec3(x,q.y-.16,q.z)); b=min(b,boite(q-vec3(0.,.08,0.),vec3(RL+.05,.08,.11))-.008); b=min(b,boite(q-vec3(0.,.80,0.),vec3(RL+.05,.045,.12))-.012); r=mini(r,vec2(b,6.)); }
  r=mini(r,vec2(sol(p),2.)); if(abs(a.x)>RL+.24){ float s=boite(vec3(p.x,p.y-.13,p.z),vec3(14.,.13,.040))-.008; s=min(s,boite(vec3(p.x,p.y-.275,p.z),vec3(14.,.016,.052))-.010); r=mini(r,vec2(s,6.)); } else r.x=min(r.x,.25);
#ifdef PIERRE
  { vec3 q=p-vec3(3.28,0.,.95); float s=boite(q-vec3(0.,.05,0.),vec3(.36,.05,.36))-.008; s=min(s,boite(q-vec3(0.,.46,0.),vec3(.27,.38,.27))-.008); s=min(s,boite(q-vec3(0.,.885,0.),vec3(.35,.035,.35))-.010); r=mini(r,vec2(s,1.)); // la sellette, puis la pierre qui attend
    vec3 b=q-vec3(0.,1.24,0.); b.xz=tourne(.38)*b.xz; float e=boite(b,vec3(.27,.30,.25)); if(e<.2) e+=brut(b*2.+3.,.045); r=mini(r,vec2(e*.50,21.)); }
  { vec3 c=p-vec3(2.58,0.,.62); r=mini(r,vec2(pot(c,.165,.36),12.)); float u=plan(c,vec3(-.05,.10,.02),vec3(-.13,.70,.05),.030); u=min(u,plan(c,vec3(.06,.10,.01),vec3(.12,.80,.02),.033)); u=min(u,plan(c,vec3(.0,.10,-.05),vec3(.02,.66,-.10),.028)); r=mini(r,vec2(u,14.)); } // les plans, dans leur pot
  { float e=casse(p-vec3(2.92,.045,1.52),vec3(.085,.050,.070),31.); e=min(e,casse(p-vec3(3.76,.032,1.52),vec3(.055,.036,.050),47.)); r=mini(r,vec2(e,8.)); } // deux éclats au pied
#else
  { vec3 q=p-vec3(3.30,0.,1.0); float l=length(q.xz), y=q.y; float R=.115+.205*pow(sin(clamp((y+.02)/.98,0.,1.)*3.14159),.75)*(1.-.25*y); R=mix(R,.105,smoothstep(.80,.92,y)); float d=max(l-R,max(-y,y-1.06))*.62; d=max(d,-max(l-.085,.86-y)); d=min(d,length(vec2(l-.135,y-1.06))-.028); d=min(d,max(l-.20,abs(y-.03)-.03)-.008); // l'amphore, ses anses
    vec2 k=vec2(abs(q.x)-.17,y-.90); float an=length(vec2(length(k*vec2(1.,.72))-.105,q.z))-.020; d=min(d,max(an,.10-abs(q.x))*.8); r=mini(r,vec2(d,20.)); }
  r=mini(r,vec2(pot(p-vec3(3.78,0.,.72),.165,.32),12.)); r=mini(r,vec2(pot(p-vec3(2.74,0.,1.28),.125,.22),12.)); // deux pots de terre cuite
#endif
  r=mini(r,vec2(jarre(p-vec3(-2.70,0.,.42),.80,0.),12.)); // la jarre, au pied de l'arche
  return r; }
vec3 matiere(vec3 p, inout vec3 n, float m, out float brillant, out float rug){ brillant=0.; rug=0.; const vec3 IV=vec3(1.03,.985,.955); float k=p.z<-.05?1.:contact(p,n);
  if(m>20.5){ n=normalize(n+(vec3(bruit(p*70.),bruit(p*70.+7.),bruit(p*70.+13.))-.5)*.22); return marbre(p*1.6+vec3(4.,1.,7.),1.2)*(.84+.24*fbm(p*4.6+2.))*k; }
  if(m>19.5){ brillant=.04; rug=.10; return marbre(p*1.8+vec3(1.,2.,3.),.7)*vec3(1.02,.94,.90)*k; }
  bool ok; vec3 cc=communs(p,n,m,k,brillant,rug,ok); if(ok) return cc;
  if(m>5.5) return marbre(p*1.1+vec3(0.,3.,0.),.8)*IV*k;
  if(m>2.5) return marbre(p*.7+vec3(3.,7.,2.),.16+1.0*smoothstep(2.0,3.2,abs(p.x)))*IV*(.965+.05*bruit(p*28.))*plinthe(p,n);
  if(m>1.5){ float j; vec3 c=dalles(p,vec2(1.15,1.15),1.6,j); brillant=.20*j; rug=.014; return c*IV*.97*k; }
  return marbre(p,.6)*IV*k; }
`;

/* ============================================================
   MÉTHODE (retours 8, M1, 27/12/2026) : les mêmes endroits que dans lieux.js (qui les garde), refaits avec les outils des décors
   de l'Agence : le côté droit plus rempli, des ombres de contact, du bois, du laiton, de la terre cuite. Aucune feuille, aucun ciel.
   Le mur reste nu à gauche ; la plinthe est basse, pour qu'aucun mot n'arrive jusqu'à elle.
   ============================================================ */

/* ---------- Méthode, ouverture : le chemin ----------
   Quatre portes cintrées l'une derrière l'autre (une par étape), le jour au bout. Le chemin est balisé : une borne de marbre à tête
   de laiton par porte. À gauche des portes, un banc de pierre où attendent des plans. */
L['methode-chemin'] = SALLE + OUTILS + CHOSES + `
const float CX=3.78, RI=1.12, NA=1.90, PAS=3.3, EP=.50;
const vec3 SOLEIL=normalize(vec3(-.045,.165,-.98)); const float LARGEUR=.016; const vec3 ECLAT=vec3(5.6,3.7,3.1)*FORCE, ECLAT_AIR=vec3(.7,.44,.44)*FORCE;
float BRUME(vec3 p){ return p.z>.2?.001:.0035; } float brumeur(vec3 q){ return .8+.4*bruit(q*vec3(.9,.6,.9)); }
vec3 ciel(vec3 o, vec3 d){ if(d.z>0.&&o.z>-.6){ float g=clamp(.5-.6*d.x,0.,1.); vec3 c=mix(vec3(.72,.80,1.16),vec3(1.16,.92,.98),g); float k=max(dot(d,vec3(-.66,.48,.58)),0.); return c*(.34+.72*k*k*k); }
  if(d.z>0.) return vec3(.62,.52,.64)*(.30+.3*max(d.y,0.)); float k=max(dot(d,SOLEIL),0.); return mix(vec3(1.36,1.05,1.02),vec3(.80,.80,1.10),smoothstep(0.,.8,d.y))+vec3(1.0,.58,.44)*pow(k,14.); }
vec3 air(vec3 o, vec3 d, float t){ return d.z<0.?vec3(1.10,.90,.96):vec3(.9); }
const vec3 COTE=normalize(vec3(-.64,.50,.58));
/* deux lumières : le jour du bout, dans l'axe ; devant, le soleil d'une haute fenêtre : une tache sur le banc, et les portes en plein jour */
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ if(rnd()<.5){ force=ECLAT*2.; return SOLEIL; } if(p.z<-.62){ force=vec3(.34,.25,.27)*2.*FORCE; return COTE; }
  vec2 q=p.xy-COTE.xy/COTE.z*p.z, w=q-vec2(1.25,1.92); w.x+=w.y*.12; float f=fenetre(w,.55,3.4,.020); f=max(f,p.z>.012&&p.x>1.9&&p.y>.02?.62:.34*smoothstep(1.9,3.4,q.x)*smoothstep(4.6,2.6,q.y)); force=vec3(1.75,1.28,1.03)*2.*FORCE*f; return COTE; }
float arc(vec2 q){ return q.y<NA?abs(q.x)-RI:length(vec2(q.x,q.y-NA))-RI; }
vec2 scene(vec3 p){
  float i=clamp(floor(-p.z/PAS+.5),0.,3.); vec3 q=vec3(p.x-CX,p.y,p.z+i*PAS); float a=arc(q.xy), z=q.z+EP*.5;
  vec2 r=vec2(max(max(abs(z)-EP*.5,p.y-8.),-a),3.); r=mini(r,vec2(sol(p),2.));
  { float c=max(abs(a-.115)-.095,abs(z)-EP*.5-.035)-.012; c=min(c,max(abs(a-.235)-.022,abs(z)-EP*.5-.070)-.010); c=min(c,max(abs(a-.030)-.020,abs(z)-EP*.5-.055)-.008); r=mini(r,vec2(max(c,-p.y),6.)); }
  { vec3 k=vec3(q.x,q.y-NA-RI-.13,z); r=mini(r,vec2((boite(k,vec3(.115+.09*k.y,.215,EP*.5+.085))-.012)*.9,6.)); }
  { vec3 k=vec3(abs(q.x)-RI-.13,q.y,z); float s=boite(k-vec3(0.,.14,0.),vec3(.17,.14,EP*.5+.075))-.010; s=min(s,boite(k-vec3(0.,NA+.02,0.),vec3(.18,.045,EP*.5+.090))-.010); r=mini(r,vec2(s,6.)); } // le socle et l'imposte des piédroits
  if(a>.30) r=mini(r,vec2(bas(vec3(p.x,p.y,abs(z)-EP*.5)),5.));
  // les bornes : une devant la première porte, puis une par salle, d'un bord à l'autre du chemin
  { float g=clamp(floor(-p.z/PAS+1.),0.,3.); vec3 b=vec3(p.x-(g<.5?CX-1.62:CX+(mod(g,2.)<.5?-.84:.84)),p.y,p.z-(g<.5?.62:-(g-.5)*PAS)); float l=length(b.xz); if(l<.6){ float d=max(l-mix(.150,.120,clamp(b.y/.62,0.,1.)),max(-b.y,b.y-.62))-.006; d=min(d,boite(b-vec3(0.,.045,0.),vec3(.19,.045,.19))-.006); d=min(d,length(vec2(l-.128,b.y-.54))-.014); r=mini(r,vec2(d,7.)); r=mini(r,vec2(length(b-vec3(0.,.70,0.))-.082,10.)); } else r.x=min(r.x,l-.45); }
  // le banc de pierre, à gauche des portes : des plans, deux livres, une jarre à côté
  { vec3 b=p-vec3(1.22,0.,.36); float s=boite(b-vec3(0.,.445,0.),vec3(.66,.040,.24))-.008; s=min(s,boite(vec3(abs(b.x)-.46,b.y-.20,b.z),vec3(.085,.205,.18))-.008); r=mini(r,vec2(s,7.));
    vec3 c=b-vec3(.36,.494,0.); vec2 v=livre(vec3(tourne(.18)*c.xz,c.y-.030).xzy,vec3(.17,.030,.12),16.); v=mini(v,livre(vec3(tourne(-.22)*c.xz,c.y-.086).xzy,vec3(.145,.024,.105),15.)); r=mini(r,v);
    vec3 e=b-vec3(-.22,.494,.02); e.xz=tourne(.10)*e.xz; float u=plan(e,vec3(-.32,.034,.06),vec3(.26,.034,.06),.032); u=min(u,plan(e,vec3(-.28,.033,-.01),vec3(.24,.033,-.03),.031)); u=min(u,plan(e,vec3(-.30,.090,.02),vec3(.22,.090,.03),.029)); r=mini(r,vec2(u,14.)); }
  r=mini(r,vec2(jarre(p-vec3(5.44,0.,.46),.92,0.),12.)); r=mini(r,vec2(pot(p-vec3(5.16,0.,.86),.13,.22),12.));
  return r; }
vec3 matiere(vec3 p, inout vec3 n, float m, out float brillant, out float rug){ brillant=0.; rug=0.; float k=contact(p,n); bool ok; vec3 c=communs(p,n,m,k,brillant,rug,ok); if(ok) return c; const vec3 IV=vec3(1.02,.975,.955);
  if(m<2.5){ float j; vec3 c=dalles(p-vec3(CX,0.,0.),vec2(1.24,1.24),1.6,j); brillant=.20*j; rug=.018; return c*IV*k; }
  if(m>6.5) return marbre(p*2.2+vec3(1.,4.,2.),1.6)*vec3(.98,.93,.92)*k;
  if(m>4.5) return marbre(p*1.1,.7)*IV*1.02*k;
  float i=clamp(floor(-p.z/PAS+.5),0.,3.); if(p.z>-.1) return mur(p,n,vec3(1.0,.945,.935)); return marbre(p*.7+vec3(5.,3.,1.),.5)*IV*(i<.5?vec3(1.,.95,.95):i<1.5?vec3(.90,.72,.76):i<2.5?vec3(.80,.70,.86):vec3(.96,.80,.76))*plinthe(p,n); }
`;

/* ---------- Méthode, « Un objectif, une durée, un livrable » : la table ----------
   Une table de chêne contre le mur : une longue-vue (l'objectif), un sablier (la durée), un document scellé (le livrable). */
L['methode-table'] = SALLE + OUTILS + CHOSES + `
const vec3 SOLEIL=normalize(vec3(-.66,.46,.60)); const float LARGEUR=.011; const vec3 ECLAT=vec3(1.95,1.46,1.10)*FORCE, ECLAT_AIR=vec3(0.);
float BRUME(vec3 p){ return .003; } float brumeur(vec3 q){ return 1.; }
vec3 ciel(vec3 o, vec3 d){ float g=clamp(.5-.6*d.x,0.,1.); vec3 c=mix(vec3(.78,.90,1.20),vec3(1.18,.96,.98),g); float k=max(dot(d,vec3(-.68,.42,.60)),0.); return c*(.37+1.0*k*k*k); }
vec3 air(vec3 o, vec3 d, float t){ return vec3(.82,.80,.86); }
const vec3 T=vec3(1.62,.84,.92);
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ if(p.y>T.y-.09&&p.z>.30) return SOLEIL; vec2 q=p.xy-SOLEIL.xy/SOLEIL.z*p.z, w=q-vec2(1.70,1.86); w.x+=w.y*.12; force*=fenetre(w,1.12,3.4,.022); return SOLEIL; }
#define VERRE 5.
bool sansVerre=false; // voir verre.mjs
float lunette(vec3 q){ float l=length(q.yz); float d=max(l-.050,abs(q.x-.30)-.20); d=min(d,max(l-.040,abs(q.x)-.16)); d=min(d,max(l-.031,abs(q.x+.28)-.16)); d=min(d,max(l-.059,abs(q.x-.485)-.018)); d=min(d,max(l-.049,abs(q.x-.10)-.012)); d=min(d,max(l-.040,abs(q.x+.15)-.012)); d=min(d,max(l-.040,abs(q.x+.44)-.016)); return max(d,-max(l-.042,.44-q.x))-.002; }
vec2 scene(vec3 p){
  vec2 r=vec2(p.z,3.); r=mini(r,vec2(sol(p),2.)); r=mini(r,vec2(bas(p),6.));
  vec3 q=p-T; float gros=boite(q-vec3(0.,.0,0.),vec3(1.65,1.0,.75)); if(gros>.4) return mini(r,vec2(gros-.1,1.));
  r=mini(r,vec2(boite(q+vec3(0.,.036,0.),vec3(1.42,.032,.52))-.004,9.));
  { vec3 k=vec3(abs(q.x)-1.24,q.y+.46,abs(q.z)-.40); float s=boite(k,vec3(.045,.380,.045))-.005; r=mini(r,vec2(s,11.)); s=boite(vec3(q.x,q.y+.125,abs(q.z)-.42),vec3(1.22,.055,.018))-.003; s=min(s,boite(vec3(q.x,q.y+.66,q.z),vec3(1.22,.024,.036))-.004); s=min(s,boite(vec3(abs(q.x)-1.24,q.y+.66,q.z),vec3(.024,.030,.40))-.004); r=mini(r,vec2(s,9.)); }
  // la longue-vue, sur son trépied
  { vec3 k=q-vec3(-.80,.415,.04); k.xz=tourne(.34)*k.xz; k.xy=tourne(.24)*k.xy; r=mini(r,vec2(lunette(k),10.)); vec3 f=q-vec3(-.80,0.,.04); float s=baton(f,vec3(0.,.24,0.),vec3(0.,.375,0.),.014); s=min(s,length(f-vec3(0.,.24,0.))-.026); s=min(s,baton(f,vec3(0.,.24,0.),vec3(-.17,.01,.10),.012)); s=min(s,baton(f,vec3(0.,.24,0.),vec3(.17,.01,.10),.012)); s=min(s,baton(f,vec3(0.,.24,0.),vec3(.0,.01,-.18),.012)); r=mini(r,vec2(s,11.)); }
  // le sablier
  { vec3 f=q-vec3(.10,0.,.06); float l=length(f.xz), y=f.y; float s=max(l-.150,min(abs(y-.020),abs(y-.520))-.016)-.004; float a=atan(f.z,f.x)+.45, b=mod(a,2.0944)-1.0472; vec3 g=vec3(l*cos(b)-.122,y-.27,l*sin(b)); s=min(s,max(length(g.xz)-.0105-.006*exp(-pow((g.y)/.05,2.))-.005*exp(-pow((abs(g.y)-.17)/.02,2.)),abs(g.y)-.24)*.8); r=mini(r,vec2(s,11.));
    float u=(y-.27)/.232; float R=.012+.094*pow(max(sin(3.14159*clamp(abs(u),0.,1.)*.86),0.),.80)*step(.02,abs(u)); float v=max(l-R,abs(u)*.232-.232)*.45; if(!sansVerre) r=mini(r,vec2(v,5.));
    float k=u*.232; v=max(l-R+.007,abs(k)-.224)*.45; r=mini(r,vec2(min(max(v,k>0.?(k-.080-.22*l)*.45:(k+.105+.55*l)*.45),max(l-.0028,abs(k+.055)-.065)),5.3)); } // le sable : un creux en haut, un tas en bas, le filet
  // le livrable : un registre, dessus un document roulé, noué, scellé
  { vec3 f=q-vec3(.86,0.,.05); vec3 e=f; e.xz=tourne(.16)*e.xz; r=mini(r,livre(e-vec3(0.,.040,0.),vec3(.28,.040,.20),16.)); e=f; e.xz=tourne(-.10)*e.xz; r=mini(r,livre(e-vec3(.01,.110,0.),vec3(.24,.028,.17),15.));
    e=f-vec3(.0,.186,.02); e.xz=tourne(.24)*e.xz; r=mini(r,vec2(max(max(length(e.yz)-.046,abs(e.x)-.27),-max(length(e.yz)-.034,.235-abs(e.x)))*.85,14.)); r=mini(r,vec2(max(length(e.yz)-.050,abs(e.x)-.020)-.001,19.)); r=mini(r,vec2(max(length(e.xy-vec2(.0,.004))-.033,abs(e.z-.053)-.007)-.003,19.)); r=mini(r,vec2(max(abs(e.x-.020+.16*(e.y+.02))-.011,max(abs(e.z-.056+.15*e.y)-.0015,abs(e.y+.062)-.036)),19.)); }
  // sous la table : une jarre où attendent d'autres plans, un bloc
  { vec3 f=p-vec3(2.42,0.,.66); r=mini(r,vec2(pot(f,.17,.36),12.)); float s=plan(f,vec3(-.05,.10,.02),vec3(-.13,.62,.05),.030); s=min(s,plan(f,vec3(.06,.10,.0),vec3(.10,.68,-.04),.032)); s=min(s,plan(f,vec3(.0,.10,-.05),vec3(-.01,.60,-.10),.028)); r=mini(r,vec2(s,14.)); }
  { vec3 k=p-vec3(1.06,.19,.51); k.xz=tourne(.4)*k.xz; r=mini(r,vec2(casse(k,vec3(.32,.19,.24),11.),8.)); }
  return r; }
vec3 matiere(vec3 p, inout vec3 n, float m, out float brillant, out float rug){ brillant=0.; rug=0.; float k=contact(p,n); if(p.y>T.y-.01) k=mix(.62,1.,k); bool ok;
  if(m>4.5&&m<5.5){ if(m>5.1) return mix(vec3(.72,.50,.33),vec3(.88,.69,.50),bruit(p*190.)); brillant=1.; rug=.004; return vec3(1.); } // le verre et son sable
  vec3 c=communs(p,n,m,k,brillant,rug,ok); if(ok) return c;
  if(m>5.5) return marbre(p*1.1+vec3(0.,3.,0.),.8)*vec3(1.02,.99,.96)*k;
  if(m>2.5) return mur(p,n,vec3(.985,.95,.965));
  float j; c=dalles(p,vec2(1.30,1.30),1.7,j); brillant=.20*j; rug=.025; return c*vec3(.97,.94,.93)*k; }
`;

/* ---------- Méthode, étape 1 : la montée ----------
   Le grand escalier de profil, la bille à mi-hauteur. Avant de monter, on a pris les mesures : livres, plans, compas, équerre. */
L['methode-montee'] = SALLE + OUTILS + CHOSES + `
const float X0=2.36, PM=.50, HM=.335, LZ=1.50;
const vec3 SOLEIL=normalize(vec3(-.66,.50,.56)); const float LARGEUR=.010; const vec3 ECLAT=vec3(1.62,1.14,1.02)*FORCE, ECLAT_AIR=vec3(0.);
float BRUME(vec3 p){ return .002; } float brumeur(vec3 q){ return 1.; }
vec3 ciel(vec3 o, vec3 d){ float g=clamp(.5-.6*d.x,0.,1.); vec3 c=mix(vec3(.62,.66,1.18),vec3(1.16,.88,1.08),g); float k=max(dot(d,vec3(-.68,.46,.57)),0.); return c*(.42+.95*k*k*k); }
vec3 air(vec3 o, vec3 d, float t){ return vec3(1.0,.86,1.05); }
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ if(p.z>.07&&p.y>.012&&p.x>1.5) return SOLEIL; vec2 q=p.xy-SOLEIL.xy/SOLEIL.z*p.z, w=q-vec2(2.62,2.78); w.x+=w.y*.12; float f=fenetre(w,.86,5.,.022); w.x-=2.06; force*=max(f,fenetre(w,.86,5.,.022)); return SOLEIL; }
vec2 scene(vec3 p){
  vec2 r=vec2(p.z,3.); r=mini(r,vec2(sol(p),2.)); r=mini(r,vec2(bas(p),5.));
  float s=1e3, nez=1e3, z=abs(p.z-LZ*.5)-LZ*.5;
  for(int i=0;i<9;i++){ float k=float(i), a=X0+PM*k, h=HM*(k+1.); s=min(s,max(a-p.x,p.y-h+.052)); vec2 w=vec2(max(a-.030-p.x,p.x-a-PM*1.2),abs(p.y-h+.026)-.026); nez=min(nez,min(max(w.x,w.y),0.)+length(max(w,0.))); }
  float b=max(s,z); if(abs(b)<.06&&p.z>LZ-.03){ float g=floor(p.y/(HM*2.)), j=min(abs(fract(p.y/(HM*2.)+.5)-.5)*HM*2.,abs(fract((p.x-X0)/1.30+.5*mod(g,2.)+.5)-.5)*1.30); b+=.009*(1.-smoothstep(.003,.020,j)); }
  r=mini(r,vec2(b,1.)); r=mini(r,vec2(max(nez,z-.030)-.007,6.)); r=mini(r,vec2(max(max(X0-.06-p.x,p.y-.10),z-.06)-.006,6.));
  r=mini(r,vec2(ovale(p-vec3(X0+PM*4.39,HM*5.+.318,LZ-.56),vec3(.262,.31,.31))*.8,7.)); // la bille
  { vec3 c=p-vec3(X0+PM*1.52,HM*2.,LZ-.52); if(length(c)<.6){ vec2 v=livre(vec3(tourne(.30)*c.xz,c.y-.036).xzy,vec3(.19,.036,.25),16.); v=mini(v,livre(vec3(tourne(-.12)*c.xz,c.y-.100).xzy,vec3(.17,.028,.22),15.)); v=mini(v,livre(vec3(tourne(.42)*c.xz,c.y-.150).xzy,vec3(.15,.022,.19),16.)); r=mini(r,v); } else r.x=min(r.x,length(c)-.45); } // les livres, sur la deuxième marche
  { vec3 c=p-vec3(X0+PM*2.54,HM*3.,LZ-.46); r=mini(r,vec2(pot(c,.155,.36),12.)); float u=plan(c,vec3(-.05,.10,.02),vec3(-.14,.66,.06),.030); u=min(u,plan(c,vec3(.06,.10,.01),vec3(.12,.74,.03),.033)); u=min(u,plan(c,vec3(.0,.10,-.05),vec3(.01,.68,-.10),.028)); u=min(u,plan(c,vec3(-.02,.10,.05),vec3(-.03,.58,.11),.026)); r=mini(r,vec2(u,14.)); } // les plans
  // au pied : un bloc équarri ; dessus, le compas et l'équerre
  { vec3 c=p-vec3(1.92,.0,.74); vec3 e=c-vec3(0.,.20,0.); e.xz=tourne(.30)*e.xz; r=mini(r,vec2(casse(e,vec3(.30,.20,.26),19.),8.)); }
  { vec3 c=(p-vec3(1.93,.392,.80))/1.62; float u=baton(c,vec3(-.02,.40,-.06),vec3(-.15,.004,.06),.0105); u=min(u,baton(c,vec3(-.02,.40,-.06),vec3(.12,.004,.08),.0105)); u=min(u,length(c-vec3(-.02,.41,-.06))-.026); u=min(u,baton(c,vec3(-.02,.42,-.06),vec3(-.02,.475,-.063),.009)); vec3 e=c-vec3(-.02,.40,-.06); u=min(u,max(max(abs(length(e.xy)-.21)-.006,abs(e.z-.075)-.005),e.y+.12)); r=mini(r,vec2(u*1.62,10.)); }
  { float e=casse(p-vec3(1.55,.030,1.22),vec3(.07,.034,.055),31.); e=min(e,casse(p-vec3(2.10,.026,1.42),vec3(.05,.030,.045),47.)); r=mini(r,vec2(e,8.)); }
  return r; }
vec3 matiere(vec3 p, inout vec3 n, float m, out float brillant, out float rug){ brillant=0.; rug=0.; float k=contact(p,n); bool ok; vec3 c=communs(p,n,m,k,brillant,rug,ok); if(ok) return c; const vec3 LILAS=vec3(.99,.92,1.00);
  if(m>6.5){ brillant=.05; rug=.08; return marbre(p*2.1+vec3(4.,1.,7.),2.2)*vec3(1.0,.92,.94)*k; }
  if(m>5.5) return marbre(p*1.3,1.0)*vec3(1.04,.97,1.01)*k;
  if(m>4.5) return marbre(p*.9,.4)*LILAS*k;
  if(m>2.5) return mur(p,n,vec3(.93,.80,.92));
  if(m>1.5){ float j; c=dalles(p,vec2(1.30,1.30),1.6,j); brillant=.18*j; rug=.02; return c*LILAS*.96*k; }
  n=normalize(n+(vec3(bruit(p*40.),bruit(p*40.+7.),bruit(p*40.+13.))-.5)*.10); vec2 g=vec2(floor((p.x-X0)/1.30+.5*mod(floor(p.y/(HM*2.)),2.)),floor(p.y/(HM*2.))); return marbre(p*1.1+vec3(1.,2.,4.),1.1)*vec3(1.0,.93,.97)*(p.z>LZ-.03?.90+.12*al(g.x*7.+g.y*13.+2.):1.)*mix(.6,1.,k); }
`;

/* ---------- Méthode, étape 2 : la rive, la nuit ----------
   L'arche dans l'eau noire, la lueur rose derrière elle ; un gué de pierres y mène, deux petites flammes le balisent ; des colonnes
   brisées dans l'eau. y=0 : l'eau. */
L['methode-rive'] = SALLE + OUTILS + CHOSES + `
#define FLAMME vec3(5.4,2.7,.95)
const float RI=1.08, NA=2.30, MUR=-2.3; const vec3 PIED=vec3(5.05,0.,-.10), FOYER=vec3(5.75,.60,-1.65), F1=vec3(2.85,.345,2.35), F2=vec3(4.00,.335,1.00);
const vec3 SOLEIL=normalize(vec3(-.58,.50,.64)); const float LARGEUR=.030; const vec3 ECLAT=vec3(.66,.80,1.46)*FORCE, ECLAT_AIR=vec3(0.);
float BRUME(vec3 p){ return .004; } float brumeur(vec3 q){ return 1.; }
vec3 ciel(vec3 o, vec3 d){ return mix(vec3(.050,.066,.190),vec3(.078,.056,.170),.5+.5*d.x)*(1.+1.5*max(d.y,0.)); }
vec3 air(vec3 o, vec3 d, float t){ return vec3(.020,.030,.100); }
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ float u=rnd();
  if(u<.40){ vec2 q=p.xy-SOLEIL.xy/SOLEIL.z*p.z; float k=p.z<MUR+.12?.10*smoothstep(-2.,6.,q.x):.36; force=ECLAT*k/.40; return SOLEIL; }
  if(u<.70){ vec3 l=FOYER+vec3(1.7*(rnd()-.5),.5*(rnd()-.5),0.)-p; float d=length(l); portee=d; force=vec3(1.75,.40,.86)*3.3*FORCE/(d*d+.55)/.30; return l/d; }
  vec3 f=u<.85?F1:F2, l=f-p; float d=length(l); portee=d-.07; force=vec3(.62,.30,.10)*.62*FORCE/(d*d+.06)/.15; return l/d; }
float rocher(vec3 q, float R, float g){ float a=atan(q.z,q.x); float l=length(q.xz)-R*(1.+.10*sin(a*3.+g)+.05*sin(a*5.+g*2.)); return (max(l,abs(q.y-.02)-.10)-.030+(eclat(q*7.+g)-.5)*.030)*.72; }
float brisee(vec3 q, float R, float h, float g){ float t=max(cannele(q.xz,R*(1.-.05*q.y),20.,R*.12),max(-q.y-.3,(q.y-h)+.34*dot(q.xz,vec2(cos(g),sin(g)))+(eclat(q*6.+g)-.5)*.16)); t=min(t,length(vec2(length(q.xz)-R*1.05,q.y-R*.30))-R*.20); return min(t,boite(q,vec3(R*1.34,R*.14,R*1.34))-.006)*.85; }
vec2 scene(vec3 p){
  vec2 r=vec2(p.y,4.); r=mini(r,vec2(p.z-MUR,3.)); r=mini(r,vec2(bas(p-vec3(0.,0.,MUR)),5.)); vec3 q=p-PIED; q.xz=tourne(-.30)*q.xz; float ax=abs(q.x);
  float loin=boite(q-vec3(0.,2.1,0.),vec3(2.1,2.4,.7)); if(loin>.6) r=mini(r,vec2(loin-.12,1.)); else {
    float m=colonne(vec3(ax-RI-.26,q.y,q.z),.27,NA-.22); m=min(m,boite(vec3(ax-RI-.26,q.y-NA+.13,q.z),vec3(.40,.085,.42))-.012); m=min(m,boite(vec3(ax-RI-.26,q.y-NA+.015,q.z),vec3(.45,.030,.47))-.010);
    vec2 a=vec2(ax,q.y-NA); float l=a.y<0.?1e3:length(a); float e=max(abs(l-RI-.27)-.27,abs(q.z)-.33)-.010; e=min(e,max(abs(l-RI-.56)-.045,abs(q.z)-.40)-.012); e=min(e,max(abs(l-RI-.16)-.022,abs(q.z)-.365)-.008); e=min(e,max(abs(l-RI-.36)-.022,abs(q.z)-.365)-.008); if(a.y>-.02) m=min(m,max(e,-a.y));
    r=mini(r,vec2(m,1.)); }
  // le gué
  { float s=rocher(p-vec3(2.02,0.,3.0),.32,1.); s=min(s,rocher(p-vec3(2.85,0.,2.35),.31,3.)); s=min(s,rocher(p-vec3(3.46,0.,1.66),.27,8.)); s=min(s,rocher(p-vec3(4.0,0.,1.0),.29,5.)); s=min(s,rocher(p-vec3(4.56,0.,.36),.26,7.)); r=mini(r,vec2(s,6.)); }
  // deux coupes de bronze, une flamme dans chacune
  { vec3 c=p-F1; if(p.z<1.67){ c=p-F2; } float l=length(c.xz), y=c.y+.215; float d=max(l-.030-.105*smoothstep(.03,.13,y),max(-y,y-.135)); d=max(d,-max(l-.085*smoothstep(.06,.13,y),.075-y))*.7; d=min(d,max(l-.058,abs(y-.008)-.010)-.002); r=mini(r,vec2(d,10.)); vec3 f=c+vec3(0.,.010,0.); float h=clamp(f.y/.095,-1.,1.); r=mini(r,vec2((length(f.xz)-.030*(1.-h)*sqrt(max(1.-h*h*.6,0.))-.001)*.5+max(abs(f.y)-.095,0.),40.)); }
  // ce qui reste des autres arches
  r=mini(r,vec2(brisee(p-vec3(3.30,0.,-1.20),.25,1.12,.4),1.)); r=mini(r,vec2(brisee(p-vec3(7.86,0.,-1.15),.27,2.45,2.6),1.));
  { vec3 k=p-vec3(5.86,.16,1.30); k.xy=tourne(.13)*k.xy; k.xz=tourne(.52)*k.xz; r=mini(r,vec2(max(cannele(k.yz,.235,20.,.026),abs(k.x)-.46)*.9,1.)); } // un tambour tombé
  return r; }
vec3 matiere(vec3 p, inout vec3 n, float m, out float brillant, out float rug){ brillant=0.; rug=0.;
  if(m>3.5&&m<4.5){ brillant=.42; vec2 e=vec2(bruit(vec3(p.x*1.6,p.z*5.0,1.))-bruit(vec3(p.x*1.6+.4,p.z*5.0,1.)),bruit(vec3(p.x*1.6,p.z*5.0,7.))-bruit(vec3(p.x*1.6,p.z*5.0+.4,7.)))*.030; e+=vec2(bruit(vec3(p.x*7.,p.z*16.,2.))-bruit(vec3(p.x*7.+.4,p.z*16.,2.)),0.)*.012; n=normalize(vec3(e.x,1.,e.y)); return vec3(.006,.012,.046); }
  float k=contact(p,n); bool ok; vec3 c=communs(p,n,m,k,brillant,rug,ok); if(ok) return c;
  if(m>5.5){ n=normalize(n+(vec3(bruit(p*50.),bruit(p*50.+7.),bruit(p*50.+13.))-.5)*.30); brillant=.04; rug=.20; return vec3(.50,.50,.62)*(.72+.5*fbm(p*5.))*mix(.45,1.,smoothstep(.02,.09,p.y))*mix(.6,1.,k); }
  if(m>4.5) return marbre(p*.9,.5)*vec3(.17,.20,.40);
  if(m>2.5) return marbre(p*.7+vec3(2.,1.,6.),.05)*vec3(.135,.160,.330)*(.95+.07*bruit(p*22.));
  float bs=smoothstep(.0,.24,p.y+.05*bruit(p*6.)); n=normalize(n+(vec3(bruit(p*46.),bruit(p*46.+7.),bruit(p*46.+13.))-.5)*.12); return marbre(p*1.5+vec3(3.,1.,2.),1.9)*vec3(.74,.78,.92)*mix(.42,1.,bs)*(.88+.18*fbm(p*5.))*mix(.62,1.,k); }
`;

/* ---------- Méthode, étape 3 : le chantier ----------
   Trois colonnes qui se montent, un chapiteau que l'on hisse ; un échafaudage de bois, une échelle, le seau, le maillet, les éclats. */
L['methode-chantier'] = SALLE + OUTILS + CHOSES + `
const float X1=2.16, PAS=1.27, ZC=.98, RC=.290, HC=2.98, SO=.15;
const vec3 SOLEIL=normalize(vec3(-.60,.56,.57)); const float LARGEUR=.009; const vec3 ECLAT=vec3(1.85,1.42,1.00)*FORCE, ECLAT_AIR=vec3(0.);
float BRUME(vec3 p){ return .002; } float brumeur(vec3 q){ return 1.; }
vec3 ciel(vec3 o, vec3 d){ float g=clamp(.5-.6*d.x,0.,1.); vec3 c=mix(vec3(.62,.80,1.22),vec3(1.14,1.0,.90),g); float k=max(dot(d,vec3(-.62,.52,.58)),0.); return c*(.36+.80*k*k*k); }
vec3 air(vec3 o, vec3 d, float t){ return vec3(1.); }
/* le soleil entre dans la cour par la droite du texte : rien derrière les mots */
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ vec2 q=p.xy-SOLEIL.xy/SOLEIL.z*p.z; force*=.10+.90*smoothstep(1.70,2.85,p.z>.3&&p.y>.02&&p.x>1.3?9.:q.x+.10*q.y); return SOLEIL; }
float perche(vec3 p, vec3 a, vec3 b){ return baton(p,a,b,.027); }
vec2 scene(vec3 p){
  vec2 r=vec2(p.z,3.); r=mini(r,vec2(sol(p),2.)); r=mini(r,vec2(bas(p),5.));
  r=mini(r,vec2(boite(vec3(p.x-X1-8.+.58,p.y-SO*.5,p.z-ZC),vec3(8.,SO*.5-.006,.58))-.006,6.));
  float i=clamp(floor((p.x-X1)/PAS+.5),0.,2.); vec3 k=vec3(p.x-X1-i*PAS,p.y-SO,p.z-ZC); float t;
  if(i<1.5){ float h=i<.5?.62:1.86; t=max(cannele(k.xz,RC*(1.-.15*k.y/HC),20.,RC*.11),max(k.y-h,.12-k.y)); float j=abs(fract(k.y/.62+.5)-.5)*.62; t+=.010*(1.-smoothstep(.002,.010,j));
    t=min(t,length(vec2(length(k.xz)-RC*1.05,k.y-RC*.36))-RC*.20); t=min(t,length(vec2(length(k.xz)-RC,k.y-RC*.66))-RC*.10); t=min(t,boite(k-vec3(0.,RC*.09,0.),vec3(RC*1.34,RC*.09,RC*1.34))-.006); }
  else t=colonne(k,RC,HC);
  r=mini(r,vec2(t,1.));
  // l'échafaudage, autour de la colonne du milieu
  { vec3 e=p-vec3(X1+PAS,0.,ZC-.12); float g=boite(e-vec3(0.,1.9,0.),vec3(.82,2.0,.70)); if(g>.3) r=mini(r,vec2(g-.1,11.)); else {
    vec3 a=vec3(abs(e.x)-.62,e.y,abs(e.z)-.50); float s=max(length(a.xz)-.028,max(e.y-3.62,SO-e.y)); r=mini(r,vec2(s,11.));
    s=max(length(vec2(e.y-1.36,a.z))-.024,abs(e.x)-.76); s=min(s,max(length(vec2(e.y-2.66,a.z))-.024,abs(e.x)-.76)); s=min(s,max(length(vec2(e.y-1.40,a.x))-.022,abs(e.z)-.62)); s=min(s,max(length(vec2(e.y-2.70,a.x))-.022,abs(e.z)-.62));
    { float u=clamp(floor((e.z+.42)/.155+.5),0.,1.); vec3 b=vec3(e.x-.03*u,e.y-1.444,e.z+.42-u*.155); s=min(s,boite(b,vec3(.78,.016,.070))-.003); } // le plancher, derrière la colonne
    s=min(s,perche(vec3(e.x,e.y,e.z+.50),vec3(-.62,.20,0.),vec3(.62,1.34,0.))*.98); r=mini(r,vec2(s,9.));
    vec3 h=vec3(a.x,min(abs(e.y-1.36),abs(e.y-2.66)),a.z); r=mini(r,vec2(max(length(h.xz)-.036,h.y-.040)-.004,18.)); } } // les cordages aux nœuds
  // l'échelle, appuyée à droite de la première colonne
  { vec3 e=p-vec3(X1+.60,0.,1.67); e.yz=tourne(-.17)*e.yz; e.xy=tourne(.02)*e.xy; float g=boite(e-vec3(0.,1.05,0.),vec3(.26,1.12,.05)); if(g>.3) r=mini(r,vec2(g-.1,11.)); else { r=mini(r,vec2(boite(vec3(abs(e.x)-.19,e.y-1.05,e.z),vec3(.020,1.05,.028))-.004,11.)); float y=e.y-.24-.27*clamp(floor((e.y-.24)/.27+.5),0.,6.); r=mini(r,vec2(max(length(vec2(y,e.z))-.016,abs(e.x)-.20),9.)); } }
  // au sol : un tambour, le seau de mortier, un bloc, le maillet, les éclats
  { vec3 b=p-vec3(4.62,.0,1.86); r=mini(r,vec2(max(max(cannele(b.xz,RC*.98,20.,RC*.11),abs(b.y-.26)-.26),-1.),1.)); vec3 q=b-vec3(-.02,.52,.0); r=mini(r,vec2(maillet(vec3(tourne(.6)*q.xz,q.y-.072).xzy*vec3(1.,1.,1.)),9.)); }
  { vec3 b=p-vec3(3.92,0.,1.80); float l=length(b.xz); float d=max(l-mix(.115,.150,clamp(b.y/.27,0.,1.)),max(-b.y,b.y-.27)); d=max(d,-max(l-.132,.20-b.y))*.9; r=mini(r,vec2(d,11.)); r=mini(r,vec2(max(l-mix(.120,.156,clamp(b.y/.27,0.,1.)),min(abs(b.y-.06),abs(b.y-.205))-.011),10.)); vec3 h=b-vec3(0.,.262,0.); h.yz=tourne(.9)*h.yz; r=mini(r,vec2(max(length(vec2(length(h.xy)-.145,h.z))-.006,-h.y-.01),10.)); }
  { vec3 q=p-vec3(1.70,.17,1.88); q.xz=tourne(.35)*q.xz; r=mini(r,vec2(casse(q,vec3(.27,.18,.22),27.),8.)); float e=casse(p-vec3(2.18,.028,1.92),vec3(.065,.034,.055),31.); e=min(e,casse(p-vec3(3.40,.024,1.90),vec3(.055,.030,.045),47.)); e=min(e,casse(p-vec3(3.22,.018,1.78),vec3(.036,.022,.033),59.)); r=mini(r,vec2(e,8.)); }
  { vec3 b=p-vec3(X1+PAS,SO+2.66,ZC); float g=boite(b,vec3(.42,.055,.42))-.008; float u=clamp((b.y+.27)/.21,0.,1.); g=min(g,max(length(b.xz)-mix(.26,.40,u),abs(b.y+.165)-.105)*.7); g=min(g,length(vec2(length(b.xz)-.262,b.y+.275))-.018);
    float c=length(vec2(abs(b.x)-.38*max(0.,1.-(b.y-.06)/.62),b.z)); c=max(c-.010,max(.05-b.y,b.y-.69)); c=min(c,max(length(b.xz)-.011,.67-b.y)); c=min(c,length(vec3(b.x,b.y-.69,b.z))-.030); r=mini(r,vec2(g,1.)); r=mini(r,vec2(c*.9,18.)); }
  return r; }
vec3 matiere(vec3 p, inout vec3 n, float m, out float brillant, out float rug){ brillant=0.; rug=0.; float k=contact(p,n); bool ok; const vec3 CREME=vec3(1.03,.985,.90);
  if(m>17.5) return vec3(.56,.44,.30)*(.72+.5*bruit(p*vec3(60.,150.,60.)))*k; // la corde
  if(m>12.5&&m<14.5) k=1.; vec3 c=communs(p,n,m,k,brillant,rug,ok); if(ok) return c;
  if(m>5.5) return marbre(p*1.2,1.)*CREME*k;
  if(m>4.5) return marbre(p*.9,.4)*CREME*.98*k;
  if(m>2.5) return mur(p,n,vec3(.985,.905,.80));
  if(m>1.5){ float j; c=dalles(p,vec2(1.30,1.30),1.5,j); brillant=.10*j; rug=.06; return c*CREME*.95*k; }
  n=normalize(n+(vec3(bruit(p*44.),bruit(p*44.+7.),bruit(p*44.+13.))-.5)*.11); return marbre(p*1.2+vec3(2.,3.,1.),1.2)*CREME*(.93+.12*fbm(p*4.))*mix(.6,1.,k); }
`;

/* ---------- Méthode, étape 4 : l'amphore ----------
   La niche au couchant, l'amphore sur son socle ; des jarres de terre cuite à son pied, et les clés que l'on remet. */
L['methode-amphore'] = SALLE + OUTILS + CHOSES + `
const float CX=3.52, RN=1.26, NAIS=2.05, SO=.60;
const vec3 SOLEIL=normalize(vec3(-.66,.42,.62)); const float LARGEUR=.013; const vec3 ECLAT=vec3(1.70,1.06,.78)*FORCE, ECLAT_AIR=vec3(0.);
float BRUME(vec3 p){ return .003; } float brumeur(vec3 q){ return 1.; }
vec3 ciel(vec3 o, vec3 d){ float g=clamp(.5+.6*d.x,0.,1.); vec3 c=mix(vec3(1.20,.84,.80),vec3(.86,.72,.96),g); float k=max(dot(d,vec3(-.68,.38,.63)),0.); return c*(.45+.95*k*k*k); }
vec3 air(vec3 o, vec3 d, float t){ return vec3(.94,.74,.74); }
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ vec2 q=p.xy-SOLEIL.xy/SOLEIL.z*(p.z-.3), w=q-vec2(CX+.16,2.10); w.x+=w.y*.10; float f=w.y<0.?abs(w.x)-1.78:length(w)-1.78; force*=1.-smoothstep(-.03,.03,f); return SOLEIL; }
float cle(vec3 q){ float d=length(vec2(length(q.xy-vec2(0.,.40))-.075,q.z))-.016; d=min(d,length(vec2(length(q.xy-vec2(0.,.40))-.026,q.z))-.010); d=min(d,baton(q,vec3(0.,.325,0.),vec3(0.,.012,0.),.014)); d=min(d,length(vec2(length(q.xz)-.012,q.y-.305))-.014); d=min(d,length(vec2(length(q.xz)-.012,q.y-.275))-.010); float b=boite(q-vec3(.058,.070,0.),vec3(.046,.052,.009)); b=max(b,-boite(q-vec3(.072,.070,0.),vec3(.022,.012,.03))); return min(d,b-.002); }
vec2 scene(vec3 p){
  vec3 q=vec3(p.x-CX,p.y,p.z); float ax=abs(q.x); vec3 e=vec3(q.x,max(p.y-NAIS,0.),p.z/.62); float creux=(length(e)-RN)*.55; vec2 r=vec2(max(max(p.z,-p.y-.3),-max(creux,-p.y)),3.);
  { float a=p.y<NAIS?ax-RN:length(vec2(q.x,p.y-NAIS))-RN; float c=max(abs(a-.110)-.055,abs(p.z)-.045)-.012; c=min(c,max(abs(a-.190)-.020,abs(p.z)-.075)-.010); c=min(c,max(abs(a-.028)-.020,abs(p.z)-.022)-.008); r=mini(r,vec2(max(c,-p.y),6.)); vec3 k=vec3(ax-RN-.115,p.y-NAIS,p.z); r=mini(r,vec2(boite(k,vec3(.135,.040,.095))-.010,6.)); k.y=p.y-.13; r=mini(r,vec2(boite(k,vec3(.125,.13,.080))-.010,6.)); }
  { vec3 b=vec3(q.x,p.y,p.z-.62); float s=boite(b-vec3(0.,SO*.5,0.),vec3(.56,SO*.5-.02,.48))-.008; vec3 g=vec3(abs(b.x)-.0,b.y-SO*.48,b.z-.48); s=max(s,-(boite(g,vec3(.42,SO*.28,.018)))); s=min(s,boite(b-vec3(0.,SO-.03,0.),vec3(.64,.028,.56))-.010); s=min(s,boite(b-vec3(0.,SO-.085,0.),vec3(.595,.018,.515))-.008); s=min(s,boite(b-vec3(0.,.05,0.),vec3(.64,.05,.56))-.010); r=mini(r,vec2(s,7.)); }
  r=mini(r,vec2(jarre(vec3(q.x-.02,p.y-SO,p.z-.60),1.92,1.),1.));
  if(p.x>4.6) r=mini(r,vec2(drap(vec3(6.05-p.x,p.y,p.z),.62,.85,.30,5.),4.));
  if(ax>RN+.22) r=mini(r,vec2(bas(p),5.)); else r.x=min(r.x,max(RN+.30-ax,.05));
  // au pied du socle, à gauche : deux jarres ; à droite, des livres et une petite jarre ; les clés contre le socle
  r=mini(r,vec2(jarre(p-vec3(2.42,0.,.56),.86,0.),12.)); r=mini(r,vec2(pot(p-vec3(2.10,0.,1.00),.155,.27),12.)); r=mini(r,vec2(jarre(p-vec3(4.66,0.,.62),.62,0.),12.));
  { vec3 c=p-vec3(4.42,0.,1.12); if(length(c)<.55){ vec2 v=livre(vec3(tourne(.30)*c.xz,c.y-.036).xzy,vec3(.20,.036,.15),16.); v=mini(v,livre(vec3(tourne(-.10)*c.xz,c.y-.100).xzy,vec3(.175,.028,.13),15.)); r=mini(r,v); } else r.x=min(r.x,length(c)-.42); }
  { vec3 c=p-vec3(CX-.26,0.,1.29); c.yz=tourne(.16)*c.yz; c.xy=tourne(.10)*c.xy; float d=cle(c); c=p-vec3(CX-.02,0.,1.31); c.yz=tourne(.17)*c.yz; c.xy=tourne(-.16)*c.xy; d=min(d,cle(c*1.18)/1.18); r=mini(r,vec2(d,10.)); }
  r=mini(r,vec2(sol(p),2.)); return r; }
vec3 matiere(vec3 p, inout vec3 n, float m, out float brillant, out float rug){ brillant=0.; rug=0.; float k=contact(p,n); bool ok; const vec3 ROSE=vec3(1.03,.835,.80);
  if(m>3.5&&m<4.5) return vec3(.80,.50,.54)*(.94+.10*bruit(p*vec3(120.,30.,120.)))*mix(.7,1.,k);
  vec3 c=communs(p,n,m,k,brillant,rug,ok); if(ok) return c;
  if(m>6.5) return marbre(p*1.3+vec3(1.,5.,2.),1.4)*vec3(1.01,.90,.875)*k;
  if(m>5.5) return marbre(p*1.1,.7)*vec3(1.04,.90,.87)*k;
  if(m>4.5) return marbre(p*.9,.5)*vec3(1.03,.87,.835)*k;
  if(m>2.5){ if(p.z<-.02) return marbre(p*.7+vec3(11.,2.,6.),.35)*ROSE*vec3(.92,.86,.86)*mix(.75,1.,k); return mur(p,n,ROSE*.99); }
  if(m<1.5){ brillant=.045; rug=.10; n=normalize(n+(vec3(bruit(p*50.),bruit(p*50.+7.),bruit(p*50.+13.))-.5)*.05); return marbre(p*1.6+vec3(4.,1.,7.),2.0)*vec3(1.03,.95,.93)*mix(.62,1.,k); }
  float j; c=dalles(p,vec2(1.25,1.25),1.8,j); brillant=.20*j; rug=.018; return c*vec3(1.01,.86,.825)*k; }
`;

/* ---------- Méthode, la fin : la dernière porte ----------
   Une pièce de nuit, une haute porte grande ouverte sur une galerie de colonnes en pleine lumière rose, qui traverse le sol jusqu'à
   nous ; un vase de terre cuite sur son dé, un seuil de deux marches. */
L['methode-porte'] = SALLE + OUTILS + CHOSES + `
const float XA=2.10, XB=3.90, HP=3.42, SE=.24;
const vec3 SOLEIL=normalize(vec3(.34,.27,-.90)); const float LARGEUR=.016; const vec3 ECLAT=vec3(6.2,2.45,3.5)*FORCE, ECLAT_AIR=vec3(1.45,.47,.84)*FORCE;
float BRUME(vec3 p){ return p.z<-.4?.004:.016; } float brumeur(vec3 q){ return .8+.5*bruit(q*vec3(1.2,.8,1.2)); }
vec3 ciel(vec3 o, vec3 d){ if(d.z>0.||o.z>-.1&&d.z>-.02) return mix(vec3(.044,.060,.165),vec3(.085,.062,.170),.5+.5*d.x)*(1.+1.4*max(d.y,0.)); return mix(vec3(1.02,.40,.52),vec3(.62,.30,.56),smoothstep(-.05,.55,d.y)); }
vec3 air(vec3 o, vec3 d, float t){ return vec3(.030,.040,.120); }
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ return SOLEIL; }
vec2 scene(vec3 p){
  vec2 r=vec2(p.z<-.32?p.y-SE:p.y,2.); vec2 b=vec2(abs(p.x-.5*(XA+XB))-.5*(XB-XA),p.y-HP); float trou=max(b.x,b.y);
  float m=max(abs(p.z+.16)-.16,-trou); r=mini(r,vec2(m,3.)); m=max(abs(trou-.095)-.085,abs(p.z)-.050)-.010; m=min(m,max(abs(trou-.165)-.022,abs(p.z)-.080)-.010); m=min(m,boite(vec3(p.x-.5*(XA+XB),p.y-HP-.30,p.z),vec3(1.10,.050,.12))-.012); m=min(m,boite(vec3(p.x-.5*(XA+XB),p.y-HP-.39,p.z),vec3(1.20,.028,.18))-.010); r=mini(r,vec2(m,6.));
  { float s=boite(p-vec3(.5*(XA+XB),SE*.25,.10),vec3(1.36,SE*.25,.62))-.006; s=min(s,boite(p-vec3(.5*(XA+XB),SE*.5,-.10),vec3(1.12,SE*.5,.42))-.006); r=mini(r,vec2(s,7.)); } // le seuil
  { vec3 q=p-vec3(XB-.02,SE,.03); const float A=2.02; q.xz=vec2(q.x*cos(A)-q.z*sin(A),q.x*sin(A)+q.z*cos(A)); q.x+=.5*(XB-XA); float hp=HP-SE, h=(hp-.32)/3.; // le battant, grand ouvert
    float l=.5*(XB-XA)-.02, k=clamp(floor((q.y-.16)/h),0.,2.), cr=max(abs(q.x)-l+.17,abs(q.y-.16-(k+.5)*h)-h*.5+.09); float d=boite(q-vec3(0.,hp*.5,0.),vec3(l,hp*.5-.015,.035))-.004; d=max(d,-max(cr,.018-abs(q.z))); d=min(d,length(vec2(cr,abs(q.z)-.036))-.014); r=mini(r,vec2(d*.9,8.5)); d=length(vec3(q.x+l-.10,q.y-1.40,abs(q.z)-.085))-.040; d=min(d,max(length(vec2(q.x+l-.10,q.y-1.40))-.060,abs(abs(q.z)-.044)-.006)); r=mini(r,vec2(d,10.)); }
  // la galerie, derrière : deux rangs de colonnes, le mur du fond ouvert
  if(p.z<-.32){ float i=clamp(floor((-p.z-1.5)/2.0+.5),0.,4.); vec3 q=vec3(p.x-5.35,p.y-SE,p.z+1.5+i*2.0); r=mini(r,vec2(colonne(q,.23,3.1),1.)); q.x=p.x-1.50; r=mini(r,vec2(colonne(q,.23,3.1),1.)); r=mini(r,vec2(boite(vec3(p.x-5.35,p.y-SE-3.32,p.z+6.),vec3(.34,.22,5.6))-.01,6.)); r=mini(r,vec2(boite(vec3(p.x-1.50,p.y-SE-3.32,p.z+6.),vec3(.34,.22,5.6))-.01,6.)); } else r.x=min(r.x,max(p.z+.45,.12));
  if(trou>.20&&(p.x<1.6||p.x>4.4)) r=mini(r,vec2(bas(p),5.));
  // un vase sur son dé, un pot au pied
  { vec3 q=p-vec3(1.30,0.,.46); r=mini(r,vec2(min(boite(q-vec3(0.,.20,0.),vec3(.21,.20,.21))-.006,min(boite(q-vec3(0.,.405,0.),vec3(.25,.022,.25))-.006,boite(q-vec3(0.,.035,0.),vec3(.25,.035,.25))-.006)),7.)); r=mini(r,vec2(jarre(q-vec3(0.,.432,0.),.82,0.),12.)); r=mini(r,vec2(pot(p-vec3(.80,0.,.62),.17,.30),12.)); }
  return r; }
vec3 matiere(vec3 p, inout vec3 n, float m, out float brillant, out float rug){ brillant=0.; rug=0.; bool dehors=p.z<-.30; float k=dehors?1.:contact(p,n); bool ok;
  if(m>8.2&&m<8.8){ brillant=.05; rug=.20; float f=bruit(p.yxz*vec3(3.,60.,60.)); return vec3(.25,.27,.46)*(.86+.2*f)*mix(.7,1.,k); }
  vec3 c=communs(p,n,m,k,brillant,rug,ok); if(ok) return c;
  if(dehors){ if(m<2.5&&m>1.5){ float j; c=dalles(p,vec2(1.1,1.1),1.2,j); brillant=.20*j; rug=.02; return c*vec3(.50,.40,.45); } return marbre(p*1.2,1.)*vec3(.50,.415,.455); }
  if(m>6.5) return marbre(p*1.5+vec3(2.,1.,6.),1.4)*vec3(.40,.41,.60)*k;
  if(m>4.5) return marbre(p*1.1+vec3(2.,1.,6.),1.1)*vec3(.25,.28,.50)*k;
  if(m>2.5) return marbre(p*.62+vec3(2.,1.,6.),.35)*vec3(.17,.20,.40)*(.95+.07*bruit(p*22.))*plinthe(p,n);
  if(m<1.5) return marbre(p,1.)*.9;
  float j; c=dalles(p,vec2(1.25,1.25),1.6,j); brillant=.22*j; rug=.028; return c*vec3(.30,.32,.54)*k; }
`;
})();
