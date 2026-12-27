/*
 * Les lieux de la page « Landing page » (27/12/2026) : la page déroulée. Une seule longue feuille descend jusqu'à un seul vrai bouton
 * framboise, que l'on retrouve de pièce en pièce. La page montrée vend une lampe inventée, qui se lève comme le soleil. Même moteur,
 * mêmes matières, mêmes appareils que les autres pages, chargés juste avant ; une pièce = un écran. Lumière bleue du matin, pierre
 * blanche, nuit indigo. Écrans : ecrans-landing.mjs. La première version (la fontaine) est dans lieux-services.js.
 */
(() => {
const L = window.LIEUX_SERVICES, { TETE, jour, nuit, OBJETS, ECRANS, ATELIER, PIERRES, NU, FOND, APPAREILS, VILLE, PLATRES, CALQUES } = window.COMMUNS_SERVICES;

/* ---------- ce que partagent les pièces ---------- */
const PAGE = `
// la lampe : un disque de lumière qui se lève derrière un petit bloc de pierre ; q depuis le milieu de son pied, h sa hauteur
void aube(inout vec2 r, vec3 q, float h){ float g=boite(q/h-vec3(0.,.5,0.),vec3(.46,.52,.16)); if(g>.15){ if((g-.08)*h<r.x) r=vec2((g-.08)*h,6.); return; } q/=h;
  vec3 v=q-vec3(0.,.565,-.045); vec2 w=vec2(length(v.xy)-.415,abs(v.z)-.030)+.016; float d=length(max(w,0.))+min(max(w.x,w.y),0.)-.016;
  if(d*h<r.x){ if(length(v.xy)<.385&&v.z>0.){ float t=smoothstep(-.30,.36,v.y); lampe(r,d*h,mix(vec3(2.2,.40,.15),vec3(2.7,1.50,.62),t)*LAMPE*VIF); } else r=vec2(d*h,10.); }
  r=mini(r,vec2(pav(q,vec3(0.,.105,.035),vec3(.44,.105,.085),.012)*h,6.)); }
// une pastille debout : b demi-largeur et demi-hauteur, e demi-épaisseur, o l'arrondi de l'arête
float pastille(vec3 q, vec2 b, float e, float o){ vec2 w=vec2(length(vec2(max(abs(q.x)-b.x+b.y,0.),q.y))-b.y,abs(q.z)-e)+o; return length(max(w,0.))+min(max(w.x,w.y),0.)-o; }
// LE bouton : laque framboise, son mot en blanc, dans une cuvette de pierre ; q depuis son centre, l sa largeur (hauteur : .2727 l)
void bouton(inout vec2 r, vec3 q, float l, vec2 coin){ float g=boite(q,vec3(l*.56,l*.20,l*.12)); if(g>.12){ if(g-.04<r.x) r=vec2(g-.04,6.); return; }
  vec2 b=vec2(.5,.13635)*l; float d=pastille(q-vec3(0.,0.,.022*l),b,.044*l,.026*l); if(d<r.x){ r=vec2(d,35.); gC=coin; gS=vec2(440.,120.); gU=vec2(q.x/l+.5,.5-q.y/(l*.2727)); }
  r=mini(r,vec2(pastille(q+vec3(0.,0.,.006*l),b+.036*l,.030*l,.012*l),6.)); }
// une plaque imprimée, de face : b demi-largeur et demi-hauteur
void plaque(inout vec2 r, vec3 q, vec2 b, float e, float a, vec2 coin, vec2 taille){ float d=corps(q,b,e,a,.010); if(d<r.x){ r=vec2(d,36.); gC=coin; gS=taille; gU=vec2(q.x/(2.*b.x)+.5,.5-q.y/(2.*b.y)); } }
float fut(vec3 q, float R, float h){ float g=cyl(q-vec3(0.,h*.5,0.),R*1.30,h*.5,.01); if(g>.15) return g-.05; float s=cyl(q-vec3(0.,.034,0.),R*1.28,.034,.010); s=min(s,cyl(q-vec3(0.,h-.030,0.),R*1.22,.030,.010)); return min(s,max(cannele(q.xz,R,18.,.012),abs(q.y-h*.5)-h*.5+.03)); }
`;
const LUMIERE = (k) => `
#define LAMPE ${k}
`;
Object.assign(window.COMMUNS_SERVICES, { PAGE });
const COMMUN = OBJETS + ECRANS + ATELIER + APPAREILS + VILLE + CALQUES;
/* matières en plus : 35 la laque du bouton et son mot, 36 une plaque imprimée, 37 la même laque sans mot ; plâtres (30) : 10 bleu pâle, 11 bleu nuit, 12 pêche */
const MATIERES = PLATRES.replace('vec3 c;', `vec3 c;
  if(m>34.5&&m<35.5){ float t=n.z>.80?page(gC,gS,gU).g:0.; brillant=.07; rug=.10; return mix(vec3(.345,.012,.072),vec3(.93,.90,.91),smoothstep(.02,.80,t)); }
  if(m>36.5&&m<37.5){ brillant=.06; rug=.16; return vec3(.345,.012,.072); }
  if(m>35.5&&m<36.5) return n.z>.80?page(gC,gS,gU)*.95:vec3(.90,.89,.90);
  if(m>29.5&&m<31.5&&gT>9.5){ float g=bruit(p*150.); n=normalize(n+.030*(vec3(g,bruit(p*150.+9.),bruit(p*150.+21.))-.5)); brillant=.03; rug=.22; return (gT<10.5?vec3(.50,.62,.80):gT<11.5?vec3(.085,.10,.27):vec3(.86,.52,.33))*(.95+.08*g); }`);
// le jour : murs bleus du matin, pierre blanche ; le sol reste nu là où un texte descend jusqu'à lui
const SOLS = (nu) => PIERRES('.70,.91,1.17', nu).replace('return k*IVOIRE;', `float nu=${nu}; brillant=mix(.22,brillant,nu); return mix(marbre(p*1.25,.02)*.91,k,nu)*IVOIRE;`).replace('return marbre(p*1.7+vec3(0.,3.,0.),1.9)*IVOIRE*(.95+.07*g);', 'return marbre(p*1.7+vec3(0.,3.,0.),1.0)*vec3(1.01,.99,.985)*(.95+.07*g);');
const JOUR = (x = {}) => jour({ s: '-.60,.54,.59', e: '1.98,1.62,1.32', g: '.92,1.00,1.12', d: '.74,.84,1.18', base: '.120', cote: '.95', large: '.014', ...x }) + LUMIERE('1.');
const NUITS = (x = {}) => nuit({ s: '-.58,.62,.53', e: '.28,.32,.58', g: '.034,.040,.112', d: '.036,.038,.106', ...x }) + LUMIERE('.86');
// la lumière du jour entre par une haute fenêtre, de la forme d'une page
const FENETRE = (x, y, l, h) => `vec3 soleil(vec3 p, vec3 n, inout vec3 force){ vec2 q=p.xy-SOLEIL.xy/SOLEIL.z*p.z; force*=.46+.66*carre(q-vec2(${x},${y}),vec2(${l},${h}),.26); return SOLEIL; }
`;

/* ---------- la photo de la lampe : une chambre à l'aube ---------- */
L.photo_lampe = TETE + nuit({ s: '-.70,.40,.55', e: '.34,.36,.62', g: '.085,.095,.21', d: '.070,.060,.15' }) + COMMUN + LUMIERE('1.') + PAGE + `
#if SUJET==0
const vec3 PL=vec3(-.02,.128,.40); const float HL=.92;
#else
const vec3 PL=vec3(0.,.128,.42); const float HL=.74;
#endif
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ if(rnd()<.35){ force=ECLAT*2.8; return SOLEIL; } float a=rnd()*6.2831853, R=.36*HL*sqrt(rnd()); vec3 l=PL+vec3(cos(a)*R,.565*HL+sin(a)*R,p.z>.40?.06:-.09)-p; float d=length(l); portee=max(d-.05,.01); force=vec3(1.,.55,.27)*.52/(d*d+.06); return l/d; }
vec2 scene(vec3 p){ vec2 r=vec2(max(p.z,-9.),3.); r=mini(r,vec2(boite(p-vec3(0.,.02,.42),vec3(3.,.10,.52))-.008,6.)); aube(r,p-PL,HL);
#if SUJET==0
  { vec3 q=p-vec3(-.66,.128,.44); for(int k=0;k<3;k++){ vec3 u=q-vec3(0.,.030+.056*float(k),0.); u.xz=tourne(.10-.16*float(k))*u.xz; livre(r,u,vec3(.20-.02*float(k),.026,.14),k==0?1.:k==1?0.:2.); } r=mini(r,vec2(coupelle(q-vec3(.0,.172,.0),.075),13.)); }
  r=mini(r,vec2(bouteille(p-vec3(.62,.128,.34),.60),13.));
#endif
  return r; }
` + PLATRES + `
  if(m>5.5) return marbre(p*1.6,.55)*vec3(.80,.80,.90); return marbre(p*.7,.05)*vec3(.40,.42,.66); }`;

/* ---------- 1. La page déroulée ----------
   Le matin. Une longue feuille descend de son rouleau jusqu'au sol ; au bout, un seul vrai bouton. À côté, la même page sur le téléphone,
   et la lampe qu'elle vend, allumée. */
L.deroulee = TETE + JOUR() + COMMUN + PAGE + FENETRE('2.50', '1.40', '1.74', '1.62') + `
const float XF=2.60, ZF=.24, Y1=2.23, LF=.41;
vec2 scene(vec3 p){ ${NU}
  { float s=pav(p,vec3(2.40,.040,.74),vec3(1.96,.040,.68),.012); s=min(s,pav(p,vec3(1.36,.165,.54),vec3(.45,.090,.32),.012)); r=mini(r,vec2(s,6.)); }
  telephone(r,p-vec3(1.36,.267,.56),.740,vec2(680.,0.),vec2(780.,1688.)); support(r,p-vec3(1.36,.255,.56),.74);
  { vec3 q=p-vec3(XF,0.,0.); float g=boite(q-vec3(0.,1.33,.22),vec3(.54,1.00,.14)); if(g>.12) r=mini(r,vec2(g-.05,6.)); else { // la feuille descend du rouleau, son bas revient un peu vers nous
    float t=870./390.*2.*LF, s=Y1-q.y, u=clamp((s-t+.30)/.30,0.,1.), d=abs(q.z-ZF-.050*u*u)-.0045; d=max(d,max(abs(q.x)-LF,max(s-t,-s-.02)))*.85; feuille(r,d,vec2(0.),vec2(663.,1479.),vec2(q.x/(2.*LF)+.5,s/t));
    vec3 w=q-vec3(0.,Y1+.045,ZF-.052); platre(r,max(length(w.yz)-.056,abs(w.x)-LF)*.95,7.); r=mini(r,vec2(max(length(w.yz)-.030,abs(w.x)-LF-.075)-.003,10.)); r=mini(r,vec2(length(vec3(abs(w.x)-LF-.085,w.yz))-.044,10.)); r=mini(r,vec2(boite(vec3(abs(w.x)-LF-.040,w.y,w.z+.10),vec3(.013,.020,.10))-.003,10.)); } }
  bouton(r,p-vec3(XF-.03,.080+.166,.46),.960,vec2(2280.,1020.));
  r=mini(r,vec2(fut(p-vec3(3.62,.08,.56),.205,.62),6.)); aube(r,p-vec3(3.62,.70,.56),.68);
  return r; }
` + MATIERES + SOLS('smoothstep(1.0,2.2,p.x)');

/* ---------- 2. Le carrefour et le bouton ----------
   La nuit. Un poteau indicateur montre huit directions à la fois, dans l'ombre. À côté, une seule chose éclairée : le bouton. */
L.carrefour = TETE + NUITS() + COMMUN + PAGE + `
const vec3 BB=vec3(2.90,0.,.68);
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ if(rnd()<.45){ force=ECLAT*2.6*(p.z<.03?.36:1.); return SOLEIL; }
  vec3 o=BB+vec3(-.25,3.10,1.20), l=o+(vec3(rnd(),rnd(),rnd())-.5)*.10-p; float d=length(l); portee=d; vec3 a=normalize(BB+vec3(0.,.55,0.)-o); float k=dot(-l/d,a); force=vec3(1.,.74,.52)*VIF*4.0*6.2*FORCE*smoothstep(.925,.972,k)/(d*d)*(p.z<.03?.85:1.); return l/d; }
vec2 scene(vec3 p){ ${NU}
  { float s=cyl(p-vec3(1.10,.030,.62),.46,.030,.010); s=min(s,cyl(p-vec3(1.10,.090,.62),.32,.032,.010)); s=min(s,cyl(p-BB-vec3(0.,.040,0.),.86,.040,.012)); s=min(s,cyl(p-BB-vec3(0.,.120,0.),.72,.042,.012)); s=min(s,pav(p-BB,vec3(0.,.36,-.02),vec3(.44,.21,.20),.012)); s=min(s,pav(p-BB,vec3(0.,.585,-.02),vec3(.50,.026,.25),.010)); r=mini(r,vec2(s,6.)); }
  bouton(r,p-BB-vec3(0.,.790,.02),1.060,vec2(2280.,1020.));
  { vec3 q=p-vec3(1.10,.12,.62); float g=boite(q-vec3(0.,.98,0.),vec3(.64,1.02,.08)); if(g>.12) r=mini(r,vec2(g-.05,6.)); else { r=mini(r,vec2(max(length(q.xz)-.026,abs(q.y-.96)-.96),10.)); r=mini(r,vec2(length(q-vec3(0.,1.945,0.))-.046,10.));
    float k=clamp(floor((1.79-q.y)/.212+.5),0.,7.), s=mod(k,2.)<.5?1.:-1.; vec3 v=q-vec3(s*(.10+.045*mod(k*3.,4.)),1.79-.212*k,.040); float x=v.x*s; float d=max(max(abs(v.y)-.079,-x-.375),dot(vec2(x-.450,abs(v.y)),vec2(.7071)))+.006; d=length(max(vec2(d,abs(v.z)-.013),0.))+min(max(d,abs(v.z)-.013),0.)-.006;
    if(d*.8<r.x){ r=vec2(d*.8,36.); gC=vec2(2280.+460.*mod(k,4.),1160.+110.*floor(k/4.)); gS=vec2(440.,96.); gU=vec2((v.x-.02*s)/.690+.5,.5-v.y/.1505); } } }
  return r; }
` + MATIERES + PIERRES();

/* ---------- 3. La page en quatre étages ----------
   Le jour. Les quatre morceaux d'une landing page, l'un sous l'autre sur deux tringles de laiton : l'accroche, la promesse, la preuve,
   et le bouton. La page aligne ses quatre lignes dessus : PAS et Y0. */
L.etages = TETE + JOUR({ s: '-.46,.54,.70' }) + COMMUN + PAGE + FENETRE('-2.40', '1.32', '1.80', '1.60') + `
const float PAS=.485, Y0=.375, XE=-2.52;
vec2 scene(vec3 p){ ${NU}
  { float s=pav(p,vec3(-2.44,.040,.66),vec3(1.94,.040,.60),.012); s=min(s,pav(p,vec3(XE,.092,.50),vec3(1.02,.013,.24),.008)); r=mini(r,vec2(s,6.)); }
  { vec3 q=p-vec3(XE,0.,.50); float g=boite(q-vec3(0.,1.08,0.),vec3(.94,1.06,.16)); if(g>.15) r=mini(r,vec2(g-.06,6.)); else {
    vec3 w=vec3(abs(q.x)-.62,q.y,q.z+.030); r=mini(r,vec2(max(length(w.xz)-.016,abs(q.y-1.13)-1.00),10.)); r=mini(r,vec2(length(w-vec3(0.,2.145,0.))-.032,10.));
    float k=clamp(floor((q.y-Y0)/PAS+.5),0.,3.); vec3 v=q-vec3(0.,Y0+k*PAS,.040); if(k<.5) bouton(r,v,1.560,vec2(2280.,1640.)); else plaque(r,v,vec2(.866,.2198),.026,.045,vec2(1320.*(3.-k),1290.),vec2(1300.,330.)); } }
  aube(r,p-vec3(-1.04,.080,.92),.62);
  return r; }
` + MATIERES + SOLS('smoothstep(-1.0,-2.2,p.x)');

/* ---------- 4. Quatre moments, quatre pages ----------
   La nuit, sur une longue console : un lancement, une campagne, un événement, une liste de contacts. À gauche de chacun, sa page. */
L.moments = TETE + NUITS() + COMMUN + PAGE + `
const float PAS=1.772, X0=-2.668, HC=.13;
float rang(float x){ return clamp(floor((x-X0)/PAS+.5),0.,3.); }
vec3 soleil(vec3 p, vec3 n, inout vec3 force){
#ifdef FEU
  if(rnd()<.35){ vec3 l=vec3(X0+.32,HC+.51,.40)+(vec3(rnd(),rnd(),rnd())-.5)*vec3(.40,.40,.02)-p; float d=length(l); portee=d; force=vec3(1.,.50,.22)*.30*uGeste.z*FORCE/(d*d+.06)/.35; return l/d; } force/=.65; // la lampe du lancement monte un peu
#endif
  if(rnd()<.4){ force=ECLAT*2.5*(p.z<.03?.30:1.); return SOLEIL; }
  float i=rang(p.x), f=smoothstep(PAS*.54,PAS*.30,abs(p.x-X0-i*PAS)); vec3 l=vec3(X0+i*PAS-.30,HC+1.75,1.25)+(vec3(rnd(),rnd(),rnd())-.5)*.08-p; float d=length(l); portee=d; force=vec3(1.,.76,.54)*f*1.60*2.9*FORCE/(d*d+.25)*(p.z<.03?.40*smoothstep(HC+1.50,HC+.9,p.y):1.); return l/d; }
// les ballons flottent au bout de leurs fils, presque ensemble (sinon ils se traverseraient) : uGeste.x, le temps, de 0 (l'image fixe) à un tour
vec3 flotte(float k){ vec2 a=vec2(uGeste.x+k*.25,uGeste.x+k*.5+.8), b=vec2(k*.25,k*.5+.8); return vec3(.070*(sin(a.x)-sin(b.x)),.016*(cos(a.y)-cos(b.y)),.030*(cos(a.x)-cos(b.x))); }
void ballon(inout vec2 r, vec3 q, float k){ float d=galet(q*vec3(1.,1.-.10*step(q.y,0.)*min(-q.y*6.,1.),1.),vec3(.125,.150,.125)); d=min(d,max(length(q.xz)-.014+.12*(q.y+.150),abs(q.y+.163)-.014)); if(d*.85<r.x){ if(k<0.) r=vec2(d*.85,37.); else { r=vec2(d*.85,30.); gT=k; } } }
vec2 scene(vec3 p){ seule=0; ${FOND}
  { float t=pav(p,vec3(0.,HC-.030,.32),vec3(6.,.030,.50),.010); t=min(t,pav(p,vec3(0.,.040,.32),vec3(6.,.045,.46),.008)); r=mini(r,vec2(t,6.)); }
  float sol=r.x; if(BLOC<0) return r; float i=BLOC<9?float(BLOC):rang(p.x); vec3 q=p-vec3(X0+i*PAS,HC,.26); float g=boite(q-vec3(0.,.56,.0),vec3(.84,.60+JEU(.10),.42)); if(g>.12) return mini(r,vec2(g-.05,6.));
  { vec3 v=q-vec3(-.385,0.,.14); support(r,v,.455); telephone(r,v-vec3(0.,.012,0.),.455,vec2(600.*i,0.),vec2(585.,1266.)); }
  vec3 v=q-vec3(.32,0.,.115); // à distance du mur et de sa plinthe
  if(i<.5){ r=mini(r,vec2(min(cyl(v-vec3(0.,.040,0.),.330,.040,.010),cyl(v-vec3(0.,.120,0.),.270,.042,.010)),6.)); aube(r,v-vec3(0.,.162,-.02),.62); } // le lancement
  else if(i<1.5){ // la campagne : un porte-voix
    r=mini(r,vec2(fut(v,.150,.34),6.)); vec3 w=v-vec3(-.02,.565,.0); w.xy=tourne(-.30)*w.xy; w.xz=tourne(.42)*w.xz; float x=w.x, l=length(w.yz); float R=mix(.050,.225,smoothstep(-.22,.30,x)*.45+.55*clamp((x+.22)/.52,0.,1.)); float c=max(abs(l-R)-.011,abs(x-.04)-.26)*.80; if(c<r.x) r=vec2(c,l<R?30.:37.); if(r.y>29.5&&r.y<30.5&&c<=r.x) gT=7.;
    r=mini(r,vec2((length(vec2(l-.228,x-.302))-.013)*.9,10.)); platre(r,max(l-.062,abs(x+.255)-.050)-.004,7.); r=mini(r,vec2(max(l-.040,abs(x+.330)-.030)-.004,10.)); { vec3 h=w-vec3(-.02,-.165,0.); float o=max(abs(length(vec2(h.x*1.5,h.y))-.080)-.013,abs(h.z)-.018); platre(r,max(o,h.y-.040)*.6,7.); } r=mini(r,vec2(tige(v,vec3(-.02,.33,0.),vec3(-.035,.50,0.),.015),10.)); }
  else if(i<2.5){ // l'événement : trois ballons
    r=mini(r,vec2(min(cyl(v-vec3(0.,.040,0.),.300,.040,.010),cyl(v-vec3(0.,.100,0.),.110,.040,.010)),6.)); vec3 a=vec3(0.,.135,0.); r=mini(r,vec2(length(v-a)-.020,10.)); PIECE(1,ballon(r,v-vec3(-.165,.760,.02)-flotte(0.),10.); ballon(r,v-vec3(.155,.840,-.02)-flotte(1.),-1.); ballon(r,v-vec3(-.020,1.070,-.10)-flotte(2.),7.); ballon(r,v-vec3(.020,.575,.12)-flotte(3.),12.);
    for(int k=0;k<4;k++){ vec3 b=(k==0?vec3(-.165,.590,.02):k==1?vec3(.155,.670,-.02):k==2?vec3(-.020,.900,-.10):vec3(.020,.405,.12))+flotte(float(k)); r=mini(r,vec2(tige(v,a,b,.0026),13.)); }) }
  else { // la liste : une boîte aux lettres et sa première enveloppe
    vec3 w=v-vec3(.0,.535,-.04); r=mini(r,vec2(cyl(v-vec3(0.,.030,-.04),.230,.030,.010),6.)); r=mini(r,vec2(max(length(v.xz+vec2(0.,.04))-.028,abs(v.y-.22)-.22),10.)); vec2 e=vec2(abs(w.x)-.180,max(abs(w.x)-.180,-w.y-.130)); float s=w.y>0.?length(w.xy*vec2(1.,1.))-.180:max(abs(w.x)-.180,-w.y-.130); float c=max(s,abs(w.z)-.150)-.006; platre(r,c,11.); platre(r,max(abs(s+.012)-.010,abs(w.z-.158)-.012)-.002,10.); platre(r,pav(w,vec3(0.,.010,.160),vec3(.105,.010,.006),.003),7.);
    vec3 u=v-vec3(.235,.098,.20); float n=pav(u,vec3(0.),vec3(.150,.098,.010),.006); platre(r,n,7.); float f=max(abs(u.y-(.092-.80*(.150-abs(u.x)))-.0)*.78-.0035,abs(u.z-.011)-.003); platre(r,max(f,max(abs(u.x)-.146,-u.y-.03)),10.); float o=max(length(u.xy-vec2(0.,-.022))-.027,abs(u.z-.013)-.006)-.002; if(o<r.x) r=vec2(o,37.); 
    PIECE(1,vec3 k=w-vec3(.198,.0,.05); k.yz=tourne(uGeste.x)*k.yz; r=mini(r,vec2(tige(k,vec3(0.),vec3(0.,.215,0.),.008),10.)); if(pav(k,vec3(0.,.185,.042),vec3(.006,.034,.050),.002)<r.x) r=vec2(pav(k,vec3(0.,.185,.042),vec3(.006,.034,.050),.002),37.);) } // le drapeau de la boîte : uGeste.x, baissé
  if(r.x<sol&&seule<1) seule=2; return r; }
` + MATIERES + PIERRES();

/* ---------- 5. Deux semaines, quatre au plus ----------
   Le jour. Un grand calendrier de pierre : quatre lignes de sept jours en relief. Deux semaines pleines, deux plus claires ; les deux
   jours de mise en ligne sont en laiton. À côté, la page est déjà sur le téléphone. */
L.calendrier = TETE + JOUR() + COMMUN + PAGE + FENETRE('2.52', '1.34', '1.76', '1.58') + `
vec2 scene(vec3 p){ ${NU}
  { float s=pav(p,vec3(2.34,.040,.70),vec3(1.94,.040,.64),.012); s=min(s,pav(p,vec3(1.90,.120,.52),vec3(1.08,.040,.30),.010)); s=min(s,pav(p,vec3(3.42,.150,.66),vec3(.37,.075,.30),.010)); r=mini(r,vec2(s,6.)); }
  { vec3 q=p-vec3(1.90,.160+.890,.46); float g=boite(q,vec3(1.02,.90,.12)); if(g>.12) r=mini(r,vec2(g-.05,6.)); else {
    r=mini(r,vec2(corps(q,vec2(1.000,.890),.045,.070,.014),6.)); float e=max(abs(coins(q.xy,vec2(.955,.845),.050))-.006,abs(q.z-.045)-.006); r=mini(r,vec2(e,10.));
    { vec3 v=q-vec3(0.,.650,.047); plaque(r,v,vec2(.84,.1145),.005,.02,vec2(2280.,1400.),vec2(1100.,150.)); }
    vec2 c=vec2(clamp(floor(q.x/.254+.5),-3.,3.),clamp(floor((.330-q.y)/.318+.5),0.,3.)); vec3 v=q-vec3(c.x*.254,.330-c.y*.318,.052); float d=corps(v,vec2(.104,.132),.026,.038,.012); bool fin=c.x>2.5&&(c.y==1.||c.y==3.); if(d<r.x){ if(fin) r=vec2(d,10.); else if(c.y<1.5) r=vec2(d,37.); else { r=vec2(d,30.); gT=6.; } }
    if(fin){ vec2 u=v.xy+vec2(.004,.006); float k=min(length(u-vec2(-.045,-.002)-vec2(.032,-.032)*clamp(dot(u-vec2(-.045,-.002),vec2(.032,-.032))/.002048,0.,1.)),length(u-vec2(-.013,-.034)-vec2(.066,.074)*clamp(dot(u-vec2(-.013,-.034),vec2(.066,.074))/.009832,0.,1.)))-.0105; platre(r,max(k,abs(v.z-.028)-.008)-.002,7.); } } }
  telephone(r,p-vec3(3.42,.237,.70),.560,vec2(680.,0.),vec2(780.,1688.)); support(r,p-vec3(3.42,.225,.70),.56);
  { vec3 q=p-vec3(1.36,.080,1.10); q.xz=tourne(-.12)*q.xz; float o=max(length(q.yz-vec2(.050,0.))-.048,abs(q.x)-.34); o=max(o,-(length(q.yz-vec2(.050,0.))-.030)); platre(r,o,7.); if(max(length(q.yz-vec2(.050,0.))-.051,abs(q.x-.02)-.030)<r.x) r=vec2(max(length(q.yz-vec2(.050,0.))-.051,abs(q.x-.02)-.030),37.); }
  { vec3 q=p-vec3(2.62,.080,1.12); vec3 a=vec3(-.24,.0135,.05), b=vec3(.16,.0135,-.05); if(tige(q,a,b,.0135)<r.x) r=vec2(tige(q,a,b,.0135),10.); r=mini(r,vec2(tige(q,b,b+normalize(b-a)*.046,.0065),13.)); }
  return r; }
` + MATIERES + SOLS('smoothstep(1.0,2.2,p.x)');

/* ---------- 6. La version A et la version B ----------
   La nuit. La même page en deux versions, chacune sa lettre et son bouton : le test A/B compris dans le prix. */
L.versions = TETE + NUITS() + COMMUN + PAGE + `
const vec3 VA=vec3(1.55,.22,.60), VB=vec3(3.02,.22,.60);
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ if(rnd()<.4){ force=ECLAT*2.5*(p.z<.03?.32:1.); return SOLEIL; }
  vec3 o=p.x<2.285?VA:VB; vec3 l=o+vec3(-.45,2.10,1.10)+(vec3(rnd(),rnd(),rnd())-.5)*.10-p; float d=length(l); portee=d; force=vec3(1.,.74,.52)*(o.x>2.?1.12:.90)*1.6*3.7*FORCE*smoothstep(.75,.42,abs(p.x-o.x))/(d*d+.3)*(p.z<.03?.40*smoothstep(2.25,1.40,p.y):1.); return l/d; }
float trait2(vec2 p, vec2 a, vec2 b){ vec2 u=p-a, v=b-a; return length(u-v*clamp(dot(u,v)/dot(v,v),0.,1.)); }
float rondin(vec2 p, vec2 b){ float a=b.y; vec2 q=vec2(p.x,abs(p.y))-b+a; float d=p.x>0.?length(max(q,0.))+min(max(q.x,q.y),0.)-a:abs(p.y)-b.y; return max(d,-p.x-b.x); }
vec2 scene(vec3 p){ ${NU}
  for(int k=0;k<2;k++){ vec3 o=k==0?VA:VB, q=p-o; float s=pav(q,vec3(0.,-.180,0.),vec3(.69,.040,.52),.012); s=min(s,pav(q,vec3(0.,-.070,-.02),vec3(.63,.070,.40),.012)); r=mini(r,vec2(s,6.));
    float g=boite(q-vec3(0.,.80,0.),vec3(.66,.90,.4)); if(g>.15){ r=mini(r,vec2(g-.06,6.)); continue; }
    support(r,q-vec3(.20,0.,.02),.74); telephone(r,q-vec3(.20,.012,.02),.740,k==0?vec2(2400.,0.):vec2(3000.,0.),vec2(585.,1266.));
    vec2 u=q.xy-vec2(-.420,.022); float d; if(k==0){ d=min(trait2(u,vec2(-.135,.022),vec2(0.,.392)),trait2(u,vec2(.135,.022),vec2(0.,.392))); d=min(d,trait2(u,vec2(-.080,.140),vec2(.080,.140)))-.036; } else { d=abs(rondin(u-vec2(-.012,.309),vec2(.092,.083)))-.036; d=min(d,abs(rondin(u-vec2(.002,.122),vec2(.106,.104)))-.036); }
    d=length(max(vec2(d,abs(q.z-.14)-.050)+.008,0.))+min(max(d,abs(q.z-.14)-.050)+.008,0.)-.008; if(d<r.x){ if(k==1) r=vec2(d,37.); else { r=vec2(d,30.); gT=7.; } } }
  return r; }
` + MATIERES + PIERRES();

/* ---------- 7. Les visites entrent, des clients sortent ----------
   Le jour. L'ordinateur donne les chiffres en clair ; un entonnoir de laiton reçoit des billes blanches, des billes framboise en sortent. */
L.entonnoir = TETE + JOUR({ s: '-.40,.54,.74' }) + COMMUN + PAGE + FENETRE('-2.45', '1.36', '1.80', '1.58').replace('return SOLEIL', '\n#ifdef BILLE\nforce=ECLAT;\n#endif\n#ifdef OMBRE\nforce=vec3(0.);\n#endif\nreturn SOLEIL') + `
// SANSBILLES : le décor sans les billes framboise, qui tombent dans la page (billes.mjs) ; BILLE : l'une d'elles, seule en l'air
void bille(inout vec2 r, vec3 q, float R, float k){ float d=length(q)-R; if(d<r.x){ if(k<0.) r=vec2(d,37.); else { r=vec2(d,30.); gT=k; } } }
vec2 scene(vec3 p){ ${NU}
  { float s=pav(p,vec3(-2.44,.040,.72),vec3(1.98,.040,.64),.012); r=mini(r,vec2(s,6.)); }
  moniteur(r,p-vec3(-2.90,.080,.52),1.720,vec2(2280.,0.),vec2(1600.,1000.));
  { vec3 q=p-vec3(-1.36,.080,.74); float g=boite(q-vec3(0.,.86,0.),vec3(.44,.92,.44)); if(g>.15) r=mini(r,vec2(g-.06,6.)); else {
    r=mini(r,vec2(min(cyl(q-vec3(0.,.034,0.),.40,.034,.010),cyl(q-vec3(0.,.090,0.),.34,.028,.010)),6.));
    float l=length(q.xz), y=q.y; float R=y>1.02?mix(.075,.360,pow(clamp((y-1.02)/.42,0.,1.),.85)):.075; float c=max(abs(l-R)-.011,abs(y-1.11)-.330)*.70; r=mini(r,vec2(c,10.)); r=mini(r,vec2(length(vec2(l-.362,y-1.440))-.020,10.));
    { float a=atan(q.z,q.x), k=floor(a/2.0944+.5)*2.0944; vec2 o=vec2(cos(k+.5236),sin(k+.5236)); a=atan(dot(q.xz,vec2(-.5,.8660)),dot(q.xz,vec2(.8660,.5))); k=floor(a/2.0944+.5)*2.0944+.5236; o=vec2(cos(k),sin(k)); r=mini(r,vec2(tige(q,vec3(o.x*.285,.10,o.y*.285),vec3(o.x*.285,1.265,o.y*.285),.011),10.)); }
    if(y>1.25){ for(int i=0;i<7;i++){ float a=float(i)*.8976+.3; bille(r,q-vec3(cos(a)*.215,1.465+.012*mod(float(i),2.),sin(a)*.215),.082,mod(float(i),3.)<.5?10.:7.); } bille(r,q-vec3(-.062,1.558,.041),.082,7.); bille(r,q-vec3(.079,1.566,-.040),.080,10.); bille(r,q-vec3(.014,1.707,.004),.080,7.); }
    r=mini(r,vec2(coupelle(q-vec3(0.,.118,0.),.200),6.));
#ifndef SANSBILLES
    bille(r,q-vec3(0.,.640,0.),.062,-1.); for(int i=0;i<5;i++){ float a=float(i)*1.2566+.5; bille(r,q-vec3(cos(a)*.105,.300,sin(a)*.105),.062,-1.); } bille(r,q-vec3(0.,.392,.01),.062,-1.);
#endif
  } }
#ifdef BILLE
  bille(r,p-BILLE,.062,-1.);
#endif
  bille(r,p-vec3(-.86,.080+.062,1.02),.062,7.); bille(r,p-vec3(-.70,.080+.062,.90),.062,10.);
  return r; }
` + MATIERES + SOLS('smoothstep(-1.0,-2.2,p.x)');

/* ---------- 8. Un seul geste ----------
   Le matin. Le bouton, en grand, sur ses marches ; un curseur vient d'appuyer. À côté, la réponse est arrivée. */
L.geste = TETE + JOUR() + COMMUN + PAGE + FENETRE('2.52', '1.34', '1.76', '1.62') + `
float curseur(vec2 p){ vec2 v[7]; v[0]=vec2(0.,0.); v[1]=vec2(0.,-1.); v[2]=vec2(.235,-.785); v[3]=vec2(.385,-1.130); v[4]=vec2(.550,-1.060); v[5]=vec2(.400,-.720); v[6]=vec2(.710,-.705);
  float d=dot(p-v[0],p-v[0]), s=1.; for(int i=0,j=6;i<7;j=i,i++){ vec2 e=v[j]-v[i], w=p-v[i], b=w-e*clamp(dot(w,e)/dot(e,e),0.,1.); d=min(d,dot(b,b)); bvec3 c=bvec3(p.y>=v[i].y,p.y<v[j].y,e.x*w.y>e.y*w.x); if(all(c)||all(not(c))) s*=-1.; } return s*sqrt(d); }
vec2 scene(vec3 p){ ${NU}
  { vec3 q=p-vec3(2.72,0.,.62); float s=pav(q,vec3(0.,.045,.02),vec3(1.24,.045,.66),.012); s=min(s,pav(q,vec3(0.,.135,-.04),vec3(1.12,.047,.50),.012)); s=min(s,pav(q,vec3(0.,.330,-.08),vec3(.86,.150,.30),.012)); s=min(s,pav(q,vec3(0.,.500,-.08),vec3(.96,.028,.36),.010)); s=min(s,pav(p,vec3(1.14,.090,.80),vec3(.44,.090,.38),.012)); r=mini(r,vec2(s,6.)); }
  bouton(r,p-vec3(2.72,.528+.335,.56),1.900,vec2(3200.,1020.));
  { vec3 q=p-vec3(3.27,.775,.955); float g=boite(q-vec3(.20,-.33,0.),vec3(.26,.38,.06)); if(g>.10){ if(g-.03<r.x) r=vec2(g-.03,30.); } else { float a=curseur(q.xy/.47)*.47-.018; float d=length(max(vec2(a,abs(q.z)-.026)+.012,0.))+min(max(a,abs(q.z)-.026)+.012,0.)-.012; platre(r,d*.9,11.); float b=max(abs(a+.030)-.0045,abs(q.z-.026)-.004); platre(r,b,7.); } }
  telephone(r,p-vec3(1.14,.192,.82),.700,vec2(1480.,0.),vec2(780.,1688.)); support(r,p-vec3(1.14,.180,.82),.70);
  return r; }
` + MATIERES + SOLS('smoothstep(1.0,2.2,p.x)');
})();
