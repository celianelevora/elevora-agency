/*
 * Les lieux de la page « Site vitrine » (retours du 26/12/2026) : un site sort du voile, puis on voit comment il se fait.
 * Même moteur et mêmes règles que lieux-services.js, chargé juste avant. Chaque pièce tient dans un écran : tout ce qui compte est
 * dans les 37,5 % du bas de la largeur (la hauteur d'un écran 2752 x 1032).
 */
(() => {
const L = window.LIEUX_SERVICES, { TETE, jour, nuit, HUILE, TOILE } = window.COMMUNS_SERVICES;

/* ---------- des objets de tous les jours, à la taille voulue ---------- */
const OBJETS = `
// des poteries tournées ; q depuis le pied, h la hauteur
float bouteille(vec3 q, float h){ q/=h; float l=length(q.xz); float d=galet(vec3(l,q.y-.325,0.),vec3(.265,.360,1.)); d=doux2(d,max(l-.062-.030*smoothstep(.86,1.,q.y),abs(q.y-.80)-.20),.10); d=max(d,.004-q.y); d=max(d,-max(l-.048,.90-q.y)); return d*h*.72; }
float boule(vec3 q, float h){ q/=h; float l=length(q.xz); float d=galet(vec3(l,q.y-.42,0.),vec3(.60,.49,1.)); d=doux2(d,length(vec2(l-.235,q.y-.93))-.045,.10); d=max(d,.012-q.y); return max(d,-max(l-.200,.60-q.y))*h*.75; }
float coupelle(vec3 q, float h){ q/=h; float l=length(q.xz); float e=max(abs(length(vec2(l,(q.y-1.02)*1.15))-1.02)-.045,q.y-1.); e=min(e,max(l-.42,abs(q.y-.04)-.04)-.01); return e*h*.75; }
float pichet(vec3 q, float h){ q/=h; float l=length(q.xz), r=.30-.10*smoothstep(.45,.80,q.y)+.05*smoothstep(.84,1.,q.y); r+=.055*smoothstep(.80,1.,q.y)*smoothstep(-.30,.0,-abs(q.z))*smoothstep(.02,-.18,q.x); float d=abs(l-r+.03)-.026; d=max(d,abs(q.y-.5)-.5); d=min(d,max(l-r+.02,abs(q.y-.03)-.03)); vec2 a=vec2(length((q.xy-vec2(.255,.60))*vec2(1.15,.80))-.185,q.z); d=min(d,max(length(a)-.030,.19-q.x)); return d*h*.70; }
`;
/* un écran allumé (matière 40) : son image vient d'une planche (ecrans-services.mjs, 4096 x 2048). coin : le coin haut gauche ;
   taille : en points ; u : de 0 à 1 depuis ce coin. La couleur est défaite du développement de l'image : elle ressort juste. */
const ECRANS = `
#ifndef EXPO
#define EXPO 1.3
#endif
vec3 page(vec2 coin, vec2 taille, vec2 u){ return pow(textureLod(uPose,(coin+clamp(u,.002,.998)*taille)/vec2(4096.,2048.),0.).rgb,vec3(2.2)); }
vec3 allume(vec3 c, vec2 u){ return -log(1.-c*.90)/EXPO+.022*smoothstep(.35,.0,abs(u.x*.8+u.y*.5-.72)-.16); } // un léger reflet en biais, comme sur un verre
float dalle(vec3 q, vec2 b, float e, float a){ vec2 w=abs(q.xy)-b+a; float d=length(max(w,0.))+min(max(w.x,w.y),0.)-a; return plus(d,abs(q.z)-e,.006); } // une plaque aux coins ronds : l'arrondi ne touche pas à l'épaisseur
`;
Object.assign(window.COMMUNS_SERVICES, { OBJETS, ECRANS });

/* ---------- 1. Le site dévoilé ----------
   Le matin. Devant une niche, un grand écran sur son socle : un vrai site. Le voile rose vient de glisser ; il pend encore d'un coin et
   coule sur les marches. À côté, le même site sur un téléphone. Une branche d'olivier dans un vase, son ombre sur le mur. */
L.site = TETE + jour({ s: '-.66,.50,.56', e: '1.85,1.52,1.24', g: '1.10,.95,.93', d: '.74,.84,1.14', base: '.115', cote: '.95', large: '.014' }) + OBJETS + ECRANS + TOILE + `
const vec3 TISSU=vec3(.77,.345,.435), IVOIRE=vec3(1.045,1.,.945);
const vec3 PIED=vec3(1.80,.14,1.); const float TOURNE=.16, XN=2.12; const vec3 TEL=vec3(.45,.66,1.80);
vec3 dansEcran(vec3 p){ vec3 v=p-PIED; v.xz=tourne(TOURNE)*v.xz; return v; }
vec3 dansTel(vec3 p){ vec3 v=p-TEL; v.xz=tourne(.30)*v.xz; v.yz=tourne(-.10)*v.yz; return v; }
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ vec2 q=p.xy-SOLEIL.xy/SOLEIL.z*p.z; force*=.46+.66*fenetre(q-vec2(2.45,1.75),1.95,3.2,0.); return SOLEIL; }
#define ECLAIRE true
#define FLAMME ecran(p)
vec3 ecran(vec3 p){ if(p.z>1.5&&p.x<1.0){ vec3 v=dansTel(p); vec2 u=vec2(v.x/.302+.5,.5-(v.y-.325)/.630); return allume(page(vec2(3280.,0.),vec2(480.,1000.),u),u); }
  vec3 v=dansEcran(p); vec2 u=vec2(v.x/2.08+.5,.5-(v.y-1.03)/1.30); return allume(page(vec2(0.),vec2(1600.,1000.),u),u); }
vec2 scene(vec3 p){
  vec2 r; { vec2 w=vec2(p.x-XN,p.y-1.12); float a=w.y<0.?abs(w.x)-1.62:length(w)-1.62; float creux=max(a,-p.z-.42); r=vec2(max(max(p.z,-p.y-.4),-creux),3.); // la niche et son encadrement
    float s=max(abs(a-.10)-.085,abs(p.z)-.040)-.010; s=min(s,max(abs(a-.185)-.020,abs(p.z)-.070)-.010); s=min(s,max(abs(a-.018)-.016,abs(p.z)-.055)-.008); r=mini(r,vec2(s,6.));
    }
  r=rebord(p,r); vec3 q=p-vec3(PIED.x,0.,PIED.z);
  { float s=cyl(q-vec3(0.,.034,0.),1.58,.034,.010); s=min(s,cyl(q-vec3(0.,.104,0.),1.42,.034,.010)); r=mini(r,vec2(s,6.)); }
  { vec3 v=dansEcran(p); float g=boite(v-vec3(0.,.87,0.),vec3(1.1,.90,.22)); if(g>.20) r=mini(r,vec2(g-.06,8.)); else {
      float s=boite(v-vec3(0.,.165,0.),vec3(.42,.145,.15))-.012; s=min(s,boite(v-vec3(0.,.030,0.),vec3(.47,.028,.20))-.010); s=min(s,boite(v-vec3(0.,.305,0.),vec3(.46,.018,.18))-.010); r=mini(r,vec2(s,6.));
      r=mini(r,vec2(dalle(v-vec3(0.,1.03,-.006),vec2(1.075,.685),.022,.030),8.)); r=mini(r,vec2(boite(v-vec3(0.,1.03,.019),vec3(1.04,.65,.0085)),40.)); } }
  { float s=cyl(p-vec3(TEL.x,.60,TEL.z-.02),.175,.050,.008); s=min(s,cyl(p-vec3(TEL.x,.05,TEL.z-.02),.205,.05,.010)); s=min(s,cannele((p.xz-TEL.xz+vec2(0.,.02)),.150,16.,.012)); s=max(s,abs(p.y-.33)-.33); r=mini(r,vec2(s,6.)); // une petite colonne porte le téléphone
    vec3 v=dansTel(p); float g=boite(v-vec3(0.,.33,0.),vec3(.18,.36,.10)); if(g>.12) r=mini(r,vec2(g-.03,8.)); else { r=mini(r,vec2(dalle(v-vec3(0.,.325,-.004),vec2(.164,.330),.014,.028)-.004,8.)); r=mini(r,vec2(max(boite(v-vec3(0.,.325,.014),vec3(.151,.315,.0055)),dalle(v-vec3(0.,.325,.014),vec2(.151,.315),.02,.022)),40.)); r=mini(r,vec2(boite(v-vec3(0.,.010,.03),vec3(.10,.012,.07))-.004,10.)); } }
  r=mini(r,vec2(bouteille(p-vec3(3.93,0.,.40),1.30),13.)); r=mini(r,vec2(boule(p-vec3(2.42,.138,1.80),.36),14.)); // les poteries du site, en vrai
  r=mini(r,vec2(toile(dansEcran(p)),12.));
  return r; }
vec3 matiere(vec3 p, inout vec3 n, float m, out float brillant, out float rug){ brillant=0.; rug=0.;
  if(m>13.5){ float g=bruit(p*vec3(26.,90.,26.)); n=normalize(n+.05*(vec3(g,bruit(p*vec3(26.,90.,26.)+9.),g)-.5)); brillant=.03; rug=.20; return vec3(.66,.30,.17)*(.88+.2*g); }
  if(m>12.5){ float t=bruit(p*150.); return mix(vec3(.80,.74,.66),vec3(.46,.34,.26),smoothstep(.74,.88,t)*.5); }
  if(m>11.5){ vec3 k=pliDe(dansEcran(p)); k.xz=k.xz*tourne(TOURNE); n=dot(k,n)<0.?-k:k; return TISSU; }
  if(m>9.5){ brillant=.30; rug=.20; return LAITON; }
  if(m>7.5){ brillant=.06; rug=.12; return vec3(.045,.045,.060); } // le cadre des écrans
  if(m>5.5){ float g=bruit(p*46.); n=normalize(n+.035*(vec3(g,bruit(p*46.+9.),bruit(p*46.+21.))-.5)); brillant=.035; rug=.16; return marbre(p*1.7+vec3(0.,3.,0.),1.9)*IVOIRE*(.95+.07*g); }
  if(m>4.5) return marbre(p*.9,.5)*IVOIRE;
  if(m>2.5) return marbre(p*.8+vec3(3.,7.,2.),.06+.8*smoothstep(1.0,2.2,p.x))*IVOIRE*(p.z<-.03?.95:.98);
  if(n.y>.6){ float j; vec3 c=dalles(p,vec2(1.45,1.10),2.,j); brillant=.24*j; rug=.012; return c*IVOIRE; } return marbre(p*.9,.5)*IVOIRE; }
`;

/* ---------- ce que partagent les six pièces suivantes ----------
   Matières : 2 sol, 3 mur, 5 plinthe, 6 marbre, 8 métal sombre, 10 laiton, 13 terre claire, 14 terre cuite, 15 toile rayée, 16 bois,
   17 cuir (gT), 18 une feuille de papier, 19 laque framboise, 40 ce qui éclaire (un écran, ou une lampe : gF). */
const ATELIER = `
#define ECLAIRE true
#define FLAMME lueur()
vec2 gC=vec2(0.), gS=vec2(0.), gU=vec2(0.); vec3 gF=vec3(1.), gQ=vec3(0.); float gT=0.;
vec3 lueur(){ return gS.x>0.?allume(page(gC,gS,gU),gU):gF; }
void feuille(inout vec2 r, float d, vec2 coin, vec2 taille, vec2 u){ if(d<r.x){ r=vec2(d,18.); gC=coin; gS=taille; gU=u; } }
void dalleLumiere(inout vec2 r, float d, vec2 coin, vec2 taille, vec2 u){ if(d<r.x){ r=vec2(d,40.); gC=coin; gS=taille; gU=u; } }
void lampe(inout vec2 r, float d, vec3 f){ if(d<r.x){ r=vec2(d,40.); gS=vec2(0.); gF=f; } }
void teinte(inout vec2 r, float d, float m, float t){ if(d<r.x){ r=vec2(d,m); gT=t; } }
float pav(vec3 q, vec3 c, vec3 b, float a){ return boite(q-c,b-a)-a; }
// un livre fermé, à plat : sa couverture et ses pages ; b ses demi-dimensions
void livre(inout vec2 r, vec3 q, vec3 b, float t){ float o=boite(q,b)-.003; if(o>r.x) return; teinte(r,max(o,min(b.y-.012-abs(q.y),q.z+b.z-.0)*1.),17.,t); teinte(r,max(o,min(b.y-.012-abs(q.y),b.x*2.-.014-(q.x+b.x))*-1.),17.,t); r=mini(r,vec2(boite(q+vec3(.004,0.,.006),b-vec3(.012,.010,.012)),13.)); }
// une petite boutique, q depuis le milieu de son seuil : 1,30 de large, 1,14 de haut
void echoppe(inout vec2 r, vec3 q){ float g=pav(q,vec3(0.,.57,-.06),vec3(.72,.60,.36),.0); if(g>.12){ if(g-.05<r.x) r=vec2(g-.05,6.); return; } gQ=q;
  float s=pav(q,vec3(0.,.55,-.17),vec3(.62,.55,.17),.006); s=max(s,-boite(q-vec3(-.17,.40,.02),vec3(.34,.265,.17))); s=max(s,-boite(q-vec3(.395,.35,.02),vec3(.125,.35,.10)));
  s=min(s,pav(q,vec3(0.,1.118,-.13),vec3(.675,.024,.225),.006)); s=min(s,pav(q,vec3(0.,1.072,-.15),vec3(.645,.022,.20),.006)); s=min(s,pav(q,vec3(0.,.034,-.08),vec3(.690,.034,.30),.006)); s=min(s,pav(vec3(abs(q.x),q.yz),vec3(.580,.53,.012),vec3(.040,.50,.020),.005)); r=mini(r,vec2(s,6.));
  { vec3 v=q-vec3(-.17,.40,-.004); float c=max(boite(v,vec3(.348,.273,.014)),-boite(v,vec3(.326,.251,.05))); c=min(c,boite(v,vec3(.006,.26,.008))); vec3 w=q-vec3(.395,.35,-.050); c=min(c,max(boite(w,vec3(.127,.352,.014)),-boite(w,vec3(.108,.335,.05)))); c=min(c,length(q-vec3(.318,.33,-.028))-.013); r=mini(r,vec2(c,10.)); }
  r=mini(r,vec2(boite(q-vec3(.395,.35,-.058),vec3(.112,.34,.008)),19.)); lampe(r,boite(q-vec3(.395,.455,-.050),vec3(.078,.165,.006)),vec3(1.7,1.02,.50)); lampe(r,boite(q-vec3(-.17,.40,-.140),vec3(.338,.262,.004)),vec3(1.9,1.16,.58)*(.55+.75*smoothstep(.1,.62,q.y)));
  { vec3 v=q-vec3(-.17,.150,-.06); r=mini(r,vec2(pav(v,vec3(0.,.012,0.),vec3(.33,.018,.075),.003),16.)); r=mini(r,vec2(bouteille(v-vec3(-.20,.030,0.),.300),13.)); r=mini(r,vec2(boule(v-vec3(.0,.030,.0),.165),14.)); r=mini(r,vec2(pichet(v-vec3(.20,.030,0.),.225),13.)); }
  feuille(r,pav(q,vec3(0.,.955,.010),vec3(.47,.066,.012),.003),vec2(20.,22.),vec2(352.,50.),vec2(q.x/.94+.5,.5-(q.y-.955)/.132));
  { float d=abs(dot(vec2(q.z,q.y-.845),vec2(.419,.908)))-.005, x=abs(q.x+.17)-.40; d=max(d,max(max(q.z-.27,-q.z),x)); d=min(d,max(max(abs(q.z-.27)-.004,x),max(q.y-.722,.668-.020*abs(sin((q.x+.17)*39.27))-q.y))*.8); r=mini(r,vec2(d*.9,15.)); } }
bool objet(vec3 p, inout vec3 n, float m, inout float brillant, inout float rug, inout vec3 c){
  if(m>18.5){ brillant=.06; rug=.16; c=vec3(.52,.055,.20); return true; }
  if(m>17.5){ c=n.z>.4||n.y>.6?page(gC,gS,gU)*.94:vec3(.80,.76,.68); return true; }
  if(m>16.5){ float g=bruit(p*90.); c=(gT<.5?vec3(.40,.07,.16):gT<1.5?vec3(.13,.17,.32):gT<2.5?vec3(.72,.60,.44):gT<3.5?vec3(.30,.34,.26):vec3(.55,.24,.14))*(.85+.3*g); brillant=.03; rug=.25; return true; }
  if(m>15.5){ float v=fbm(p*vec3(5.,38.,38.)+3.); c=mix(vec3(.42,.25,.145),vec3(.62,.42,.27),v*1.3); brillant=.03; rug=.22; return true; }
  if(m>14.5){ c=mod(floor((gQ.x+.17)/.08),2.)<.5?vec3(.88,.82,.74):vec3(.62,.10,.26); return true; }
  if(m>13.5){ float g=bruit(p*vec3(26.,90.,26.)); n=normalize(n+.05*(vec3(g,bruit(p*vec3(26.,90.,26.)+9.),g)-.5)); brillant=.03; rug=.20; c=vec3(.66,.30,.17)*(.88+.2*g); return true; }
  if(m>12.5){ float t=bruit(p*150.); c=mix(vec3(.80,.74,.66),vec3(.46,.34,.26),smoothstep(.74,.88,t)*.5); return true; }
  if(m>9.5){ brillant=.32; rug=.17; c=LAITON; return true; }
  if(m>7.5){ brillant=.06; rug=.12; c=vec3(.045,.045,.060); return true; }
  return false; }
`;
/* les murs et les sols : une couleur de pierre le jour, une la nuit */
const PIERRES = (jour, nu) => jour ? `
  const vec3 IVOIRE=vec3(${jour}); if(m>5.5){ float g=bruit(p*46.); n=normalize(n+.035*(vec3(g,bruit(p*46.+9.),bruit(p*46.+21.))-.5)); brillant=.035; rug=.16; return marbre(p*1.7+vec3(0.,3.,0.),1.9)*IVOIRE*(.95+.07*g); } if(m>4.5) return marbre(p*.9,.5)*IVOIRE; if(m>2.5) return marbre(p*.8+vec3(3.,7.,2.),.06+.8*(${nu}))*IVOIRE*.97;
  if(n.y>.6){ float j; vec3 k=dalles(p,vec2(1.45,1.10),2.,j); brillant=.22*j; rug=.014; return k*IVOIRE; } return marbre(p*.9,.5)*IVOIRE; }` : `
  const vec3 NUITE=vec3(.142,.118,.232); if(m>5.5){ float g=bruit(p*46.); n=normalize(n+.035*(vec3(g,bruit(p*46.+9.),bruit(p*46.+21.))-.5)); brillant=.035; rug=.16; return marbre(p*1.7,1.7)*vec3(.56,.54,.68)*(.95+.08*g); } if(m>4.5) return marbre(p*.9,.5)*NUITE*1.6; if(m>2.5) return marbre(p*.95+vec3(2.,1.,6.),.05)*NUITE;
  if(n.y>.6){ brillant=.30; rug=.016; return marbre(p*1.2+vec3(9.,0.,2.),1.8)*NUITE*.9; } return marbre(p*1.2,.5)*NUITE*1.9; }`;
const MATIERE = `vec3 matiere(vec3 p, inout vec3 n, float m, out float brillant, out float rug){ brillant=0.; rug=0.; vec3 c; if(objet(p,n,m,brillant,rug,c)) return c;`;
// là où un texte est écrit à côté des objets : ni plinthe ni ligne derrière les mots
const NU = `vec2 r=rebord(p,vec2(max(p.z,-p.y-.4),3.));`;
const FOND = `vec2 r=vec2(max(p.z,-p.y-.4),3.); r=plinthe(p,rebord(p,r));`;

/* ---------- 2. Trois métiers ----------
   La nuit, trois petites scènes allumées, une sous chaque colonne : le tour du potier, le bureau de l'avocate, la boutique. */
L.metiers = TETE + nuit({ s: '-.64,.58,.50', e: '.30,.31,.56', g: '.040,.035,.100', d: '.046,.034,.092' }) + OBJETS + ECRANS + ATELIER + `
const vec3 A=vec3(-2.46,.10,.62), B=vec3(-.22,.10,.62), C=vec3(2.24,.10,.62);
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ if(rnd()<.35){ force=ECLAT*2.8*(p.z<.03?.30:1.); return SOLEIL; }
  float i=p.x<-1.34?0.:p.x<1.01?1.:2.; vec3 o=i<.5?A:i<1.5?B:C; vec3 l=o+vec3(-.42,1.62,.80)+(vec3(rnd(),rnd(),rnd())-.5)*.10-p; float d=length(l); portee=d; float x=abs(p.x-o.x);
  force=vec3(1.,.66,.40)*1.54*2.35*FORCE*smoothstep(1.24,.55,x)/(d*d+.30)*(p.z<.03?.46*smoothstep(1.55,.75,p.y):1.); return l/d; }
vec2 scene(vec3 p){ ${FOND}
  { float s=pav(p,A-vec3(0.,.05,0.),vec3(.92,.05,.50),.010); s=min(s,pav(p,B-vec3(0.,.05,0.),vec3(.92,.05,.50),.010)); s=min(s,pav(p,C-vec3(0.,.05,0.),vec3(.92,.05,.50),.010)); r=mini(r,vec2(s,6.)); }
  { vec3 q=p-A; float g=boite(q-vec3(0.,.5,0.),vec3(1.,.56,.5)); if(g>.15) r=mini(r,vec2(g-.06,6.)); else {
    vec3 t=q-vec3(-.26,0.,0.); float s=cyl(t-vec3(0.,.045,0.),.30,.045,.012); s=min(s,cyl(t-vec3(0.,.20,0.),.105,.15,.01)); s=min(s,cyl(t-vec3(0.,.115,0.),.235,.026,.01)); r=mini(r,vec2(s,6.)); r=mini(r,vec2(cyl(t-vec3(0.,.365,0.),.355,.022,.008),16.)); r=mini(r,vec2(cyl(t-vec3(0.,.394,0.),.20,.010,.003),10.)); // le tour
    r=mini(r,vec2(boule(t-vec3(0.,.404,0.),.44),14.));
    r=mini(r,vec2(bouteille(q-vec3(.40,0.,-.10),.80),13.)); r=mini(r,vec2(coupelle(q-vec3(.30,0.,.29),.105),14.)); r=mini(r,vec2(coupelle(q-vec3(.30,.036,.29),.105),13.)); r=mini(r,vec2(pichet(q-vec3(.72,0.,.12),.40),13.)); } }
  { vec3 q=p-B; float g=boite(q-vec3(0.,.5,0.),vec3(.98,.56,.5)); if(g>.15) r=mini(r,vec2(g-.06,6.)); else {
    float s=pav(q,vec3(-.62,.17,0.),vec3(.10,.17,.32),.008); s=min(s,pav(q,vec3(.56,.17,0.),vec3(.10,.17,.32),.008)); r=mini(r,vec2(s,6.)); r=mini(r,vec2(pav(q,vec3(-.03,.362,0.),vec3(.86,.022,.38),.006),16.)); vec3 t=q-vec3(0.,.384,0.); // le bureau
    { vec3 v=t-vec3(-.52,.045,0.); v.xz=tourne(.10)*v.xz; livre(r,v,vec3(.235,.045,.165),0.); v=t-vec3(-.51,.128,-.01); v.xz=tourne(-.14)*v.xz; livre(r,v,vec3(.215,.036,.155),2.); v=t-vec3(-.53,.207,.0); v.xz=tourne(.22)*v.xz; livre(r,v,vec3(.200,.040,.145),1.); v=t-vec3(-.51,.279,.0); v.xz=tourne(-.05)*v.xz; livre(r,v,vec3(.175,.030,.130),4.); }
    { vec3 v=t-vec3(.02,0.,.10); float a=abs(v.x), h=.030+.030*sin(clamp(a/.24,0.,1.)*2.6); float o=max(max(a-.245,abs(v.z)-.165),abs(v.y-h*.5)-h*.5); feuille(r,o*.8,vec2(200.,2000.),vec2(1.,40.),vec2(.5)); float k=max(max(a-.262,abs(v.z)-.178),abs(v.y-.004)-.004); teinte(r,k,17.,0.); } // le livre ouvert
    { vec3 v=t-vec3(.52,0.,-.08); float o=cyl(v-vec3(0.,.014,0.),.105,.014,.005); o=min(o,tige(v,vec3(0.,.02,0.),vec3(0.,.40,0.),.011)); o=min(o,length(v-vec3(0.,.405,0.))-.018); r=mini(r,vec2(o,10.)); vec3 w=v-vec3(-.02,.345,.03); float d=max(max(abs(length(w.yz)-.080)-.006,-w.y-.012),abs(w.x)-.205); d=min(d,max(max(length(w.yz)-.085,-w.y-.012),abs(abs(w.x)-.205)-.005)); r=mini(r,vec2(d,19.)); lampe(r,max(length(w.yz-vec2(-.012,.012))-.028,abs(w.x)-.17),vec3(3.6,2.3,1.15)); }
    } }
  { vec3 q=p-C-vec3(-.10,0.,-.02); echoppe(r,q*1.); r=mini(r,vec2(bouteille(p-C-vec3(.76,0.,.02),.50),14.)); r=mini(r,vec2(boule(p-C-vec3(.70,0.,.33),.20),13.)); }
  return r; }
` + MATIERE + PIERRES();

/* ---------- 3. Quatre outils ----------
   Le matin, rose. À gauche, un meuble de pierre à quatre cases : le compas (sur mesure), la loupe (visible), la clé (autonome), le
   chronomètre (rapide). Le mur de droite est nu. */
L.outils = TETE + jour({ s: '-.30,.50,.80', e: '1.95,1.52,1.26', g: '1.14,.93,.92', d: '.80,.82,1.08', base: '.125', cote: '.95', large: '.016' }) + OBJETS + ECRANS + ATELIER + `
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ vec2 q=p.xy-SOLEIL.xy/SOLEIL.z*p.z; float x=q.x-.10*q.y; force*=.46+.64*smoothstep(-4.3,-3.9,x)*smoothstep(-.10,-.34,x); return SOLEIL; }
const vec3 M=vec3(-2.04,0.,.42); // le meuble
vec2 scene(vec3 p){ ${NU}
  vec3 q=p-M; float g=boite(q-vec3(0.,1.25,0.),vec3(1.56,1.32,.46)); if(g>.25) r=mini(r,vec2(g-.10,6.)); else {
  { float s=pav(q,vec3(0.,1.05,-.02),vec3(1.42,.97,.36),.012); vec3 v=vec3(abs(q.x)-.695,abs(q.y-1.045)-.475,q.z-.10); s=max(s,-boite(v,vec3(.615,.405,.34))); s=min(s,pav(q,vec3(0.,.055,0.),vec3(1.52,.055,.45),.012)); s=min(s,pav(q,vec3(0.,2.025,0.),vec3(1.52,.035,.44),.012)); s=min(s,pav(q,vec3(0.,1.965,0.),vec3(1.47,.025,.40),.010));
    float f=max(boite(vec3(v.xy,q.z-.345),vec3(.632,.422,.010)),-boite(vec3(v.xy,q.z-.345),vec3(.606,.396,.05))); r=mini(r,vec2(s,6.)); r=mini(r,vec2(f,10.)); }
  float y1=1.115, y0=.165; vec3 v;
  bool haut=q.y>1.045, droite=q.x>0.; if(q.y<1.95){
  v=q-vec3(-.695,y1,.05); if(haut&&!droite){ // le compas, et l'arc qu'il trace sur une feuille
    vec3 k=v-vec3(-.02,.365,-.20); feuille(r,boite(k,vec3(.43,.33,.006)),vec2(0.,1024.),vec2(1600.,1000.),vec2(k.x/.86+.5,.5-k.y/.66)); vec3 a=vec3(0.,.70,.06), b=vec3(-.21,.012,.10), c=vec3(.21,.012,.10); float o=tige(v,a,mix(a,b,.80),.020); o=min(o,tige(v,mix(a,b,.78),b,.009)); o=min(o,tige(v,a,mix(a,c,.80),.020)); o=min(o,tige(v,a,a+vec3(0.,.055,0.),.014)); o=min(o,length((v-a)*vec3(1.,1.,1.2))-.044); vec3 h=v-mix(a,(b+c)*.5,.40); o=min(o,max(abs(length(h.xy-vec2(0.,.10))-.128)-.006,max(abs(h.z)-.008,h.y))); r=mini(r,vec2(o,10.)); teinte(r,tige(v,mix(a,c,.78),c,.013),19.,0.); }
  v=q-vec3(.695,y1,.05); if(haut&&droite){ // la loupe grossit le nom du site
    vec3 k=v-vec3(-.04,.350,-.20); feuille(r,boite(k,vec3(.47,.30,.006)),vec2(0.),vec2(1600.,1000.),vec2(k.x/.94+.5,.5-k.y/.60)); vec3 w=v-vec3(-.10,.395,.09); float l=length(w.xy); float o=length(vec2(l-.232,w.z))-.022; o=min(o,tige(w,vec3(.170,-.170,0.),vec3(.225,-.225,0.),.017)); r=mini(r,vec2(o,10.)); r=mini(r,vec2(tige(w,vec3(.230,-.230,0.),vec3(.375,-.375,.03),.027),16.)); feuille(r,max(l-.222,abs(w.z)-.006),vec2(24.,-52.),vec2(330.,200.),vec2(w.x/.46+.5,.5-w.y/.279)); }
  v=q-vec3(-.695,y0,.05); if(!haut&&!droite){ // la clé
    vec3 k=v-vec3(-.06,0.,-.02); k.xy=tourne(-.42)*(k.xy-vec2(.03,.40)); k.z+=.02; float o=tige(k,vec3(0.,-.36,0.),vec3(0.,.12,0.),.026); o=min(o,length(vec2(length(k.xy-vec2(0.,.235))-.105,k.z))-.026); o=min(o,length(vec2(length(k.xy-vec2(-.135,.175))-.050,k.z))-.018); o=min(o,length(vec2(length(k.xy-vec2(.135,.175))-.050,k.z))-.018); o=min(o,tore(k.xyz-vec3(0.,.085,0.),.026,.016)); o=min(o,tore(k.xyz-vec3(0.,-.10,0.),.026,.013)); float d=boite(k-vec3(.085,-.265,0.),vec3(.070,.075,.012)); d=max(d,-boite(k-vec3(.115,-.265,0.),vec3(.045,.014,.05))); d=max(d,-boite(k-vec3(.075,-.205,0.),vec3(.012,.030,.05))); o=min(o,d-.003); r=mini(r,vec2(o,10.));
    float s=pav(v,vec3(.27,.105,-.04),vec3(.21,.105,.17),.010); s=min(s,pav(v,vec3(-.30,.030,-.02),vec3(.17,.030,.17),.008)); r=mini(r,vec2(s,6.)); r=mini(r,vec2(boule(v-vec3(.33,.21,-.04),.24),14.)); }
  v=q-vec3(.695,y0,.05); if(!haut&&droite){ // le chronomètre
    vec3 k=v-vec3(-.06,.355,.0); float l=length(k.xy); float o=max(l-.285,abs(k.z)-.060)-.012; r=mini(r,vec2(o,10.)); if(max(l-.255,abs(k.z-.066)-.012)<r.x){ r=vec2(max(l-.255,abs(k.z-.066)-.012),13.5-1.); gQ=k; } // le cadran : 12,5
    o=length(vec2(l-.268,k.z-.074))-.018; o=min(o,cyl(k-vec3(0.,.335,0.),.030,.045,.006)); o=min(o,cyl(k-vec3(0.,.392,0.),.052,.022,.006)); vec2 e=tourne(.72)*k.xy; o=min(o,cyl(vec3(e.x,e.y-.325,k.z),.024,.030,.005)); o=min(o,length(k-vec3(0.,0.,.086))-.020); r=mini(r,vec2(o,10.)); vec2 a=tourne(-.95)*k.xy; r=mini(r,vec2(boite(vec3(a.x,a.y-.085,k.z-.088),vec3(.007,.115,.004)),19.));
    float s=pav(v,vec3(-.06,.030,.0),vec3(.20,.034,.13),.008); r=mini(r,vec2(s,6.)); livre(r,v-vec3(.40,.040,-.02),vec3(.150,.038,.115),1.); livre(r,v-vec3(.39,.112,-.02),vec3(.135,.030,.105),0.); }
  } else {
  r=mini(r,vec2(bouteille(q-vec3(1.02,2.06,-.05),.50),13.)); r=mini(r,vec2(boule(q-vec3(.60,2.06,.04),.27),14.)); { vec3 k=q-vec3(-.92,2.105,0.); livre(r,k,vec3(.26,.042,.17),0.); k.y-=.078; k.xz=tourne(.2)*k.xz; livre(r,k,vec3(.23,.034,.155),2.); } } }
  return r; }
` + MATIERE.replace('vec3 c;', `vec3 c; if(m>11.5&&m<12.6){ float l=length(gQ.xy), a=atan(gQ.x,gQ.y)/6.2831853*60.; float f=abs(fract(a+.5)-.5)*6.2831853/60.*l, g=abs(fract(a/5.+.5)-.5)*6.2831853/12.*l; float t=max((1.-smoothstep(.0014,.0026,f))*step(.215,l)*step(l,.238),(1.-smoothstep(.0045,.006,g))*step(.180,l)*step(l,.238)); return mix(vec3(.90,.87,.82),vec3(.08,.07,.12),t); }`) + PIERRES('1.04,.930,.930', 'smoothstep(-.9,-2.6,p.x)');

/* ---------- 4. Quatre panneaux ----------
   La nuit. Sur une longue console, le même site à quatre moments : le croquis, la maquette, le code, le site fini. Un sous chaque étape. */
L.panneaux = TETE + nuit({ s: '-.60,.62,.51', e: '.26,.27,.50', g: '.040,.035,.100', d: '.046,.034,.092' }) + OBJETS + ECRANS + ATELIER + `
const float PAS=1.772, X0=-2.668, HC=.13; const vec2 T=vec2(.755,.472); // les panneaux : leur pas, le premier, la console, leur demi-taille
float rang(float x){ return clamp(floor((x-X0)/PAS+.5),0.,3.); }
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ if(rnd()<.4){ force=ECLAT*2.5*(p.z<.03?.30:1.); return SOLEIL; }
  float i=rang(p.x), f=(i<1.5?1.:.42)*smoothstep(PAS*.54,PAS*.30,abs(p.x-X0-i*PAS)); vec3 l=vec3(X0+i*PAS-.25,HC+1.75,1.15)+(vec3(rnd(),rnd(),rnd())-.5)*.08-p; float d=length(l); portee=d; force=vec3(1.,.74,.50)*f*1.67*2.9*FORCE/(d*d+.25)*(p.z<.03?.40*smoothstep(HC+1.50,HC+.9,p.y):1.); return l/d; }
vec2 scene(vec3 p){ ${FOND}
  { float t=pav(p,vec3(0.,HC-.030,.32),vec3(6.,.030,.46),.010); t=min(t,pav(p,vec3(0.,.040,.32),vec3(6.,.045,.42),.008)); r=mini(r,vec2(t,6.)); }
  float i=rang(p.x); vec3 q=p-vec3(X0+i*PAS,HC,.22); float g=boite(q-vec3(0.,.52,.08),vec3(.84,.56,.34)); if(g>.12) return mini(r,vec2(g-.05,6.));
  vec3 v=q-vec3(0.,.012+T.y+.03,-.02); v.yz=tourne(-.06)*v.yz; vec2 u=vec2(v.x/(2.*T.x)+.5,.5-v.y/(2.*T.y));
  if(i<.5){ r=mini(r,vec2(pav(v,vec3(0.,0.,-.014),vec3(T+.028,.014),.005),16.)); feuille(r,boite(v-vec3(0.,0.,.004),vec3(T,.004)),vec2(0.,1024.),vec2(1600.,1000.),u); r=mini(r,vec2(pav(v,vec3(0.,T.y+.005,.008),vec3(.075,.030,.016),.005),10.));
    for(int k=0;k<3;k++){ float f=float(k); vec3 a=vec3(-.46+.16*f,.016,.20+.05*f), b=a+vec3(.30,0.,.10-.07*f); teinte(r,tige(q,a,b,.0125),k==1?16.:17.,k==0?0.:1.); r=mini(r,vec2(tige(q,b,b+normalize(b-a)*.030,.006),13.)); } r=mini(r,vec2(pav(q,vec3(.42,.020,.24),vec3(.055,.020,.030),.006),14.)); }
  else if(i<1.5){ r=mini(r,vec2(pav(v,vec3(0.,0.,-.010),vec3(T+.022,.016),.005),13.)); feuille(r,boite(v-vec3(0.,0.,.006),vec3(T,.004)),vec2(1640.,0.),vec2(1600.,1000.),u);
    for(int k=0;k<4;k++){ float f=float(k); vec3 w=q-vec3(-.34+.19*f,.016,.27-.02*f); w.xz=tourne(.25-.16*f)*w.xz; teinte(r,pav(w,vec3(0.),vec3(.070,.016,.050),.006),17.,k==0?4.:k==1?0.:k==2?2.:1.); } }
  else { r=mini(r,vec2(dalle(v,T+.026,.018,.022),8.)); dalleLumiere(r,boite(v-vec3(0.,0.,.0155),vec3(T,.0045)),vec2(i<2.5?1640.:0.,i<2.5?1024.:0.),vec2(1600.,1000.),u); r=mini(r,vec2(pav(q,vec3(0.,.012,.0),vec3(.20,.014,.13),.005),10.));
    if(i<2.5){ vec3 w=q-vec3(-.05,.014,.29); r=mini(r,vec2(pav(w,vec3(0.),vec3(.27,.010,.085),.006),8.)); vec2 c=vec2(w.x/.0445,w.z/.0445); c-=clamp(floor(c+.5),vec2(-5.,-1.),vec2(5.,1.)); float k=boite(vec3(c.x*.0445,w.y-.013,c.y*.0445),vec3(.0155,.004,.0155))-.003; r=mini(r,vec2(max(k,boite(w,vec3(.262,.05,.080))),13.)); }
    else { r=mini(r,vec2(boule(q-vec3(-.52,0.,.24),.22),14.)); r=mini(r,vec2(coupelle(q-vec3(-.24,0.,.29),.075),13.)); r=mini(r,vec2(bouteille(q-vec3(.60,0.,.20),.42),13.)); } }
  return r; }
` + MATIERE + PIERRES();

/* ---------- 5. Le socle ----------
   Le jour, pierre fraîche. À droite, un olivier pousse sur un socle de gros blocs ; d'autres blocs attendent pour l'agrandir. À côté,
   le serveur, ses voyants allumés. */
L.socle_vitrine = TETE + jour({ s: '-.62,.52,.58', e: '1.90,1.60,1.30', g: '.98,.98,1.04', d: '.72,.82,1.10', base: '.12', cote: '.95', large: '.016' }) + OBJETS + ECRANS + ATELIER + `
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ vec2 q=p.xy-SOLEIL.xy/SOLEIL.z*p.z; force*=.46+.64*fenetre(q-vec2(2.35,1.55),1.75,3.2,0.); return SOLEIL; }
const vec3 O=vec3(2.25,0.,.85);
// une assise de blocs taillés : demi-taille b, n blocs, décalés d'un demi-bloc une fois sur deux
float assise(vec3 q, vec3 b, float nb, float dec){ float o=boite(q,b-.012)-.012; if(o>.05) return o; float l=2.*b.x/nb, x=q.x/l+dec; float j=abs(fract(x)-.5)*-l+l*.5; j=min(j,(b.x-abs(q.x))*4.+.02); return max(o,.0055-abs(j)+0.*l)+smoothstep(.016,.0,abs(j))*.006; }
vec2 scene(vec3 p){ ${NU}
  vec3 q=p-O; float g=boite(q-vec3(-.15,.62,0.),vec3(1.95,.70,.72)); if(g>.25) r=mini(r,vec2(g-.1,6.)); else {
    float s=assise(q-vec3(0.,.145,0.),vec3(.98,.145,.58),4.,0.); s=min(s,assise(q-vec3(0.,.415,0.),vec3(.80,.125,.48),3.,.5)); s=min(s,assise(q-vec3(0.,.655,0.),vec3(.62,.115,.40),2.,0.)); s=min(s,pav(q,vec3(0.,.790,0.),vec3(.68,.020,.45),.008)); // le socle
    s=min(s,pav(q,vec3(1.24,.145,.05),vec3(.235,.145,.40),.012)); { vec3 v=q-vec3(1.30,.41,.02); v.xz=tourne(.22)*v.xz; s=min(s,boite(v,vec3(.21,.108,.30))-.012); } { vec3 v=q-vec3(-.895,.345,.12); v.xz=tourne(-.12)*v.xz; s=min(s,boite(v,vec3(.060,.040,.15))-.012); } r=mini(r,vec2(s,6.));
    r=mini(r,vec2(max(max(length(q.xz)-mix(.20,.30,smoothstep(.81,1.12,q.y)),abs(q.y-.96)-.15)*.9,-max(length(q.xz)-.265,1.06-q.y)),14.)); r=mini(r,vec2(max(length(q.xz)-.245,abs(q.y-1.03)-.03),16.)); // le pot et sa terre
    { vec3 v=q-vec3(-1.42,0.,-.15); float o=boite(v-vec3(0.,.60,0.),vec3(.29,.60,.29)); if(o>.10) r=mini(r,vec2(o-.03,8.)); else { float c=pav(v,vec3(0.,.62,0.),vec3(.27,.58,.27),.014); float y=(v.y-.62)/.165, k=clamp(floor(y+.5),-3.,3.); vec3 w=vec3(v.x,v.y-.62-k*.165,v.z-.275); c=max(c,-boite(w,vec3(.235,.068,.030))); c=min(c,pav(v,vec3(0.,.022,0.),vec3(.29,.022,.29),.006)); r=mini(r,vec2(c,8.)); // le serveur
      float t=pav(w,vec3(0.,0.,-.016),vec3(.230,.062,.012),.006); t=max(t,-(max(abs(fract(w.x/.024)-.5)*.024-.0065,max(abs(w.y)-.036,abs(w.x-.060)-.150)))); r=mini(r,vec2(t,12.)); for(int e=0;e<2;e++) lampe(r,length(w-vec3(-.185+.040*float(e),.0,-.004))-.0105,e==0?vec3(.35,1.05,2.6):vec3(2.4,.42,1.05)); } } }
  { float t=length(q-clamp(q,vec3(-.4,1.,-.3),vec3(.4,2.1,.3))); if(t>.3) r=mini(r,vec2(t-.1,16.)); else { vec3 v=q; v.x+=.045*sin(v.y*5.2)-.02; v.z+=.03*sin(v.y*4.1+1.); float o=max(length(v.xz)-mix(.070,.036,smoothstep(1.02,1.7,v.y))-.010*sin(atan(v.z,v.x)*5.+v.y*9.),abs(v.y-1.36)-.36)*.7; r=mini(r,vec2(o,16.4)); } } // le tronc
  return r; }
` + MATIERE.replace('vec3 c;', 'vec3 c; if(m>16.2&&m<16.6) return vec3(.33,.27,.25)*(.72+.5*bruit(p*vec3(26.,5.,26.))); if(m>11.5&&m<12.4){ brillant=.05; rug=.14; return vec3(.15,.15,.20); }') + PIERRES('.985,.985,1.0', 'smoothstep(.8,2.2,p.x)');

/* ---------- 6. Le devis ----------
   Le jour. À droite, le devis en grand sur un pupitre de pierre, tenu par une pince de laiton ; un stylo prêt à signer ; la fenêtre au mur. */
L.devis = TETE + jour({ s: '-.60,.50,.62', e: '2.00,1.62,1.28', g: '1.10,.97,.93', d: '.74,.84,1.12', base: '.115', cote: '.95', large: '.014' }) + OBJETS + ECRANS + ATELIER + `
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ vec2 q=p.xy-SOLEIL.xy/SOLEIL.z*p.z; force*=.46+.66*fenetre(q-vec2(2.55,1.75),1.55,3.4,.0); return SOLEIL; }
const vec3 O=vec3(2.42,0.,.80);
vec2 scene(vec3 p){ ${NU}
  vec3 q=p-O; float g=boite(q-vec3(0.,1.05,.1),vec3(1.40,1.12,.72)); if(g>.25) r=mini(r,vec2(g-.1,6.)); else {
  { float s=pav(q,vec3(0.,.050,.05),vec3(1.24,.050,.66),.012); s=min(s,pav(q,vec3(0.,.300,.0),vec3(1.06,.205,.46),.014)); s=min(s,pav(q,vec3(0.,.125,.0),vec3(1.12,.028,.52),.010)); s=min(s,pav(q,vec3(0.,.525,.03),vec3(1.16,.030,.55),.010)); r=mini(r,vec2(s,6.)); }
  vec3 t=q-vec3(0.,.555,0.);
  { vec3 v=t-vec3(-.22,.875,-.10); v.xz=tourne(.13)*v.xz; v.yz=tourne(-.13)*v.yz; vec2 T=vec2(.630,.840); r=mini(r,vec2(pav(v,vec3(0.,0.,-.018),vec3(T+vec2(.045,.035),.014),.006),16.)); float o=v.z-.0016-.012*smoothstep(.30,.70,-v.y)*smoothstep(-.1,.5,v.x); feuille(r,max(abs(o)-.0022,max(abs(v.x)-T.x,abs(v.y)-T.y))*.9,vec2(3280.,1024.),vec2(756.,1008.),vec2(v.x/(2.*T.x)+.5,.5-v.y/(2.*T.y)));
    float c=pav(v,vec3(0.,T.y+.010,.006),vec3(.155,.034,.018),.008); c=min(c,pav(v,vec3(0.,T.y-.036,.022),vec3(.125,.018,.008),.005)); c=min(c,max(length(vec2(length(v.xy-vec2(0.,T.y+.062))-.040,v.z-.006))-.010,-1.)); r=mini(r,vec2(c,10.)); float s=pav(t,vec3(-.22,.018,.10),vec3(.60,.022,.045),.008); r=mini(r,vec2(s,6.)); }
  { vec3 a=vec3(.40,.030,.40), d=normalize(vec3(1.,.0,-.42)); teinte(r,tige(t,a,a+d*.50,.027),17.,1.); float c=tige(t,a+d*.20,a+d*.215,.0295); c=min(c,tige(t,a+d*.49,a+d*.505,.0290)); c=min(c,tige(t,a+d*.24+vec3(0.,.034,0.),a+d*.42+vec3(0.,.034,0.),.006)); float k=dot(t-a,-d); vec3 w=t-a+d*k; c=min(c,max(length(w)-mix(.022,.002,clamp(k/.105,0.,1.)),max(-k,k-.105))*.85); r=mini(r,vec2(c,10.)); } // le stylo
  { float h=boite(t-vec3(.80,.40,-.12),vec3(.24,.42,.19)); if(h>.10) r=mini(r,vec2(h-.03,13.)); else { livre(r,t-vec3(.80,.045,-.12),vec3(.225,.043,.160),0.); vec3 v=t-vec3(.79,.124,-.12); v.xz=tourne(.16)*v.xz; livre(r,v,vec3(.200,.034,.145),2.); r=mini(r,vec2(bouteille(t-vec3(.80,.160,-.12),.62),13.)); } h=boite(t-vec3(-.92,.13,.07),vec3(.17,.14,.34)); if(h>.10) r=mini(r,vec2(h-.03,14.)); else { r=mini(r,vec2(coupelle(t-vec3(-.90,0.,.28),.085),14.)); r=mini(r,vec2(boule(t-vec3(-.93,0.,-.10),.25),14.)); } } }
  return r; }
` + MATIERE + PIERRES('1.045,1.,.945', 'smoothstep(.8,2.2,p.x)');

/* ---------- 7. Votre vitrine, en construction ----------
   La fin du jour, rose. À droite, la petite boutique grandit : l'échafaudage de laiton, les blocs qui attendent, le plan déroulé. */
L.chantier_vitrine = TETE + jour({ s: '-.70,.40,.59', e: '2.05,1.42,1.12', g: '1.12,.93,.92', d: '.78,.80,1.10', base: '.115', cote: '.95', large: '.016' }) + OBJETS + ECRANS + ATELIER + `
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ vec2 q=p.xy-SOLEIL.xy/SOLEIL.z*p.z; force*=.46+.64*smoothstep(-.4,1.2,q.x); return SOLEIL; }
const vec3 O=vec3(1.62,.10,.72); const float K=1.0;
vec2 scene(vec3 p){ p.x+=.72; ${NU}
  { float s=pav(p,vec3(2.02,.05,.78),vec3(1.95,.05,.66),.012); r=mini(r,vec2(s,6.)); } vec3 q=p-O; float g=boite(q-vec3(.35,.70,0.),vec3(1.60,.78,.66)); if(g>.25) return mini(r,vec2(g-.1,6.));
  { vec2 e=r; echoppe(e,q/K); e.x*=K; r=mini(r,e); }
  { vec3 v=q-vec3(.98,0.,-.06); float o=1e3; for(int i=0;i<2;i++) for(int j=0;j<2;j++){ vec2 c=vec2(float(i)*.62-.24,float(j)*.36-.18); o=min(o,max(length(v.xz-c)-.0125,abs(v.y-.68)-.68)); } vec3 k=vec3(v.x-.07,v.y,abs(v.z)-.18); for(int i=0;i<3;i++){ float y=.34+.42*float(i); o=min(o,tige(k,vec3(-.34,y,0.),vec3(.34,y,0.),.010)); vec3 w=vec3(abs(v.x-.07)-.31,v.yz); o=min(o,tige(w,vec3(0.,y,-.22),vec3(0.,y,.22),.010)); } o=min(o,tige(k,vec3(-.31,.02,0.),vec3(.31,.76,0.),.008)); r=mini(r,vec2(o,10.)); // l'échafaudage
    float b=pav(v,vec3(.07,.360,0.),vec3(.36,.012,.17),.003); b=min(b,pav(v,vec3(.07,.780,0.),vec3(.36,.012,.17),.003)); r=mini(r,vec2(b,16.)); float s=pav(v,vec3(.02,.448,-.02),vec3(.17,.075,.11),.010); s=min(s,pav(v,vec3(.02,.840,-.02),vec3(.11,.048,.09),.008)); s=min(s,pav(v,vec3(.06,.13,-.02),vec3(.24,.13,.13),.012)); r=mini(r,vec2(s,6.)); r=mini(r,vec2(boule(v-vec3(.27,.792,0.),.17),14.)); }
  { vec3 v=q-vec3(-.02,0.,.44); feuille(r,pav(v,vec3(.0,.006,.0),vec3(.33,.005,.19),.001),vec2(0.,1024.),vec2(1600.,1000.),vec2(v.x/.66+.5,v.z/.38+.5)); teinte(r,max(length(v.xy-vec2(.34,.030))-.027,abs(v.z)-.14),13.,0.); r=mini(r,vec2(tige(v,vec3(-.20,.020,.05),vec3(.06,.020,-.04),.010),16.)); }
  { float s=pav(q,vec3(.80,.075,.42),vec3(.13,.075,.09),.010); vec3 v=q-vec3(1.72,.10,.30); v.xz=tourne(.35)*v.xz; s=min(s,boite(v,vec3(.15,.088,.10))-.012); r=mini(r,vec2(s,6.)); r=mini(r,vec2(bouteille(q-vec3(1.80,0.,-.12),.78),13.)); }
  return r; }
` + MATIERE + PIERRES('1.045,.955,.945', 'smoothstep(.4,2.2,p.x)');

/* ---------- La photo ----------
   Des poteries devant un enduit, au soleil : la « photo » des faux sites. SUJET : 0 l'atelier, 1 un vase, 2 un bol, 3 un pichet. */
L.photo = TETE + jour({ s: '-.66,.44,.52', e: '3.1,2.35,1.62', g: '1.10,.90,.80', d: '.62,.70,.95', base: '.30', cote: '.70', large: '.020' }) + OBJETS + `
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ return SOLEIL; }
float gT=0.; void met(inout vec2 r, float d, float t){ if(d<r.x){ r=vec2(d,9.); gT=t; } }
vec2 scene(vec3 p){ vec2 r=vec2(max(p.z,-9.),3.);
#if SUJET==0
  r=mini(r,vec2(boite(p-vec3(-.05,.02,.42),vec3(3.,.10,.40))-.008,6.)); r=mini(r,vec2(boite(p-vec3(-.42,.19,.40),vec3(.30,.075,.22))-.006,6.)); r=mini(r,vec2(p.y+.08,2.));
  met(r,bouteille(p-vec3(.30,.125,.42),.86),0.); met(r,boule(p-vec3(-.44,.272,.40),.40),1.); met(r,coupelle(p-vec3(-.02,.125,.62),.115),2.); met(r,bouteille(p-vec3(.63,.125,.34),.46),3.);
#else
  r=mini(r,vec2(boite(p-vec3(0.,.02,.42),vec3(3.,.10,.52))-.008,6.));
#if SUJET==1
  met(r,bouteille(p-vec3(0.,.128,.42),.72),0.);
#elif SUJET==2
  met(r,boule(p-vec3(0.,.128,.42),.42),1.);
#else
  met(r,pichet(p-vec3(.0,.128,.42),.56),3.);
#endif
#endif
  return r; }
vec3 matiere(vec3 p, inout vec3 n, float m, out float brillant, out float rug){ brillant=0.; rug=0.;
  if(m>8.5){ float g=bruit(p*vec3(38.,120.,38.)), t=bruit(p*220.); vec3 c=gT<.5?vec3(.86,.80,.70):gT<1.5?vec3(.62,.27,.15):gT<2.5?vec3(.16,.20,.30):vec3(.74,.62,.48); n=normalize(n+.05*(vec3(g,bruit(p*vec3(38.,120.,38.)+9.),t)-.5)); c*=.90+.16*g; if(gT<.5) c=mix(c,vec3(.50,.36,.25),smoothstep(.72,.86,t)*.55); brillant=.03; rug=.20; return c; }
#if SUJET==0
  const vec3 F=vec3(.70,.36,.24);
#elif SUJET==1
  const vec3 F=vec3(.60,.64,.60);
#elif SUJET==2
  const vec3 F=vec3(.80,.72,.62);
#else
  const vec3 F=vec3(.55,.60,.72);
#endif
  if(m>5.5) return marbre(p*2.4,.6)*vec3(1.02,.96,.90); float e=fbm(p*3.)*.5+fbm(p*14.)*.2; n=normalize(n+.04*(vec3(fbm(p*30.),fbm(p*30.+7.),.5)-.5)); return F*(.80+.45*e); }
`;
Object.assign(window.COMMUNS_SERVICES, { ATELIER, PIERRES, MATIERE, NU, FOND }); // pour lieux-boutique.js
})();
