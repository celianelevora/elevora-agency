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
  { vec3 k=p-vec3(1.55,.24,.95); k.xz=tourne(.5)*k.xz; float a=casse(k,vec3(.34,.24,.28),11.); k=p-vec3(2.30,.17,1.20); k.xz=tourne(-.3)*k.xz; a=min(a,casse(k,vec3(.30,.17,.24),23.)); r=mini(r,vec2(a,8.)); }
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

/* ---------- Contact et Démarrer un projet : la loggia, le matin ----------
   Un mur clair au centre (le formulaire). D'un côté, une arche et sa balustrade ; de l'autre, une plante (Contact) ou la pierre
   qui attend sur sa sellette (Démarrer un projet : SENS -1. et PIERRE). */
L.loggia = SALLE + `
#ifndef SENS
#define SENS 1.
#endif
const vec3 SOLEIL=normalize(vec3(-.66,.50,.56)); const float LARGEUR=.013; const vec3 ECLAT=vec3(1.62,1.28,1.10)*FORCE, ECLAT_AIR=vec3(0.);
float BRUME(vec3 p){ return p.z<-.7?.045:.004; } float brumeur(vec3 q){ return 1.; }
const float XL=-3.42, RL=.94, NL=1.84;
vec3 ciel(vec3 o, vec3 d){ if(d.z<0.) return mix(vec3(2.10,1.62,1.52),vec3(1.62,1.58,1.80),smoothstep(-.05,.30,d.y))*1.25; float g=clamp(.5-.6*d.x,0.,1.); vec3 c=mix(vec3(.84,.92,1.20),vec3(1.16,.96,1.00),g); float k=max(dot(d,vec3(-.68,.44,.58)),0.); return c*(.44+.95*k*k*k); }
vec3 air(vec3 o, vec3 d, float t){ return vec3(1.18,1.02,1.08); }
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ vec2 q=p.xy-SOLEIL.xy/SOLEIL.z*p.z, w=q-vec2(TACHE_X,1.66); w.x+=w.y*.20; force*=fenetre(w,1.16,3.2,.022); return SOLEIL; }
float balustre(vec3 q){ float l=length(q.xz), y=q.y; float R=.030+.042*exp(-pow((y-.22)/.10,2.))+.016*exp(-pow((y-.47)/.05,2.)); return max(l-R,max(-y,y-.60))*.75; }
vec2 scene(vec3 p){
  vec3 o=p; p.x*=SENS; vec2 a=vec2(p.x-XL,p.y-NL); float trou=a.y<0.?abs(a.x)-RL:length(a)-RL; vec2 r=vec2(max(abs(p.z+.32)-.32,-trou),3.);
  { float m=max(abs(trou-.090)-.052,abs(p.z)-.050)-.012; m=min(m,max(abs(trou-.170)-.020,abs(p.z)-.074)-.012); vec3 k=vec3(abs(a.x)-RL-.10,a.y,p.z); m=min(m,boite(k-vec3(-.02,-.02,0.),vec3(.17,.048,.105))-.012); m=min(m,boite(k-vec3(0.,-NL+.17,0.),vec3(.15,.17,.080))-.010); r=mini(r,vec2(m,6.)); }
  { vec3 q=vec3(p.x-XL,p.y,p.z+.42); float x=q.x-.245*clamp(floor(q.x/.245+.5),-4.,4.); float b=balustre(vec3(x,q.y-.16,q.z)); b=min(b,boite(q-vec3(0.,.08,0.),vec3(RL+.05,.08,.11))-.008); b=min(b,boite(q-vec3(0.,.80,0.),vec3(RL+.05,.045,.12))-.012); r=mini(r,vec2(b,6.)); }
  r=mini(r,vec2(sol(p),2.)); if(abs(a.x)>RL+.24){ float s=boite(vec3(p.x,p.y-.13,p.z),vec3(14.,.13,.040))-.008; s=min(s,boite(vec3(p.x,p.y-.275,p.z),vec3(14.,.016,.052))-.010); r=mini(r,vec2(s,6.)); } else r.x=min(r.x,.25);
#ifdef PIERRE
  { vec3 q=p-vec3(3.28,0.,.95); float s=boite(q-vec3(0.,.05,0.),vec3(.36,.05,.36))-.008; s=min(s,boite(q-vec3(0.,.46,0.),vec3(.27,.38,.27))-.008); s=min(s,boite(q-vec3(0.,.885,0.),vec3(.35,.035,.35))-.010); r=mini(r,vec2(s,1.)); // la sellette, puis la pierre qui attend
    vec3 b=q-vec3(0.,1.24,0.); b.xz=tourne(.38)*b.xz; float e=boite(b,vec3(.27,.30,.25)); if(e<.2) e+=brut(b*2.+3.,.045); r=mini(r,vec2(e*.50,14.)); }
#else
  { vec3 q=p-vec3(3.30,0.,1.0); float l=length(q.xz), y=q.y; float R=.115+.205*pow(sin(clamp((y+.02)/.98,0.,1.)*3.14159),.75)*(1.-.25*y); R=mix(R,.105,smoothstep(.80,.92,y)); float d=max(l-R,max(-y,y-1.06))*.62; d=max(d,-max(l-.085,.86-y)); d=min(d,length(vec2(l-.135,y-1.06))-.028); d=min(d,max(l-.20,abs(y-.03)-.03)-.008); // l'amphore, ses anses
    vec2 k=vec2(abs(q.x)-.17,y-.90); float an=length(vec2(length(k*vec2(1.,.72))-.105,q.z))-.020; d=min(d,max(an,.10-abs(q.x))*.8); r=mini(r,vec2(d,12.)); }
#endif
  return r; }
vec3 matiere(vec3 p, inout vec3 n, float m, out float brillant, out float rug){ brillant=0.; rug=0.; const vec3 IV=vec3(1.03,.995,.965);
  if(m>13.5) return marbre(p*1.6+vec3(4.,1.,7.),1.2)*1.06;
  if(m>11.5){ brillant=.04; rug=.10; return marbre(p*1.8+vec3(1.,2.,3.),.7)*vec3(1.02,.95,.91); }
  if(m>5.5) return marbre(p*1.1+vec3(0.,3.,0.),.8)*IV*1.01;
  if(m>2.5) return marbre(p*.7+vec3(3.,7.,2.),.16+1.0*smoothstep(2.0,3.2,abs(p.x)))*IV;
  if(m>1.5){ float j; vec3 c=dalles(p,vec2(1.15,1.15),1.6,j); brillant=.20*j; rug=.014; return c*IV; }
  return marbre(p,.6)*IV; }
`;
})();
