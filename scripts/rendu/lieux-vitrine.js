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
float dalle(vec3 q, vec2 b, float e, float a){ return boite(q,vec3(b-a,e))-a; }
`;
Object.assign(window.COMMUNS_SERVICES, { OBJETS, ECRANS });

/* ---------- 1. Le site dévoilé ----------
   Le matin. Devant une niche, un grand écran sur son socle : un vrai site. Le voile rose vient de glisser ; il pend encore d'un coin et
   coule sur les marches. À côté, le même site sur un téléphone. Une branche d'olivier dans un vase, son ombre sur le mur. */
L.voile = TETE + jour({ s: '-.66,.50,.56', e: '1.85,1.52,1.24', g: '1.10,.95,.93', d: '.74,.84,1.14', base: '.17', large: '.018' }) + OBJETS + ECRANS + TOILE + `
const vec3 TISSU=vec3(.77,.345,.435), IVOIRE=vec3(1.045,1.,.945);
const vec3 PIED=vec3(2.20,.14,1.); const float TOURNE=.20, XN=2.30; const vec3 TEL=vec3(.80,.66,1.86);
vec3 dansEcran(vec3 p){ vec3 v=p-PIED; v.xz=tourne(TOURNE)*v.xz; return v; }
vec3 dansTel(vec3 p){ vec3 v=p-TEL; v.xz=tourne(.30)*v.xz; v.yz=tourne(-.10)*v.yz; return v; }
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ vec2 q=p.xy-SOLEIL.xy/SOLEIL.z*p.z; force*=.46+.66*fenetre(q-vec2(2.75,1.75),1.95,3.2,0.); return SOLEIL; }
#define ECLAIRE true
#define FLAMME ecran(p)
vec3 ecran(vec3 p){ if(p.z>1.6&&p.x<1.4){ vec3 v=dansTel(p); vec2 u=vec2(v.x/.302+.5,.5-(v.y-.325)/.630); return allume(page(vec2(3280.,0.),vec2(480.,1000.),u),u); }
  vec3 v=dansEcran(p); vec2 u=vec2(v.x/2.08+.5,.5-(v.y-1.03)/1.30); return allume(page(vec2(0.),vec2(1600.,1000.),u),u); }
vec2 scene(vec3 p){
  vec2 r; { vec2 w=vec2(p.x-XN,p.y-1.12); float a=w.y<0.?abs(w.x)-1.62:length(w)-1.62; float creux=max(a,-p.z-.42); r=vec2(max(max(p.z,-p.y-.4),-creux),3.); // la niche et son encadrement
    float s=max(abs(a-.10)-.085,abs(p.z)-.040)-.010; s=min(s,max(abs(a-.185)-.020,abs(p.z)-.070)-.010); s=min(s,max(abs(a-.018)-.016,abs(p.z)-.055)-.008); r=mini(r,vec2(s,6.));
    vec2 pl=plinthe(p,vec2(9.,5.)); pl.x=max(pl.x,-(abs(p.x-XN)-1.80)); r=mini(r,pl); }
  r=rebord(p,r); vec3 q=p-vec3(PIED.x,0.,PIED.z);
  { float s=cyl(q-vec3(0.,.034,0.),1.58,.034,.010); s=min(s,cyl(q-vec3(0.,.104,0.),1.42,.034,.010)); r=mini(r,vec2(s,6.)); }
  { vec3 v=dansEcran(p); float g=boite(v-vec3(0.,.87,0.),vec3(1.1,.90,.22)); if(g>.20) r=mini(r,vec2(g-.06,8.)); else {
      float s=boite(v-vec3(0.,.165,0.),vec3(.42,.145,.15))-.012; s=min(s,boite(v-vec3(0.,.030,0.),vec3(.47,.028,.20))-.010); s=min(s,boite(v-vec3(0.,.305,0.),vec3(.46,.018,.18))-.010); r=mini(r,vec2(s,6.));
      r=mini(r,vec2(dalle(v-vec3(0.,1.03,-.006),vec2(1.075,.685),.022,.030),8.)); r=mini(r,vec2(boite(v-vec3(0.,1.03,.019),vec3(1.04,.65,.0085)),40.)); } }
  { float s=cyl(p-vec3(TEL.x,.60,TEL.z-.02),.175,.050,.008); s=min(s,cyl(p-vec3(TEL.x,.05,TEL.z-.02),.205,.05,.010)); s=min(s,cannele((p.xz-TEL.xz+vec2(0.,.02)),.150,16.,.012)); s=max(s,abs(p.y-.33)-.33); r=mini(r,vec2(s,6.)); // une petite colonne porte le téléphone
    vec3 v=dansTel(p); float g=boite(v-vec3(0.,.33,0.),vec3(.18,.36,.10)); if(g>.12) r=mini(r,vec2(g-.03,8.)); else { r=mini(r,vec2(dalle(v-vec3(0.,.325,-.004),vec2(.164,.330),.014,.028)-.004,8.)); r=mini(r,vec2(max(boite(v-vec3(0.,.325,.014),vec3(.151,.315,.0055)),dalle(v-vec3(0.,.325,.014),vec2(.151,.315),.02,.022)),40.)); r=mini(r,vec2(boite(v-vec3(0.,.010,.03),vec3(.10,.012,.07))-.004,10.)); } }
  r=mini(r,vec2(bouteille(p-vec3(3.72,0.,.62),.92),13.));
  r=mini(r,vec2(toile(dansEcran(p)),12.));
  return r; }
vec3 matiere(vec3 p, inout vec3 n, float m, out float brillant, out float rug){ brillant=0.; rug=0.;
  if(m>12.5){ float t=bruit(p*150.); return mix(vec3(.80,.74,.66),vec3(.46,.34,.26),smoothstep(.74,.88,t)*.5); }
  if(m>11.5){ vec3 k=pliDe(dansEcran(p)); k.xz=k.xz*tourne(TOURNE); n=dot(k,n)<0.?-k:k; return TISSU; }
  if(m>9.5){ brillant=.30; rug=.20; return LAITON; }
  if(m>7.5){ brillant=.06; rug=.12; return vec3(.045,.045,.060); } // le cadre des écrans
  if(m>5.5) return marbre(p*1.1+vec3(0.,3.,0.),1.)*IVOIRE*1.01;
  if(m>4.5) return marbre(p*.9,.5)*IVOIRE;
  if(m>2.5) return marbre(p*.8+vec3(3.,7.,2.),.06+.8*smoothstep(1.0,2.2,p.x))*IVOIRE*(p.z<-.03?.95:.98);
  if(n.y>.6){ float j; vec3 c=dalles(p,vec2(1.45,1.10),2.,j); brillant=.24*j; rug=.012; return c*IVOIRE; } return marbre(p*.9,.5)*IVOIRE; }
`;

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
})();
