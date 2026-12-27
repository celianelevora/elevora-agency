/*
 * Les lieux de la page « Application web et mobile » (27/12/2026) : le quartier miniature. L'application suit la tournée d'une équipe ;
 * devant elle, le quartier de plâtre qu'elle pilote. Même moteur, mêmes matières, mêmes appareils que lieux-vitrine.js et lieux-boutique.js,
 * chargés juste avant ; une pièce = un écran. Lumière lavande le jour, nuit indigo. Écrans : ecrans-application.mjs.
 */
(() => {
const L = window.LIEUX_SERVICES, { TETE, jour, nuit, OBJETS, ECRANS, ATELIER, PIERRES, MATIERE, NU, FOND, APPAREILS, avecAppareils } = window.COMMUNS_SERVICES;

/* ---------- le quartier ----------
   Matières en plus : 30 plâtre teinté (gT : 0 ivoire, 1 lavande, 2 framboise, 3 terre cuite, 4 indigo, 5 feuillage, 6 rose, 7 blanc, 8 lavande pâle, 9 framboise profonde),
   32 l'eau, 33 une vitre le jour. */
const VILLE = `
#ifndef CARREAUX
#define CARREAUX 0.
#endif
void platre(inout vec2 r, float d, float t){ if(d<r.x){ r=vec2(d,30.); gT=t; } }
// les ouvertures d'une façade, taillées dans le mur w ; q depuis le milieu du pied, b demi-largeur, hauteur, demi-profondeur ; pas : largeur et hauteur d'une travée ; a : part des fenêtres allumées
void facade(inout vec2 r, inout float w, vec3 q, vec3 b, vec2 pas, float a, float porte){
  vec3 v=vec3(q.xy,q.z-b.z); float l=b.x, cote=0.; if(abs(q.x)-b.x>abs(q.z)-b.z){ v=vec3(q.z,q.y,abs(q.x)-b.x); l=b.z; cote=7.; }
  float nx=max(floor(2.*l/pas.x+.25),1.), px=2.*l/nx, ny=max(floor((b.y-.03)/pas.y+.3),1.), py=(b.y-.02)/ny; vec2 i=vec2(clamp(floor((v.x+l)/px),0.,nx-1.),clamp(floor(v.y/py),0.,ny-1.)); vec2 c=vec2(v.x+l-(i.x+.5)*px,v.y-(i.y+.5)*py-.012), t=vec2(px*.27,py*.31);
  bool p=porte>.5&&cote<1.&&i.y<.5&&abs(i.x-floor(nx*.5))<.5; if(p){ t=vec2(min(px*.30,.040),py*.40); c.y=v.y-t.y-.004; }
  float o=max(abs(c.x)-t.x,abs(c.y)-t.y); w=max(w,-max(o,-v.z-.013)); platre(r,max(abs(o-.004)-.0045,abs(v.z)-.0055),7.); if(!p) platre(r,max(max(abs(c.x)-t.x-.012,abs(c.y+t.y+.006)-.004),abs(v.z)-.011),7.);
  float d=max(o-.002,abs(v.z+.014)-.003); if(p) platre(r,d,4.); else { d=max(o-.002,abs(v.z+.014)-.003); if(h3(vec3(i+3.,cote+floor(b.x*91.)))<a) lampe(r,d,vec3(2.3,1.34,.60)); else if(d<r.x) r=vec2(d,33.); platre(r,max(max(min(abs(c.x),abs(c.y-t.y*.25))-.0022,o),abs(v.z+.009)-.003),7.); } }
// une maison à deux pans, faîte dans le sens de la largeur ; t : la montée du toit ; k : mur, toit
void maison(inout vec2 r, vec3 q, vec3 b, float t, vec2 k, float a){ float H=b.y+t; float g=boite(q-vec3(0.,H*.5+.02,0.),vec3(b.x+.03,H*.5+.05,b.z+.045)); if(g>.09){ if(g-.04<r.x) r=vec2(g-.04,30.); return; }
  vec2 n=normalize(vec2(t,b.z)); float l=dot(vec2(abs(q.z),q.y-H),n), w=max(boite(q-vec3(0.,H*.5,0.),vec3(b.x,H*.5,b.z)),l+.006); facade(r,w,q,b,vec2(.125,.150),a,1.); platre(r,w*.95,k.x);
  float s=max(max(abs(l-.004)-.010,abs(q.x)-b.x-.016),abs(q.z)-b.z-.030); s=max(s,b.y-.034-q.y); platre(r,s*.95-.001,k.y); platre(r,boite(vec3(q.x,q.y-H-.012,q.z),vec3(b.x+.018,.006,.010))-.003,k.y);
  platre(r,boite(q-vec3(b.x*.52,H-.010,-b.z*.30),vec3(.022,.062,.022))-.002,k.x); platre(r,boite(q-vec3(b.x*.52,H+.056,-b.z*.30),vec3(.028,.006,.028))-.002,7.); }
// un immeuble à toit plat, sa corniche, son soubassement
void immeuble(inout vec2 r, vec3 q, vec3 b, float k, float a){ float g=boite(q-vec3(0.,b.y*.5+.02,0.),vec3(b.x+.03,b.y*.5+.05,b.z+.03)); if(g>.09){ if(g-.04<r.x) r=vec2(g-.04,30.); return; }
  float w=boite(q-vec3(0.,b.y*.5,0.),vec3(b.x,b.y*.5,b.z)-.003)-.003; facade(r,w,q,b,vec2(.135,.165),a,1.); platre(r,w*.95,k); float c=boite(q-vec3(0.,b.y,0.),vec3(b.x+.018,.012,b.z+.018))-.003; c=max(c,-boite(q-vec3(0.,b.y+.02,0.),vec3(b.x-.012,.024,b.z-.012))); platre(r,c,7.); platre(r,boite(q-vec3(0.,.012,0.),vec3(b.x+.010,.012,b.z+.010))-.002,7.); platre(r,boite(q-vec3(-b.x*.35,b.y+.030,-b.z*.2),vec3(.045,.030,.040))-.003,k); }
void arbre(inout vec2 r, vec3 q, float h){ float g=length(q-vec3(0.,h*.55,0.))-h*.55; if(g>.08){ if(g-.03<r.x) r=vec2(g-.03,30.); return; } vec3 v=q-vec3(0.,h*.66,0.); float f=galet(v,vec3(.30,.36,.30)*h)-.030*h*(bruit(q*34./(h*2.2))+.6*bruit(q*80./(h*2.2)+4.)-.8); platre(r,f*.75,5.); r=mini(r,vec2(tige(q,vec3(0.),vec3(0.,h*.45,0.),h*.035),16.)); }
void cypres(inout vec2 r, vec3 q, float h){ float g=boite(q-vec3(0.,h*.5,0.),vec3(h*.16,h*.5,h*.16)); if(g>.08){ if(g-.03<r.x) r=vec2(g-.03,30.); return; } vec3 v=q-vec3(0.,h*.52,0.); float f=galet(v,vec3(.135,.48,.135)*h)-.018*h*(bruit(q*vec3(60.,26.,60.)/(h*1.8))-.5); platre(r,f*.7,5.); }
// une épingle de plan ; q depuis sa pointe, h sa hauteur
void epingle(inout vec2 r, vec3 q, float h, float k){ float R=.285*h, a=.014*h, H=h-R-a, B=(a-R)/H, A=sqrt(1.-B*B); vec2 p=vec2(length(q.xz),q.y-a); float u=dot(p,vec2(-B,A)), d=u<0.?length(p)-a:u>A*H?length(p-vec2(0.,H))-R:dot(p,vec2(A,B))-a; if(k>1.5&&k<2.5){ if(d<r.x) r=vec2(d,19.); } else platre(r,d,k); vec3 v=q-vec3(0.,h-R,R*.86); platre(r,galet(v,vec3(.42,.42,.26)*R),7.); }
// un ruban posé au sol, de a vers b : la route de la tournée
float ruban(vec3 q, vec2 a, vec2 b, float l){ vec2 u=q.xz-a, v=b-a; float d=length(u-v*clamp(dot(u,v)/dot(v,v),0.,1.))-l; return max(d,abs(q.y)-.006)-.002; }
// la camionnette de l'équipe, q depuis le milieu de son sol, vers la droite ; h sa hauteur
int roue=0; void camion(inout vec2 r, vec3 q, float h){ roue=0; q/=h; float g=boite(q-vec3(0.,.5,0.),vec3(1.05,.52,.42)); if(g>.25){ if((g-.10)*h<r.x) r=vec2((g-.10)*h,30.); return; } vec3 v=vec3(q.x,q.y,abs(q.z));
  float c=pav(q,vec3(-.27,.57,0.),vec3(.70,.40,.36),.05); float k=pav(q,vec3(.62,.44,0.),vec3(.34,.27,.35),.06); vec2 n=normalize(vec2(.62,.78)); k=min(k,max(pav(q,vec3(.52,.66,0.),vec3(.30,.28,.34),.05),dot(vec2(q.x-.86,q.y-.62),n))); for(int i=0;i<2;i++) { float x=i==0?-.58:.56; c=max(c,-(length(vec2(q.x-x,q.y-.17))-.205)); k=max(k,-(length(vec2(q.x-x,q.y-.17))-.205)); }
  platre(r,c*h,7.); if(k*h<r.x) r=vec2(k*h,19.); float e=max(abs(q.y-.40)-.035,abs(abs(q.z)-.361)-.004); platre(r,max(e,abs(q.x+.27)-.66)*h,2.);
  float w=max(boite(v-vec3(.60,.72,.335),vec3(.13,.115,.012)),dot(vec2(q.x-.80,q.y-.62),n)); w=min(w,max(boite(q-vec3(.80,.70,0.),vec3(.20,.13,.27)),abs(dot(vec2(q.x-.866,q.y-.62),n))-.006)); if(w*h<r.x) r=vec2(w*h,33.);
  float x=min(abs(q.x+.58),abs(q.x-.56)); float R=length(vec2(x,q.y-.17)); r=mini(r,vec2((max(R-.165,abs(v.z-.30)-.070)-.008)*h,8.)); vec2 m=vec2(q.x>0.?q.x-.56:q.x+.58,q.y-.17); float t=mod(atan(m.y,m.x)-uGeste.w,1.2566371)-.6283185; vec2 u=length(m)*vec2(cos(t),sin(t))-vec2(.070,0.); float avant=r.x; platre(r,max(max(R-.118,abs(v.z-.335)-.045),-max(length(u)-.029,.020-abs(v.z-.335)))*h,7.); if(r.x<avant) roue=1; }
// le petit support d'aluminium d'un appareil debout ; q depuis le milieu du sol, l la largeur de l'appareil : il se pose à .012
void support(inout vec2 r, vec3 q, float l){ metal(r,pav(q,vec3(0.,.006,-.012),vec3(l*.30,.006,.080),.003),vec3(9.)); metal(r,pav(q,vec3(0.,.011,.055*l+.010),vec3(l*.24,.007,.0035),.0025),vec3(9.)); metal(r,pav(q,vec3(0.,l*.40,-.055*l-.010),vec3(l*.16,l*.40,.004),.003),vec3(9.)); }
// une base de données : trois tambours de colonne, une fine lumière entre eux ; h la hauteur
void tambours(inout vec2 r, vec3 q, float R, float h){ float g=cyl(q-vec3(0.,h*.5,0.),R+.03,h*.5+.02,.01); if(g>.10){ if(g-.05<r.x) r=vec2(g-.05,6.); return; } float e=h/3., i=clamp(floor(q.y/e),0.,2.); vec3 v=q-vec3(0.,(i+.5)*e,0.); r=mini(r,vec2(cyl(v,R,e*.5-.014,.016),6.)); r=mini(r,vec2(max(abs(length(q.xz)-R-.001)-.004,abs(v.y-e*.20)-.006),10.)); lampe(r,cyl(q-vec3(0.,h*.5,0.),R-.022,h*.5-.02,.004),vec3(.95,.72,2.10)); for(int k=0;k<3;k++) lampe(r,length(v-vec3(-.09+.036*float(k),-e*.10,sqrt(R*R-.0081)+.001))-.0085,k<1?vec3(2.6,.40,1.0):vec3(.5,1.0,2.6)); }
float carre(vec2 w, vec2 b, float a){ return 1.-smoothstep(-.035,.035,coins(w,b,a)); } // la lumière entre par une fenêtre en forme d'icône
`;
const PLATRES = avecAppareils(MATIERE).replace('vec3 c;', `vec3 c;
  if(m>32.5&&m<34.){ brillant=.10; rug=.02; return vec3(.10,.12,.24); }
  if(m>31.5&&m<32.5){ brillant=.22; rug=.03; n=normalize(n+vec3(bruit(p*vec3(22.,1.,9.))-.5,0.,bruit(p*vec3(22.,1.,9.)+5.)-.5)*.10); return vec3(.30,.42,.80); }
  if(m>29.5&&m<31.5){ float g=bruit(p*150.); n=normalize(n+.030*(vec3(g,bruit(p*150.+9.),bruit(p*150.+21.))-.5)); brillant=.03; rug=.22; float t=gT;
    c=t<.5?vec3(.86,.83,.81):t<1.5?vec3(.44,.43,.76):t<2.5?vec3(.52,.055,.20):t<3.5?vec3(.68,.32,.19):t<4.5?vec3(.13,.115,.31):t<5.5?mix(vec3(.24,.34,.25),vec3(.42,.52,.36),bruit(p*60.)):t<6.5?vec3(.80,.44,.54):t<7.5?vec3(.91,.89,.88):t<8.5?vec3(.60,.585,.80):vec3(.36,.020,.105); if(t>8.5){ brillant=.05; rug=.26; } return c*(.95+.08*g); }`);
const LAVANDE = '.935,.930,1.075';
// le sol reste nu là où un texte descend jusqu'à lui : ni joint ni veine derrière les mots
const DALLES = (nu) => PIERRES(LAVANDE, nu).replace('return k*IVOIRE;', `float nu=${nu}; brillant=mix(.22,brillant,nu); return mix(marbre(p*1.25,.02)*.91,k,nu)*IVOIRE;`);
const JOUR = (x = {}) => jour({ s: '-.60,.54,.59', e: '1.98,1.60,1.30', g: '1.02,.97,1.10', d: '.78,.80,1.20', base: '.120', cote: '.95', large: '.014', ...x });
const NUITS = (x = {}) => nuit({ s: '-.58,.62,.53', e: '.28,.30,.56', g: '.040,.036,.108', d: '.046,.036,.100', ...x });
// les objets qui pourront bouger (camion, grue, roues dentées) : PIECE(n, ...), toujours la dernière chose posée. Sans CALQUE, rien ne change ;
// CALQUE 0 : la scène sans eux ; CALQUE n : la pièce n seule, sur fond transparent (tâches « -fond », « -camion », « -grue », « -roue »)
const CALQUES = `
#ifndef CAMION
#define CAMION true
#endif
#ifndef CALQUE
#define PIECE(n,POSE) POSE
#elif CALQUE==0
#define PIECE(n,POSE)
#else
#define PIECE(n,POSE) { float avant=r.x; POSE; if(r.x<avant) seule=n; }
#endif
`;
const COMMUN = OBJETS + ECRANS + ATELIER + APPAREILS + VILLE + CALQUES;
Object.assign(window.COMMUNS_SERVICES, { VILLE, PLATRES, CALQUES }); // pour lieux-landing.js

/* ---------- 1. L'application et son quartier ----------
   Le matin. Sur une terrasse, le téléphone et la tablette, de face. À leurs pieds, le quartier de plâtre : la route rose de la tournée,
   la camionnette, la rivière, et l'épingle plantée devant la maison bleue. */
L.quartier = TETE + JOUR() + COMMUN + `
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ vec2 q=p.xy-SOLEIL.xy/SOLEIL.z*p.z; force*=.46+.66*carre(q-vec2(2.55,1.62),vec2(1.95,1.62),.70); return SOLEIL; }
const float T0=.085, T1=.330;
float dos(float x){ return .046*(1.-smoothstep(.13,.46,abs(x-2.12))); } // la hauteur de la chaussée : elle ne monte que pour passer le pont
vec2 scene(vec3 p){ seule=0; ${NU}
  { float s=pav(p,vec3(2.42,.036,.98),vec3(2.16,.036,.80),.012); s=min(s,pav(p,vec3(2.46,.2085,.42),vec3(1.86,.1215,.36),.012)); r=mini(r,vec2(s,6.)); platre(r,pav(p,vec3(2.42,.078,1.02),vec3(2.10,.007,.74),.003),0.); }
  telephone(r,p-vec3(1.66,T1+.012,.58),.460,vec2(2828.,0.),vec2(780.,1688.)); support(r,p-vec3(1.66,T1,.58),.46); // à côté de la tablette, un téléphone de vraie taille : 71,5 mm contre 178
  tablette(r,p-vec3(2.66,T1+.012,.46),1.130,vec2(1640.,0.),vec2(1148.,1652.)); support(r,p-vec3(2.66,T1,.46),1.13);
  // derrière, les immeubles
  immeuble(r,p-vec3(.88,T1,.24),vec3(.215,.92,.15),0.,0.); immeuble(r,p-vec3(1.27,T1,.20),vec3(.135,.62,.13),1.,0.); immeuble(r,p-vec3(3.62,T1,.24),vec3(.215,1.16,.15),1.,0.); immeuble(r,p-vec3(4.02,T1,.22),vec3(.145,.80,.13),0.,0.);
  { vec3 q=p-vec3(0.,T0,0.); float g=boite(p-vec3(2.42,.30,1.20),vec3(2.2,.34,.60)); if(g>.12) return mini(r,vec2(g-.05,30.));
    float w=q.x-2.02-.10*sin(q.z*5.+1.); if(max(abs(w)-.105,abs(q.y)-.004)<r.x&&abs(q.z-1.27)<.485) r=vec2(max(abs(w)-.105,abs(q.y)-.004)*.9,32.); platre(r,max(abs(abs(w)-.118)-.012,abs(q.y-.006)-.012)*.9+step(.485,abs(q.z-1.27)),7.); // la rivière, ses quais
    { vec3 v=q-vec3(2.12,0.,1.36); float y=v.y-dos(q.x), b=max(max(y,-v.y-.004),max(abs(v.z)-.096,abs(v.x)-.47)); b=max(b,-(length(vec2(v.x,(v.y+.004)*3.2))-.098)); b=min(b,max(max(-v.z-.097,.087+v.z),max(abs(y-.012)-.014,abs(v.x)-.30))); platre(r,b*.85,0.); } // le pont, ses pentes et sa bordure du fond
    { float d=ruban(q-vec3(0.,.006+dos(q.x),0.),vec2(.42,1.36),vec2(4.42,1.36),.026)*.95; if(d<r.x) r=vec2(d,19.); } // la route de la tournée
    vec3 v=q-vec3(.66,0.,1.06); maison(r,v,vec3(.155,.165,.11),.105,vec2(0.,8.),0.); v=q-vec3(1.10,0.,1.08); maison(r,v,vec3(.135,.125,.10),.095,vec2(7.,8.),0.); v=q-vec3(1.52,0.,1.06); v.xz=v.zx*vec2(1.,-1.); maison(r,v,vec3(.120,.160,.125),.120,vec2(0.,7.),0.);
    v=q-vec3(2.50,0.,1.07); maison(r,v,vec3(.150,.135,.105),.105,vec2(7.,8.),0.); v=q-vec3(3.30,0.,1.00); maison(r,v,vec3(.190,.190,.120),.130,vec2(1.,4.),0.);
    arbre(r,q-vec3(.41,0.,1.12),.26); arbre(r,q-vec3(1.80,0.,1.12),.23); arbre(r,q-vec3(2.24,0.,1.08),.25); cypres(r,q-vec3(2.80,0.,1.05),.36); cypres(r,q-vec3(3.62,0.,1.02),.42); cypres(r,q-vec3(.88,0.,1.09),.30); 
    // ce qui est devant la route : le camion passe derrière. SANSDEVANT : invisible pour l'oeil, mais son ombre compte toujours
    float derriere=r.x;
#ifdef SANSDEVANT
#define SANS regard
#else
#define SANS false
#endif
    if(!SANS) { vec3 v=q-vec3(.54,0.,1.365); float a=boite(v-vec3(0.,.105,0.),vec3(.205,.105,.112)); a=max(a,-boite(v-vec3(.03,.085,0.),vec3(.20,.092,.092))); platre(r,a*.95,1.); platre(r,pav(v,vec3(0.,.216,0.),vec3(.222,.010,.128),.003),7.); platre(r,pav(v,vec3(-.05,.120,.113),vec3(.070,.030,.004),.002),4.); // le dépôt, ouvert du côté de la route
      v=q-vec3(.74,0.,1.62); maison(r,v,vec3(.115,.085,.065),.070,vec2(0.,7.),0.); v=q-vec3(2.52,0.,1.63); maison(r,v,vec3(.115,.080,.062),.070,vec2(7.,8.),0.);
      epingle(r,q-vec3(3.02,0.,1.535),.40,2.); epingle(r,q-vec3(1.00,0.,1.535),.24,1.);
      arbre(r,q-vec3(2.28,0.,1.62),.17); arbre(r,q-vec3(1.60,0.,1.64),.14); arbre(r,q-vec3(1.80,0.,1.60),.19); arbre(r,q-vec3(2.76,0.,1.64),.14); arbre(r,q-vec3(3.20,0.,1.62),.15); arbre(r,q-vec3(.52,0.,1.62),.13); }
    if(!SANS){ vec3 v=q-vec3(2.12,0.,1.36); float y=v.y-dos(q.x); platre(r,max(max(v.z-.097,.087-v.z),max(abs(y-.012)-.014,abs(v.x)-.30))*.85,0.); } // la bordure de devant
    if(r.x<derriere) seule=5;
    // la camionnette : uGeste.x, son avance depuis sa place de l'image fixe ; .y, sa hauteur ; .z, son inclinaison sur la pente ; .w, le tour de ses roues
    { vec3 v=q-vec3(1.34+uGeste.x,.010+uGeste.y,1.365); v.xy=tourne(uGeste.z)*v.xy; float avant=r.x; if(CAMION) camion(r,v,.165); if(r.x<avant) seule=1; } }
  return r; }
` + PLATRES + DALLES('smoothstep(1.0,2.2,p.x)');

/* ---------- 2. Trois maisons éclairées ----------
   La nuit, une petite scène sous chaque colonne : le garage où tout commence et la première version ; le tableur, et la tablette qui le
   remplace ; le carnet du porteur de projet, et son idée devenue application. */
L.maisons = TETE + NUITS() + COMMUN + `
const vec3 A=vec3(-2.46,.10,.62), B=vec3(-.22,.10,.62), C=vec3(2.24,.10,.62);
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ if(rnd()<.35){ force=ECLAT*2.8*(p.z<.03?.30:1.); return SOLEIL; }
  { vec3 v=p-A-vec3(-.34,0.,-.16); if(abs(v.x)<.44&&abs(v.z)<.285&&v.y<.60&&v.y>-.01){ vec3 l=vec3((rnd()-.5)*.36,.375,.02+(rnd()-.5)*.06)-v; float d=length(l); portee=max(d-.02,.01); force=vec3(1.,.72,.46)*.20*FORCE/(d*d+.05); return l/d; } } // la lampe du garage
  float i=p.x<-1.34?0.:p.x<1.01?1.:2.; vec3 o=i<.5?A:i<1.5?B:C; vec3 l=o+vec3(-.42,1.62,.90)+(vec3(rnd(),rnd(),rnd())-.5)*.10-p; float d=length(l); portee=d; float x=abs(p.x-o.x);
  force=vec3(1.,.70,.46)*1.54*2.2*FORCE*smoothstep(1.24,.55,x)/(d*d+.30)*(p.z<.03?.46*smoothstep(1.55,.75,p.y):1.); return l/d; }
vec2 scene(vec3 p){ seule=0; ${FOND}
  float sol=r.x; { float s=1e3; if(BLOCS(0)) s=pav(p,A-vec3(0.,.05,0.),vec3(1.00,.05,.56),.010); if(BLOCS(1)) s=min(s,pav(p,B-vec3(0.,.05,0.),vec3(1.00,.05,.56),.010)); if(BLOCS(2)) s=min(s,pav(p,C-vec3(0.,.05,0.),vec3(1.00,.05,.56),.010)); r=mini(r,vec2(s,6.)); }
  if(BLOCS(0)) { vec3 q=p-A; float g=boite(q-vec3(0.,.5,0.),vec3(1.05,.56,.6)); if(g>.15) r=mini(r,vec2(g-.06,6.)); else { // le garage
    { vec3 v=q-vec3(-.34,0.,-.16); vec3 b=vec3(.46,.50,.28); float w=boite(v-vec3(0.,.31,0.),vec3(b.x,.31,b.z)); vec2 n=normalize(vec2(.12,b.x)); float l=dot(vec2(abs(v.x),v.y-.62),n); w=max(w,l+.008); w=max(w,-boite(v-vec3(0.,.20,b.z),vec3(.335,.205,.46))); platre(r,w*.95,1.);
      float s=max(max(abs(l-.004)-.014,abs(v.z)-b.z-.040),abs(v.x)-b.x-.045); platre(r,s*.95,4.); float o=max(abs(max(abs(v.x)-.335,abs(v.y-.20)-.205)-.012)-.014,abs(v.z-b.z)-.010); platre(r,max(o,-v.y),7.);
      for(int k=0;k<1;k++) platre(r,pav(v,vec3(0.,.382-.052*float(k),b.z-.022-.006*float(k)),vec3(.334,.0235,.007),.003),7.); // la porte à demi levée
      lampe(r,pav(v,vec3(0.,.392,-.02),vec3(.22,.007,.05),.003),vec3(2.4,1.6,.95)); lampe(r,boite(v-vec3(0.,.555,b.z+.001),vec3(.060,.022,.004)),vec3(2.0,1.2,.55));
      vec3 w2=v-vec3(-.06,0.,.02); r=mini(r,vec2(pav(w2,vec3(0.,.150,0.),vec3(.215,.010,.10),.003),16.)); r=mini(r,vec2(pav(vec3(abs(w2.x),w2.y,abs(w2.z)),vec3(.19,.070,.075),vec3(.009,.075,.009),.002),16.)); moniteur(r,w2-vec3(-.02,.160,.0),.270,vec2(0.),vec2(1600.,1000.)); platre(r,pav(v,vec3(.235,.055,.0),vec3(.055,.055,.055),.004),8.); platre(r,pav(v,vec3(.240,.150,-.02),vec3(.040,.040,.040),.004),7.); }
    r=mini(r,vec2(pav(q,vec3(.44,.025,.10),vec3(.185,.025,.15),.008),6.)); telephone(r,q-vec3(.44,.062,.10),.300,vec2(2828.,0.),vec2(780.,1688.)); support(r,q-vec3(.44,.050,.10),.30); arbre(r,q-vec3(.78,0.,-.08),.44);
    arbre(r,q-vec3(-.90,0.,.18),.36); { vec3 v=q-vec3(.12,0.,.36); r=mini(r,vec2(max(length(v.xz)-.050-.12*v.y,abs(v.y-.045)-.045),14.)); } } }
  if(BLOCS(1)) { vec3 q=p-B; float g=boite(q-vec3(0.,.5,0.),vec3(1.05,.56,.6)); if(g>.15) r=mini(r,vec2(g-.06,6.)); else { // le tableur, puis l'application
    moniteurH(r,q-vec3(-.36,0.,-.10),.980,.110,vec2(0.,1024.),vec2(1600.,1000.)); r=mini(r,vec2(pav(q,vec3(.47,.040,.06),vec3(.21,.040,.15),.008),6.)); tablette(r,q-vec3(.45,.092,.08),.350,vec2(1640.,0.),vec2(1148.,1652.)); support(r,q-vec3(.45,.080,.08),.35); arbre(r,q-vec3(.84,0.,-.06),.42);
    { vec3 w=q-vec3(-.42,.010,.30); metal(r,pav(w,vec3(0.),vec3(.225,.007,.066),.005),vec3(9.)); vec2 c=w.xz/.0357; c-=clamp(floor(c+.5),vec2(-6.,-1.),vec2(6.,1.)); float k=boite(vec3(c.x*.0357,w.y-.009,c.y*.0357),vec3(.0132,.003,.0132))-.0022; r=mini(r,vec2(max(k,boite(w,vec3(.220,.05,.062))),13.)); }
    { vec3 v=q-vec3(.07,0.,.33); for(int k=0;k<3;k++){ vec3 u=v-vec3(0.,.022+.042*float(k),0.); u.xz=tourne(.16-.20*float(k))*u.xz; livre(r,u,vec3(.120,.020,.085),k==1?2.:float(k)); } } } }
  if(BLOCS(2)) { vec3 q=p-C; float g=boite(q-vec3(0.,.5,0.),vec3(1.05,.56,.6)); if(g>.15) r=mini(r,vec2(g-.06,6.)); else { // le carnet, puis l'application
    { vec3 v=q-vec3(-.44,.045,.06); vec2 b=vec2(.268,.375); vec3 u=v-vec3(0.,b.y,0.); r=mini(r,vec2(pav(u,vec3(0.,0.,-.022),vec3(b+.016,.012),.006),16.)); feuille(r,boite(u,vec3(b,.008)),vec2(3628.,0.),vec2(440.,616.),vec2(u.x/(2.*b.x)+.5,.5-u.y/(2.*b.y))); r=mini(r,vec2(pav(u,vec3(0.,b.y+.006,.002),vec3(.060,.020,.018),.005),10.)); r=mini(r,vec2(pav(v,vec3(0.,-.022,-.01),vec3(.22,.020,.075),.005),16.)); }
    maison(r,q-vec3(.06,0.,-.24),vec3(.25,.42,.17),.20,vec2(1.,4.),.75);
    telephone(r,q-vec3(.50,.012,.12),.262,vec2(3628.,640.),vec2(468.,1013.)); support(r,q-vec3(.50,0.,.12),.262);
    { vec3 a=vec3(-.30,.016,.42), b=vec3(-.02,.016,.36); teinte(r,tige(q,a,b,.0125),17.,0.); r=mini(r,vec2(tige(q,b,b+normalize(b-a)*.034,.006),13.)); } arbre(r,q-vec3(.82,0.,-.04),.40); platre(r,cyl(q-vec3(.10,.045,.36),.042,.045,.006),7.); } }
  if(r.x<sol) seule=max(seule,1); return r; }
` + PLATRES + PIERRES();

/* ---------- 3. Tout est relié ----------
   Le jour. L'ordinateur, le téléphone, la base de données en tambours de colonne et trois outils : un même câble rose les relie. */
L.relie = TETE + JOUR({ s: '-.46,.54,.70' }) + COMMUN + `
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ vec2 q=p.xy-SOLEIL.xy/SOLEIL.z*p.z; force*=.46+.66*carre(q-vec2(-2.45,1.40),vec2(1.95,1.50),.70); return SOLEIL; }
float cable(vec3 q, vec2 a, vec2 b){ vec2 u=q.xz-a, v=b-a; float t=clamp(dot(u,v)/dot(v,v),0.,1.); return length(vec3(u-v*t,q.y-.016))-.0145; }
vec2 scene(vec3 p){ seule=0; ${NU}
  { float s=pav(p,vec3(-2.42,.060,.72),vec3(1.98,.060,.64),.012); s=min(s,pav(p,vec3(-2.42,.024,.74),vec3(2.06,.024,.70),.010)); r=mini(r,vec2(s,6.)); }
  vec3 q=p-vec3(0.,.12,0.); float g=boite(q-vec3(-2.42,.80,.72),vec3(2.0,.84,.66)); if(g>.2) return mini(r,vec2(g-.08,6.));
  moniteur(r,q-vec3(-2.34,0.,.46),1.56,vec2(0.),vec2(1600.,1000.));
  tambours(r,q-vec3(-3.50,0.,.62),.285,.94);
  { vec3 v=q-vec3(-1.06,0.,.80); float s=min(cyl(v-vec3(0.,.035,0.),.150,.035,.008),cyl(v-vec3(0.,.440,0.),.135,.030,.008)); s=min(s,max(cannele(v.xz,.110,16.,.010),abs(v.y-.24)-.20)); r=mini(r,vec2(s,6.)); v.y-=.470; support(r,v,.20); telephone(r,v-vec3(0.,.012,0.),.200,vec2(3628.,640.),vec2(468.,1013.)); }
  for(int i=0;i<3;i++){ vec3 v=q-vec3(-2.72+.50*float(i),.0,1.10); float t=corps(v-vec3(0.,.165,0.),vec2(.135),.050,.046,.014); vec3 u=v-vec3(0.,.165,0.); if(t<r.x){ if(u.z>.044&&coins(u.xy,vec2(.128),.040)<0.){ r=vec2(t,18.); gC=vec2(3628.+156.*float(i),1690.); gS=vec2(150.); gU=vec2(u.x/.27+.5,.5-u.y/.27); } else { r=vec2(t,30.); gT=i==0?6.:i==1?7.:1.; } } r=mini(r,vec2(pav(v,vec3(0.,.013,0.),vec3(.085,.013,.050),.004),10.)); }
  { float c=cable(q,vec2(-3.50,.92),vec2(-3.50,1.20)); c=min(c,cable(q,vec2(-3.50,1.20),vec2(-1.06,1.20))); c=min(c,cable(q,vec2(-1.06,1.20),vec2(-1.06,.96))); c=min(c,cable(q,vec2(-2.34,.56),vec2(-2.34,1.20))); for(int i=0;i<3;i++) c=min(c,cable(q,vec2(-2.72+.50*float(i),1.12),vec2(-2.72+.50*float(i),1.20))); if(c<r.x) r=vec2(c,19.);
    for(int i=0;i<3;i++){ vec3 k=i==0?vec3(-3.50,0.,.940):i==1?vec3(-1.06,0.,.975):vec3(-2.34,0.,.640); r=mini(r,vec2(pav(q-k,vec3(0.,.020,0.),vec3(.028,.020,.034),.006),10.)); } }
  arbre(r,q-vec3(-.66,0.,.98),.22);
  return r; }
` + PLATRES + DALLES('smoothstep(-1.0,-2.2,p.x)');

/* ---------- 4. L'application et l'immeuble montent ensemble ----------
   La nuit, sur une longue console, quatre moments. À gauche de chacun, le même écran : au crayon, en maquette, par modules, fini. À
   droite, le même immeuble : son tracé, son volume, son chantier, ses fenêtres allumées. */
L.chantiers = TETE + NUITS() + COMMUN + `
const float PAS=1.772, X0=-2.668, HC=.13;
float rang(float x){ return clamp(floor((x-X0)/PAS+.5),0.,3.); }
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ if(rnd()<.4){ force=ECLAT*2.5*(p.z<.03?.30:1.); return SOLEIL; }
  float i=rang(p.x), f=smoothstep(PAS*.54,PAS*.30,abs(p.x-X0-i*PAS)); vec3 l=vec3(X0+i*PAS-.30,HC+1.75,1.25)+(vec3(rnd(),rnd(),rnd())-.5)*.08-p; float d=length(l); portee=d; force=vec3(1.,.76,.54)*f*1.60*2.9*FORCE/(d*d+.25)*(p.z<.03?.40*smoothstep(HC+1.50,HC+.9,p.y):1.); return l/d; }
// une grue de chantier : un mât, une flèche, leur treillis. Le mât reste ; le haut tourne autour de lui (uGeste.x, en radians), la charge se balance au bout de son câble (uGeste.y, de côté)
void grueMat(inout vec2 r, vec3 q){ float g=boite(q-vec3(0.,.42,0.),vec3(.03,.42,.03)); if(g>.08){ if(g-.03<r.x) r=vec2(g-.03,19.); return; }
  vec2 a=abs(q.xz)-.022; float m=max(length(a)-.0045,abs(q.y-.42)-.42); float z=abs(fract(q.y/.088)-.5)*.088-.022; m=min(m,max(max(abs(abs(q.z)-.022)-.003,abs(q.x-z)-.0045),max(abs(q.y-.42)-.42,abs(q.x)-.022))*.7); if(m<r.x) r=vec2(m,19.); }
void grueHaut(inout vec2 r, vec3 q){ float g=max(length(q.xz)-.43,abs(q.y-.74)-.21); if(g>.08){ if(g-.03<r.x) r=vec2(g-.03,19.); return; } q.xz=tourne(uGeste.x)*q.xz; float m=1e3;
  vec3 v=q-vec3(.12,.825,0.); vec2 b=vec2(abs(v.y)-.018,abs(v.z)-.018); m=min(m,max(length(b)-.0045,abs(v.x)-.33)); float y=abs(fract(v.x/.072)-.5)*.072-.018; m=min(m,max(max(abs(abs(v.z)-.018)-.003,abs(v.y-y)-.0045),max(abs(v.x)-.33,abs(v.y)-.018))*.7); m=min(m,tige(q,vec3(0.,.92,0.),vec3(.40,.845,0.),.003)); m=min(m,tige(q,vec3(0.,.92,0.),vec3(-.19,.845,0.),.003)); m=min(m,tige(q,vec3(0.,.84,0.),vec3(0.,.925,0.),.008)); if(m<r.x) r=vec2(m,19.); platre(r,pav(q,vec3(-.175,.785,0.),vec3(.036,.038,.026),.004),7.); vec3 k=q-vec3(.36,.80,0.); k.yz=tourne(uGeste.y)*k.yz; r=mini(r,vec2(tige(k,vec3(0.),vec3(0.,-.15,0.),.0022),8.)); platre(r,pav(k,vec3(0.,-.175,0.),vec3(.050,.026,.034),.003),7.); }
vec2 scene(vec3 p){ seule=0; ${FOND}
  { float t=pav(p,vec3(0.,HC-.030,.32),vec3(6.,.030,.50),.010); t=min(t,pav(p,vec3(0.,.040,.32),vec3(6.,.045,.46),.008)); r=mini(r,vec2(t,6.)); }
  float sol=r.x; if(BLOC<0) return r; float i=BLOC<9?float(BLOC):rang(p.x); vec3 q=p-vec3(X0+i*PAS,HC,.26); float g=boite(q-vec3(0.,.52,.0),vec3(.84,.56,.42)); if(g>.12) return mini(r,vec2(g-.05,6.));
  { vec3 v=q-vec3(-.385,0.,.14); const float l=.425; // l'écran, à ses quatre stades
    if(i<.5){ vec2 b=vec2(.205,.4437); vec3 u=v-vec3(0.,.036+b.y,0.); r=mini(r,vec2(pav(u,vec3(0.,0.,-.016),vec3(b+.016,.012),.005),16.)); feuille(r,boite(u,vec3(b,.005)),vec2(0.),vec2(624.,1350.),vec2(u.x/(2.*b.x)+.5,.5-u.y/(2.*b.y))); r=mini(r,vec2(pav(u,vec3(0.,b.y+.004,.004),vec3(.050,.018,.016),.005),10.)); r=mini(r,vec2(pav(v,vec3(0.,.014,.0),vec3(.19,.014,.080),.004),16.)); }
    else { support(r,v,l); telephone(r,v-vec3(0.,.012,0.),l,vec2(640.*i,0.),vec2(624.,1350.)); } }
  float ecran=r.x; // ce qui vient après peut bouger : le rouleau de plan (uGeste.x : il roule), la maquette (uGeste.x : elle pivote), la grue, les fenêtres du dernier immeuble (uGeste.x : la part allumée en plus)
#if defined(CALQUE)&&BLOC==1
#if CALQUE==0
  if(r.x<sol) seule=max(seule,2); return r;
#endif
#endif
  vec3 v=q-vec3(.32,0.,.10); if(i>.5&&i<1.5) v.xz=tourne(uGeste.x)*v.xz; const vec3 b=vec3(.225,.66,.17); platre(r,pav(v,vec3(0.,.010,i<.5?.012:0.),vec3(.39,.010,i<.5?.317:.235),.004),1.);
  vec3 w=v-vec3(0.,.020,0.);
  if(i<.5){ float a=max(abs(max(abs(w.x)-b.x,abs(w.z)-b.z))-.010,abs(w.y-.012)-.014); a=min(a,max(max(abs(w.x+.05)-.007,abs(w.z)-b.z),abs(w.y-.012)-.012)); a=min(a,max(max(abs(w.z)-.007,abs(w.x-.085)-.140),abs(w.y-.012)-.012)); platre(r,a,7.); for(int k=0;k<4;k++){ vec2 e=vec2(k<2?-1.:1.,k%2==0?-1.:1.)*(b.xz+.055); r=mini(r,vec2(tige(w,vec3(e.x,0.,e.y),vec3(e.x,.120,e.y),.0065),16.)); } vec3 s=vec3(abs(w.x),w.y-.095,abs(w.z)); float f=min(tige(s,vec3(0.,0.,b.z+.055),vec3(b.x+.055,0.,b.z+.055),.0028),tige(s,vec3(b.x+.055,0.,0.),vec3(b.x+.055,0.,b.z+.055),.0028)); if(f<r.x) r=vec2(f,19.); // le tracé au cordeau
    { vec3 e=w-vec3(.02,.028,.258+uGeste.x); float o=.7+uGeste.x/.027; PIECE(1,platre(r,max(length(e.yz)-.026,abs(e.x)-.20),7.); teinte(r,min(max(length(e.yz)-.028,abs(e.x+.02)-.018),length(e-vec3(-.02,cos(o)*.029,sin(o)*.029))-.011),19.,0.);) } }
  else if(i<1.5){ float a=boite(w-vec3(0.,b.y*.5,0.),b*vec3(1.,.5,1.))-.004; platre(r,a,7.); for(int k=1;k<4;k++) platre(r,boite(w-vec3(0.,b.y*.25*float(k),0.),vec3(b.x+.008,.004,b.z+.008)),1.); platre(r,boite(w-vec3(0.,b.y+.006,0.),vec3(b.x+.014,.008,b.z+.014))-.002,7.); arbre(r,w-vec3(.33,0.,.12),.22); arbre(r,w-vec3(-.30,0.,.20),.15); } // la maquette : un volume blanc
  else if(i<2.5){ vec3 h=vec3(b.x,.330,b.z); float a=boite(w-vec3(0.,h.y*.5,0.),h*vec3(1.,.5,1.)); facade(r,a,w,h,vec2(.135,.165),0.,1.); platre(r,a*.95,0.); float e=boite(w-vec3(0.,.335,0.),vec3(b.x+.01,.008,b.z+.01)); e=min(e,boite(w-vec3(0.,.500,0.),vec3(b.x+.01,.008,b.z+.01))); vec3 k=vec3(abs(w.x)-b.x+.02,w.y-.45,abs(w.z)-b.z+.02); e=min(e,boite(k,vec3(.013,.125,.013))); e=min(e,boite(vec3(w.x,k.yz),vec3(.013,.125,.013))); platre(r,e,7.);
    { vec3 s=w-vec3(0.,0.,b.z+.045); float o=max(max(length(vec2(abs(abs(s.x)-.12)-.12,abs(s.z)-.022))-.0050,-s.y),s.y-.50); vec3 t=vec3(s.x,s.y-.165*clamp(floor(s.y/.165+.5),1.,3.),s.z); o=min(o,max(length(vec2(t.y-.03,abs(t.z)-.022))-.0040,abs(s.x)-.245)); r=mini(r,vec2(o,10.)); r=mini(r,vec2(pav(t,vec3(0.,-.004,0.),vec3(.245,.005,.022),.001),16.)); } // l'échafaudage
    grueMat(r,w-vec3(-.02,0.,-.216)); PIECE(1,grueHaut(r,w-vec3(-.02,0.,-.216));) }
  else { immeuble(r,w,b,0.,.80+uGeste.x); arbre(r,w-vec3(.33,0.,.14),.26); arbre(r,w-vec3(-.29,0.,.24),.16); cypres(r,w-vec3(.33,0.,-.10),.36); epingle(r,w-vec3(.05,b.y+.012,.02),.215,2.); }
#if defined(CALQUE)&&BLOC==1
  if(r.x<ecran) seule=1;
#endif
  if(r.x<sol&&seule<1) seule=2; return r; }
` + PLATRES + PIERRES();

/* ---------- 5. Le périmètre, cadré ----------
   Le jour. La tablette dit ce qui est compris. À côté, sur son socle, un cadre de laiton tient tout le projet : rien ne dépasse. */
L.cadre = TETE + JOUR() + COMMUN + `
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ vec2 q=p.xy-SOLEIL.xy/SOLEIL.z*p.z; force*=.46+.66*carre(q-vec2(2.50,1.42),vec2(1.95,1.56),.70); return SOLEIL; }
vec2 scene(vec3 p){ seule=0; ${NU}
  { float s=pav(p,vec3(2.36,.040,.74),vec3(2.02,.040,.66),.012); s=min(s,pav(p,vec3(1.52,.130,.66),vec3(.86,.050,.42),.012)); r=mini(r,vec2(s,6.)); }
  tablette(r,p-vec3(1.52,.192,.66),1.20,vec2(2560.,0.),vec2(1148.,1652.)); support(r,p-vec3(1.52,.180,.66),1.20);
  { vec3 q=p-vec3(3.06,.08,.70); float g=boite(q-vec3(0.,.85,0.),vec3(.62,.90,.42)); if(g>.2) r=mini(r,vec2(g-.08,6.)); else {
    float s=pav(q,vec3(0.,.045,0.),vec3(.50,.045,.34),.010); s=min(s,pav(q,vec3(0.,.29,0.),vec3(.43,.22,.28),.010)); s=max(s,-boite(q-vec3(0.,.29,.285),vec3(.36,.150,.012))); s=min(s,pav(q,vec3(0.,.525,0.),vec3(.50,.035,.34),.010)); r=mini(r,vec2(s,6.));
    vec3 v=q-vec3(0.,.560,0.); float f=max(max(abs(v.x)-.46,abs(v.y-.46)-.46),abs(v.z)-.045); f=max(f,-max(abs(v.x)-.415,abs(v.y-.46)-.415)); r=mini(r,vec2(f-.004,10.)); // le cadre
    vec3 w=v-vec3(0.,.046,0.); platre(r,boite(w-vec3(0.,.008,.0),vec3(.385,.010,.13)),8.); w.y-=.018; immeuble(r,w-vec3(-.215,0.,-.02),vec3(.130,.545,.095),0.,0.); maison(r,w-vec3(.175,0.,-.02),vec3(.170,.215,.095),.125,vec2(7.,4.),0.); arbre(r,w-vec3(-.040,0.,.110),.13); arbre(r,w-vec3(-.33,0.,.121),.13); epingle(r,w-vec3(.170,.345,.0),.22,2.); } }
  { vec3 q=p-vec3(2.50,.08,1.16); q.xz=tourne(.10)*q.xz; float o=max(length(q.yz-vec2(.042,0.))-.040,abs(q.x)-.27); o=max(o,-(length(q.yz-vec2(.042,0.))-.024)); platre(r,o,7.); platre(r,max(length(q.yz-vec2(.042,0.))-.043,abs(q.x+.03)-.026),9.); } // le plan roulé
  { vec3 q=p-vec3(.60,.08,1.245); for(int k=0;k<2;k++){ vec3 u=q-vec3(0.,.032+.060*float(k),0.); u.xz=tourne(.12-.26*float(k))*u.xz; livre(r,u,vec3(.185,.028,.125),k==0?1.:0.); } vec3 a=vec3(-.13,.137,.03), b=vec3(.12,.137,-.05); r=mini(r,vec2(tige(q,a,b,.0105),10.)); }
  arbre(r,p-vec3(2.47,.08,.21),.46);
  return r; }
` + PLATRES + DALLES('smoothstep(1.0,2.2,p.x)');

/* ---------- 6. La tour à quatre étages ----------
   La nuit. Une coupe d'immeuble, un étage par couche : les écrans, le moteur, les téléphones, les serveurs. ETAGE est la hauteur d'un
   étage : la page aligne ses quatre lignes dessus. */
L.tour = TETE + NUITS() + COMMUN + `
const float ETAGE=.505, Y0=.150, XT=-2.36; const vec2 DT=vec2(1.36,.40);
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ float h=rnd(); if(h<.36){ force=ECLAT*2.6*(p.z<.03?.34:1.); return SOLEIL; }
  float i=clamp(floor((p.y-Y0)/ETAGE),0.,3.); vec3 l=vec3(XT+(rnd()<.5?-.66:.66),Y0+(i+1.)*ETAGE-.075,.62)+(vec3(rnd(),rnd(),rnd())-.5)*vec3(.30,.01,.08)-p; float d=length(l); portee=d; force=(i<.5?vec3(.72,.62,1.):vec3(1.,.70,.46))*.62*FORCE/(d*d+.10)*(p.z<.03?.5:1.); return l/d; }
// une roue de n dents et n/2 trous. R : le rayon où les dents se touchent ; H : la moitié de la hauteur d'une dent, la même pour toutes les roues, sinon elles ne s'engrènent pas
const float DENT=.0125; float dents(vec3 q, float R, float n, float e){ float l=length(q.xy), a=atan(q.y,q.x), m=n*.5; float d=l-R-DENT*clamp(sin(a*n)*2.6-.42,-1.,.92); d=max(d,R*.30-l); float k=(fract(a/6.2831853*m)-.5)*6.2831853/m*l; d=max(d,-max(max(l-R*.75,R*.47-l),abs(k)-l*1.80/m)); return max(d*.75,abs(q.z)-e); }
vec2 scene(vec3 p){ seule=0; ${NU}
  vec3 q=p-vec3(XT,0.,.52); float g=boite(q-vec3(0.,1.12,0.),vec3(1.56,1.20,.56)); if(g>.25) return mini(r,vec2(g-.10,6.));
  { float s=pav(q,vec3(0.,.040,.02),vec3(1.49,.040,.52),.010); s=min(s,pav(q,vec3(0.,.112,.01),vec3(1.43,.036,.46),.010)); r=mini(r,vec2(s,6.)); }
  float i=clamp(floor((q.y-Y0+.018)/ETAGE),0.,3.); vec3 v=q-vec3(0.,Y0+i*ETAGE,0.);
  { float y=q.y-Y0-ETAGE*clamp(floor((q.y-Y0)/ETAGE+.5),1.,4.); float s=boite(vec3(q.x,y+.022,q.z),vec3(DT.x+.030,.018,DT.y+.030))-.006; float h=4.*ETAGE*.5; s=min(s,boite(vec3(abs(q.x)-DT.x+.03,q.y-Y0-h,q.z),vec3(.032,h,DT.y))); s=min(s,boite(vec3(q.x,q.y-Y0-h,q.z+DT.y-.02),vec3(DT.x,h,.02))); r=mini(r,vec2(s,6.)); platre(r,boite(vec3(q.x,q.y-Y0-h,q.z+DT.y-.045),vec3(DT.x-.05,h-.02,.004)),i<.5?4.:i<1.5?1.:i<2.5?4.:1.); } // le bâti, ses planchers
  for(int k=-1;k<2;k+=2) lampe(r,pav(v,vec3(.66*float(k),ETAGE-.052,.10),vec3(.30,.006,.018),.003),i<.5?vec3(2.4,2.0,4.2):vec3(4.2,2.7,1.45));
  if(i>2.5){ // en façade : ce que l'on voit
    moniteurH(r,v-vec3(-.78,0.,.12),.58,.075,vec2(0.),vec2(1600.,1000.)); tablette(r,v-vec3(-.12,.102,.16),.180,vec2(1640.,0.),vec2(1148.,1652.)); support(r,v-vec3(-.12,.090,.16),.18); telephone(r,v-vec3(.24,.102,.16),.090,vec2(2828.,0.),vec2(780.,1688.)); support(r,v-vec3(.24,.090,.16),.09); platre(r,pav(v,vec3(.05,.045,.16),vec3(.33,.045,.12),.004),7.);
    for(int k=0;k<2;k++){ vec3 u=v-vec3(.74+.34*float(k),0.,.14); arbre(r,u-vec3(0.,.09,0.),k==0?.27:.20); r=mini(r,vec2(max(length(u.xz)-.050-.18*u.y,abs(u.y-.045)-.045),14.)); } }
  else if(i>1.5){ // le moteur
    moniteurH(r,v-vec3(-.80,0.,.12),.50,.100,vec2(2828.,1694.),vec2(566.,354.)); tambours(r,v-vec3(.70,0.,.04),.150,.380); tambours(r,v-vec3(1.07,0.,.04),.150,.300); { const vec2 G=vec2(-.02,.205), P=G+.3012*vec2(cos(.176),-sin(.176)); r=mini(r,vec2(tige(v,vec3(G.x,0.,-.03),vec3(G,-.03),.016),8.)); r=mini(r,vec2(tige(v,vec3(P.x,0.,-.03),vec3(P,-.03),.016),8.)); // leurs montants, puis leurs axes, qui ne tournent pas
      r=mini(r,vec2(max(length(v.xy-G)-.0500,abs(v.z-.010)-.046),8.)); r=mini(r,vec2(max(length(v.xy-P)-.0350,abs(v.z-.010)-.046),8.));
      // la grande tourne de uGeste.x, la petite en sens inverse, 14 dents contre 10 : une dent tombe toujours dans un creux
      vec3 a=v-vec3(G,.02), b=v-vec3(P,.02); a.xy=tourne(uGeste.x)*a.xy; b.xy=tourne(3.1415927-2.4*.176-1.4*uGeste.x)*b.xy; PIECE(1,platre(r,dents(a,.175,14.,.030),7.);) PIECE(1,platre(r,dents(b,.125,10.,.030),9.);) } }
  else if(i>.5){ // tous les écrans, une base de code
    for(int k=0;k<4;k++){ vec3 u=v-vec3(-1.02+.40*float(k),0.,.10); platre(r,pav(u,vec3(0.,.030,-.01),vec3(.085,.030,.10),.004),7.); u.y-=.060; support(r,u,.130); telephone(r,u-vec3(0.,.012,0.),.130,k%2==0?vec2(2828.,0.):vec2(3628.,640.),k%2==0?vec2(780.,1688.):vec2(468.,1013.)); } tablette(r,v-vec3(.60,.012,.06),.300,vec2(1640.,0.),vec2(1148.,1652.)); support(r,v-vec3(.60,0.,.06),.30); camion(r,v-vec3(1.01,.0,.10),.205); }
  else { // les serveurs
    float k=clamp(floor((v.x+1.075)/.43+.5),0.,5.); vec3 u=v-vec3(-1.075+.43*k,.215,-.04); float c=pav(u,vec3(0.),vec3(.180,.205,.22),.010); float y=clamp(floor(u.y/.062+.5),-3.,3.); vec3 w=vec3(u.x,u.y-y*.062,u.z-.222); c=max(c,-boite(w,vec3(.158,.026,.020))); r=mini(r,vec2(c,8.)); float t=pav(w,vec3(0.,0.,-.010),vec3(.154,.023,.008),.004); t=max(t,-(max(abs(fract(w.x/.017)-.5)*.017-.0045,max(abs(w.y)-.013,abs(w.x-.045)-.095)))); r=mini(r,vec2(t,34.5)); for(int e=0;e<2;e++) lampe(r,length(w-vec3(-.128+.030*float(e),0.,-.001))-.0080,(e==0?vec3(.35,1.05,2.6):vec3(2.6,.42,1.05))*(.5+h3(vec3(k,y,float(e))))); }
  if(q.y>Y0+4.*ETAGE-.05){ vec3 u=q-vec3(0.,Y0+4.*ETAGE,0.); arbre(r,u-vec3(-1.05,0.,.34),.24); arbre(r,u-vec3(-.80,0.,.36),.17); arbre(r,u-vec3(1.08,0.,.34),.26); cypres(r,u-vec3(.84,0.,.34),.24); }
  return r; }
` + PLATRES.replace('vec3 c;', 'vec3 c; if(m>34.&&m<35.){ brillant=.05; rug=.14; return vec3(.19,.18,.27); }') + PIERRES();

/* ---------- 7. Les questions ----------
   Le jour. La conversation sur la tablette ; de part et d'autre, deux bulles sculptées. */
L.bulles = TETE + JOUR({ s: '-.40,.54,.74' }) + COMMUN + `
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ vec2 q=p.xy-SOLEIL.xy/SOLEIL.z*p.z; force*=.46+.66*carre(q-vec2(-2.45,1.40),vec2(1.95,1.54),.70); return SOLEIL; }
float parole(vec3 q, vec2 b, float e, float s){ float d=corps(q-vec3(0.,b.y+.115,0.),b,e,.140,.030); vec2 w=vec2(q.x*s+b.x*.42,q.y); float t=max(max(dot(w,normalize(vec2(-.82,-.42))),dot(w-vec2(.17,.14),normalize(vec2(.62,-.60)))),w.y-.20); return doux2(d,max(t,abs(q.z)-e*.80)-.006,.03); }
vec2 scene(vec3 p){ seule=0; ${NU}
  { float s=pav(p,vec3(-2.44,.040,.74),vec3(1.98,.040,.64),.012); s=min(s,pav(p,vec3(-2.40,.130,.62),vec3(.80,.050,.40),.012)); r=mini(r,vec2(s,6.)); }
  tablette(r,p-vec3(-2.40,.192,.62),1.160,vec2(0.),vec2(1148.,1652.)); support(r,p-vec3(-2.40,.180,.62),1.16);
  for(int k=0;k<2;k++){ vec3 q=p-(k==0?vec3(-3.48,.08,.60):vec3(-1.14,.08,.72)); float H=k==0?.62:.36; float g=cyl(q-vec3(0.,H*.5,0.),.27,H*.5,.01); if(g>.15) r=mini(r,vec2(g-.05,6.)); else { float s=cyl(q-vec3(0.,.040,0.),.262,.040,.010); s=min(s,cyl(q-vec3(0.,H-.035,0.),.250,.035,.010)); s=min(s,max(cannele(q.xz,.205,18.,.013),abs(q.y-H*.5)-H*.5+.03)); r=mini(r,vec2(s,6.)); } }
  { vec3 q=p-vec3(-3.48,.722,.60); float g=boite(q-vec3(0.,.38,0.),vec3(.37,.40,.14)+JEU(vec3(.06,.08,.14))); if(g>.12){ if(g-.05<r.x) r=vec2(g-.05,30.); } else { q.y-=JEU(uGeste.z); q.xy=tourne(JEU(uGeste.x))*q.xy; q.xz=tourne(JEU(uGeste.y))*q.xz; float d=parole(q,vec2(.335,.290),.095,1.); platre(r,d*.9,9.); vec3 v=q-vec3(0.,.445,.100); float a=length(v.xy); vec2 h=v.xy; float o=length(vec2(a-.082,v.z)); o=h.x<0.&&h.y<.0?min(length(v-vec3(-.082,0.,0.)),length(v-vec3(0.,-.082,0.))):o; o=min(o,tige(v,vec3(0.,-.082,0.),vec3(0.,-.128,0.),.0)); o-=.021; o=min(o,length(v-vec3(0.,-.196,0.))-.027); r=mini(r,vec2(o,10.)); } } // la question
  { vec3 q=p-vec3(-1.14,.468,.72); float g=boite(q-vec3(0.,.32,0.),vec3(.37,.34,.14)); if(g>.12){ if(g-.05<r.x) r=vec2(g-.05,30.); } else { platre(r,parole(q,vec2(.335,.215),.095,-1.)*.9,7.); for(int k=-1;k<2;k++) r=mini(r,vec2(length((q-vec3(.145*float(k),.330+JEU(k<0?uGeste2.x:k<1?uGeste2.y:uGeste2.z),.100))*vec3(1.,1.,1.4))/1.2-.040/1.2,10.)); } } // la réponse arrive
  arbre(r,p-vec3(-3.06,.08,1.12),.42); arbre(r,p-vec3(-3.30,.08,1.20),.24); maison(r,p-vec3(-1.45,.08,1.12),vec3(.140,.135,.090),.100,vec2(7.,4.),0.); arbre(r,p-vec3(-1.20,.08,1.14),.20);
  return r; }
` + PLATRES + DALLES('smoothstep(-1.0,-2.2,p.x)');

/* ---------- 8. L'idée prend vie ----------
   Le matin. L'icône de l'application, en grand : une pousse y a pris racine. À côté, elle est déjà posée sur l'accueil du téléphone. */
L.icone = TETE + JOUR() + COMMUN + `
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ vec2 q=p.xy-SOLEIL.xy/SOLEIL.z*p.z; force*=.46+.66*carre(q-vec2(2.50,1.20),vec2(1.95,1.78),.70); return SOLEIL; }
float feuille2(vec2 p, vec2 a, vec2 b, float e){ vec2 v=b-a; float l=length(v); vec2 u=v/l; vec2 q=vec2(dot(p-a,u),abs(dot(p-a,vec2(-u.y,u.x)))); float h=l*.5, w=l*e, R=(h*h+w*w)/(2.*w); return length(vec2(q.x-h,q.y+R-w))-R; }
vec2 scene(vec3 p){ seule=0; ${NU}
  { vec3 q=p-vec3(2.84,0.,.62); float s=cyl(q-vec3(0.,.042,0.),1.02,.042,.012); s=min(s,cyl(q-vec3(0.,.130,0.),.88,.052,.012)); s=min(s,cyl(q-vec3(0.,.235,0.),.74,.056,.012)); s=min(s,pav(p,vec3(1.34,.090,.80),vec3(.56,.090,.40),.012)); r=mini(r,vec2(s,6.)); }
  telephone(r,p-vec3(1.34,.192,.80),.800,vec2(1180.,0.),vec2(780.,1688.)); support(r,p-vec3(1.34,.180,.80),.80);
  { vec3 q=p-vec3(2.84,.290+.560,.62); float d=corps(q,vec2(.560),.150,.215,.045); platre(r,d,9.); // l'icône, et sa pousse en relief
    if(d<.2){ vec2 u=q.xy; float f=length(vec2(u.x,u.y-clamp(u.y,-.360,.090)))-.016; f=min(f,feuille2(u,vec2(0.,.060),vec2(0.,.375),.21)); for(int k=0;k<2;k++){ vec2 w=vec2(abs(u.x),u.y+.215*float(k)); f=min(f,feuille2(w,vec2(.006,-.045),vec2(.285,.125),.19)); } // une tige droite, cinq feuilles pointues
 platre(r,max(f,abs(q.z-.150)-.034)*.9-.006,7.); } else platre(r,d-.06,9.); } // de loin, l'approche tient compte du relief : sinon le rayon saute dedans
  maison(r,p-vec3(1.93,.0,1.42),vec3(.150,.140,.095),.105,vec2(7.,4.),0.); arbre(r,p-vec3(2.24,0.,1.56),.24); arbre(r,p-vec3(.62,0.,1.10),.40); arbre(r,p-vec3(.88,0.,1.36),.20);  arbre(r,p-vec3(1.66,0.,1.46),.17);
  return r; }
` + PLATRES + DALLES('smoothstep(1.0,2.2,p.x)');
})();
