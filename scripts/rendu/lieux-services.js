/*
 * Les lieux des quatre pages de services (26/12/2026) : site vitrine, e-commerce, landing page, application.
 * Même moteur que lieux.js, qui n'est pas modifié : lieux-services.mjs charge ces scènes dans window.LIEUX_SERVICES,
 * puis lieux.js les prend avec les siennes. Compositions : COMPOSITIONS-N.md (dossier des retours).
 *
 * Partout : y=0 le sol, z=0 le nu du mur du fond, z vers nous. Aucun ciel visible : le seul ciel de la page est celui du pied.
 * Le mur est nu là où la page écrit ; l'objet est à côté, jamais derrière les mots.
 */
(() => {
const L = (window.LIEUX_SERVICES = {});

/* ---------- communs à toutes les pièces ---------- */
const TETE = `
#ifndef FORCE
#define FORCE 1.
#endif
#ifndef BORD
#define BORD 1.5
#endif
const float FIN=46., FIN_OMBRE=22.;
#define REBONDS 6
mat2 tourne(float a){ float c=cos(a), s=sin(a); return mat2(c,-s,s,c); }
float cyl(vec3 q, float r, float h, float a){ vec2 w=vec2(length(q.xz)-r+a,abs(q.y)-h+a); return min(max(w.x,w.y),0.)+length(max(w,0.))-a; }
float tore(vec3 q, float R, float r){ return length(vec2(length(q.xz)-R,q.y))-r; }
float tige(vec3 p, vec3 a, vec3 b, float r){ vec3 u=p-a, v=b-a; return length(u-v*clamp(dot(u,v)/dot(v,v),0.,1.))-r; }
float galet(vec3 q, vec3 r){ float a=length(q/r), b=length(q/(r*r)); return a*(a-1.)/max(b,1e-4); }
float plus(float a, float b, float k){ return -doux2(-a,-b,k); } // le maximum, arrondi
float fenetre(vec2 w, float r, float h, float croisillon){ float f=w.y<0.?abs(w.x)-r:length(w)-r; f=max(f,-w.y-h); float c=croisillon>0.?min(abs(w.x)-croisillon,min(abs(w.y+.02)-croisillon,abs(w.y+h*.5)-croisillon)):1.; return (1.-smoothstep(-.03,.03,f))*smoothstep(-.012,.012,c); }
// le sol poli, qui s'arrête net à BORD : sa tranche moulurée est le passage vers la partie suivante
vec2 rebord(vec3 p, vec2 r){ float z=p.z-BORD*.5+.5, l=BORD*.5+.5; float b=boite(vec3(p.x,p.y+.075,z),vec3(16.,.060,l))-.015, c=boite(vec3(p.x,p.y+.215,z+.05),vec3(16.,.050,l))-.02; c=min(c,boite(vec3(p.x,p.y+.33,z+.12),vec3(16.,.045,l))-.012); r=mini(r,vec2(b,2.)); return mini(r,vec2(c,5.)); }
vec2 plinthe(vec3 p, vec2 r){ float s=boite(vec3(p.x,p.y-.13,p.z),vec3(16.,.13,.050))-.008; s=min(s,boite(vec3(p.x,p.y-.275,p.z),vec3(16.,.016,.062))-.010); return mini(r,vec2(s,5.)); }
vec3 dalles(vec3 p, vec2 pas, float force, out float joint){ vec2 c=p.xz/pas+.5, e=(.5-abs(fract(c)-.5))*pas; float g=h3(vec3(floor(c),5.)); joint=smoothstep(.003,.010,min(e.x,e.y)); return marbre(p*1.25+vec3(9.+g*7.,0.,2.+g*11.),force)*(.84+.14*g)*mix(.68,1.,joint); }
vec3 vagues(vec3 p, float a){ vec2 e=vec2(bruit(vec3(p.x*1.4,p.z*3.8,1.))-bruit(vec3(p.x*1.4+.4,p.z*3.8,1.)),bruit(vec3(p.x*1.4,p.z*3.8,7.))-bruit(vec3(p.x*1.4,p.z*3.8+.4,7.)))*a; return normalize(vec3(e.x,1.,e.y)); }
const vec3 LAITON=vec3(.78,.50,.17);
`;
/* une pièce le jour, une pièce la nuit : la direction du soleil, son éclat, la couleur de la salle à gauche et à droite */
const jour = ({ s, e, g, d, base = '.34', cote = '1.05', large = '.016' }) => `
const vec3 SOLEIL=normalize(vec3(${s})); const float LARGEUR=${large}; const vec3 ECLAT=vec3(${e})*FORCE, ECLAT_AIR=vec3(0.);
float BRUME(vec3 p){ return .004; } float brumeur(vec3 q){ return 1.; }
vec3 ciel(vec3 o, vec3 d){ float g=clamp(.5+.6*d.x,0.,1.); vec3 c=mix(vec3(${g}),vec3(${d}),g); float k=max(dot(d,vec3(-.72,.38,.58)),0.); return c*(${base}+${cote}*k*k*k); }
vec3 air(vec3 o, vec3 d, float t){ return vec3(.80,.79,.84); }
`;
const nuit = ({ s, e, g = '.030,.042,.112', d = '.050,.044,.112', large = '.030' }) => `
const vec3 SOLEIL=normalize(vec3(${s})); const float LARGEUR=${large}; const vec3 ECLAT=vec3(${e})*FORCE, ECLAT_AIR=vec3(0.);
float BRUME(vec3 p){ return .006; } float brumeur(vec3 q){ return 1.; }
vec3 ciel(vec3 o, vec3 d){ return mix(vec3(${g}),vec3(${d}),clamp(.5+.5*d.x,0.,1.))*(1.+1.6*max(dot(d,vec3(-.62,.60,.50)),0.)); }
vec3 air(vec3 o, vec3 d, float t){ return vec3(.016,.022,.060); }
`;
/* une petite lampe à huile et sa flamme (matière 40) ; q depuis son pied */
const HUILE = `
#define FLAMME vec3(3.4,1.75,.62)
vec2 huile(vec3 q){ float l=length(q.xz); float c=max(l-mix(.034,.066,smoothstep(.012,.070,q.y)),abs(q.y-.036)-.034)-.004; float h=clamp((q.y-.085)/.085,0.,1.); float f=max(l-.020*sqrt(max(1.-h,0.))*(.55+1.2*h*(1.-h)*2.),abs(q.y-.128)-.043)*.6; return mini(vec2(c*.8,10.),vec2(f,40.)); }
`;

/* ============================================================
   SITE VITRINE : la salle du voile. Une lyre de marbre sous un voile rose ; de partie en partie, le voile tombe.
   ============================================================ */
const LYRE = `
// la lyre, q depuis le centre de son pied, 1,42 m de haut. 9 : le marbre ; 10 : le laiton du joug et des cordes
vec2 lyre(vec3 q){ float ax=abs(q.x);
  float d=boite(q-vec3(0.,.035,0.),vec3(.205,.028,.115))-.008; d=min(d,boite(q-vec3(0.,.092,0.),vec3(.150,.018,.082))-.008);
  vec3 g=q-vec3(0.,.375,0.); g.x/=1.+.75*clamp(g.y,-.26,.22); float c=galet(g,vec3(.268,.255,.088)); c=doux2(c,cyl(q-vec3(0.,.145,0.),.075,.05,.01),.06); // la caisse, plus large en haut, sur son col
  float t=clamp((q.y-.50)/.81,0.,1.), u=clamp((t-.70)/.30,0.,1.), k=u*u*(3.-2.*u), x0=.205+.205*sin(t*2.70), xc=mix(x0,.295,k)-.10*smoothstep(.52,.36,q.y), pente=(.5535*cos(t*2.70)*(1.-k)+(.295-x0)*u*(1.-u)*20.)/.81; // le bras finit droit, au bord et à la grosseur de sa volute : aucun ressaut
  d=min(d,doux2(c,max(length(vec2((ax-xc)/sqrt(1.+pente*pente),q.z))-.042+.016*t+.024*smoothstep(.52,.38,q.y),abs(q.y-.840)-.470)*.75,.085)); // les deux bras, nés de la caisse, où ils rentrent en s'amincissant
  d=min(d,max(length(vec2(length(vec2(ax-.370,q.y-1.32))-.075,q.z))-.026,1.31-q.y)); d=min(d,length(vec3(ax-.445,q.y-1.31,q.z))-.036); // leur volute
  float o=max(length(q.yz-vec2(1.13,0.))-.020,ax-.45); o=min(o,length(vec3(ax-.455,q.y-1.13,q.z))-.031);
  float i=clamp(floor(q.x/.056+.5),-3.,3.); o=min(o,max(length(vec2(q.x-i*.056,q.z-.030-.075*smoothstep(1.13,.50,q.y)))-.0050,abs(q.y-.815)-.315)); // sept cordes, tendues du joug au chevalet
  o=min(o,boite(q-vec3(0.,.500,.092),vec3(.190,.012,.016))-.005); o=min(o,length(vec3(abs(q.x)-.195,q.y-.500,q.z-.098))-.019);
  return mini(vec2(d*.80,9.),vec2(o*.85,10.)); }
const vec3 TISSU=vec3(.77,.345,.435), IVOIRE=vec3(1.045,1.,.945);
vec3 pierreLyre(vec3 p){ return marbre(p*2.0+vec3(4.,1.,7.),.7)*vec3(1.05,1.02,.985); }
`;

// une vraie toile, calculée par voiles.mjs : sa grille de distances (matière 12) ; q dans le repère de la toile
const TOILE = `
uniform highp sampler3D uVoile;
#define EPAIS .0125
float grille(vec3 q){ return texture(uVoile,((q-VA)/(VB-VA)*(VT-1.)+.5)/VT).r-EPAIS; }
float toile(vec3 q){ vec3 c=(VA+VB)*.5, h=(VB-VA)*.5; float b=boite(q-c,h); return b>.10?b+.02:(b>0.?b:0.)+grille(clamp(q,VA,VB))*.86; }
vec3 pliDe(vec3 q){ const vec2 e=vec2(.0105,0.); return normalize(vec3(grille(q+e.xyy)-grille(q-e.xyy),grille(q+e.yxy)-grille(q-e.yxy),grille(q+e.yyx)-grille(q-e.yyx))); } // la pente, prise un peu plus large : les plis restent lisses
`;

/* ---------- 1. Le voile ----------
   Le matin. À droite, une grande forme voilée sur deux marches rondes, dans une tache de soleil ; un cordon de laiton pend. */
L.voile = TETE + jour({ s: '-.70,.46,.55', e: '1.66,1.42,1.20', g: '1.10,.95,.93', d: '.74,.84,1.14', base: '.19', large: '.024' }) + LYRE + TOILE + `
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ vec2 q=p.xy-SOLEIL.xy/SOLEIL.z*p.z; force*=.50+.62*fenetre(q-vec2(2.95,2.45),1.42,3.2,0.); return SOLEIL; }
const vec3 PIED=vec3(2.12,0.,1.05); const float TOURNE=.82;
vec3 versToile(vec3 p){ vec3 v=p-PIED-vec3(0.,.19,0.); v.xz=tourne(TOURNE)*v.xz; return v; }
vec2 scene(vec3 p){
  vec2 r=vec2(max(p.z,-p.y-.4),3.); r=plinthe(p,rebord(p,r)); vec3 q=p-PIED;
  { float s=cyl(q-vec3(0.,.050,0.),1.42,.050,.012); s=min(s,cyl(q-vec3(0.,.145,0.),1.26,.046,.012)); r=mini(r,vec2(s,6.)); }
  r=mini(r,vec2(toile(versToile(p)),12.)); // sous la toile : une lyre sur son socle
  { vec3 c=p-vec3(3.42,1.72,.55); float o=max(length(c.xz)-.011,-c.y); o=min(o,max(length(c.xz)-mix(.050,.022,smoothstep(-.30,-.02,c.y))-.006*sin(atan(c.z,c.x)*12.),abs(c.y+.16)-.14)*.7); o=min(o,length(c-vec3(0.,.02,0.))-.038); r=mini(r,vec2(o,10.)); } // le cordon et son gland
  return r; }
vec3 matiere(vec3 p, inout vec3 n, float m, out float brillant, out float rug){ brillant=0.; rug=0.;
  if(m>11.5){ vec3 k=pliDe(versToile(p)); k.xz=k.xz*tourne(TOURNE); n=dot(k,n)<0.?-k:k; return TISSU; }
  if(m>9.5){ brillant=.30; rug=.20; return LAITON; }
  if(m>5.5) return marbre(p*1.1+vec3(0.,3.,0.),1.)*IVOIRE*1.01;
  if(m>4.5) return marbre(p*.9,.5)*IVOIRE;
  if(m>2.5) return marbre(p*.8+vec3(3.,7.,2.),.06+.8*smoothstep(1.4,3.2,p.x))*IVOIRE*.98;
  if(n.y>.6){ float j; vec3 c=dalles(p,vec2(1.45,1.10),2.,j); brillant=.24*j; rug=.012; return c*IVOIRE; } return marbre(p*.9,.5)*IVOIRE; }
`;

/* ---------- 2. La réserve ----------
   La nuit. Sur un long banc, trois formes voilées, de plus en plus hautes : une par profil. Une lampe à droite, la lune à gauche. */
L.reserve = TETE + nuit({ s: '-.64,.58,.50', e: '.44,.46,.78', g: '.034,.030,.088', d: '.040,.028,.080' }) + HUILE + LYRE + TOILE + `
const vec3 LAMPE=vec3(3.32,.46,.80), BANC=vec3(0.,.462,.56);
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ if(rnd()<.5){ force=ECLAT*2.*(p.z<.03?.35:1.); return SOLEIL; }
  vec3 l=LAMPE+vec3(0.,.34,.05)+(vec3(rnd(),rnd(),rnd())-.5)*.06-p; float d=length(l); portee=d; force=vec3(1.,.56,.30)*2.*FORCE*(p.z<.03?.30:2.1)/(d*d+.24); return l/d; }
vec2 scene(vec3 p){
  vec2 r=vec2(max(p.z,-p.y-.4),3.); r=plinthe(p,rebord(p,r));
  { float b=boite(vec3(p.x,p.y-.424,p.z-.56),vec3(3.72,.028,.42))-.010; b=min(b,boite(vec3(p.x,p.y-.362,p.z-.56),vec3(3.66,.026,.375))-.010); float x=abs(abs(p.x)-1.75)-1.75; b=min(b,boite(vec3(x,p.y-.18,p.z-.56),vec3(.16,.19,.34))-.010); r=mini(r,vec2(b,6.)); } // le banc
  r=mini(r,vec2(toile(p-BANC),12.)); // trois formes sous leur toile, chacune sous sa colonne de texte
  r=mini(r,huile(p-LAMPE));
  return r; }
vec3 matiere(vec3 p, inout vec3 n, float m, out float brillant, out float rug){ brillant=0.; rug=0.; const vec3 NUITE=vec3(.142,.118,.232);
  if(m>11.5){ vec3 k=pliDe(p-BANC); n=dot(k,n)<0.?-k:k; return TISSU*vec3(.94,.98,1.06); }
  if(m>9.5){ brillant=.30; rug=.22; return LAITON*.9; }
  if(m>5.5) return marbre(p*1.1,.9)*vec3(.62,.62,.74);
  if(m>4.5) return marbre(p*.9,.5)*NUITE*1.6;
  if(m>2.5) return marbre(p*.95+vec3(2.,1.,6.),.05)*NUITE;
  if(n.y>.6){ brillant=.30; rug=.014; return marbre(p*1.2+vec3(9.,0.,2.),1.8)*NUITE*.9; } return marbre(p*1.2,.5)*NUITE*1.9; }
`;

/* ---------- 3. Le voile glisse ----------
   Plein matin rose. À gauche, la lyre sort du voile, qui a glissé jusqu'à ses épaules. Le mur de droite est nu. */
L.glisse = TETE + jour({ s: '-.66,.50,.56', e: '1.66,1.36,1.20', g: '1.14,.93,.92', d: '.80,.82,1.08', base: '.20', large: '.022' }) + LYRE + TOILE + `
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ vec2 q=p.xy-SOLEIL.xy/SOLEIL.z*p.z; float x=q.x-.12*q.y; force*=.50+.60*smoothstep(-3.75,-3.60,x)*smoothstep(-.52,-.67,x); return SOLEIL; } // un pan de jour autour de la lyre ; il s'arrête avant le texte
const vec3 PIED=vec3(-1.98,0.,1.0); const float K=1.38;
vec2 scene(vec3 p){
  vec2 r=vec2(max(p.z,-p.y-.4),3.); r=plinthe(p,rebord(p,r)); vec3 q=p-PIED;
  { float s=cyl(q-vec3(0.,.060,0.),1.16,.060,.012); s=min(s,cyl(q-vec3(0.,.52,0.),.47,.42,.012)); s=min(s,cyl(q-vec3(0.,.905,0.),.54,.035,.014)); s=min(s,tore(q-vec3(0.,.835,0.),.472,.026)); s=min(s,cyl(q-vec3(0.,.155,0.),.55,.038,.012)); s=min(s,tore(q-vec3(0.,.225,0.),.490,.034)); r=mini(r,vec2(s,6.)); }
  { vec3 v=q-vec3(0.,.94,0.); v.xz=tourne(.34)*v.xz; float g=boite(v-vec3(0.,1.0,0.),vec3(.72,1.05,.22)); r=mini(r,g>.15?vec2(g-.05,9.):lyre(v/K)*vec2(K,1.)); }
  r=mini(r,vec2(toile(q),12.));
  return r; }
vec3 matiere(vec3 p, inout vec3 n, float m, out float brillant, out float rug){ brillant=0.; rug=0.; const vec3 AUBE=vec3(1.04,.930,.930);
  if(m>11.5){ vec3 k=pliDe(p-PIED); n=dot(k,n)<0.?-k:k; return TISSU; }
  if(m>9.5){ brillant=.32; rug=.18; return LAITON; }
  if(m>8.5){ brillant=.035; rug=.10; return pierreLyre(p); }
  if(m>5.5) return marbre(p*1.1+vec3(0.,3.,0.),1.)*AUBE*1.02;
  if(m>4.5) return marbre(p*.9,.5)*AUBE;
  if(m>2.5) return marbre(p*.8+vec3(6.,2.,5.),.06+.7*smoothstep(-.9,-2.6,p.x))*AUBE*.97;
  if(n.y>.6){ brillant=.22; rug=.012; return marbre(p*1.2+vec3(9.,0.,2.),1.8)*AUBE*.97; } return marbre(p*.9,.5)*AUBE; }
`;

/* ---------- 4. Les quatre lumières ----------
   La nuit. Une longue tablette à mi-mur ; dessus, la même petite lyre, quatre fois : à peine visible, puis éclairée, puis en
   pleine lumière. Une étape au-dessus de chacune. Sous la tablette, le mur nu reprend pour la partie suivante. */
L.lumieres = TETE + nuit({ s: '-.60,.62,.51', e: '.26,.27,.50', g: '.034,.030,.088', d: '.040,.028,.080' }) + LYRE + `
const float TAB=2.20, PAS=1.795, X0=-3.02, K=.64;
float rang(float x){ return clamp(floor((x-X0)/PAS+.5),0.,3.); }
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ if(rnd()<.5){ force=ECLAT*2.*(p.z<.03?.30:1.); return SOLEIL; }
  float i=rang(p.x), f=.05+.150*i*i; f*=smoothstep(PAS*.50,PAS*.16,abs(p.x-X0-i*PAS)); vec3 l=vec3(X0+i*PAS-.16,TAB+1.18,.66)+(vec3(rnd(),rnd(),rnd())-.5)*.07-p; float d=length(l); portee=d; force=mix(vec3(.62,.60,.86),vec3(1.,.68,.40),i/3.)*f*2.*1.55*FORCE/(d*d+.10)*(p.z<.03?.42*smoothstep(TAB+1.02,TAB+.42,p.y)*smoothstep(TAB-1.2,TAB,p.y):1.); return l/d; }
vec2 scene(vec3 p){
  vec2 r=vec2(max(p.z,-p.y-.4),3.); r=plinthe(p,rebord(p,r));
  { vec3 k=vec3(p.x,p.y-TAB+.040,p.z); float t=boite(k,vec3(16.,.030,.46))-.010; t=min(t,boite(k+vec3(0.,.070,0.),vec3(16.,.024,.36))-.012); t=min(t,boite(k+vec3(0.,.125,0.),vec3(16.,.014,.26))-.010); r=mini(r,vec2(t,6.)); }
  { vec3 q=p-vec3(X0+rang(p.x)*PAS,TAB,.20); float s=boite(q-vec3(0.,.026,0.),vec3(.20,.022,.13))-.004; r=mini(r,vec2(s,6.)); q.y-=.052; q.xz=tourne(.22)*q.xz; float g=boite(q-vec3(0.,.46,0.),vec3(.33,.48,.11)); r=mini(r,g>.10?vec2(g-.03,9.):lyre(q/K)*vec2(K,1.)); }
  return r; }
vec3 matiere(vec3 p, inout vec3 n, float m, out float brillant, out float rug){ brillant=0.; rug=0.; const vec3 NUITE=vec3(.134,.112,.226);
  if(m>9.5){ brillant=.32; rug=.18; return LAITON; }
  if(m>8.5){ brillant=.035; rug=.10; return pierreLyre(p)*vec3(.92,.90,.94); }
  if(m>5.5) return marbre(p*1.1,.7)*vec3(.50,.50,.64);
  if(m>4.5) return marbre(p*.9,.5)*NUITE*1.6;
  if(m>2.5) return marbre(p*.95+vec3(7.,3.,1.),.05)*NUITE;
  if(n.y>.6){ brillant=.30; rug=.014; return marbre(p*1.2+vec3(9.,0.,2.),1.8)*NUITE*.9; } return marbre(p*1.2,.5)*NUITE*1.9; }
`;

/* ---------- 5. La lyre dévoilée ----------
   Grand jour. À droite, un haut massif de pierre ; la lyre est debout dessus, sans voile ; le voile pend du massif jusqu'au
   sol. À gauche, le même mur nu du haut en bas : le prix en haut, les questions en bas. */
L.devoilee = TETE + jour({ s: '-.72,.46,.52', e: '1.62,1.40,1.16', g: '1.08,.98,.93', d: '.72,.84,1.14', base: '.20', large: '.022' }) + LYRE + TOILE + `
const float XM=1.55, HM=4.15, ZM=1.10, K=1.55; const vec3 PEND=vec3(2.80,0.,ZM);
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ vec2 q=p.xy-SOLEIL.xy/SOLEIL.z*p.z; force*=(.62+.46*smoothstep(-.6,3.2,q.x))*(p.z<.03?.86:1.); return SOLEIL; } // le jour gagne le mur peu à peu : aucune ligne derrière les mots
vec2 scene(vec3 p){
  vec2 r=vec2(max(p.z,-p.y-.4),3.); r=plinthe(p,rebord(p,r));
  { vec3 b=vec3(p.x-XM-3.,p.y-HM*.5,p.z-ZM*.5); float s=boite(b,vec3(3.,HM*.5-.02,ZM*.5))-.012; s=min(s,boite(b-vec3(0.,HM*.5-.055,0.),vec3(3.10,.045,ZM*.5+.10))-.012); s=min(s,boite(b-vec3(0.,HM*.5-.140,0.),vec3(3.06,.022,ZM*.5+.05))-.010); s=min(s,boite(b+vec3(0.,HM*.5-.16,0.),vec3(3.08,.16,ZM*.5+.08))-.012); r=mini(r,vec2(s,6.)); }
  { vec3 v=p-vec3(2.72,HM,.52); v.xz=tourne(.20)*v.xz; float s=boite(v-vec3(0.,.045,0.),vec3(.46,.040,.27))-.008; r=mini(r,vec2(s,6.)); v.y-=.094; float g=boite(v-vec3(0.,1.12,0.),vec3(.80,1.16,.24)); r=mini(r,g>.15?vec2(g-.05,9.):lyre(v/K)*vec2(K,1.)); }
  r=mini(r,vec2(toile(p-PEND),12.)); // le voile, qui pend du massif jusqu'au sol
  return r; }
vec3 matiere(vec3 p, inout vec3 n, float m, out float brillant, out float rug){ brillant=0.; rug=0.;
  if(m>11.5){ vec3 k=pliDe(p-PEND); n=dot(k,n)<0.?-k:k; return TISSU; }
  if(m>9.5){ brillant=.34; rug=.16; return LAITON; }
  if(m>8.5){ brillant=.040; rug=.08; return pierreLyre(p)*1.02; }
  if(m>5.5) return marbre(p*.9+vec3(0.,3.,0.),1.1)*IVOIRE*vec3(.94,.92,.93);
  if(m>4.5) return marbre(p*.9,.5)*IVOIRE;
  if(m>2.5) return marbre(p*.7+vec3(3.,7.,2.),.05)*IVOIRE;
  if(n.y>.6){ brillant=.24; rug=.012; return marbre(p*1.2+vec3(9.,0.,2.),1.8)*IVOIRE; } return marbre(p*.9,.5)*IVOIRE; }
`;

/* ============================================================
   E-COMMERCE : la halle du marchand. Un colis noué d'un ruban framboise va de l'étal au quai.
   ============================================================ */
const COLIS = `
// un colis noué, q depuis le centre de sa base, b ses demi-dimensions. 9 : le papier ; 8 : le ruban
float NOEUD=1.; // 0 pour un colis qui en porte un autre : son noeud traverserait celui du dessus
vec2 colis(vec3 q, vec3 b){ vec3 k=q-vec3(0.,b.y,0.); float g=boite(k,b-.012)-.012; if(g>.25) return vec2(g-.10,9.);
  float r=max(boite(k,b-.006)-.012,min(abs(k.x),abs(k.z))-.022); vec3 n=vec3(abs(k.x),k.y-b.y-.012,k.z)/1.35; // les bandes, puis le noeud : deux boucles en goutte, relevées et pincées au centre, deux pans posés sur le couvercle
  if(NOEUD>.5){ vec3 u=n; u.xz=tourne(.30)*u.xz; u.xy=tourne(.50)*u.xy; float v=clamp(u.x/.125,0.,1.), e=.040*sqrt(v)*(1.05-v*v)*1.25; float o=max(abs(abs(u.y)-e)-.0055,abs(u.z)-mix(.010,.030,v)); o=max(o,max(u.x-.128,-u.x)); r=min(r,o*.62*1.35);
    vec3 t=n-vec3(.042,-.006,.030); t.xz=tourne(-.80)*t.xz; r=min(r,(boite(t,vec3(.042,.003,.016))-.002)*1.35); r=min(r,(length(n*vec3(1.,1.15,1.))-.021)*1.2); } return mini(vec2(g,9.),vec2(r*.9,8.)); }
vec3 papier(float t){ return t<.34?vec3(.74,.555,.385):t<.67?vec3(.86,.80,.70):vec3(.83,.60,.55); }
const vec3 RUBAN=vec3(.56,.060,.215), MIEL=vec3(1.055,.985,.885);
float citron(vec3 q){ return galet(q,vec3(.076,.058,.058)); }
`;

/* ---------- 1. L'étal ----------
   L'après-midi, lumière de miel. À droite, un comptoir de marbre sous un auvent rayé ; dessus, trois colis, une coupe de
   citrons, des étoffes roulées. */
L.etal = TETE + jour({ s: '-.70,.40,.59', e: '2.10,1.40,.86', g: '1.16,.95,.80', d: '.66,.66,.84', base: '.25', cote: '.86' }) + COLIS + `
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ vec2 q=p.xy-SOLEIL.xy/SOLEIL.z*p.z; force*=.14+.86*smoothstep(-.6,2.4,q.x); return SOLEIL; }
const float XG=1.02, HC=.98; float gT=0.;
vec2 pose(vec3 p, vec3 o, vec3 b, float a, float t, vec2 r){ vec3 q=p-o; q.xz=tourne(a)*q.xz; vec2 c=colis(q,b); if(c.x<r.x){ gT=t; return c; } return r; }
vec2 scene(vec3 p){
  vec2 r=vec2(max(p.z,-p.y-.4),3.); r=plinthe(p,rebord(p,r));
  { vec3 b=vec3(p.x-XG-3.,p.y,p.z-.68); float s=boite(b-vec3(0.,.46,0.),vec3(2.94,.46,.40))-.010; float x=mod(b.x+3.,.94)-.47; s=max(s,-(boite(vec3(x,b.y-.50,b.z-.42),vec3(.36,.26,.035)))); // le comptoir et ses panneaux
    s=min(s,boite(b-vec3(0.,HC-.035,0.),vec3(3.04,.030,.50))-.008); s=min(s,boite(b-vec3(0.,.07,0.),vec3(2.99,.07,.45))-.010); r=mini(r,vec2(s,6.)); }
  { vec2 nn=normalize(vec2(.62,1.40)); float d=abs(dot(vec2(p.z,p.y-3.42),nn))-.010; float x=XG-.16-p.x; d=max(d,max(max(p.z-1.40,-p.z),x)); // l'auvent, puis sa frange
    float v=max(max(abs(p.z-1.40)-.010,x),max(p.y-2.81,2.580-.060*abs(sin(p.x*13.659))-p.y)); d=min(d,v*.8); r=mini(r,vec2(d,12.)); float o=tige(p,vec3(XG-.16,2.80,1.39),vec3(8.,2.80,1.39),.020); o=min(o,tige(p,vec3(XG-.13,2.78,1.39),vec3(XG-.13,1.95,.02),.013)); r=mini(r,vec2(o,10.)); }
  float g=boite(p-vec3(2.75,HC+.40,.70),vec3(1.65,.42,.42)); if(g>.25) return mini(r,vec2(g-.08,9.));
  NOEUD=0.; r=pose(p,vec3(1.52,HC,.74),vec3(.27,.185,.20),.18,.1,r); NOEUD=1.; r=pose(p,vec3(1.50,HC+.375,.72),vec3(.17,.105,.14),-.25,.5,r); r=pose(p,vec3(2.16,HC,.66),vec3(.17,.31,.16),-.12,.9,r);
  { vec3 q=p-vec3(2.80,HC,.74); float l=length(q.xz); float c=max(abs(length(q-vec3(0.,.42,0.))-.300)-.010,q.y-.235); c=min(c,cyl(q-vec3(0.,.055,0.),.040,.060,.006)); c=min(c,cyl(q-vec3(0.,.012,0.),.120,.012,.006)); c=min(c,length(vec2(l-.236,q.y-.235))-.014); r=mini(r,vec2(c*.9,7.)); // la coupe
    float d=citron(q-vec3(-.105,.255,.055)); d=min(d,citron((q-vec3(.045,.250,.115)).zyx)); d=min(d,citron(q-vec3(.115,.262,-.030))); d=min(d,citron((q-vec3(-.030,.262,-.095)).zyx)); d=min(d,citron(q-vec3(.010,.330,.010))); r=mini(r,vec2(d,11.)); }
  { vec3 q=p-vec3(3.55,HC,.70); for(int i=0;i<3;i++){ float f=float(i); vec2 m=i<2?vec2((f-.5)*.215,.105):vec2(0.,.290); vec2 v=vec2(q.x,q.y)-m; float l=length(v), a=atan(v.y,v.x); float e=max(l-.100-.004*sin(a*2.+f),abs(q.z)-.34)-.004; e=max(e,-max(abs(fract(l/.024+a*.15915)-.5)*.024-.004,.332-abs(q.z))); if(e<r.x){ r=vec2(e*.9,13.); gT=f; } } } // les étoffes roulées
  return r; }
vec3 matiere(vec3 p, inout vec3 n, float m, out float brillant, out float rug){ brillant=0.; rug=0.;
  if(m>12.5) return gT<.5?vec3(.72,.40,.44):gT<1.5?vec3(.40,.47,.62):vec3(.88,.80,.70);
  if(m>11.5) return mod(floor(p.x/.23),2.)<.5?vec3(.88,.83,.74):vec3(.66,.20,.31); // l'auvent, rayé ivoire et framboise
  if(m>10.5){ brillant=.04; rug=.20; return vec3(.88,.66,.13); }
  if(m>9.5){ brillant=.30; rug=.20; return LAITON; }
  if(m>8.5) return papier(gT)*(.93+.12*bruit(p*vec3(30.,90.,30.)));
  if(m>7.5){ brillant=.05; rug=.20; return RUBAN; }
  if(m>6.5){ brillant=.04; rug=.10; return marbre(p*2.2,.7)*MIEL*1.03; }
  if(m>5.5) return marbre(p*1.1+vec3(0.,3.,0.),1.2)*MIEL*1.01;
  if(m>4.5) return marbre(p*.9,.5)*MIEL;
  if(m>2.5) return marbre(p*.8+vec3(3.,7.,2.),.05)*MIEL*vec3(.98,.95,.93);
  if(n.y>.6){ float j; vec3 c=dalles(p,vec2(1.45,1.10),2.,j); brillant=.22*j; rug=.013; return c*MIEL; } return marbre(p*.9,.5)*MIEL; }
`;

/* ---------- 2. La devanture, la nuit ----------
   La façade du marchand, à gauche : une fenêtre cintrée à l'étage, la boutique au rez-de-chaussée, toutes deux allumées. Le mur
   de droite est nu, sur deux hauteurs de page : les profils devant l'étage, le contrôle devant la boutique. */
L.devanture = TETE + nuit({ s: '-.52,.64,.57', e: '.26,.31,.52' }) + COLIS + `
const float XB=-2.22; float gT=0.;
float bas(vec2 q){ vec2 b=abs(q-vec2(XB,1.72))-vec2(1.24,1.02); return max(b.x,b.y); }
float haut(vec2 q){ q-=vec2(XB,5.10); return q.y<0.?max(abs(q.x)-.60,-q.y-1.05):length(q)-.60; }
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ if(rnd()<.5){ force=ECLAT*2.; return SOLEIL; }
  bool etage=p.y>3.55; vec3 l=(etage?vec3(XB+.10,5.05,-.45):vec3(XB+(rnd()<.5?-.55:.55),2.50,-.22))+(vec3(rnd(),rnd(),rnd())-.5)*.10-p; float d=length(l); portee=d; force=vec3(1.,.60,.30)*2.*FORCE*(etage?.62:1.25)/(d*d+.16); return l/d; }
vec2 pose(vec3 p, vec3 o, vec3 b, float a, float t, vec2 r){ vec3 q=p-o; q.xz=tourne(a)*q.xz; vec2 c=colis(q,b); if(c.x<r.x){ gT=t; return c; } return r; }
vec2 scene(vec3 p){
  float b=bas(p.xy), h=haut(p.xy); float creux=max(min(b,h),-p.z-1.); vec2 r=vec2(max(max(p.z,-p.y-.4),-creux),3.); r=rebord(p,r);
  { float s=max(abs(b-.085)-.075,abs(p.z)-.045)-.010; s=min(s,max(abs(b-.150)-.018,abs(p.z)-.075)-.010); s=min(s,max(abs(h-.080)-.070,abs(p.z)-.040)-.010); s=min(s,max(abs(h-.140)-.016,abs(p.z)-.065)-.010); // les encadrements
    s=min(s,boite(vec3(p.x-XB,p.y-.62,p.z-.08),vec3(1.44,.045,.17))-.012); s=min(s,boite(vec3(p.x-XB,p.y-3.98,p.z-.06),vec3(.84,.040,.14))-.012); s=min(s,boite(vec3(p.x-XB,p.y-3.42,p.z),vec3(1.62,.050,.14))-.012); s=min(s,boite(vec3(p.x-XB,p.y-3.33,p.z),vec3(1.54,.030,.09))-.010); r=mini(r,vec2(s,6.)); } // appuis et bandeau, à gauche seulement
  { float t=max(b,abs(p.z+.10)-.018); float x=min(abs(abs(p.x-XB)-.42),abs(p.y-2.24)); float o=max(t,x-.013); o=min(o,max(abs(b+.018)-.018,abs(p.z+.10)-.026)); float u=max(h,abs(p.z+.10)-.016); o=min(o,max(u,min(abs(p.x-XB),min(abs(p.y-5.10),abs(p.y-4.56)))-.012)); r=mini(r,vec2(o*.95,10.)); } // les petits bois
  { vec3 q=p-vec3(XB,2.98,.17); float a=max(length(q.yz)-.085-.004*sin(atan(q.z,q.y)*3.),abs(q.x)-1.36)-.004; r=mini(r,vec2(a,12.)); } // l'auvent, roulé pour la nuit
  float g=boite(p-vec3(XB,1.05,-.42),vec3(1.10,.40,.30)); if(g>.20) return mini(r,vec2(g-.06,9.));
  r=mini(r,vec2(boite(p-vec3(XB,.70,-.45),vec3(1.22,.024,.36)),6.));
  NOEUD=0.; r=pose(p,vec3(XB-.70,.725,-.42),vec3(.24,.17,.17),.20,.1,r); NOEUD=1.; r=pose(p,vec3(XB-.72,1.066,-.42),vec3(.14,.09,.12),-.30,.9,r); r=pose(p,vec3(XB-.02,.725,-.44),vec3(.15,.29,.14),-.15,.5,r); r=pose(p,vec3(XB+.68,.725,-.40),vec3(.21,.14,.16),.35,.9,r);
  return r; }
vec3 matiere(vec3 p, inout vec3 n, float m, out float brillant, out float rug){ brillant=0.; rug=0.; const vec3 NUITE=vec3(.112,.130,.250);
  if(m>11.5) return mod(floor(p.x/.17),2.)<.5?vec3(.80,.76,.72):vec3(.60,.22,.33);
  if(m>9.5){ brillant=.30; rug=.22; return LAITON*.8; }
  if(m>8.5) return papier(gT)*(.93+.12*bruit(p*vec3(30.,90.,30.)));
  if(m>7.5){ brillant=.05; rug=.20; return RUBAN; }
  if(m>5.5) return marbre(p*1.2,.8)*(p.z<-.05?vec3(.80,.68,.56):vec3(.44,.44,.60));
  if(m>4.5) return marbre(p*.9,.5)*NUITE*1.8;
  if(m>2.5){ if(p.z<-.03) return marbre(p*.9,.4)*vec3(.86,.68,.52); // le dedans, chaud
    float y=p.y/.52, g=floor(y), j=min(abs(fract(y+.5)-.5)*.52,abs(fract(p.x/1.24+.5*mod(g,2.)+.5)-.5)*1.24); return marbre(p*.95+vec3(2.,1.,6.),.05)*NUITE*(1.-.34*(1.-smoothstep(.003,.012,j))*smoothstep(-.35,-.75,p.x)); } // l'appareil de pierre s'efface avant le texte
  if(n.y>.6){ brillant=.26; rug=.030; return marbre(p*1.1+vec3(9.,0.,2.),1.5)*NUITE*1.1; } return marbre(p*1.2,.5)*NUITE*1.9; }
`;

/* ---------- 3. Le comptoir ----------
   Midi. On est tout près du comptoir (y=0 : son plateau). À droite, une grande balance de laiton : le colis pèse plus que les
   poids. Un mur abricot, nu, au-dessus. */
L.comptoir = TETE + jour({ s: '-.54,.52,.66', e: '1.80,1.34,.98', g: '1.16,.96,.86', d: '.70,.64,.72', base: '.25', cote: '.86' }) + COLIS + `
const vec3 BAL=vec3(2.05,0.,.72); const float K=1.92;
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ vec2 q=p.xy-SOLEIL.xy/SOLEIL.z*p.z; force*=.16+.84*smoothstep(-1.2,1.8,q.x); return SOLEIL; }
float balance(vec3 q){ float o=cyl(q-vec3(0.,.026,0.),.23,.026,.010); o=min(o,cyl(q-vec3(0.,.075,0.),.15,.024,.010)); o=min(o,cyl(q-vec3(0.,.54,0.),.022,.46,.004)); o=min(o,length(vec3(length(q.xz)-.012,q.y-.34,0.))-.034); o=min(o,tore(q-vec3(0.,.70,0.),.024,.014)); o=min(o,length(q-vec3(0.,1.030,0.))-.042);
  vec3 b=q-vec3(0.,.97,0.); b.xy=tourne(.075)*b.xy; o=min(o,boite(b,vec3(.55,.016-.010*min(abs(b.x)/.55,1.),.010))-.005); // le fléau penche vers le colis, à gauche
  float s=q.x<0.?-1.:1.; vec3 k=q-vec3(s*.55,.97+s*.041,0.); o=min(o,length(k)-.018); o=min(o,max(abs(length(k-vec3(0.,-.36,0.))-.260)-.006,k.y+.565)); // les plateaux
  for(int i=0;i<3;i++){ float a=2.0944*float(i)+.5; o=min(o,tige(k,vec3(0.),vec3(.150*cos(a),-.565,.150*sin(a)),.0040)); } return o; }
vec2 scene(vec3 p){
  vec2 r=vec2(max(p.z,-p.y-.4),3.); r=rebord(p,r);
  { float s=boite(vec3(p.x,p.y-.035,p.z),vec3(16.,.035,.030))-.006; r=mini(r,vec2(s,5.)); }
  { vec3 q=p-BAL; float g=boite(q-vec3(0.,1.05,0.),vec3(1.65,1.12,.60)); if(g>.25) r=mini(r,vec2(g-.08,10.)); else { r=mini(r,vec2(balance(q/K)*K*.92,10.));
    vec3 c=q-vec3(-.55*K,(.97-.041-.574)*K,0.); c.xz=tourne(.3)*c.xz; r=mini(r,colis(c,vec3(.185,.140,.150))); // le colis, sur le plateau de gauche
    vec3 w=q-vec3(.55*K,(.97+.041-.592)*K,0.); float d=cyl(w-vec3(-.09,.085,.02),.075,.085,.012); d=min(d,length(w-vec3(-.09,.190,.02))-.028); d=min(d,cyl(w-vec3(.09,.055,.05),.055,.055,.010)); d=min(d,length(w-vec3(.09,.128,.05))-.022); d=min(d,cyl(w-vec3(.06,.035,-.09),.040,.035,.008)); r=mini(r,vec2(d,10.)); } }
  { vec3 q=p-vec3(3.42,0.,1.02); q.xz=tourne(-.4)*q.xz; r=mini(r,colis(q,vec3(.30,.13,.21))); }
  return r; }
vec3 matiere(vec3 p, inout vec3 n, float m, out float brillant, out float rug){ brillant=0.; rug=0.; const vec3 ABRICOT=vec3(1.03,.86,.76);
  if(m>9.5){ brillant=.17; rug=.16; return vec3(.56,.305,.070); }
  if(m>8.5) return papier(p.x>2.9?.9:.1)*(.93+.12*bruit(p*vec3(30.,90.,30.)));
  if(m>7.5){ brillant=.05; rug=.20; return RUBAN; }
  if(m>4.5) return marbre(p*.9,.5)*MIEL;
  if(m>2.5) return marbre(p*.8+vec3(8.,2.,4.),.05)*ABRICOT*.97;
  if(n.y>.6){ brillant=.26; rug=.010; return marbre(p*1.4+vec3(9.,0.,2.),2.2)*MIEL; } return marbre(p*1.1,.8)*MIEL; }
`;

/* ---------- 4. Le départ ----------
   Le soir, dans la réserve. Six colis prêts, alignés sur un long banc : un par fonction. Une lanterne à chaque bout. */
L.depart = TETE + nuit({ s: '-.56,.66,.50', e: '.30,.34,.54', g: '.040,.040,.096', d: '.058,.044,.092' }) + HUILE + COLIS + `
float gT=0.; const float PAS=1.10;
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ if(rnd()<.5){ force=ECLAT*2.*(p.z<.03?.30:1.); return SOLEIL; }
  vec3 l=vec3((rnd()<.5?-1.:1.)*3.28,1.02,.80)+(vec3(rnd(),rnd(),rnd())-.5)*.08-p; float d=length(l); portee=d; force=vec3(1.,.55,.27)*2.*FORCE*(p.z<.03?.24*smoothstep(2.9,1.2,p.y)/(d*d+.35):2.60/(d*d*.55+.50)); return l/d; }
vec3 taille(float i){ return i<.5?vec3(.27,.17,.20):i<1.5?vec3(.18,.29,.17):i<2.5?vec3(.29,.125,.20):i<3.5?vec3(.22,.22,.19):i<4.5?vec3(.165,.34,.16):vec3(.26,.155,.19); }
vec2 scene(vec3 p){
  vec2 r=vec2(max(p.z,-p.y-.4),3.); r=plinthe(p,rebord(p,r));
  { float b=boite(vec3(p.x,p.y-.52,p.z-.58),vec3(3.66,.045,.42))-.010; float x=abs(abs(p.x)-1.72)-1.72; b=min(b,boite(vec3(x,p.y-.24,p.z-.58),vec3(.13,.245,.34))-.010); r=mini(r,vec2(b,6.)); }
  { float i=clamp(floor(p.x/PAS+3.),0.,5.); vec3 q=p-vec3((i-2.5)*PAS,.575,.56); q.xz=tourne((h3(vec3(i,3.,1.))-.5)*.7)*q.xz; vec3 b=taille(i); float g=boite(q-vec3(0.,b.y,0.),b+vec3(.10,.06,.10)); if(g>.12) r=mini(r,vec2(g-.02,9.)); else { vec2 c=colis(q,b); if(c.x<r.x){ r=c; gT=fract(i*.37+.05); } } r.x=min(r.x,max(.09,(.5-abs(fract(p.x/PAS+.5+.5)-.5))*PAS*.9)); } // une case par colis
  { vec3 q=p-vec3(p.x<0.?-3.28:3.28,.575,.66); float c=boite(q-vec3(0.,.015,0.),vec3(.105,.012,.105))-.004; c=min(c,boite(q-vec3(0.,.345,0.),vec3(.105,.012,.105))-.004); vec2 a=abs(q.xz)-.095; c=min(c,max(length(a)-.008,abs(q.y-.18)-.165)); c=min(c,max(length(q.xz)-mix(.10,.02,clamp((q.y-.355)/.09,0.,1.)),abs(q.y-.40)-.045)*.7); c=min(c,length(vec2(length(q.xy-vec2(0.,.49))-.045,q.z))-.006); r=mini(r,vec2(c,10.)); r=mini(r,huile((q-vec3(0.,.030,0.))/1.35)*vec2(1.35,1.)); } // les lanternes
  return r; }
vec3 matiere(vec3 p, inout vec3 n, float m, out float brillant, out float rug){ brillant=0.; rug=0.; const vec3 BRUNE=vec3(.158,.142,.236);
  if(m>9.5){ brillant=.30; rug=.22; return LAITON*.8; }
  if(m>8.5) return papier(gT)*(.93+.12*bruit(p*vec3(30.,90.,30.)));
  if(m>7.5){ brillant=.05; rug=.20; return RUBAN; }
  if(m>5.5) return marbre(p*1.1,.9)*vec3(.60,.55,.62);
  if(m>4.5) return marbre(p*.9,.5)*BRUNE*1.6;
  if(m>2.5) return marbre(p*.95+vec3(4.,6.,2.),.05)*BRUNE;
  if(n.y>.6){ brillant=.26; rug=.016; return marbre(p*1.2+vec3(9.,0.,2.),1.8)*BRUNE; } return marbre(p*1.2,.5)*BRUNE*1.8; }
`;

/* ---------- 5. Le quai ----------
   Fin d'après-midi, sur l'eau. Au fond, un haut mur clair et un quai de pierre ; à droite, une barque chargée des colis, prête à
   partir. Devant nous, l'eau calme et claire où s'écrivent les questions. y=0 : l'eau ; le mur est à z=MUR. */
L.quai = TETE + jour({ s: '-.66,.40,.63', e: '2.00,1.34,.92', g: '1.10,.86,.74', d: '.66,.74,.98', base: '.36', cote: '.70' }) + COLIS + `
const float MUR=-2.4, HQ=.52; float gT=0.;
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ vec2 q=p.xy-SOLEIL.xy/SOLEIL.z*(p.z-MUR); force*=.18+.82*smoothstep(-.8,3.4,q.x); return SOLEIL; }
vec2 pose(vec3 p, vec3 o, vec3 b, float a, float t, vec2 r){ vec3 q=p-o; q.xz=tourne(a)*q.xz; vec2 c=colis(q,b); if(c.x<r.x){ gT=t; return c; } return r; }
vec2 scene(vec3 p){
  vec2 r=vec2(p.y,7.); r=mini(r,vec2(p.z-MUR,3.));
  { float s=boite(vec3(p.x,p.y-HQ*.5+.5,p.z-MUR-.75),vec3(20.,HQ*.5+.46,.75))-.010; s=min(s,boite(vec3(p.x,p.y-HQ+.045,p.z-MUR-.78),vec3(20.,.045,.80))-.012); r=mini(r,vec2(s,6.)); s=boite(vec3(p.x,p.y-HQ-.12,p.z-MUR),vec3(20.,.12,.05))-.008; r=mini(r,vec2(s,5.)); } // le quai
  { vec3 q=p-vec3(1.02,HQ,MUR+1.20); float b=cyl(q-vec3(0.,.15,0.),.085,.15,.02); b=min(b,cyl(q-vec3(0.,.31,0.),.125,.035,.02)); r=mini(r,vec2(b,10.)); // la bitte d'amarrage et sa corde
    float u=clamp((p.z+1.17)/1.25,0.,1.); vec3 c=vec3(1.09+u*.21,.72-.15*u-.30*u*(1.-u),-1.17+u*1.25); /* elle va jusqu'à la pointe de la barque */ r=mini(r,vec2((length(p-c)-.013)*.75,13.)); }
  { vec3 q=p-vec3(2.82,0.,-.12); q.xz=tourne(-.13)*q.xz; float g=boite(q-vec3(0.,.25,0.),vec3(1.62,.60,.56)); if(g>.30) r=mini(r,vec2(g-.08,11.)); else { // la barque
    float k=clamp(q.x/1.55,-1.,1.), plat=.31+.24*k*k, v=clamp((plat-q.y)/(plat+.16),0.,1.), lg=1.55-.36*v; k=clamp(q.x/lg,-1.,1.); float w=.50*(1.-pow(abs(k),2.3))*sqrt(1.-.70*v*v); // vue du dessus, deux arcs qui se rejoignent en pointe
    float d=max(abs(q.z)-w-.012,abs(q.x)-lg), c=max(abs(q.z)-w+.040,.09-q.y); float h=max(max(d,-c),q.y-plat); h=min(h,max(max(abs(abs(q.z)-w+.008)-.034,abs(q.x)-1.56),abs(q.y-plat)-.020)); r=mini(r,vec2(h*.62,11.)); r=mini(r,vec2(boite(q-vec3(.84,.30,0.),vec3(.12,.014,.29)),14.)); } }
  { float g=boite(p-vec3(2.55,.52,-.12),vec3(.95,.62,.42)); if(g>.25) r=mini(r,vec2(g-.08,9.)); else {
    NOEUD=0.; r=pose(p,vec3(1.98,.06,-.16),vec3(.25,.19,.20),.05,.1,r); NOEUD=1.; r=pose(p,vec3(1.98,.445,-.16),vec3(.17,.11,.15),-.30,.9,r); r=pose(p,vec3(2.56,.05,-.10),vec3(.20,.31,.18),-.20,.5,r); r=pose(p,vec3(3.06,.05,-.06),vec3(.21,.16,.17),.22,.1,r); } }
  return r; }
vec3 matiere(vec3 p, inout vec3 n, float m, out float brillant, out float rug){ brillant=0.; rug=0.;
  if(m>13.5) return vec3(.62,.44,.29);
  if(m>12.5) return vec3(.70,.57,.42);
  if(m>10.5){ brillant=.035; rug=.12; float k=(p.x-2.82)/1.55; return p.y>.20+.24*k*k?vec3(.62,.15,.28):vec3(.84,.79,.72); } // une coque ivoire, un bordé framboise
  if(m>9.5){ brillant=.20; rug=.25; return LAITON*.7; }
  if(m>8.5) return papier(gT)*(.93+.12*bruit(p*vec3(30.,90.,30.)));
  if(m>7.5){ brillant=.05; rug=.20; return RUBAN; }
  if(m>6.5){ brillant=.40; n=vagues(p,.022*smoothstep(4.2,.5,p.z)+.004); return mix(vec3(.60,.72,.88),vec3(.88,.80,.84),smoothstep(3.,-3.,p.x)); }
  if(m>5.5) return marbre(p*.9+vec3(0.,3.,0.),1.)*MIEL*mix(.72,1.,smoothstep(.02,.20,p.y));
  if(m>4.5) return marbre(p*.9,.5)*MIEL;
  return marbre(p*.6+vec3(3.,7.,2.),.05)*MIEL*vec3(1.,.97,.95); }
`;

/* ============================================================
   LANDING PAGE : la fontaine. Un seul fil d'eau, toujours à la même place dans la page, de la source au bassin.
   FX : sa place dans la pièce, pour qu'il tombe aux trois quarts de l'écran dans chaque image (calculé par les tâches).
   ============================================================ */
const EAU = `
#ifndef FX
#define FX 1.9
#endif
#ifndef FZ
#define FZ .80
#endif
float fil(vec3 p, vec2 c, float r){ vec2 q=p.xz-c+.005*vec2(sin(p.y*7.),cos(p.y*5.)); return (length(q)-r*(1.+.22*sin(p.y*13.+2.*sin(p.y*4.))))*.75; }
// un bec de laiton : sa rosace contre le mur, son col qui avance ; q depuis le mur
float bec(vec3 q, float l){ vec3 k=q.xzy; float o=cyl(k-vec3(0.,.022,0.),.135,.022,.010); o=min(o,cyl(k-vec3(0.,.050,0.),.080,.020,.010)); o=min(o,tige(q,vec3(0.,0.,.05),vec3(0.,.055,l*.62),.034)); o=min(o,tige(q,vec3(0.,.055,l*.62),vec3(0.,-.030,l),.028)); return min(o,length(q-vec3(0.,-.035,l))-.036); }
// une vasque ronde, q depuis le centre de son bord, R son rayon ; l'eau affleure
float vasque(vec3 q, float R){ float g=max(galet(q,vec3(R,R*.42+.04,R)),q.y); g=max(g,-max(galet(q-vec3(0.,.02,0.),vec3(R*.90,R*.34,R*.90)),-q.y-R)); g=min(g,tore(q,R*.975,.024)); return g; }
const vec3 ONDE=vec3(.80,.89,1.0);
`;

/* ---------- 1. La source ----------
   L'heure bleue. Un haut mur sombre ; à droite, entre deux pilastres, un bec de laiton ; un fil d'eau tombe, seul éclairé, et
   passe à travers le sol. */
L.source = TETE + nuit({ s: '-.16,.86,.48', e: '2.30,2.05,2.25' }) + EAU + `
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ vec2 q=p.xy-SOLEIL.xy/SOLEIL.z*(p.z-FZ); float x=(q.x-FX)/.62; force*=.035+.965*exp(-x*x*1.6)*(p.z<.12?.42:1.); return SOLEIL; } // un seul rai, étroit, sur le fil
vec2 scene(vec3 p){
  vec3 q=vec3(p.x-FX,p.y,p.z); float ax=abs(q.x); vec2 r=vec2(max(max(p.z,-p.y-.4),-max(ax-.78,-p.z-.14)),3.); r=rebord(p,r); r.x=max(r.x,-cyl(q-vec3(0.,0.,FZ),.115,.60,.01)); // la gaine creusée, le trou du sol
  { vec3 k=vec3(ax-1.02,q.y,q.z); float s=pilastre(k,.200,.095); s=min(s,boite(k-vec3(0.,.17,0.),vec3(.27,.17,.17))-.012); r=mini(r,vec2(s,6.)); float o=boite(vec3(p.x,p.y-.13,p.z),vec3(16.,.13,.050))-.008; r=mini(r,vec2(max(o,1.02-ax),5.)); }
  { vec3 b=q-vec3(0.,3.55,-.14); r=mini(r,vec2(bec(b,FZ+.14),10.)); r=mini(r,vec2(tore(q-vec3(0.,.006,FZ),.135,.018),10.)); }
  r=mini(r,vec2(max(fil(p,vec2(FX,FZ),.0135),p.y-3.50),7.)); 
  return r; }
vec3 matiere(vec3 p, inout vec3 n, float m, out float brillant, out float rug){ brillant=0.; rug=0.; const vec3 NUITE=vec3(.110,.138,.270);
  if(m>9.5){ brillant=.34; rug=.16; return LAITON; }
  if(m>6.5){ brillant=.34; rug=.05; return ONDE; }
  if(m>5.5) return marbre(p*1.1,.8)*vec3(.40,.44,.62);
  if(m>4.5) return marbre(p*.9,.5)*NUITE*1.6;
  if(m>2.5) return marbre(p*.95+vec3(2.,1.,6.),.05)*NUITE*(p.z<-.02?1.5:1.);
  if(n.y>.6){ brillant=.36; rug=.010; return marbre(p*1.2+vec3(9.,0.,2.),1.8)*NUITE*.8; } return marbre(p*1.2,.5)*NUITE*1.9; }
`;

/* ---------- 2. La goutte ----------
   Au-dessus d'une eau claire, vue d'aplomb : le fil la touche, les cercles naissent autour de lui et s'éteignent avant le texte.
   Une margelle de marbre au bord droit. Ici y monte vers nous, et le haut de l'image est vers z négatif. */
L.goutte = TETE + jour({ s: '-.46,.74,-.40', e: '1.15,1.02,.98', g: '.92,.96,1.14', d: '1.14,.96,1.02', base: '.52', cote: '.70' }) + EAU + `
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ return SOLEIL; }
vec2 scene(vec3 p){
  vec2 r=vec2(p.y,7.); float x=p.x-3.70; float m=boite(vec3(x-3.,p.y,p.z),vec3(3.,.16,30.))-.020; m=min(m,boite(vec3(x-3.12,p.y-.17,p.z),vec3(3.,.030,30.))-.015); r=mini(r,vec2(m,6.));
  r=mini(r,vec2(max(fil(p,vec2(FX,0.),.016),p.y-.95),7.));
  return r; }
vec3 matiere(vec3 p, inout vec3 n, float m, out float brillant, out float rug){ brillant=0.; rug=0.;
  if(m>6.5){ if(p.y>.02){ brillant=.34; rug=.05; return ONDE; }
    vec2 q=p.xz-vec2(FX,0.); float l=max(length(q),1e-3); float a=.20*exp(-l*.95)*smoothstep(.02,.10,l)*smoothstep(.2,1.4,p.x); float o=a*cos(l*21.-1.2*sin(l*1.7)); vec3 v=vagues(p,.010); // des cercles qui s'espacent et se perdent
    n=normalize(vec3(q.x/l*o+v.x,1.,q.y/l*o+v.z)); brillant=.42; return mix(vec3(.74,.80,.93),vec3(.86,.80,.90),smoothstep(-3.5,3.5,p.x)); }
  return marbre(p*1.1+vec3(0.,3.,0.),1.1)*vec3(1.02,1.,1.02); }
`;

/* ---------- 3. La cascade ----------
   La nuit. Quatre vasques l'une sous l'autre, de plus en plus larges : l'eau descend de l'une à l'autre. Un étage de texte en
   face de chacune. */
L.cascade = TETE + nuit({ s: '-.60,.58,.55', e: '.92,.98,1.32' }) + EAU + `
const float HV=3.50, PV=.80; // le bord de la première vasque, l'écart entre deux
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ if(rnd()<.62){ force=ECLAT*1.613*(p.z<.03?.12:1.); return SOLEIL; }
  vec3 l=vec3(FX+1.45,.95,FZ+.75)+(vec3(rnd(),rnd(),rnd())-.5)*.12-p; float d=length(l); portee=d; force=vec3(1.,.46,.58)*2.63*FORCE*(p.z<.03?.10:.85)/(d*d+.40); return l/d; } // une lueur rose, en bas à droite
vec2 scene(vec3 p){
  vec2 r=vec2(max(p.z,-p.y-.4),3.); r=plinthe(p,rebord(p,r)); vec3 q=p-vec3(FX,0.,FZ); float l=length(q.xz);
  { float s=max(abs(l-1.13)-.060,abs(q.y-.115)-.115)-.012; r=mini(r,vec2(s,6.)); r=mini(r,vec2(max(abs(q.y-.12)-.02,l-1.10),7.)); } // le bassin du bas
  if(l>1.45) return mini(r,vec2(l-1.20,1.));
  float k=clamp(floor((HV-q.y)/PV+.42),0.,3.), R=.29+.225*k; vec3 v=q-vec3(0.,HV-k*PV,0.);
  { float s=vasque(v,R)*.80; s=min(s,max(l-.078-.022*cos((HV-q.y)/PV*6.2831853),q.y-HV+.10)*.85); s=min(s,tore(v+vec3(0.,.40,0.),.066,.022)); r=mini(r,vec2(s,1.)); r=mini(r,vec2(max(abs(v.y+.014)-.006,l-R*.95),7.)); }
  { float kk=clamp(floor((HV-q.y)/PV),0.,3.), Rk=.29+.225*kk+.012, a=atan(q.z,q.x), N=7.+2.*kk; float c=(floor(a/6.2831853*N)+.5)/N*6.2831853; float f=fil(q,vec2(cos(c),sin(c))*Rk,.0085); f=max(f,q.y-HV+kk*PV); f=max(f,.12-q.y); r=mini(r,vec2(f*.9,7.)); } // l'eau, de bord en bord
  r=mini(r,vec2(max(fil(p,vec2(FX,FZ),.0135),HV-.02-p.y),7.)); // le fil qui arrive d'en haut
  { float f=fract((HV-q.y)/PV+.42); r.x=min(r.x,max(.05,min(f,1.-f)*PV)); } return r; } // ne jamais sauter par-dessus une vasque
vec3 matiere(vec3 p, inout vec3 n, float m, out float brillant, out float rug){ brillant=0.; rug=0.; const vec3 NUITE=vec3(.108,.132,.262);
  if(m>6.5){ brillant=.38; rug=.03; if(n.y>.8){ n=vagues(p*3.,.050); return vec3(.20,.30,.48); } return ONDE; }
  if(m>5.5) return marbre(p*1.1,.9)*vec3(.62,.64,.78);
  if(m>4.5) return marbre(p*.9,.5)*NUITE*1.6;
  if(m>2.5) return marbre(p*.95+vec3(5.,1.,3.),.05)*NUITE;
  if(m<1.5){ brillant=.06; rug=.08; return marbre(p*1.5+vec3(1.,2.,4.),1.2)*vec3(.86,.86,.94); }
  if(n.y>.6){ brillant=.34; rug=.010; return marbre(p*1.2+vec3(9.,0.,2.),1.8)*NUITE*.8; } return marbre(p*1.2,.5)*NUITE*1.9; }
`;

/* ---------- 4. Les quatre becs ----------
   Le matin, à la fontaine publique. Un mur clair ; quatre becs de laiton versent la même eau dans une longue auge : un par
   moment clé, sous sa colonne de texte. */
L.becs = TETE + jour({ s: '-.62,.56,.55', e: '1.70,1.48,1.36', g: '.96,.96,1.10', d: '.92,.94,1.12', base: '.40' }) + EAU + `
const float PAS=1.795, X0=-3.06, HB=1.72, HA=.74, AV=.46;
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ vec2 q=p.xy-SOLEIL.xy/SOLEIL.z*p.z; force*=.22+.78*smoothstep(2.9,1.7,q.y); return SOLEIL; } // le soleil n'est encore qu'en bas du mur
vec2 scene(vec3 p){
  vec2 r=vec2(max(p.z,-p.y-.4),3.); r=rebord(p,r);
  { float s=boite(vec3(p.x,p.y-HA*.5,p.z-.42),vec3(16.,HA*.5,.42))-.014; s=max(s,-boite(vec3(p.x,p.y-HA,p.z-.41),vec3(16.,.30,.31))); s=min(s,boite(vec3(p.x,p.y-HA+.045,p.z-.80),vec3(16.,.045,.075))-.012); s=min(s,boite(vec3(p.x,p.y-.075,p.z-.43),vec3(16.,.075,.46))-.012); r=mini(r,vec2(s,6.)); r=mini(r,vec2(max(p.y-HA+.10,p.z-.74),7.)); } // l'auge pleine
  float i=clamp(floor((p.x-X0)/PAS+.5),0.,3.); vec3 q=vec3(p.x-X0-i*PAS,p.y-HB,p.z); r=mini(r,vec2(bec(q,AV),10.));
  r=mini(r,vec2(max(fil(vec3(q.x,p.y+i*1.7,p.z),vec2(0.,AV),.0125),p.y-HB+.05),7.));
  return r; }
vec3 matiere(vec3 p, inout vec3 n, float m, out float brillant, out float rug){ brillant=0.; rug=0.; const vec3 CLAIRE=vec3(.985,1.,1.02);
  if(m>9.5){ brillant=.32; rug=.18; return LAITON; }
  if(m>6.5){ if(n.y>.8&&p.y<HA-.08){ float i=clamp(floor((p.x-X0)/PAS+.5),0.,3.); vec2 q=vec2(p.x-X0-i*PAS,p.z-AV); float l=max(length(q),1e-3), o=.16*exp(-l*3.)*cos(l*44.); vec3 v=vagues(p*2.,.030); n=normalize(vec3(q.x/l*o+v.x,1.,q.y/l*o+v.z)); brillant=.40; return vec3(.42,.60,.78); } brillant=.36; rug=.05; return ONDE; }
  if(m>5.5) return marbre(p*1.0+vec3(0.,3.,0.),1.2)*CLAIRE*1.02;
  if(m>4.5) return marbre(p*.9,.5)*CLAIRE;
  if(m>2.5) return marbre(p*.8+vec3(3.,1.,8.),.05)*CLAIRE*vec3(.94,.955,1.);
  if(n.y>.6){ float j; vec3 c=dalles(p,vec2(1.45,1.10),1.8,j); brillant=.26*j; rug=.012; return c*CLAIRE; } return marbre(p*.9,.5)*CLAIRE; }
`;

/* ---------- 5. La clepsydre ----------
   La nuit. Une horloge à eau : un vase haut sur un pilier verse goutte à goutte dans un vase bas. Le temps de fabrication. */
L.clepsydre = TETE + nuit({ s: '-.62,.52,.58', e: '.80,.84,1.10', g: '.034,.040,.104', d: '.060,.044,.104' }) + EAU + `
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ if(rnd()<.6){ force=ECLAT*1.667*(p.z<.03?.12:1.); return SOLEIL; }
  vec3 l=vec3(FX-1.05,.42,FZ+.95)+(vec3(rnd(),rnd(),rnd())-.5)*.10-p; float d=length(l); portee=d; force=vec3(1.,.60,.34)*2.5*FORCE*(p.z<.03?.10:.60)/(d*d+.30); return l/d; }
// un vase ouvert, q depuis son pied, h sa hauteur
float vase(vec3 q, float h){ float t=clamp(q.y/h,0.,1.), l=length(q.xz); float R=h*(.20+.30*sin(t*2.05)); float d=max((l-R)*.72,max(-q.y,q.y-h)); d=max(d,-max((l-R+.030)*.72,h*.12-q.y)); d=min(d,length(vec2(l-h*.466,q.y-h))-.024); return min(d,cyl(q-vec3(0.,.022,0.),h*.26,.022,.008)); }
vec2 scene(vec3 p){
  vec2 r=vec2(max(p.z,-p.y-.4),3.); r=plinthe(p,rebord(p,r)); vec3 q=p-vec3(FX,0.,FZ);
  { vec3 b=q-vec3(.86,0.,-.22); float s=boite(b-vec3(0.,1.02,0.),vec3(.30,1.02,.30))-.010; s=min(s,boite(b-vec3(0.,2.06,0.),vec3(.38,.040,.38))-.012); s=min(s,boite(b-vec3(0.,.12,0.),vec3(.38,.12,.38))-.012); r=mini(r,vec2(s,6.)); // le pilier et le vase du haut
    vec3 v=b-vec3(0.,2.11,0.); r=mini(r,vec2(vase(v,.92),1.)); float o=tige(q,vec3(.60,2.26,-.16),vec3(.10,2.24,0.),.022); o=min(o,tige(q,vec3(.10,2.24,0.),vec3(0.,2.19,0.),.018)); o=min(o,length(q-vec3(.52,2.258,-.145))-.045); r=mini(r,vec2(o,10.)); }
  { float s=cyl(q-vec3(0.,.14,0.),.52,.14,.012); r=mini(r,vec2(s,6.)); vec3 v=q-vec3(0.,.285,0.); r=mini(r,vec2(vase(v,.98),1.)); r=mini(r,vec2(max(abs(v.y-.80)-.01,length(v.xz)-.44),7.)); r=mini(r,vec2(tore(v-vec3(0.,.60,0.),.98*(.20+.30*sin(.612*2.05))+.004,.012),10.)); } // le vase du bas, son cercle de laiton
  r=mini(r,vec2(max(fil(p,vec2(FX,FZ),.0105),p.y-2.17),7.));
  return r; }
vec3 matiere(vec3 p, inout vec3 n, float m, out float brillant, out float rug){ brillant=0.; rug=0.; const vec3 NUITE=vec3(.128,.128,.250);
  if(m>9.5){ brillant=.34; rug=.16; return LAITON; }
  if(m>6.5){ brillant=.38; rug=.03; return n.y>.8?vec3(.20,.30,.48):ONDE; }
  if(m>5.5) return marbre(p*1.1,.9)*vec3(.50,.50,.66);
  if(m>4.5) return marbre(p*.9,.5)*NUITE*1.6;
  if(m>2.5) return marbre(p*.95+vec3(3.,8.,2.),.05)*NUITE;
  if(m<1.5){ brillant=.05; rug=.09; return marbre(p*1.6+vec3(1.,2.,4.),1.4)*vec3(.92,.86,.88); }
  if(n.y>.6){ brillant=.32; rug=.012; return marbre(p*1.2+vec3(9.,0.,2.),1.8)*NUITE*.85; } return marbre(p*1.2,.5)*NUITE*1.9; }
`;

/* ---------- 6. Le bassin ----------
   Le jour. Le fil arrive dans un bassin demi-rond contre le mur ; de là, une seule rigole traverse le sol clair, droit vers nous
   et vers la suite de la page. Le prix sur le mur, les questions sur le sol nu. */
L.bassin_clair = TETE + jour({ s: '-.60,.56,.57', e: '1.66,1.46,1.34', g: '1.08,.98,1.02', d: '.84,.94,1.16', base: '.44' }) + EAU + `
const float RB=1.05, HB=.46;
#ifndef OEIL_Z
#define OEIL_Z 5.9
#endif
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ vec2 q=p.xy-SOLEIL.xy/SOLEIL.z*p.z; float s=smoothstep(-.4,3.2,q.x); force*=p.z>.02&&p.y<.05?.55+.45*smoothstep(.2,2.4,p.x):.14+.86*s; return SOLEIL; }
float rigole(vec3 p){ return (abs(p.x-FX/(OEIL_Z-FZ)*(OEIL_Z-p.z))-.011*(OEIL_Z-p.z))*.9; } // elle vise l'oeil : dans l'image, elle reste à la verticale du fil
vec2 scene(vec3 p){
  vec2 r=vec2(p.z,3.); r=plinthe(p,r); vec3 q=p-vec3(FX,0.,0.); float l=length(q.xz), g=rigole(p); bool hors=p.z>RB-.05;
  float s=p.y; if(hors) s=max(s,-max(g,-p.y-.16)); r=mini(r,vec2(s,2.)); r=mini(r,vec2(hors?max(p.y+.05,g):1e3,7.));
  { float d=max(abs(l-RB+.09)-.09,abs(q.y-HB*.5)-HB*.5)-.012; d=min(d,max(abs(l-RB+.08)-.13,abs(q.y-HB+.03)-.030)-.012); d=min(d,max(abs(l-RB+.06)-.11,abs(q.y-.05)-.05)-.010); r=mini(r,vec2(d,6.)); r=mini(r,vec2(max(q.y-HB+.09,l-RB+.10),7.)); }
  { vec3 b=q-vec3(0.,HB-.02,RB+.055); float o=boite(b,vec3(.085,.020,.075))-.008; r=mini(r,vec2(o,10.)); r=mini(r,vec2(max(max(abs(q.x)-.050,abs(q.z-RB-.115)-.008),q.y-HB+.02),7.)); } // le déversoir
  r=mini(r,vec2(max(fil(p,vec2(FX,FZ),.0135),HB-.12-p.y),7.));
  return r; }
vec3 matiere(vec3 p, inout vec3 n, float m, out float brillant, out float rug){ brillant=0.; rug=0.; const vec3 CLAIRE=vec3(1.02,.995,1.0);
  if(m>9.5){ brillant=.32; rug=.18; return LAITON; }
  if(m>6.5){ if(n.y>.8){ vec2 q=p.xz-vec2(FX,FZ); float l=max(length(q),1e-3), o=p.z<RB?.15*exp(-l*2.2)*cos(l*34.):0.; vec3 v=vagues(p*2.,.026); n=normalize(vec3(q.x/l*o+v.x,1.,q.y/l*o+v.z)); brillant=.40; return vec3(.44,.62,.80); } brillant=.34; rug=.05; return ONDE; }
  if(m>5.5) return marbre(p*1.1+vec3(0.,3.,0.),1.1)*CLAIRE*1.02;
  if(m>4.5) return marbre(p*.9,.5)*CLAIRE;
  if(m>2.5) return marbre(p*.7+vec3(3.,1.,8.),.05)*CLAIRE*.98;
  brillant=.12; rug=.030; return marbre(p*.8+vec3(9.,0.,2.),.10)*CLAIRE*.99; } // un sol sans joints : on écrit dessus
`;

/* ============================================================
   APPLICATION : l'observatoire. Une sphère armillaire de laiton : tracée, en pièces, réglée, puis posée sur son socle.
   ============================================================ */
const SPHERE = `
// un anneau autour de y : rayon R, demi-largeur l (le long de y), demi-épaisseur e
float anneau(vec3 q, float R, float l, float e){ vec2 w=abs(vec2(length(q.xz)-R,q.y))-vec2(e,l); return length(max(w,0.))+min(max(w.x,w.y),0.)-.003; }
// la sphère armillaire, rayon 1, q depuis son centre. 10 : le laiton ; 11 : le globe au milieu
vec2 armille(vec3 q){ float o=anneau(q,1.07,.014,.060); o=min(o,anneau(q.xzy,1.0,.036,.014)); vec3 a=q; a.xy=tourne(.41)*a.xy; o=min(o,anneau(a,.93,.026,.011)); o=min(o,anneau(vec3(a.x,abs(a.y)-.38,a.z),.848,.017,.010));
  o=min(o,anneau(a.xzy,.93,.017,.010)); o=min(o,anneau(a.yxz,.93,.017,.010)); vec3 c=a; c.yz=tourne(.41)*c.yz; o=min(o,anneau(c,.957,.072,.006)); // le bandeau de l'écliptique
  o=min(o,max(length(a.xz)-.011,abs(a.y)-1.12)); o=min(o,length(vec3(a.x,abs(a.y)-1.13,a.z))-.034); return mini(vec2(o*.95,10.),vec2(length(q)-.165,11.)); }
// ce qui la porte : un demi-cercle, un fût, un pied ; h : du centre au sol du socle
float berceau(vec3 q, float h){ float o=max(length(vec2(length(q.xy)-1.17,q.z))-.030,q.y+.02); o=min(o,length(vec3(abs(q.x)-1.15,q.y,q.z))-.050); float y=q.y+h; o=min(o,cyl(q+vec3(0.,(h+1.17)*.5,0.),.045,(h-1.17)*.5,.004)); o=min(o,tore(vec3(q.x,q.y+1.24,q.z),.050,.030)); o=min(o,cyl(vec3(q.x,y-.030,q.z),.30,.030,.012)); return min(o,cyl(vec3(q.x,y-.085,q.z),.17,.026,.012)); }
const vec3 AZUR=vec3(.945,.985,1.045);
`;

/* ---------- 1 et 6. L'observatoire ----------
   Au petit jour : la grande sphère à droite, devant un disque creusé dans le mur ; à côté, sa petite soeur de poche. Le grand et
   le petit écran. Avec NUIT et SENS -1 : la même pièce le soir, retournée, le globe allumé (les questions). */
L.observatoire = `
#ifndef SENS
#define SENS 1.
#endif
` + TETE + `
#ifdef NUIT
#define FLAMME vec3(2.6,1.35,.52)
` + nuit({ s: '-.58,.62,.53', e: '.34,.40,.66' }) + `
#else
` + jour({ s: '-.70,.42,.58', e: '1.55,1.34,1.30', g: '.90,.98,1.20', d: '1.02,.94,1.06', base: '.40' }) + `
#endif
` + SPHERE + `
const vec3 CENTRE=vec3(2.42,2.12,1.05); const float K=.98; const vec2 DISQUE=vec2(2.86,2.23);
vec3 soleil(vec3 p, vec3 n, inout vec3 force){
#ifdef NUIT
  if(rnd()<.5){ force=ECLAT*2.*(p.z<.03?.30:1.); return SOLEIL; } vec3 l=CENTRE*vec3(SENS,1.,1.)-p; l-=normalize(l)*.17; float d=length(l); portee=d*.98; force=vec3(1.,.60,.30)*2.*FORCE*(p.z<.03?.70:1.10)*smoothstep(3.4,1.6,length(p.xy*vec2(SENS,1.)-DISQUE)+.4)/(d*d+.10); return l/d;
#else
  vec2 q=p.xy-SOLEIL.xy/SOLEIL.z*p.z; force*=.12+.88*smoothstep(.2,2.6,q.x); return SOLEIL;
#endif
}
vec2 scene(vec3 p){ p.x*=SENS;
  float c=length(p.xy-DISQUE)-1.66; vec2 r=vec2(max(max(p.z,-p.y-.4),-max(c,-p.z-.22)),3.); r=plinthe(p,rebord(p,r)); // le disque creusé dans le mur
  { float s=max(abs(c-.055)-.045,abs(p.z)-.040)-.010; s=min(s,max(abs(c-.120)-.016,abs(p.z)-.070)-.010); r=mini(r,vec2(s,6.)); }
  { vec3 q=p-vec3(CENTRE.x,0.,CENTRE.z); float s=cyl(q-vec3(0.,.30,0.),.40,.30,.012); s=min(s,cyl(q-vec3(0.,.60,0.),.48,.034,.012)); s=min(s,cyl(q-vec3(0.,.07,0.),.50,.07,.014)); r=mini(r,vec2(s,6.)); }
  { vec3 q=(p-CENTRE)/K; float g=length(q-vec3(0.,-.2,0.))-1.45; if(g>.2) r=mini(r,vec2(g*K,10.)); else { vec3 a=q; a.xz=tourne(.45)*a.xz; vec2 m=armille(a);
#ifdef NUIT
    if(m.y>10.5) m.y=40.;
#endif
    r=mini(r,m*vec2(K,1.)); r=mini(r,vec2(berceau(a,(CENTRE.y-.634)/K)*K,10.)); } }
  { vec3 q=p-vec3(1.02,0.,1.62); float s=cyl(q-vec3(0.,.40,0.),.115,.40,.010); s=min(s,cyl(q-vec3(0.,.81,0.),.165,.026,.010)); s=min(s,cyl(q-vec3(0.,.05,0.),.180,.05,.012)); r=mini(r,vec2(s,6.)); // la petite, sur sa colonnette
    q.y-=1.075; q.xz=tourne(.35)*q.xz; float o=anneau(q.xzy,.185,.016,.010); o=min(o,cyl(q.xzy,.150,.007,.003)); o=min(o,anneau(q.xzy-vec3(0.,.010,0.),.110,.004,.004)); vec3 v=q; v.xy=tourne(.7)*v.xy; o=min(o,boite(v-vec3(0.,0.,.016),vec3(.165,.011,.004))-.002); o=min(o,max(abs(length(q.xy-vec2(0.,.222))-.026)-.006,abs(q.z)-.008)); o=min(o,cyl(q-vec3(0.,-.212,0.),.014,.030,.004)); o=min(o,cyl(q-vec3(0.,-.232,0.),.075,.010,.004)); r=mini(r,vec2(o*.95,10.)); }
  return r; }
vec3 matiere(vec3 p, inout vec3 n, float m, out float brillant, out float rug){ brillant=0.; rug=0.; p.x*=SENS;
#ifdef NUIT
  const vec3 T=vec3(.108,.138,.272); const float B=.34;
#else
  const vec3 T=AZUR; const float B=.26;
#endif
  if(m>10.5){ brillant=.10; rug=.10; return marbre(p*4.,1.6)*vec3(.55,.68,.95); }
  if(m>9.5){ brillant=.34; rug=.15; return LAITON*vec3(1.02,1.06,1.15); }
  if(m>5.5) return marbre(p*1.1+vec3(0.,3.,0.),1.)*(B>.3?vec3(.44,.46,.62):AZUR*1.02);
  if(m>4.5) return marbre(p*.9,.5)*T*(B>.3?1.6:1.);
  if(m>2.5) return p.z<-.02?marbre(p*.9+vec3(6.,2.,3.),.5)*(B>.3?vec3(.085,.115,.260):vec3(.56,.66,.84)):marbre(p*.8+vec3(3.,7.,2.),.05)*T*.98;
  if(n.y>.6){ brillant=B; rug=.012; return marbre(p*1.2+vec3(9.,0.,2.),1.8)*T*(B>.3?.8:.97); } return marbre(p*.9,.5)*T*(B>.3?1.9:1.); }
`;

/* ---------- 2. La table à tracer ----------
   La nuit. À gauche, une table inclinée d'ardoise bleue ; le tracé de la sphère y est incrusté en laiton, un compas posé dessus.
   Une lampe éclaire la table seule. */
L.traceur = TETE + nuit({ s: '-.30,.76,.58', e: '1.85,1.50,1.22' }) + SPHERE + `
const vec3 TABLE=vec3(-2.02,1.86,.92); const float PENTE=.38; const vec3 DEMI=vec3(1.18,.98,.045);
vec3 tableau(vec3 p){ vec3 q=p-TABLE; q.yz=tourne(-PENTE)*q.yz; return q; }
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ vec2 q=p.xy-SOLEIL.xy/SOLEIL.z*(p.z-TABLE.z); vec2 e=(q-TABLE.xy)/vec2(1.45,1.35); force*=.030+.97*exp(-dot(e,e)*1.5)*(p.z<.03?.10:1.); return SOLEIL; }
vec2 scene(vec3 p){
  vec2 r=vec2(max(p.z,-p.y-.4),3.); r=plinthe(p,rebord(p,r)); vec3 q=tableau(p);
  { float t=boite(q,DEMI)-.010; r=mini(r,vec2(t,9.)); float c=max(max(abs(q.x)-DEMI.x-.075,abs(q.y)-DEMI.y-.075),abs(q.z)-.070); c=max(c,-max(max(abs(q.x)-DEMI.x-.012,abs(q.y)-DEMI.y-.012),.02-q.z)); r=mini(r,vec2(c-.008,6.)); } // l'ardoise, son cadre de marbre
  { vec3 k=vec3(abs(p.x-TABLE.x)-.82,p.y,p.z); float s=boite(k-vec3(0.,.56,.80),vec3(.075,.56,.17))-.012; s=min(s,boite(k-vec3(0.,.055,.80),vec3(.12,.055,.42))-.012); s=min(s,boite(vec3(p.x-TABLE.x,p.y-.42,p.z-.80),vec3(.82,.055,.055))-.010); r=mini(r,vec2(s,6.)); }
  { vec3 a=vec3(.02,.02,.066), t=vec3(.40,.56,.150), b=vec3(.60,-.22,.066); float o=tige(q,a,t,.014); o=min(o,tige(q,b,t,.014)); o=min(o,length(q-t)-.040); o=min(o,tige(q,t,t+vec3(.030,.120,.012),.013)); r=mini(r,vec2(o,10.)); } // le compas
  return r; }
vec3 matiere(vec3 p, inout vec3 n, float m, out float brillant, out float rug){ brillant=0.; rug=0.; const vec3 NUITE=vec3(.108,.135,.262);
  if(m>9.5){ brillant=.34; rug=.15; return LAITON; }
  if(m>8.5){ vec3 q=tableau(p); if(q.z>DEMI.z){ float l=length(q.xy), a=atan(q.y,q.x); float t=min(abs(l-.72),min(abs(l-.80),abs(l-.12))); t=min(t,max(abs(length(q.xy*vec2(1.,2.6))-.72)*.45,l-.73)); t=min(t,max(abs(length(q.xy*vec2(2.6,1.))-.72)*.45,l-.73)); // deux cercles, deux ellipses, les axes, les graduations
      vec2 u=tourne(.41)*q.xy; t=min(t,max(abs(u.x),abs(u.y)-.90)); float g=abs(fract(a/6.2831853*72.)-.5)/72.*6.2831853*l; t=min(t,max(g,max(.735-l,l-.785)));
      if(t<.0052){ brillant=.34; rug=.18; return LAITON*1.1; } }
    brillant=.07; rug=.10; return vec3(.105,.140,.255)*(.86+.28*fbm(p*3.)); }
  if(m>5.5) return marbre(p*1.2,.9)*vec3(.66,.66,.78);
  if(m>4.5) return marbre(p*.9,.5)*NUITE*1.6;
  if(m>2.5) return marbre(p*.95+vec3(2.,1.,6.),.05)*NUITE;
  if(n.y>.6){ brillant=.32; rug=.012; return marbre(p*1.2+vec3(9.,0.,2.),1.8)*NUITE*.85; } return marbre(p*1.2,.5)*NUITE*1.9; }
`;

/* ---------- 3. Les anneaux ----------
   Le matin. Quatre pièces de laiton accrochées au mur : un grand cercle gradué, un petit cadran, deux anneaux liés, trois cercles
   l'un dans l'autre. Un module sous chacune. */
L.anneaux = TETE + jour({ s: '-.56,.54,.63', e: '1.72,1.46,1.26', g: '1.00,.98,1.06', d: '.82,.94,1.16', base: '.38', large: '.012' }) + SPHERE + `
const float PAS=1.795, X0=-3.02, YA=2.36;
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ return SOLEIL; }
vec2 scene(vec3 p){
  vec2 r=vec2(max(p.z,-p.y-.4),3.); r=plinthe(p,rebord(p,r));
  float i=clamp(floor((p.x-X0)/PAS+.5),0.,3.); vec3 q=vec3(p.x-X0-i*PAS,p.y-YA,p.z-.13); float g=boite(q,vec3(.62,.62,.16)); if(g>.15) return mini(r,vec2(g-.03,10.));
  vec3 k=q.xzy; float o; if(i<.5){ o=anneau(k,.56,.028,.040); o=min(o,anneau(k,.44,.018,.012)); float a=atan(q.y,q.x), s=(fract(a/6.2831853*24.)-.5)/24.*6.2831853*length(q.xy); o=min(o,max(abs(s)-.006,max(abs(length(q.xy)-.48)-.040,abs(q.z)-.010))); }
  else if(i<1.5){ o=cyl(k,.27,.012,.004); o=min(o,anneau(k,.30,.034,.020)); o=min(o,anneau(k-vec3(0.,.014,0.),.18,.006,.005)); vec3 v=q; v.xy=tourne(.75)*v.xy; o=min(o,boite(v-vec3(0.,0.,.030),vec3(.265,.016,.006))-.003); o=min(o,length(q-vec3(0.,0.,.034))-.030); o=min(o,max(abs(length(q.xy-vec2(0.,.372))-.044)-.010,abs(q.z)-.012)); }
  else if(i<2.5){ vec3 a=q+vec3(.17,-.07,0.), b=q-vec3(.17,-.07,0.); a.xz=tourne(.22)*a.xz; b.xz=tourne(-.22)*b.xz; o=min(anneau(a.xzy,.32,.026,.026),anneau(b.xzy,.32,.026,.026)); }
  else { o=min(anneau(k,.54,.030,.030),min(anneau(k,.38,.030,.030),anneau(k,.22,.030,.030))); o=min(o,max(min(abs(q.x),abs(q.y))-.010,max(length(q.xy)-.54,abs(q.z)-.008))); }
  r=mini(r,vec2(o*.95,10.));
  { float y=i<.5?.505:i<1.5?.372:i<2.5?.350:.500; vec3 c=q-vec3(i>1.5&&i<2.5?-.17:0.,y,0.); r=mini(r,vec2(max(length(c.xy)-.017,abs(c.z+.035)-.115),10.)); r=mini(r,vec2(length(c-vec3(0.,0.,.085))-.026,10.)); } // la patère
  return r; }
vec3 matiere(vec3 p, inout vec3 n, float m, out float brillant, out float rug){ brillant=0.; rug=0.;
  if(m>9.5){ brillant=.34; rug=.15; return LAITON*vec3(1.02,1.05,1.12); }
  if(m>4.5) return marbre(p*.9,.5)*AZUR;
  if(m>2.5) return marbre(p*.8+vec3(8.,3.,2.),.05)*AZUR*vec3(1.,.985,.97);
  if(n.y>.6){ float j; vec3 c=dalles(p,vec2(1.45,1.10),1.8,j); brillant=.24*j; rug=.012; return c*AZUR; } return marbre(p*.9,.5)*AZUR; }
`;

/* ---------- 4. La méridienne ----------
   Avant l'aube. Une ligne de laiton traverse le sol poli, avec quatre repères : un par étape. La lumière tombe d'un trou de la
   voûte et a déjà touché les trois premiers ; elle est sur le quatrième. La ligne remonte le mur, tout à droite. */
L.meridienne = TETE + nuit({ s: '-.42,.80,.43', e: '3.10,2.25,1.62' }) + SPHERE + `
#ifndef ZL
#define ZL 1.60
#endif
#ifndef GX
#define GX .822
#endif
const float XM=3.92; // GX : ce qui ramène les repères sous leur colonne de texte malgré la distance
float repere(float i){ return (-3.02+1.795*i)*GX; }
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ float f=.012; if(p.y<.30){ for(int i=0;i<4;i++){ float k=float(i); vec2 e=(p.xz-vec2(repere(k),ZL))/vec2(.40,.52); float a=1.-smoothstep(.86,1.06,length(e)); f+=a*(i==3?1.:.050+.045*k); } } force*=f; return SOLEIL; }
vec2 scene(vec3 p){
  vec2 r=vec2(max(p.z,-p.y-.4),3.); r=rebord(p,r); { float s=boite(vec3(p.x,p.y-.13,p.z),vec3(16.,.13,.050))-.008; r=mini(r,vec2(s,5.)); }
  { float o=boite(vec3(p.x+8.-XM*GX,p.y,p.z-ZL),vec3(8.,.004,.013)); o=min(o,boite(vec3(p.x-XM*GX,p.y,p.z-ZL*.5),vec3(.013,.004,ZL*.5))); o=min(o,boite(vec3(p.x-XM*GX,p.y-4.,p.z-.056),vec3(.013,4.,.006))); // la ligne, qui tourne et monte
    float i=clamp(floor((p.x/GX+3.02)/1.795+.5),0.,3.); vec3 q=p-vec3(repere(i),0.,ZL); o=min(o,cyl(q,.105,.012,.004)); o=min(o,anneau(q,.150,.006,.006)); o=min(o,length(q-vec3(0.,.010,0.))-.030); r=mini(r,vec2(o,10.)); }
  return r; }
vec3 matiere(vec3 p, inout vec3 n, float m, out float brillant, out float rug){ brillant=0.; rug=0.; const vec3 NUITE=vec3(.112,.135,.262);
  if(m>9.5){ brillant=.34; rug=.16; return LAITON*1.1; }
  if(m>4.5) return marbre(p*.9,.5)*NUITE*1.7;
  if(m>2.5) return marbre(p*.95+vec3(5.,2.,6.),.05)*NUITE;
  if(n.y>.6){ brillant=.22; rug=.020; return marbre(p*1.0+vec3(9.,0.,2.),1.6)*vec3(.34,.37,.52); } return marbre(p*1.2,.5)*NUITE*1.9; }
`;

/* ---------- 5. Le socle ----------
   Le jour. La sphère, finie, sur quatre assises de pierre de plus en plus larges : les quatre couches techniques, chacune en face
   de sa ligne de texte. Au-dessus, à gauche de la sphère, le budget. */
L.socle = TETE + jour({ s: '-.62,.52,.59', e: '1.90,1.60,1.36', g: '1.02,.99,1.02', d: '.80,.92,1.16', base: '.40' }) + SPHERE + `
const float XS=2.72, ZS=1.02, HA=1.0, SB=.55, K=1.12; // SB : le soubassement, qui tient la quatrième assise au-dessus de la plinthe du mur
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ vec2 q=p.xy-SOLEIL.xy/SOLEIL.z*p.z; force*=.14+.86*smoothstep(.2,2.6,q.x); return SOLEIL; }
vec2 scene(vec3 p){
  vec2 r=vec2(max(p.z,-p.y-.4),3.); r=plinthe(p,rebord(p,r)); vec3 q=p-vec3(XS,0.,ZS);
  for(int i=0;i<4;i++){ float k=float(i), y=SB+(3.-k)*HA+HA*.5; vec3 b=vec3(.70+.15*k,HA*.5-.018,.52+.10*k); float s=boite(q-vec3(0.,y,0.),b)-.012; s=min(s,boite(q-vec3(0.,y+HA*.5-.045,0.),vec3(b.x+.035,.030,b.z+.035))-.010); r=mini(r,vec2(s,14.+k)); } r=mini(r,vec2(boite(q-vec3(0.,SB*.5-.01,0.),vec3(1.30,SB*.5-.02,.94))-.012,5.)); // les assises, du haut (0) vers le bas (3)
  { vec3 a=(q-vec3(0.,SB+4.*HA+1.62,0.))/K; float g=length(a-vec3(0.,-.2,0.))-1.45; if(g>.2) r=mini(r,vec2(g*K,10.)); else { a.xz=tourne(.40)*a.xz; r=mini(r,armille(a)*vec2(K,1.)); r=mini(r,vec2(berceau(a,1.62/K)*K,10.)); } }
  return r; }
vec3 matiere(vec3 p, inout vec3 n, float m, out float brillant, out float rug){ brillant=0.; rug=0.;
  if(m>13.5){ float k=floor(m-13.5); vec3 t=k<.5?vec3(1.04,1.02,1.00):k<1.5?vec3(.98,.88,.88):k<2.5?vec3(.80,.86,.98):vec3(.62,.67,.82); return marbre(p*(1.+.12*k)+vec3(k*5.,3.,k*2.),1.1+.3*k)*t; } // quatre pierres, de la plus claire à la plus dense
  if(m>10.5){ brillant=.10; rug=.10; return marbre(p*4.,1.6)*vec3(.55,.68,.95); }
  if(m>9.5){ brillant=.34; rug=.15; return LAITON*vec3(1.02,1.06,1.15); }
  if(m>4.5) return marbre(p*.9,.5)*AZUR;
  if(m>2.5) return marbre(p*.6+vec3(3.,7.,2.),.05)*AZUR*vec3(1.01,.995,.985);
  if(n.y>.6){ float j; vec3 c=dalles(p,vec2(1.45,1.10),1.8,j); brillant=.24*j; rug=.012; return c*AZUR; } return marbre(p*.9,.5)*AZUR; }
`;
})();
