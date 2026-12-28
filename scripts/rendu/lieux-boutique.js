/*
 * Les lieux de la page « Site e-commerce » (retours du 26/12/2026) et la fin de la page « Site vitrine » : on voit tout de suite qu'on
 * achète ici. Même moteur, mêmes matières et même règle que lieux-vitrine.js, chargé juste avant : une pièce = un écran, tout ce qui
 * compte est dans les 37,5 % du bas de la largeur, le mur est nu là où la page écrit. Écrans et étiquettes : ecrans-boutique.webp.
 */
(() => {
const L = window.LIEUX_SERVICES, { TETE, jour, nuit, COLIS, OBJETS, ECRANS, ATELIER, PIERRES, MATIERE, NU, FOND, APPAREILS, avecAppareils } = window.COMMUNS_SERVICES;

/* ---------- ce que l'on trouve dans une boutique ----------
   Matières en plus : 21 papier d'un colis (gT), 22 ruban, 23 toile rayée (gQ.x, pas gT), 24 osier, 25 l'eau. */
// un objet qui bouge (gestes-poses.mjs) : GESTE n'est vrai que dans les poses ; l'image fixe garde ses propres nombres
const SABLE = `
#ifdef GESTES
#define GESTE true
#else
#define GESTE false
#endif
// le sable d'un sablier en marche, voir sablier.mjs : v depuis le col, f la distance au verre (négative dedans)
float sable(vec3 v, float f){ float l=length(v.xz); if(uGeste2.w>1.5){ vec3 n=vec3(sin(uGeste.y),cos(uGeste.y),0.); float d=dot(v,n); return max(max(f,v.y-.004),(d+uGeste.w*length(v-n*d)-uGeste.z)*.8); }
  float s=max(f,v.y>0.?(v.y-uGeste.x-uGeste.y*l)*.9:(v.y+uGeste.z+uGeste.w*l)*.8); return uGeste2.z>0.?min(s,max(l-uGeste2.z,max(v.y-.012,-uGeste.z-.010-v.y))):s; }
`;
const MARCHE = COLIS + `
void paquet(inout vec2 r, vec3 p, vec3 o, vec3 b, float a, float t){ vec3 q=p-o; q.xz=tourne(a)*q.xz; vec2 c=colis(q,b); if(c.x<r.x){ r=vec2(c.x,c.y>8.5?21.:22.); gT=t; } }
// une étiquette collée sur la face avant d'un colis (même place, même angle que lui)
void etiquette(inout vec2 r, vec3 p, vec3 o, vec3 b, float a, vec2 c, vec2 t){ vec3 q=p-o; q.xz=tourne(a)*q.xz; q-=vec3(-b.x*.44,b.y*1.02,b.z+.001); feuille(r,boite(q,vec3(t,.0025)),c,vec2(600.,400.),vec2(q.x/(2.*t.x)+.5,.5-q.y/(2.*t.y))); }
// un auvent rayé, q depuis le milieu de son attache : demi-longueur l, avancée a, chute h, pas des rayures
void auvent(inout vec2 r, vec3 q, float l, float a, float h, float pas){ float g=boite(q-vec3(0.,-h*.5-.03,a*.5),vec3(l+.02,h*.5+.09,a*.5+.03)); if(g>.12){ if(g-.05<r.x) r=vec2(g-.05,23.); return; }
  vec2 n=normalize(vec2(h,a)); float x=abs(q.x)-l, d=max(abs(dot(q.zy,n))-.007,max(max(q.z-a,-q.z),x)); float f=max(max(abs(q.z-a)-.006,x),max(q.y+h,-h-.085-.022*abs(sin((q.x+l)*3.14159/pas))-q.y))*.8; d=min(d,f); d=min(d,max(max(abs(x+.004)-.005,-(q.y+h)),max(dot(q.zy,n),-q.z))); if(d*.9<r.x){ r=vec2(d*.9,23.); gQ=q+vec3(l,0.,0.); gT=pas; } r=mini(r,vec2(tige(q,vec3(-l-.02,-h,a),vec3(l+.02,-h,a),.011),10.)); }
// le terminal de paiement, q depuis son pied, h sa hauteur : l'écran dit « Paiement accepté », le ticket sort
void terminal(inout vec2 r, vec3 q, float h){ q/=h; float g=boite(q-vec3(0.,.55,0.),vec3(.34,.66,.32)); if(g>.2){ if((g-.08)*h<r.x) r=vec2((g-.08)*h,8.); return; } vec3 v=q-vec3(0.,.50,0.); v.yz=tourne(-.30)*v.yz; float c=dalle(v,vec2(.255,.50),.070,.06); c=min(c,pav(q,vec3(0.,.035,-.03),vec3(.22,.035,.20),.015)); vec2 e=r; if(c*h<e.x) e=vec2(c*h,8.);
  float s=dalle(v-vec3(0.,.185,.072),vec2(.215,.250),.006,.03); if(s*h<e.x){ e=vec2(s*h,40.); gC=vec2(940.,0.); gS=vec2(500.,560.); gU=vec2(v.x/.43+.5,.5-(v.y-.185)/.50); }
  vec2 k=vec2(v.x/.130,(v.y+.285)/.090); vec2 i=clamp(floor(k+.5),vec2(-1.,-1.),vec2(1.,1.)); float t=boite(vec3((k.x-i.x)*.130,(k.y-i.y)*.090,v.z-.072),vec3(.045,.026,.010))-.006; if(t*h<e.x) e=vec2(t*h,i.y<-.5?(i.x>.5?14.:13.):13.);
  float y=v.y-.50; float p=max(max(abs(v.x)-.150,max(-y,y-.26)),abs(v.z+.010+.30*y*y*3.)-.004)*.8; if(p*h<e.x){ e=vec2(p*h,18.); gC=vec2(1000.,680.); gS=vec2(420.,300.); gU=vec2(v.x/.30+.5,1.-y/.26); } r=e; }
// un sac de papier à anses, un panier d'osier, une caisse de bois
void sac(inout vec2 r, vec3 q, vec3 b, float t){ float g=boite(q-vec3(0.,b.y*1.25,0.),b*vec3(1.1,1.35,1.2)); if(g>.12){ if(g-.05<r.x) r=vec2(g-.05,21.); return; } vec3 v=q-vec3(0.,b.y,0.); float k=v.y/b.y; float w=boite(v,b-vec3(0.,0.,.016*k)); w=max(w,-boite(v-vec3(0.,.05,0.),b-vec3(.007,0.,.007+.016*k)))*.9; teinte(r,w,21.,t); vec3 a=vec3(q.x,q.y-2.*b.y+.02,abs(q.z)-b.z+.028); float l=length(vec2(length(a.xy*vec2(1.,.72))-b.x*.44,a.z))-.0075; r=mini(r,vec2(max(l,-a.y)*.72,22.)); }
void panier(inout vec2 r, vec3 q, float h){ float l=length(q.xz), R=h*(.62+.24*q.y/h); float a=atan(q.z,q.x); float d=max(abs(l-R)-.010-.005*sin(a*36.)*sin(q.y*110.),max(-q.y,q.y-h)); d=min(d,max(l-R,abs(q.y-.012)-.012)); d=min(d,length(vec2(l-h*.86,q.y-h))-.017); d=min(d,max(length(vec2(length(vec2(q.x,(q.y-h)*.86))-h*.86,q.z))-.013,h-q.y)); r=mini(r,vec2(d*.72,24.)); }
void caisse(inout vec2 r, vec3 q, vec3 b){ vec3 v=q-vec3(0.,b.y,0.); float g=boite(v,b); if(g>.12){ if(g-.04<r.x) r=vec2(g-.04,16.); return; } float d=max(g,-boite(v-vec3(0.,.03,0.),b-vec3(.014,.0,.014))); float f=(abs(fract(v.y/(b.y*.667)-.5)-.5)*b.y*.667); d=max(d,min(.010-f,.0)+0.*f); d=max(d,.009-f); d=min(d,boite(vec3(abs(v.x)-b.x+.020,v.y,abs(v.z)-b.z+.020),vec3(.018,b.y,.018))); d=min(d,boite(v+vec3(0.,b.y-.014,0.),vec3(b.x,.012,b.z))); r=mini(r,vec2(d*.9-.0015,16.)); }
// une lanterne de laiton allumée, q depuis son pied, h sa hauteur
void lanterne(inout vec2 r, vec3 q, float h){ q/=h; float g=boite(q-vec3(0.,.5,0.),vec3(.27,.52,.27)); if(g>.15){ if((g-.05)*h<r.x) r=vec2((g-.05)*h,10.); return; } float c=boite(q-vec3(0.,.03,0.),vec3(.22,.022,.22))-.008; c=min(c,boite(q-vec3(0.,.70,0.),vec3(.22,.022,.22))-.008); vec2 a=abs(q.xz)-.195; c=min(c,max(length(a)-.015,abs(q.y-.37)-.33)); c=min(c,max(length(q.xz)-mix(.20,.05,clamp((q.y-.72)/.14,0.,1.)),abs(q.y-.79)-.07)*.75); c=min(c,length(vec2(length(q.xy-vec2(0.,.925))-.060,q.z))-.011); r=mini(r,vec2(c*h,10.)); r=mini(r,vec2((cyl(q-vec3(0.,.17,0.),.075,.12,.01))*h,13.)); q=souffle(q,.29,.17); float f=clamp((q.y-.29)/.17,0.,1.); lampe(r,max(length(q.xz)-.055*sqrt(max(1.-f,0.))*(.5+1.9*f*(1.-f)),abs(q.y-.375)-.085)*.6*h,vec3(3.6,1.9,.72)); }
// un pot de terre pour une plante (la plante : branches de la tâche)
void bac(inout vec2 r, vec3 q, float h){ float l=length(q.xz), k=q.y/h, R=h*(.40+.16*k); float d=max(l-R,abs(q.y-h*.5)-h*.5)*.92; d=min(d,max(l-h*.61,abs(q.y-h*.92)-h*.08)); r=mini(r,vec2(max(d,-max(l-h*.50,h*.90-q.y)),14.)); r=mini(r,vec2(max(l-h*.51,abs(q.y-h*.86)-.02),17.4)); }
`;
const COULEURS = MATIERE.replace('vec3 c;', `vec3 c;
  if(m>24.5){ brillant=.34; rug=.02; n=vagues(p,.055); return mix(vec3(.17,.36,.47),vec3(.30,.52,.58),smoothstep(.45,1.3,p.z)); }
  if(m>23.5){ float a=bruit(p*vec3(60.,130.,60.)); n=normalize(n+.22*(vec3(a,bruit(p*vec3(60.,130.,60.)+7.),a)-.5)); return vec3(.60,.41,.23)*(.62+.62*a); }
  if(m>22.5) return mod(floor(gQ.x/gT),2.)<.5?vec3(.90,.84,.76):vec3(.62,.09,.26);
  if(m>21.5){ brillant=.05; rug=.20; return RUBAN; }
  if(m>20.5) return papier(gT)*(.93+.12*bruit(p*vec3(30.,90.,30.)));
  if(m>17.3&&m<17.45) return vec3(.10,.075,.06)*(.6+.8*bruit(p*70.));`);
const MIELS = '1.05,.985,.905';

/* ---------- 1. Le téléphone est la boutique ----------
   Le matin. Un téléphone géant posé sur son seuil, sous un auvent rayé : une fiche produit, un prix, « Ajouter au panier ». Autour, le
   terminal qui accepte le paiement, le panier, les colis prêts à partir, l'étagère des produits. */
L.telephone = TETE + jour({ s: '-.62,.52,.59', e: '2.02,1.58,1.18', g: '1.12,.96,.88', d: '.74,.80,1.04', base: '.115', cote: '.95', large: '.014' }) + OBJETS + ECRANS + ATELIER + MARCHE + APPAREILS + `
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ vec2 q=p.xy-SOLEIL.xy/SOLEIL.z*p.z; force*=.46+.66*fenetre(q-vec2(2.55,1.45),1.95,3.2,0.); return SOLEIL; }
const vec3 PH=vec3(2.18,.138,.80);
vec2 scene(vec3 p){ ${NU}
  { float s=pav(p,vec3(2.52,.034,.80),vec3(1.90,.034,.66),.010); s=min(s,pav(p,vec3(2.29,.104,.72),vec3(1.43,.034,.54),.010)); r=mini(r,vec2(s,6.)); }
  telephone(r,p-PH,.832,vec2(2460.,0.),vec2(780.,1688.)); // de face : ses lignes et celles de la page sont parallèles à l'image
  { vec3 v=(p-vec3(PH.x,.138,.64))/.94; float g=boite(v-vec3(0.,1.12,.20),vec3(.70,1.18,.32)); if(g>.2) r=mini(r,vec2(g*.94-.08,10.)); else { r.x/=.94; // l'auvent, sur ses deux montants de laiton : il s'arrête au-dessus de l'écran
      auvent(r,v-vec3(0.,2.120,.012),.630,.24,.166,.105); vec3 w=vec3(abs(v.x)-.555,v.yz); float t=max(length(w.xz)-.0125,abs(w.y-1.055)-1.055); t=min(t,cyl(w-vec3(0.,.010,0.),.042,.010,.004)); t=min(t,tige(w,vec3(0.,1.70,.0),vec3(0.,1.950,.24),.0075)); t=min(t,tige(v,vec3(-.620,2.113,0.),vec3(.620,2.113,0.),.0125)); r=mini(r,vec2(t,10.)); r.x*=.94; } }
  { vec3 q=p-vec3(1.13,.138,.60); float s=cyl(q-vec3(0.,.58,0.),.235,.045,.010); s=min(s,cyl(q-vec3(0.,.045,0.),.255,.045,.010)); s=min(s,max(cannele(q.xz,.185,16.,.013),abs(q.y-.32)-.30)); r=mini(r,vec2(s,6.)); terminalPaiement(r,q-vec3(0.,.625,.03),.265,vec2(3280.,0.),vec2(480.,780.),vec2(3280.,1240.),vec2(520.,400.)); }
  { vec3 q=p-vec3(1.42,.138,1.00); float g=length(q-vec3(0.,.25,0.))-.42; if(g>.12) r=mini(r,vec2(g-.04,24.)); else { panier(r,q,.24); r=mini(r,vec2(bouteille(q-vec3(-.055,.024,-.035),.37),13.)); r=mini(r,vec2(boule(q-vec3(.098,.12,.052),.12),14.)); } }
  { float g=boite(p-vec3(3.26,.62,.86),vec3(.50,.62,.42)); if(g>.25) r=mini(r,vec2(g-.1,21.)); else { NOEUD=0.; vec3 o=vec3(3.24,.138,.80), b=vec3(.37,.215,.27); paquet(r,p,o,b,.10,.1); etiquette(r,p,o,b,.10,vec2(3280.,800.),vec2(.135,.090)); paquet(r,p,vec3(3.27,.578,.78),vec3(.28,.150,.22),-.16,.5); NOEUD=1.; paquet(r,p,vec3(3.23,.888,.79),vec3(.18,.115,.15),.24,.9); } }
  paquet(r,p,vec3(2.94,.068,1.36),vec3(.14,.090,.084),.04,.5);
  { vec3 q=p-vec3(3.86,1.52,.16); float g=boite(q-vec3(0.,.20,0.),vec3(.62,.34,.18)); if(g>.2) r=mini(r,vec2(g-.08,16.)); else { r=mini(r,vec2(pav(q,vec3(0.,-.022,0.),vec3(.60,.020,.155),.005),16.)); vec3 w=vec3(abs(q.x)-.42,q.yz); r=mini(r,vec2(tige(w,vec3(0.,-.04,.10),vec3(0.,-.20,-.15),.009),10.)); r=mini(r,vec2(boule(q-vec3(-.36,0.,0.),.23),14.)); r=mini(r,vec2(bouteille(q-vec3(-.02,0.,0.),.42),13.)); r=mini(r,vec2(pichet(q-vec3(.32,0.,0.),.30),14.)); } }
  r=mini(r,vec2(bouteille(p-vec3(4.04,.068,.52),1.05),13.));
  return r; }
` + avecAppareils(COULEURS) + PIERRES(MIELS, 'smoothstep(1.0,2.2,p.x)');

/* ---------- 2 et 3. L'immeuble du marchand, la nuit : l'étage, puis la rue ----------
   Deux images pour une seule façade, à la même échelle : la corniche de l'étage est le haut de la rue. À l'étage, trois fenêtres
   égales, une par profil : l'atelier, le comptoir, la réserve. En bas, la boutique allumée, sa porte, et le trottoir vivant. */
const FACADE = `
vec3 matiere2(vec3 p, inout vec3 n, float m, inout float brillant, inout float rug){ const vec3 NUITE=vec3(.128,.128,.262);
  if(m>5.5){ float g=bruit(p*46.); n=normalize(n+.035*(vec3(g,bruit(p*46.+9.),bruit(p*46.+21.))-.5)); brillant=.03; rug=.18; return marbre(p*1.4,1.2)*(p.z<-.05?vec3(.82,.70,.58):vec3(.50,.49,.66))*(.95+.08*g); }
  if(m>4.5) return marbre(p*.9,.5)*NUITE*1.7;
  if(m>2.5){ if(p.z<-.03) return marbre(p*.9,.4)*vec3(.88,.70,.54); float y=p.y/.36, g=floor(y), j=min(abs(fract(y+.5)-.5)*.36,abs(fract(p.x/.86+.5*mod(g,2.)+.5)-.5)*.86), h=h3(vec3(floor(p.x/.86+.5*mod(g,2.)+.5),g,3.)); float k=smoothstep(-.70,-1.05,p.x); n=normalize(n+k*.05*(vec3(bruit(p*30.),bruit(p*30.+5.),.5)-.5)); return marbre(p*.95+vec3(2.,1.,6.),.05)*NUITE*(1.-k*(.42*(1.-smoothstep(.003,.010,j))+.13*(h-.5))); }
  if(n.y>.6){ float j; vec3 k=dalles(p,vec2(.92,.62),1.6,j); brillant=.26*j; rug=.030; return k*NUITE*1.25; } return marbre(p*1.2,.5)*NUITE*1.9; }`;
const TEINTES = avecAppareils(COULEURS) + ' return matiere2(p,n,m,brillant,rug); }';
L.etage_marchand = TETE + nuit({ s: '-.52,.64,.57', e: '.30,.33,.58', g: '.040,.038,.105', d: '.050,.040,.100' }) + OBJETS + ECRANS + ATELIER + MARCHE + APPAREILS + `
const float PAS=1.13, X0=-3.72; float rang(float x){ return clamp(floor((x-X0)/PAS+.5),0.,2.); }
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ float h=rnd(); if(h<.40){ force=ECLAT*2.5; return SOLEIL; } if(h>.86&&p.x>-1.2){ vec3 l=vec3(3.62,.62,.62)+(vec3(rnd(),rnd(),rnd())-.5)*.06-p; float d=length(l); portee=d; force=vec3(1.,.56,.26)*VIF*1.6*FORCE*smoothstep(1.9,.4,d)/(d*d+.14); return l/d; }
  float i=rang(p.x); vec3 l=vec3(X0+i*PAS+(rnd()<.5?-.18:.18),1.98,-.24)+(vec3(rnd(),rnd(),rnd())-.5)*.10-p; float d=length(l); portee=d; force=vec3(1.,.62,.32)*1.55*FORCE/(d*d+.14); return l/d; }
vec2 scene(vec3 p){
  float i=rang(p.x); vec2 w=vec2(p.x-X0-i*PAS,p.y-1.66); float a=w.y<0.?max(abs(w.x)-.40,-w.y-.92):length(w)-.40; float creux=max(a,-p.z-.72); vec2 r=vec2(max(max(p.z,-p.y-.4),-creux),3.); r=rebord(p,r);
  { float s=max(abs(a-.060)-.052,abs(p.z)-.040)-.008; s=min(s,max(abs(a-.108)-.013,abs(p.z)-.062)-.007); s=min(s,boite(vec3(w.x,w.y+.965,p.z-.07),vec3(.53,.032,.145))-.009); s=min(s,boite(vec3(w.x,w.y-.505,p.z-.035),vec3(.060,.085,.055))-.010); s=min(s,boite(vec3(p.x+3.2,p.y-.275,p.z),vec3(2.35,.030,.075))-.008); s=min(s,boite(vec3(p.x+3.2,p.y-.12,p.z),vec3(2.32,.12,.045))-.008); r=mini(r,vec2(s,6.)); }
  { float t=max(a,abs(p.z+.05)-.015); float o=max(t,min(abs(w.x),abs(w.y))-.009); o=min(o,max(abs(a+.012)-.014,abs(p.z+.05)-.022)); r=mini(r,vec2(o*.95,10.)); }
  { vec3 q=vec3(w.x,p.y-.74,p.z+.36); float g=boite(q-vec3(0.,.40,0.),vec3(.40,.48,.24)); if(g>.12) r=mini(r,vec2(g-.05,16.)); else { r=mini(r,vec2(pav(q,vec3(0.,-.02,0.),vec3(.42,.020,.24),.004),16.));
    if(i<.5){ r=mini(r,vec2(bouteille(q-vec3(-.20,0.,0.),.60),13.)); r=mini(r,vec2(boule(q-vec3(.135,0.,.05),.27),14.)); r=mini(r,vec2(coupelle(q-vec3(.135,.268,.05),.08),13.)); }
    else if(i<1.5){ terminalPaiement(r,q-vec3(-.265,0.,.06),.170,vec2(2680.,0.),vec2(480.,780.),vec2(3280.,440.),vec2(520.,400.)); sac(r,q-vec3(.13,0.,.0),vec3(.145,.19,.075),.5); }
    else { NOEUD=0.; paquet(r,q,vec3(-.12,0.,-.02),vec3(.19,.125,.15),.10,.1); paquet(r,q,vec3(-.11,.265,-.02),vec3(.155,.095,.13),-.12,.5); NOEUD=1.; paquet(r,q,vec3(-.12,.465,-.02),vec3(.105,.070,.09),.20,.9); paquet(r,q,vec3(.20,0.,.03),vec3(.105,.20,.10),-.15,.9); } } }
  { vec3 q=vec3(w.x,p.y,p.z-.30); float g=boite(q-vec3(0.,.12,0.),vec3(.42,.13,.13)); if(g>.12) r=mini(r,vec2(g-.05,14.)); else { float d=pav(q,vec3(0.,.115,0.),vec3(.40,.115,.105),.010); d=max(d,-boite(q-vec3(0.,.22,0.),vec3(.375,.05,.080))); r=mini(r,vec2(d,14.)); r=mini(r,vec2(boite(q-vec3(0.,.175,0.),vec3(.376,.02,.082)),17.4)); } } // les jardinières
  if(p.x>-.9){ // sur la corniche, sous le texte : ce qui attend de descendre
    caisse(r,p-vec3(2.42,0.,.34),vec3(.30,.15,.19)); { NOEUD=1.; paquet(r,p,vec3(2.30,.03,.34),vec3(.14,.18,.13),.12,.9); r=mini(r,vec2(bouteille(p-vec3(2.58,.03,.34),.42),13.)); } NOEUD=0.; vec3 o=vec3(3.13,0.,.34), b=vec3(.25,.155,.18); paquet(r,p,o,b,-.10,.1); etiquette(r,p,o,b,-.10,vec2(3280.,0.),vec2(.095,.063)); NOEUD=1.; paquet(r,p,vec3(3.14,.322,.34),vec3(.15,.09,.12),.20,.5); lanterne(r,p-vec3(3.62,0.,.42),.50); bac(r,p-vec3(4.10,0.,.32),.30); }
  return r; }
` + FACADE + TEINTES;
L.rue = TETE + nuit({ s: '-.52,.64,.57', e: '.30,.33,.58', g: '.040,.038,.105', d: '.050,.040,.100' }) + OBJETS + ECRANS + ATELIER + MARCHE + APPAREILS + `
const float XB=-3.02, XP=-1.50; // la vitrine, la porte
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ float h=rnd(); if(h<.38){ force=ECLAT*2.5; return SOLEIL; } if(h>.72){ vec3 l=(p.x>.9?vec3(3.12,.72,.92):vec3(XP,1.30,.05))+(vec3(rnd(),rnd(),rnd())-.5)*.06-p; float d=length(l); portee=d; force=vec3(1.,.56,.26)*(p.x>.9?1.9*VIF:1.1)*FORCE/(d*d+.16)*(p.x>.9?smoothstep(2.6,.6,d):1.); return l/d; }
  vec3 l=vec3(XB+(rnd()<.5?-.50:.50),1.66,-.20)+(vec3(rnd(),rnd(),rnd())-.5)*.12-p; float d=length(l); portee=d; force=vec3(1.,.62,.32)*2.5*FORCE/(d*d+.16); return l/d; }
vec2 scene(vec3 p){
  vec2 v=abs(p.xy-vec2(XB,1.13))-vec2(.98,.61), w=abs(p.xy-vec2(XP,.92))-vec2(.33,.86); float b=max(v.x,v.y), h=max(w.x,w.y); float creux=max(min(b,h),-p.z-.80); vec2 r=vec2(max(max(p.z,-p.y-.4),-creux),3.); r=rebord(p,r);
  { float s=max(abs(b-.062)-.054,abs(p.z)-.040)-.008; s=min(s,max(abs(b-.112)-.013,abs(p.z)-.062)-.007); s=min(s,max(max(abs(h-.055)-.048,abs(p.z)-.040),.06-p.y)-.008); s=min(s,boite(vec3(p.x-XB,p.y-.475,p.z-.07),vec3(1.10,.036,.15))-.010); s=min(s,boite(vec3(p.x-XB,p.y-.22,p.z),vec3(1.05,.17,.045))-.010); s=min(s,pav(p,vec3(XP,.032,.16),vec3(.50,.034,.24),.008));
    s=min(s,boite(vec3(p.x+2.60,p.y-2.44,p.z),vec3(1.72,.036,.15))-.010); s=min(s,boite(vec3(p.x+2.60,p.y-2.365,p.z),vec3(1.66,.024,.10))-.008); r=mini(r,vec2(s,6.)); }
  { float t=max(b,abs(p.z+.05)-.016); float x=min(abs(abs(p.x-XB)-.34),abs(p.y-1.46)); float o=max(t,x-.010); o=min(o,max(abs(b+.014)-.016,abs(p.z+.05)-.024)); r=mini(r,vec2(o*.95,10.)); } // la vitrine et ses petits bois
  { vec3 q=p-vec3(XP,.92,-.09); float d=max(boite(q,vec3(.33,.86,.024)),-boite(q-vec3(0.,.22,.0),vec3(.225,.50,.05))); d=max(d,-boite(q-vec3(0.,-.58,.03),vec3(.225,.17,.014))); r=mini(r,vec2(d,19.)); lampe(r,boite(q-vec3(0.,.22,-.012),vec3(.23,.505,.004)),vec3(1.75,1.06,.52)*(.6+.5*smoothstep(-.3,.5,q.y))); float o=tige(q,vec3(-.262,-.10,.052),vec3(-.262,.14,.052),.013); o=min(o,max(min(abs(q.x),abs(q.y-.36))-.008,boite(q-vec3(0.,.22,0.),vec3(.226,.50,.012)))); r=mini(r,vec2(o,10.)); vec3 k=q-vec3(.0,.06,.030); feuille(r,boite(k,vec3(.125,.055,.004)),vec2(3540.,1700.),vec2(500.,220.),vec2(k.x/.25+.5,.5-k.y/.11)); } // la porte
  { vec3 q=p-vec3(-2.36,2.135,.045); feuille(r,pav(q,vec3(0.),vec3(.62,.105,.022),.006),vec2(1640.,1440.),vec2(1200.,240.),vec2(q.x/1.20+.5,.5-q.y/.215)); r=mini(r,vec2(max(pav(q,vec3(0.,0.,-.004),vec3(.645,.130,.018),.006),-boite(q,vec3(.60,.09,.1))),10.)); }
  auvent(r,p-vec3(XB,1.975,.06),1.12,.46,.225,.14);
  { vec3 q=p-vec3(XB,.545,-.36); float g=boite(q-vec3(0.,.42,0.),vec3(.95,.46,.28)); if(g>.15) r=mini(r,vec2(g-.06,16.)); else { r=mini(r,vec2(pav(q,vec3(0.,-.02,0.),vec3(.97,.022,.28),.004),16.)); // dans la vitrine
    r=mini(r,vec2(bouteille(q-vec3(-.77,0.,-.02),.64),13.)); r=mini(r,vec2(boule(q-vec3(-.42,0.,.06),.29),14.)); if(abs(q.x)<.50){ NOEUD=0.; paquet(r,q,vec3(-.02,0.,-.02),vec3(.22,.13,.16),.12,.1); NOEUD=1.; paquet(r,q,vec3(-.03,.275,-.02),vec3(.145,.105,.12),-.20,.9); } sac(r,q-vec3(.44,0.,.04),vec3(.13,.19,.07),.5); r=mini(r,vec2(pichet(q-vec3(.76,0.,0.),.42),13.)); } }
  { vec3 q=p-vec3(-.46,0.,.72); float g=boite(q-vec3(0.,.36,-.08),vec3(.30,.38,.30)); if(g>.15) r=mini(r,vec2(g-.06,16.)); else { for(int i=0;i<2;i++){ vec3 k=vec3(q.x,q.y-.36,i==0?q.z-.105:-q.z-.02); if(i==1) k.yz=tourne(-.32)*k.yz; r=mini(r,vec2(max(boite(k,vec3(.250,.36,.013)),-boite(k-vec3(0.,.015,.0),vec3(.215,.310,.05)))-.003,16.)); feuille(r,boite(k-vec3(0.,.015,.002),vec3(.218,.312,.005)),vec2(3280.,850.),vec2(600.,840.),vec2((i==0?k.x:-k.x)/.436+.5,.5-(k.y-.015)/.624)); } } } // l'ardoise : ouvert, toujours
  { vec3 q=p-vec3(1.72,0.,.62); float g=boite(q-vec3(-.10,.60,0.),vec3(1.25,.64,.48)); if(g>.2) r=mini(r,vec2(g-.08,19.)); else { // la charrette de livraison
    vec3 k=q-vec3(0.,.44,0.); r=mini(r,vec2(max(pav(k,vec3(0.,.03,0.),vec3(.82,.105,.33),.012),-boite(k-vec3(0.,.10,0.),vec3(.795,.10,.305))),19.)); float o=pav(k,vec3(0.,.142,.33),vec3(.835,.012,.018),.004); o=min(o,pav(k,vec3(0.,.142,-.33),vec3(.835,.012,.018),.004)); o=min(o,pav(vec3(abs(k.x),k.yz),vec3(.82,.142,0.),vec3(.018,.012,.345),.004));
    vec3 u=vec3(abs(q.x)-.52,q.y-.225,abs(q.z)-.355); float l=length(u.xy); float e=length(vec2(l-.205,u.z))-.020; o=min(o,max(l-.040,abs(u.z)-.035)-.004); float an=atan(u.y,u.x), s=(fract(an/6.2831853*8.)-.5)*6.2831853/8.*l; o=min(o,max(length(vec2(s,u.z))-.009,l-.20)*.9); o=min(o,tige(vec3(abs(q.x)-.52,q.yz),vec3(0.,.225,-.35),vec3(0.,.225,.35),.016)); o=min(o,tige(q,vec3(-.82,.46,-.22),vec3(-1.20,.92,-.22),.014)); o=min(o,tige(q,vec3(-.82,.46,.22),vec3(-1.20,.92,.22),.014)); r=mini(r,vec2(o,10.)); r=mini(r,vec2(e,8.)); r=mini(r,vec2(tige(q,vec3(-1.20,.92,-.25),vec3(-1.20,.92,.25),.022),16.));
    vec3 c=k-vec3(.0,.02,.334); feuille(r,boite(c,vec3(.185,.080,.004)),vec2(1640.,1700.),vec2(630.,330.),vec2(c.x/.37+.5,.5-c.y/.16)); NOEUD=0.; paquet(r,q,vec3(.03,.44,-.02),vec3(.24,.125,.21),-.06,.9); NOEUD=1.; paquet(r,q,vec3(-.51,.44,.0),vec3(.24,.165,.22),.06,.1); paquet(r,q,vec3(.04,.704,-.02),vec3(.145,.080,.12),.20,.5); paquet(r,q,vec3(.55,.44,.02),vec3(.18,.185,.18),.12,.1); } }
  if(p.x>2.6){ lanterne(r,p-vec3(3.12,0.,.86),.62); bac(r,p-vec3(3.66,0.,.42),.42); paquet(r,p,vec3(3.44,0.,1.02),vec3(.15,.10,.12),-.25,.1); }
  return r; }
` + FACADE + TEINTES;

/* ---------- 4. La balance ----------
   Midi, abricot. Le colis pèse plus lourd que les poids. Au sol, tout autour : des colis, un panier, un sac, une caisse, une plante. */
L.balance = TETE + jour({ s: '-.54,.52,.66', e: '2.02,1.52,1.10', g: '1.14,.95,.86', d: '.72,.72,.90', base: '.115', cote: '.95', large: '.014' }) + OBJETS + ECRANS + ATELIER + MARCHE + `
const vec3 BAL=vec3(2.34,.30,.66); const float K=1.70;
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ vec2 q=p.xy-SOLEIL.xy/SOLEIL.z*p.z; force*=.46+.66*fenetre(q-vec2(2.55,1.35),1.95,3.2,0.); return SOLEIL; }
#define MONTE (.55*(sin(.075+uGeste.x)-sin(.075))) // ce que gagne un bout du fléau
float fleau(vec3 q){ float o=cyl(q-vec3(0.,.026,0.),.23,.026,.010); o=min(o,cyl(q-vec3(0.,.075,0.),.15,.024,.010)); o=min(o,cyl(q-vec3(0.,.54,0.),.022,.46,.004)); o=min(o,length(vec3(length(q.xz)-.012,q.y-.34,0.))-.034); o=min(o,tore(q-vec3(0.,.70,0.),.024,.014)); o=min(o,length(q-vec3(0.,1.030,0.))-.042);
  vec3 b=q-vec3(0.,.97,0.); b.xy=tourne(.075+uGeste.x)*b.xy; o=min(o,boite(b,vec3(.55,.016-.010*min(abs(b.x)/.55,1.),.010))-.005); float s=q.x<0.?-1.:1.; vec3 k=q-vec3(s*.55,.97+s*(.041+MONTE),0.); o=min(o,length(k)-.018); o=min(o,cyl(k-vec3(0.,-.571,0.),.168,.006,.003)); o=min(o,length(vec2(length(k.xz)-.168,k.y+.568))-.0095); for(int i=0;i<3;i++){ float a=2.0944*float(i)+.5; o=min(o,tige(k,vec3(0.),vec3(.150*cos(a),-.565,.150*sin(a)),.0045)); } return o; }
vec2 scene(vec3 p){ ${NU}
  { float s=pav(p,vec3(2.40,.040,.72),vec3(1.95,.040,.68),.010); vec3 q=p-vec3(BAL.x,0.,BAL.z); s=min(s,cyl(q-vec3(0.,.120,0.),.60,.042,.010)); s=min(s,cyl(q-vec3(0.,.230,0.),.50,.072,.012)); r=mini(r,vec2(s,6.)); }
  { vec3 q=p-BAL; float g=boite(q-vec3(0.,.92,0.),vec3(1.42,.96,.48)); if(g>.25) r=mini(r,vec2(g-.08,10.)); else { r=mini(r,vec2(fleau(q/K)*K*.92,10.)); vec3 c=q-vec3(-.55*K,(.97-.041-MONTE-.564)*K,0.); NOEUD=1.; paquet(r,c,vec3(0.),vec3(.150,.125,.125),.3,.1);
    vec3 w=q-vec3(.55*K,(.97+.041+MONTE-.564)*K,0.); float d=cyl(w-vec3(-.08,.08,.02),.070,.080,.012); d=min(d,length(w-vec3(-.08,.178,.02))-.026); d=min(d,cyl(w-vec3(.08,.052,.05),.050,.052,.010)); d=min(d,length(w-vec3(.08,.120,.05))-.020); d=min(d,cyl(w-vec3(.05,.033,-.08),.037,.033,.008)); r=mini(r,vec2(d,10.)); } }
  if(p.y<1.4){ // au sol, à gauche de la balance
    { float g=boite(p-vec3(1.12,.38,.96),vec3(.66,.42,.46)); if(g>.2) r=mini(r,vec2(g-.08,21.)); else { NOEUD=0.; vec3 o=vec3(1.00,.08,.74), b=vec3(.30,.20,.22); paquet(r,p,o,b,.12,.1); etiquette(r,p,o,b,.12,vec2(940.,600.),vec2(.115,.077)); NOEUD=1.; paquet(r,p,vec3(1.02,.492,.72),vec3(.19,.115,.15),-.18,.5); sac(r,p-vec3(1.50,.08,.98),vec3(.150,.200,.080),.5); paquet(r,p,vec3(1.10,.08,1.22),vec3(.13,.085,.10),-.30,.9); } }
    { float g=boite(p-vec3(3.52,.42,.92),vec3(.95,.46,.46)); if(g>.2) r=mini(r,vec2(g-.08,16.)); else { vec3 q=p-vec3(3.22,.08,1.12); caisse(r,q,vec3(.31,.15,.20)); r=mini(r,vec2(bouteille(q-vec3(-.155,.03,0.),.50),13.)); r=mini(r,vec2(boule(q-vec3(.135,.05,.0),.26),14.)); panier(r,p-vec3(3.80,.08,1.10),.20); r=mini(r,vec2(boule(p-vec3(3.79,.110,1.10),.19),13.)); r=mini(r,vec2(coupelle(p-vec3(4.10,.08,1.20),.060),14.)); NOEUD=0.; paquet(r,p,vec3(3.74,.08,.52),vec3(.22,.24,.20),-.10,.1); NOEUD=1.; paquet(r,p,vec3(3.72,.572,.51),vec3(.16,.12,.14),.20,.9); } } }
  r=mini(r,vec2(boule(p-vec3(1.88,.08,1.24),.17),14.)); r=mini(r,vec2(coupelle(p-vec3(2.80,.08,1.29),.075),13.));
  return r; }
` + COULEURS + PIERRES('1.06,.94,.855', 'smoothstep(.9,2.2,p.x)');

/* ---------- 5. Les six fonctions ----------
   La nuit, trois établis sous trois colonnes. Catalogue et transporteurs : l'étagère et la camionnette. Paiement et codes promo : le
   terminal, le sac et son étiquette. Stocks et suivi : les caisses et l'écran des ventes. */
L.fonctions = TETE + nuit({ s: '-.64,.58,.50', e: '.30,.31,.56', g: '.040,.035,.100', d: '.046,.034,.092' }) + OBJETS + ECRANS + ATELIER + MARCHE + APPAREILS + `
const vec3 A=vec3(-2.44,.10,.62), B=vec3(.06,.10,.62), C=vec3(2.56,.10,.62);
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ if(rnd()<.35){ force=ECLAT*2.8*(p.z<.03?.30:1.); return SOLEIL; }
  float i=p.x<-1.19?0.:p.x<1.31?1.:2.; vec3 o=i<.5?A:i<1.5?B:C; vec3 l=o+vec3(-.42,1.55,.86)+(vec3(rnd(),rnd(),rnd())-.5)*.10-p; float d=length(l); portee=d; float x=abs(p.x-o.x);
  force=vec3(1.,.68,.42)*1.54*2.35*FORCE*smoothstep(1.24,.60,x)/(d*d+.30)*(p.z<.03?.42*smoothstep(1.35,.65,p.y):1.); return l/d; }
vec2 scene(vec3 p){ seule=0; ${FOND}
  float sol=r.x; { float s=1e3; if(BLOCS(0)) s=pav(p,A-vec3(0.,.05,0.),vec3(1.06,.05,.52),.010); if(BLOCS(1)) s=min(s,pav(p,B-vec3(0.,.05,0.),vec3(1.06,.05,.52),.010)); if(BLOCS(2)) s=min(s,pav(p,C-vec3(0.,.05,0.),vec3(1.06,.05,.52),.010)); r=mini(r,vec2(s,6.)); }
  if(BLOCS(0)) { vec3 q=p-A; float g=boite(q-vec3(0.,.46,0.),vec3(1.04,.50,.50)); if(g>.15) r=mini(r,vec2(g-.06,16.)); else {
    vec3 v=q-vec3(-.52,.0,-.16); float e0=boite(v-vec3(0.,.43,0.),vec3(.43,.45,.18)); if(e0>.08) r=mini(r,vec2(e0-.03,16.)); else { float s=boite(vec3(abs(v.x)-.405,v.y-.42,v.z),vec3(.016,.42,.165)); float y=clamp(floor((v.y-.02)/.40+.5),0.,2.); s=min(s,boite(vec3(v.x,v.y-.02-y*.40,v.z),vec3(.40,.016,.165))); s=min(s,boite(v-vec3(0.,.42,-.155),vec3(.40,.42,.008))); r=mini(r,vec2(s-.004,16.)); // l'étagère du catalogue
      float b=v.y>.42?1.:0.; vec3 k=v-vec3(0.,.040+b*.40,.02); if(b<.5){ r=mini(r,vec2(boule(k-vec3(-.24,0.,0.),.25),14.)); r=mini(r,vec2(pichet(k-vec3(.0,0.,0.),.29),13.)); r=mini(r,vec2(boule(k-vec3(.25,0.,0.),.21),13.)); } else { r=mini(r,vec2(bouteille(k-vec3(-.27,0.,0.),.33),13.)); r=mini(r,vec2(coupelle(k-vec3(-.04,0.,0.),.105),14.)); r=mini(r,vec2(coupelle(k-vec3(-.04,.045,0.),.105),13.)); r=mini(r,vec2(bouteille(k-vec3(.22,0.,0.),.31),14.)); } }
    vec3 u=q-vec3(.50,0.,.14); u.xz=tourne(.16)*u.xz; { float c=dalle(u-vec3(-.10,.310,0.),vec2(.335,.205),.180,.030)-.004; teinte(r,c,20.,0.); float t=dalle(u-vec3(.315,.225,0.),vec2(.130,.120),.172,.030); vec3 k=u-vec3(.29,.365,0.); k.xy=tourne(.0)*k.xy; float f=max(boite(k,vec3(.105,.075,.165)),dot(k.xy-vec2(.105,-.06),normalize(vec2(1.,.72))))-.006; r=mini(r,vec2(min(t,f),19.)); // la camionnette
      vec3 w=vec3(abs(u.x-.045)-.250,u.y-.092,abs(u.z)-.150); r=mini(r,vec2(max(length(w.xy)-.092,abs(w.z)-.034)-.004,8.)); r=mini(r,vec2(max(length(w.xy)-.046,abs(w.z)-.043)-.003,10.)); r=mini(r,vec2(boite(u-vec3(.285,.372,.0),vec3(.062,.040,.1735))-.002,12.)); lampe(r,length(u-vec3(.446,.205,.105))-.022,vec3(3.,1.9,.9)); vec3 e=u-vec3(-.10,.325,.1855); feuille(r,boite(e,vec3(.225,.045,.003)),vec2(1640.,1440.),vec2(1200.,240.),vec2(e.x/.45+.5,.5-e.y/.09)); } } }
  if(BLOCS(1)) { vec3 q=p-B; float g=boite(q-vec3(0.,.44,0.),vec3(1.02,.48,.50)); if(g>.15) r=mini(r,vec2(g-.06,6.)); else { float s=pav(q,vec3(-.46,.075,0.),vec3(.30,.075,.27),.010); s=min(s,cyl(q-vec3(-.46,.225,.02),.165,.075,.010)); r=mini(r,vec2(s,6.)); vec3 v=q-vec3(-.46,.30,.02); terminalPaiement(r,v,.165,vec2(2680.,0.),vec2(480.,780.),vec2(3280.,440.),vec2(520.,400.)); // le terminal
    { vec3 k=q-vec3(-.05,.012,.30); k.xz=tourne(.30)*k.xz; r=mini(r,vec2(dalle(k.xzy,vec2(.125,.080),.005,.012),19.)); r=mini(r,vec2(boite(k-vec3(-.060,.007,-.02),vec3(.020,.002,.016)),10.)); } // la carte
    sac(r,q-vec3(.34,0.,-.04),vec3(.215,.275,.115),.5); { vec3 k=q-vec3(.27,.26,.105); float d=max(boite(k,vec3(.120,.088,.004)),-(length(k.xy-vec2(-.098,.066))-.009)); feuille(r,d,vec2(3060.,1700.),vec2(450.,330.),vec2(k.x/.24+.5,.5-k.y/.176)); r=mini(r,vec2(tige(k,vec3(-.098,.066,.004),vec3(-.03,.30,-.02),.0035),22.)); } paquet(r,q,vec3(.76,0.,.12),vec3(.155,.115,.13),-.22,.9); } }
  if(BLOCS(2)) { vec3 q=p-C; float g=boite(q-vec3(0.,.46,0.),vec3(1.04,.52,.50)); if(g>.15) r=mini(r,vec2(g-.06,16.)); else {
    { vec3 k=q-vec3(-.60,0.,-.04); float e0=boite(k-vec3(0.,.42,0.),vec3(.33,.44,.23)); if(e0>.08) r=mini(r,vec2(e0-.03,16.)); else { caisse(r,k,vec3(.31,.135,.21)); NOEUD=0.; paquet(r,k,vec3(-.13,.03,0.),vec3(.13,.158,.14),.03,.1); paquet(r,k,vec3(.14,.03,0.),vec3(.12,.158,.14),-.03,.5); k.y-=.354; caisse(r,k-vec3(.02,.0,0.),vec3(.28,.115,.19)); r=mini(r,vec2(bouteille(k-vec3(-.125,.03,0.),.42),13.)); r=mini(r,vec2(boule(k-vec3(.145,.03,0.),.23),14.)); NOEUD=1.; } } // les stocks
    { moniteur(r,q-vec3(.40,0.,-.06),1.06,vec2(0.),vec2(1600.,1000.)); r=mini(r,vec2(coupelle(q-vec3(.80,0.,.32),.085),14.)); } } }
  if(r.x<sol) seule=max(seule,1); return r; }
` + avecAppareils(COULEURS).replace('if(m>22.5)', 'if(m>19.5&&m<20.4){ brillant=.05; rug=.16; return vec3(.86,.81,.76); } if(m>11.5&&m<12.4){ brillant=.10; rug=.10; return vec3(.09,.11,.20); } if(m>22.5)') + PIERRES();

/* ---------- 6. Le prix : la barque est chargée ----------
   Le jour. Un bassin au bord du quai ; à droite, la barque et ses colis, prête à partir ; sur le quai, d'autres colis, une lanterne. */
L.barque = TETE + jour({ s: '-.62,.48,.62', e: '2.02,1.54,1.14', g: '1.10,.94,.86', d: '.70,.80,1.06', base: '.115', cote: '.95', large: '.014' }) + OBJETS + ECRANS + ATELIER + MARCHE + `
const float HQ=.40, ZQ=.42, XQ=.86; // le quai : sa hauteur, son bord, et où commence le bassin
vec3 soleil(vec3 p, vec3 n, inout vec3 force){
#ifdef FEU
  if(rnd()<.35){ vec3 l=vec3(3.76+uGeste.x*.3,1.58,.20)+(vec3(rnd(),rnd(),rnd())-.5)*.05-p; float d=length(l); portee=d; force=vec3(1.,.52,.22)*.10*VIF*FORCE/(d*d+.05)/.35; return l/d; } force/=.65;
#endif
  vec2 q=p.xy-SOLEIL.xy/SOLEIL.z*p.z; force*=.46+.66*fenetre(q-vec2(2.60,1.45),1.95,3.4,0.); return SOLEIL; }
vec2 scene(vec3 p){
  ${NU} // le mur et le sol sont nus à gauche : le bassin de pierre et son quai commencent là où le texte finit
  { float s=pav(p,vec3(XQ+8.,HQ*.5-.02,ZQ*.5),vec3(8.,HQ*.5-.02,ZQ*.5),.008); s=min(s,pav(p,vec3(XQ+8.,HQ-.035,ZQ*.5),vec3(8.03,.035,ZQ*.5+.03),.010)); r=mini(r,vec2(s,6.)); }
  { float s=pav(p,vec3(XQ+8.,.10,1.37),vec3(8.,.10,.055),.008); s=min(s,pav(p,vec3(XQ+.055,.10,.90),vec3(.055,.10,.52),.008)); s=min(s,pav(p,vec3(XQ+8.,.205,1.37),vec3(8.02,.022,.080),.008)); s=min(s,pav(p,vec3(XQ+.055,.205,.92),vec3(.080,.022,.53),.008)); r=mini(r,vec2(s,6.)); r=mini(r,vec2(pav(p,vec3(XQ+8.,.075,.90),vec3(7.95,.075,.47),.001),25.)); }
  { vec3 q=p-vec3(2.52,.150,.91); q.xz=tourne(-.06)*q.xz; float g=boite(q-vec3(0.,.25,0.),vec3(1.62,.60,.50)); if(g>.30) r=mini(r,vec2(g-.08,26.)); else {
    float k=clamp(q.x/1.55,-1.,1.), plat=.30+.24*k*k, v=clamp((plat-q.y)/(plat+.16),0.,1.), lg=1.55-.36*v; k=clamp(q.x/lg,-1.,1.); float w=.44*(1.-pow(abs(k),2.3))*sqrt(1.-.70*v*v);
    float d=max(abs(q.z)-w-.012,abs(q.x)-lg), c=max(abs(q.z)-w+.036,.09-q.y); float h=max(max(d,-c),q.y-plat); r=mini(r,vec2(h*.62,26.)); h=max(max(abs(abs(q.z)-w+.006)-.030,abs(q.x)-1.56),abs(q.y-plat)-.018); r=mini(r,vec2(h*.62,16.)); h=max(max(abs(abs(q.z)-w-.008)-.012,abs(q.x)-1.50),abs(q.y-plat+.085)-.026); r=mini(r,vec2(h*.62,19.)); r=mini(r,vec2(boite(q-vec3(.98,.33,0.),vec3(.11,.013,.24)),16.)); r=mini(r,vec2(tige(q,vec3(1.22,.40,.30),vec3(-.10,.46,.42),.015),16.));
    float e=boite(q-vec3(-.15,.52,-.02),vec3(.98,.56,.34)); if(e<.15){ NOEUD=0.; vec3 o=vec3(-.66,.10,-.02), b=vec3(.24,.215,.165); paquet(r,q,o,b,.05,.1); etiquette(r,q,o,b,.05,vec2(940.,600.),vec2(.10,.067)); paquet(r,q,vec3(-.08,.10,-.03),vec3(.28,.17,.22),-.06,.9); NOEUD=1.; paquet(r,q,vec3(-.66,.542,-.02),vec3(.175,.115,.135),-.18,.5); paquet(r,q,vec3(-.10,.452,-.03),vec3(.175,.175,.15),.16,.1); paquet(r,q,vec3(.48,.10,.0),vec3(.19,.24,.17),.20,.5); } else r=mini(r,vec2(e-.02,21.)); } }
  { vec3 q=p-vec3(1.10,HQ,.24); float b=cyl(q-vec3(0.,.10,0.),.062,.10,.015); b=min(b,cyl(q-vec3(0.,.215,0.),.092,.026,.014)); r=mini(r,vec2(b,10.)); float u=clamp((p.z-.26)/.52,0.,1.); vec3 c=vec3(1.13+.02*u,HQ+.12+.03*u-.16*u*(1.-u),.26+.56*u); r=mini(r,vec2((length(p-c)-.011)*.75,24.)); } // la bitte et l'amarre
  { float g=boite(p-vec3(2.935,HQ+.40,.20),vec3(1.515,.46,.20)); if(g>.2) r=mini(r,vec2(g-.08,21.)); else { NOEUD=0.; paquet(r,p,vec3(3.42,HQ,.20),vec3(.27,.20,.15),.0,.1); NOEUD=1.; paquet(r,p,vec3(3.40,HQ+.412,.20),vec3(.18,.12,.13),.12,.9); r=mini(r,vec2(bouteille(p-vec3(1.64,HQ,.21),.74),13.)); r=mini(r,vec2(boule(p-vec3(2.05,HQ,.21),.32),14.)); } }
  { vec3 q=p-vec3(4.02,HQ,.20); r=mini(r,vec2(cyl(q-vec3(0.,.03,0.),.10,.03,.008),10.)); r=mini(r,vec2(cyl(q-vec3(0.,.72,0.),.018,.70,.004),10.)); r=mini(r,vec2(tige(q,vec3(0.,1.40,0.),vec3(-.26,1.46,0.),.012),10.)); lanterne(r,q-vec3(-.26,1.03,0.),.42); }
  return r; }
` + COULEURS.replace('if(m>24.5)', 'if(m>25.5){ brillant=.05; rug=.12; return vec3(.86,.80,.73)*(.94+.1*bruit(p*vec3(4.,40.,40.))); } if(m>24.5)') + PIERRES('1.045,.975,.915', 'smoothstep(1.0,2.2,p.x)').replace('2.,j);', '2.,j); if(p.x<.8){ j=1.; k=marbre(p*.8+vec3(3.,7.,2.),.12)*.95; }'); // un sol uni sous la liste du prix

/* ---------- 7. Le guichet ----------
   La nuit. Le comptoir du marchand : l'écran où il gère ses produits, le terminal, la lampe, un colis à fermer. Le mur de droite est nu. */
L.guichet = TETE + nuit({ s: '-.56,.62,.55', e: '.30,.31,.56', g: '.040,.035,.100', d: '.046,.034,.092' }) + OBJETS + ECRANS + ATELIER + MARCHE + APPAREILS + `
const vec3 G=vec3(-2.28,0.,.50); const float HC=.86;
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ float h=rnd(); if(h<.34){ force=ECLAT*2.7*(p.z<.03?.34:1.); return SOLEIL; } if(h<.62&&p.x<.2){ vec3 l=vec3(-3.50,HC+.47,.62)+(vec3(rnd(),rnd(),rnd())-.5)*vec3(.30,.03,.05)-p; float d=length(l); portee=d; force=vec3(1.,.62,.32)*VIF*1.5*FORCE/(d*d+.14)*smoothstep(-.10,-.24,p.y-HC-.62+.30*step(.62,p.z)); return l/d; }
  vec3 l=G+vec3(.55,2.62,1.25)+(vec3(rnd(),rnd(),rnd())-.5)*.12-p; float d=length(l); portee=d; force=vec3(1.,.72,.48)*8.2*FORCE*smoothstep(2.55,1.05,abs(p.x-G.x))/(d*d+.4)*(p.z<.03?.36*smoothstep(2.35,1.2,p.y):1.); return l/d; }
vec2 scene(vec3 p){ ${NU}
  vec3 q=p-G; float g=boite(q-vec3(0.,.80,0.),vec3(1.92,.96,.52)); if(g>.25) r=mini(r,vec2(g-.1,6.)); else {
  { float s=pav(q,vec3(0.,.43,-.03),vec3(1.72,.41,.34),.010); vec3 v=vec3(abs(abs(q.x)-.86)-.42,q.y-.44,q.z-.33); s=max(s,-boite(v,vec3(.355,.27,.055))); s=min(s,boite(v-vec3(0.,0.,-.035),vec3(.27,.185,.012))-.008); s=min(s,pav(q,vec3(0.,.055,-.02),vec3(1.77,.055,.38),.010)); s=min(s,pav(q,vec3(0.,HC-.022,0.),vec3(1.82,.024,.42),.008)); r=mini(r,vec2(s,6.)); }
  vec3 t=q-vec3(0.,HC+.004,0.); if(t.y>-.15){
  moniteurH(r,t-vec3(-.18,0.,-.10),1.12,.075,vec2(0.,1024.),vec2(1600.,1000.));
  { vec3 v=t-vec3(-1.22,0.,.02); float o=cyl(v-vec3(0.,.016,0.),.12,.016,.005); o=min(o,tige(v,vec3(0.,.02,0.),vec3(0.,.54,0.),.012)); o=min(o,length(v-vec3(0.,.548,0.))-.020); r=mini(r,vec2(o,10.)); vec3 w=v-vec3(.0,.470,.05); float d=max(max(abs(length(w.yz)-.100)-.006,-w.y-.012),abs(w.x)-.245); d=min(d,max(max(length(w.yz)-.105,-w.y-.012),abs(abs(w.x)-.245)-.005)); r=mini(r,vec2(d,19.)); lampe(r,max(length(w.yz-vec2(-.012,.012))-.032,abs(w.x)-.20),vec3(3.6,2.3,1.15)*VIF); }
  { vec3 v=t-vec3(.72,0.,.10); terminalPaiement(r,v,.150,vec2(2680.,0.),vec2(480.,780.),vec2(3280.,440.),vec2(520.,400.)); } NOEUD=1.; paquet(r,t,vec3(1.30,0.,-.02),vec3(.24,.17,.19),-.12,.1); etiquette(r,t,vec3(1.30,0.,-.02),vec3(.24,.17,.19),-.12,vec2(3280.,0.),vec2(.092,.062)); livre(r,t-vec3(-1.02,.030,.24),vec3(.16,.028,.11),1.); r=mini(r,vec2(tige(t,vec3(-1.10,.070,.26),vec3(-.90,.070,.20),.010),10.)); } }
  { vec3 q2=p-vec3(-2.30,1.86,.15); float e=boite(q2-vec3(0.,.17,0.),vec3(1.40,.28,.17)); if(e>.2) r=mini(r,vec2(e-.08,16.)); else { r=mini(r,vec2(pav(q2,vec3(0.,-.022,0.),vec3(1.38,.020,.15),.005),16.)); vec3 w=vec3(abs(q2.x)-1.02,q2.yz); r=mini(r,vec2(tige(w,vec3(0.,-.04,.10),vec3(0.,-.20,-.15),.009),10.)); // l'étagère du mur
    r=mini(r,vec2(bouteille(q2-vec3(-1.16,0.,0.),.40),13.)); r=mini(r,vec2(boule(q2-vec3(-.86,0.,0.),.25),14.)); if(abs(q2.x+.02)<.62){ NOEUD=0.; paquet(r,q2,vec3(-.38,0.,-.01),vec3(.19,.105,.11),.0,.1); NOEUD=1.; paquet(r,q2,vec3(-.38,.225,-.01),vec3(.12,.07,.09),.12,.9); } r=mini(r,vec2(coupelle(q2-vec3(.06,0.,0.),.12),14.)); r=mini(r,vec2(coupelle(q2-vec3(.06,.05,0.),.12),13.)); sac(r,q2-vec3(.42,0.,0.),vec3(.12,.15,.065),.5); r=mini(r,vec2(pichet(q2-vec3(.78,0.,0.),.31),13.)); r=mini(r,vec2(boule(q2-vec3(1.12,0.,.02),.26),14.)); } }
  { float e=boite(p-vec3(-.22,.40,.98),vec3(.60,.44,.40)); if(e>.2) r=mini(r,vec2(e-.08,16.)); else { caisse(r,p-vec3(-.24,0.,1.02),vec3(.24,.14,.19)); r=mini(r,vec2(bouteille(p-vec3(-.352,.03,1.02),.42),13.)); r=mini(r,vec2(boule(p-vec3(-.125,.05,1.02),.18),14.)); } }
  { vec3 v=p-vec3(-3.52,0.,1.12); float e=length(v-vec3(0.,.3,0.))-.5; if(e>.12) r=mini(r,vec2(e-.04,24.)); else panier(r,v,.28); } paquet(r,p,vec3(-3.08,0.,1.18),vec3(.15,.11,.12),.22,.5); r=mini(r,vec2(boule(p-vec3(-3.52,.05,1.12),.27),14.));
  return r; }
` + avecAppareils(COULEURS) + PIERRES().replace('vec3(9.,0.,2.),1.8)', 'vec3(9.,0.,2.),p.x>-.1?.15:1.8)');

/* ---------- 8. Livré à votre porte ----------
   La fin du jour, rose. Une porte framboise sous son arc ; sur le seuil, les colis viennent d'arriver. */
L.porte = TETE + jour({ s: '-.66,.44,.60', e: '2.10,1.46,1.12', g: '1.12,.93,.90', d: '.76,.78,1.06', base: '.115', cote: '.95', large: '.014' }) + OBJETS + ECRANS + ATELIER + MARCHE + `
const float XP=2.44;
vec3 soleil(vec3 p, vec3 n, inout vec3 force){
#ifdef FEU
  if(rnd()<.35){ vec3 l=vec3(3.34+uGeste.x*.3,.255,1.02)+(vec3(rnd(),rnd(),rnd())-.5)*.05-p; float d=length(l); portee=d; force=vec3(1.,.52,.22)*.20*VIF*FORCE/(d*d+.05)/.35; return l/d; } force/=.65;
#endif
  vec2 q=p.xy-SOLEIL.xy/SOLEIL.z*p.z; force*=.46+.66*smoothstep(.2,1.5,q.x+.15*q.y); return SOLEIL; }
vec2 scene(vec3 p){
  vec2 w=vec2(p.x-XP,p.y-1.54); float a=w.y<0.?abs(w.x)-.62:length(w)-.62; float creux=max(max(a,-p.z-.30),.13-p.y); vec2 r=vec2(max(max(p.z,-p.y-.4),-creux),3.); r=rebord(p,r);
  { float s=max(abs(a-.10)-.088,abs(p.z)-.050)-.010; s=min(s,max(abs(a-.205)-.022,abs(p.z)-.080)-.010); s=min(s,max(abs(a-.018)-.016,abs(p.z)-.065)-.008); s=min(s,boite(vec3(w.x,w.y-.77,p.z-.04),vec3(.085,.13,.075))-.012); s=min(s,pav(p,vec3(XP,.034,.62),vec3(1.32,.034,.62),.010)); s=min(s,pav(p,vec3(XP,.104,.42),vec3(1.06,.034,.44),.010)); r=mini(r,vec2(s,6.)); }
  { vec3 q=p-vec3(XP,.14,-.20); float d=max(a+.004,abs(q.z)-.030); vec3 v=vec3(abs(q.x)-.285,q.y,q.z-.030); d=max(d,-(boite(v-vec3(0.,.40,0.),vec3(.190,.25,.012)))); d=max(d,-(boite(v-vec3(0.,1.06,0.),vec3(.190,.30,.012)))); d=min(d,max(boite(v-vec3(0.,.40,-.006),vec3(.150,.21,.010))-.004,-1.)); d=min(d,boite(v-vec3(0.,1.06,-.006),vec3(.150,.26,.010))-.004); d=max(d,-max(max(a+.115,-(w.y+.06)),abs(q.z-.03)-.02)); r=mini(r,vec2(d,19.)); lampe(r,max(max(a+.110,-(w.y+.065)),abs(q.z-.012)-.004),vec3(1.5,1.0,.62)); r=mini(r,vec2(max(max(a+.105,-(w.y+.07)),max(min(abs(q.x),abs(abs(atan(q.x,w.y+.06))-.55)*length(w+vec2(0.,.06)))-.009,abs(q.z-.022)-.010)),10.));
    float o=length(q-vec3(.44,.78,.075))-.036; o=min(o,cyl((q-vec3(.44,.78,.040)).xzy,.050,.008,.003)); o=min(o,boite(q-vec3(0.,.735,.034),vec3(.13,.028,.008))-.004); o=min(o,length(vec2(length(q.xy-vec2(0.,1.20))-.062,q.z-.055))-.012); o=min(o,length(q-vec3(0.,1.265,.048))-.022); r=mini(r,vec2(o,10.)); }
  { vec3 q=p-vec3(XP,.145,.52); r=mini(r,vec2(boite(q,vec3(.50,.010,.24))-.006,24.)); } // le paillasson
  { float g=boite(p-vec3(XP,.52,.52),vec3(.62,.42,.36)); if(g>.2) r=mini(r,vec2(g-.08,21.)); else { NOEUD=0.; vec3 o=vec3(XP-.12,.160,.50), b=vec3(.30,.195,.21); paquet(r,p,o,b,.10,.1); etiquette(r,p,o,b,.10,vec2(940.,600.),vec2(.115,.077)); NOEUD=1.; paquet(r,p,vec3(XP-.10,.562,.49),vec3(.20,.125,.16),-.16,.5); paquet(r,p,vec3(XP+.34,.160,.58),vec3(.12,.19,.12),-.20,.9); } }
  bac(r,p-vec3(1.20,.068,.60),.44); bac(r,p-vec3(3.68,.068,.60),.44); r=mini(r,vec2(boule(p-vec3(.95,0.,1.16),.24),13.)); lanterne(r,p-vec3(3.34,.068,1.02),.50); r=mini(r,vec2(bouteille(p-vec3(4.12,0.,.86),.66),13.)); { vec3 q=p-vec3(1.52,1.52,.0); r=mini(r,vec2(pav(q,vec3(0.,0.,.02),vec3(.060,.10,.015),.006),10.)); r=mini(r,vec2(length(q-vec3(0.,.01,.040))-.022,13.)); }
  return r; }
` + COULEURS + PIERRES('1.05,.950,.925', 'smoothstep(.6,2.2,p.x)');

/* ---------- Site vitrine, les questions ----------
   Le jour, rose clair. À gauche, trois socles, un par question : l'étiquette du tarif, la page que l'on modifie soi-même, le sablier. */
L.reponses = SABLE + TETE + jour({ s: '-.44,.52,.73', e: '1.98,1.52,1.22', g: '1.12,.94,.92', d: '.78,.80,1.08', base: '.120', cote: '.95', large: '.014' }) + OBJETS + ECRANS + ATELIER + MARCHE + APPAREILS + `
vec3 soleil(vec3 p, vec3 n, inout vec3 force){ vec2 q=p.xy-SOLEIL.xy/SOLEIL.z*p.z; force*=.46+.64*fenetre(q-vec2(-2.10,1.75),1.62,3.4,0.); return SOLEIL; }
#define VERRE 31.
bool sansVerre=false; // voir verre.mjs
float socle(vec3 q, float R, float h){ float s=cyl(q-vec3(0.,.040,0.),R*1.12,.040,.010); s=min(s,cyl(q-vec3(0.,h-.034,0.),R*1.10,.034,.010)); return min(s,max(cannele(q.xz,R*.94,22.,.014),abs(q.y-h*.5)-h*.5+.03)); }
vec2 scene(vec3 p){ ${NU}
  { float s=pav(p,vec3(-2.12,.036,.74),vec3(1.86,.036,.66),.010); r=mini(r,vec2(s,6.)); }
  { vec3 q=p-vec3(-3.28,.072,.70); float g=boite(q-vec3(0.,.62,0.),vec3(.52,.66,.42)); if(g>.2) r=mini(r,vec2(g-.08,6.)); else { r=mini(r,vec2(socle(q,.33,.58),6.)); vec3 v=q-vec3(0.,.58,-.02); // l'étiquette du tarif, sur son chevalet
    vec3 k=v-vec3(0.,.330,.105); feuille(r,boite(k,vec3(.415,.190,.006)),vec2(2300.,1700.),vec2(720.,330.),vec2(k.x/.83+.5,.5-k.y/.38)); r=mini(r,vec2(max(boite(k-vec3(0.,0.,-.012),vec3(.435,.210,.008))-.003,-1.),16.)); float o=tige(v,vec3(-.27,.0,.10),vec3(-.05,.68,-.07),.012); o=min(o,tige(v,vec3(.27,.0,.10),vec3(.05,.68,-.07),.012)); o=min(o,tige(v,vec3(0.,0.,-.20),vec3(0.,.68,-.07),.012)); o=min(o,pav(v,vec3(0.,.118,.135),vec3(.29,.012,.045),.004)); o=min(o,length(v-vec3(0.,.69,-.07))-.028); r=mini(r,vec2(o,10.)); } }
  { vec3 q=p-vec3(-2.12,.072,.74); float g=boite(q-vec3(0.,.74,0.),vec3(.56,.80,.42)); if(g>.2) r=mini(r,vec2(g-.08,6.)); else { r=mini(r,vec2(socle(q,.38,.30),6.)); vec3 v=q-vec3(0.,.300,.0); // la page que l'on modifie, sur une tablette droite
    tablette(r,v-vec3(0.,.034,.0),.770,vec2(1640.,0.),vec2(984.,1416.)); metal(r,pav(v,vec3(0.,.012,-.03),vec3(.22,.012,.115),.004),vec3(9.)); metal(r,pav(v,vec3(0.,.030,.030),vec3(.15,.012,.0045),.003),vec3(9.)); r=mini(r,vec2(tige(v,vec3(.0,.02,-.18),vec3(0.,.70,-.07),.014),10.)); } }
  { vec3 q=p-vec3(-1.00,.072,.70); float g=boite(q-vec3(0.,GESTE?.86:.72,0.),vec3(.44,GESTE?.90:.76,.42)); if(g>.2) r=mini(r,vec2(g-.08,6.)); else { r=mini(r,vec2(socle(q,.32,.76),6.)); vec3 v=q-vec3(0.,.76,0.); float vif=GESTE?uGeste2.w:0.; v.y-=vif>.5?uGeste2.x:0.; if(vif>1.5){ v.y-=.340; v.xy=tourne(uGeste.x)*v.xy; v.y+=.340; } float o=cyl(v-vec3(0.,.026,0.),.225,.026,.010); o=min(o,cyl(v-vec3(0.,.654,0.),.225,.026,.010)); for(int i=0;i<3;i++){ float a=2.0944*float(i)+(vif>.5?.5236:.62); o=min(o,tige(v,vec3(.180*cos(a),.03,.180*sin(a)),vec3(.180*cos(a),.65,.180*sin(a)),.013)); } r=mini(r,vec2(o,10.)); // le sablier : deux ampoules de verre, vides là où le sable rose n'est pas
    float l=length(v.xz), y=v.y-.340, R=.018+.128*pow(clamp(abs(y)/.200,0.,1.),.62)*sqrt(max(1.-pow(clamp((abs(y)-.17)/.12,0.,1.),2.),0.)); if(!sansVerre) r=mini(r,vec2(max((l-R)*.62,abs(y)-.285),31.));
    float f=max((l-R+.012)*.62,abs(y)-.275); r=mini(r,vec2(vif<.5?min(max(f,y>0.?(y-.092-.22*l)*.9:(y+.105+.55*l)*.8),max(l-.0035,abs(y+.06)-.07)):sable(vec3(v.x,y,v.z),f),32.)); } } // le sable : un creux en haut, un tas en bas, le filet
  { vec3 k=p-vec3(-2.72,.108,1.14); k.xz=tourne(.25)*k.xz; livre(r,k,vec3(.20,.034,.14),0.); k.y-=.064; k.xz=tourne(-.4)*k.xz; livre(r,k,vec3(.17,.028,.12),2.); } r=mini(r,vec2(boule(p-vec3(-1.56,.072,1.16),.24),14.)); r=mini(r,vec2(coupelle(p-vec3(-1.26,.072,1.24),.075),13.)); r=mini(r,vec2(bouteille(p-vec3(-3.92,.072,.36),1.06),13.));
  return r; }
` + avecAppareils(COULEURS).replace('if(m>24.5)', 'if(m>31.5) return vec3(.74,.30,.38)*(.85+.3*bruit(p*240.)); if(m>26.5){ brillant=1.; rug=.004; return vec3(1.); } if(m>24.5)') + PIERRES('1.05,.950,.935', 'smoothstep(-.9,-2.4,p.x)').replace('2.,j);', '2.,j); if(p.x>-.24){ j=1.; k=marbre(p*.8+vec3(3.,7.,2.),.12)*.95; }'); // un sol uni sous la dernière réponse
Object.assign(window.COMMUNS_SERVICES, { MARCHE, COULEURS, MIELS }); // pour lieux-application.js et lieux-landing.js
})();
