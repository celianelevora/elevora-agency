/*
 * Les appareils montrés dans les pièces des pages de services (retours du 27/12/2026) : un téléphone, un ordinateur, une tablette, un
 * terminal de paiement. Les mêmes partout (vitrine, e-commerce, landing page, application). Aucune marque réelle.
 *
 * Règle : l'appareil est posé de face (aucune rotation), son écran reste parallèle à l'image, et le contenu tient exactement dans
 * l'écran : les lignes du contenu et celles du cadre sont alors les mêmes droites. Pour un appareil tourné, le tourner franchement.
 *
 * Cotes : celles de vrais appareils, ramenées à la largeur (1). q part du milieu du bas de l'appareil, z vers nous ; l est la largeur
 * voulue en mètres ; coin et taille : la place du contenu dans la planche (ecrans-appareils.mjs).
 *   telephone 71,5 x 148 x 7,8 mm, contenu 390 x 844      hauteur = 2,080 l
 *   tablette  178 x 248 x 6,5 mm,  contenu 820 x 1180     hauteur = 1,392 l
 *   moniteur  612 x 390 mm,        contenu 1440 x 900     hauteur = 0,797 l, pied compris ; moniteurH : réglable, bas = où commence la dalle
 *   terminal  80 x 176 x 22 mm,    contenu 480 x 780      hauteur = 2,200 l, sans le ticket
 * Matières : 26 métal satiné (gQ), 27 verre noir, 28 touches (gT), 29 plastique sombre, 40 l'écran allumé. S'ajoute après ATELIER.
 */
(() => {
const APPAREILS = `
float coins(vec2 p, vec2 b, float a){ vec2 w=max(abs(p)-b+a,0.); vec2 k=abs(p)-b+a; return pow(pow(w.x,2.5)+pow(w.y,2.5),.4)+min(max(k.x,k.y),0.)-a; } // un coin à courbure continue, comme sur un vrai téléphone
float corps(vec3 q, vec2 b, float e, float a, float o){ vec2 w=vec2(coins(q.xy,b,a),abs(q.z)-e)+o; return length(max(w,0.))+min(max(w.x,w.y),0.)-o; } // une plaque : coins de rayon a, arêtes adoucies de rayon o
void metal(inout vec2 r, float d, vec3 q){ if(d<r.x){ r=vec2(d,26.); gQ=q; } }
// le verre : noir au bord, allumé dans son écran (demi-taille s, coins de rayon a)
void verre(inout vec2 r, float d, vec2 p, vec2 s, float a, vec2 coin, vec2 taille){ if(d<r.x){ if(coins(p,s,a)<0.){ r=vec2(d,40.); gC=coin; gS=taille; gU=vec2(p.x/(2.*s.x)+.5,.5-p.y/(2.*s.y)); } else r=vec2(d,27.); } }
void ardoise_(inout vec2 r, vec3 v, float l, vec2 b, float e, float a, float bord, vec2 coin, vec2 taille, float lisere){
  metal(r,corps(v,b,e,a,e*.42)*l,v);
  verre(r,corps(v-vec3(0.,0.,e-.003),b-lisere,.0075,a-lisere,.0045)*l,v.xy,b-bord,a-bord,coin,taille); }
void telephone(inout vec2 r, vec3 q, float l, vec2 coin, vec2 taille){ q/=l; const vec2 B=vec2(.5,1.040); vec3 v=q-vec3(0.,B.y,0.); float g=boite(v,vec3(B,.06)); if(g>.12){ if((g-.03)*l<r.x) r=vec2((g-.03)*l,27.); return; }
  ardoise_(r,v,l,B,.054,.165,.036,coin,taille,.0135);
  vec3 w=vec3(abs(v.x)-B.x-.001,v.y,v.z); float t=v.x<0.?min(abs(v.y-.360)-.062,min(abs(v.y-.205)-.062,abs(v.y-.520)-.030)):abs(v.y-.290)-.098; metal(r,(length(max(vec3(abs(w.x)-.004,t+.010,abs(w.z)-.008),0.))-.0065)*l,vec3(9.)); }
void tablette(inout vec2 r, vec3 q, float l, vec2 coin, vec2 taille){ q/=l; const vec2 B=vec2(.5,.696); vec3 v=q-vec3(0.,B.y,0.); float g=boite(v,vec3(B,.03)); if(g>.10){ if((g-.03)*l<r.x) r=vec2((g-.03)*l,27.); return; }
  ardoise_(r,v,l,B,.0185,.070,.044,coin,taille,.007);
  vec3 w=vec3(abs(v.x-.36)-.030,v.y-B.y-.001,v.z); metal(r,(length(max(vec3(w.x,abs(w.y)-.002,abs(w.z)-.003),0.))-.003)*l,vec3(9.)); }
// l'ordinateur : une dalle fine, une nuque et un pied d'aluminium
void moniteurH(inout vec2 r, vec3 q, float l, float bas, vec2 coin, vec2 taille){ q/=l; const vec2 B=vec2(.5,.3185); float g=boite(q-vec3(0.,.40,-.01),vec3(.5,.41,.14)); if(g>.10){ if((g-.03)*l<r.x) r=vec2((g-.03)*l,26.); return; }
  vec3 v=q-vec3(0.,bas+B.y,0.);
  metal(r,corps(v,B,.0095,.0165,.0040)*l,v); verre(r,corps(v-vec3(0.,0.,.0080),B-.0022,.0030,.0145,.0015)*l,v.xy,vec2(.4840,.3025),.0040,coin,taille);
  metal(r,corps(q-vec3(0.,.180,-.0300),vec2(.105,.180),.0062,.012,.0022)*l,vec3(9.)); // la nuque
  metal(r,corps((q-vec3(0.,.0062,.0180)).xzy,vec2(.150,.112),.0062,.016,.0024)*l,vec3(9.)); }
void moniteur(inout vec2 r, vec3 q, float l, vec2 coin, vec2 taille){ moniteurH(r,q,l,.160,coin,taille); }
// le terminal de paiement : un écran, trois touches (annuler, corriger, valider), le ticket qui sort ; coin et taille : son écran, puis le ticket
void terminalPaiement(inout vec2 r, vec3 q, float l, vec2 coin, vec2 taille, vec2 cT, vec2 tT){ q/=l; const vec2 B=vec2(.5,1.055); float g=boite(q-vec3(0.,1.25,0.),vec3(.58,1.30,.30)); if(g>.12){ if((g-.03)*l<r.x) r=vec2((g-.03)*l,29.); return; }
  vec3 v=q-vec3(0.,.09+B.y,0.); float c=corps(v,B,.115,.115,.045); c=max(c,-boite(v-vec3(0.,1.05,-.02),vec3(.36,.06,.020))); vec3 d=q-vec3(0.,.055,-.01); c=min(c,corps(d.xzy,vec2(.44,.235),.055,.09,.030)); if(c*l<r.x) r=vec2(c*l,29.);
  verre(r,corps(v-vec3(0.,.150,.112),vec2(.452,.800),.012,.070,.006)*l,v.xy-vec2(0.,.150),vec2(.420,.6825),.030,coin,taille);
  for(int i=-1;i<2;i++){ float t=corps(v-vec3(float(i)*.290,-.845,.115),vec2(.112,.062),.016,.045,.010)*l; if(t<r.x){ r=vec2(t,28.); gT=float(i); } }
  float y=v.y-1.055, p=max(max(abs(v.x)-.325,max(-y-.05,y-.50)),abs(v.z+.020+.42*y*y)-.005)*.75; if(p*l<r.x){ r=vec2(p*l,18.); gC=cT; gS=tT; gU=vec2(v.x/.65+.5,1.-y/.50); } }
// leurs matières, à lire avant les autres
bool appareil(vec3 p, inout vec3 n, float m, inout float brillant, inout float rug, inout vec3 c){ if(m<25.5||m>29.5) return false;
  if(m>28.5){ float g=bruit(p*420.); n=normalize(n+.05*(vec3(g,bruit(p*420.+9.),g)-.5)); brillant=.045; rug=.16; c=vec3(.050,.050,.058); return true; }
  if(m>27.5){ brillant=.05; rug=.12; c=gT<-.5?vec3(.60,.05,.07):gT<.5?vec3(.74,.50,.08):vec3(.07,.36,.17); return true; }
  if(m>26.5){ brillant=.022; rug=.004; c=vec3(.004,.004,.006); return true; }
  // le métal satiné, gris titane ; sur la tranche d'un téléphone, deux fines lignes d'antenne
  float a=abs(gQ.z)<.05&&abs(gQ.y)<2.?1.-smoothstep(.0035,.0060,abs(abs(gQ.y)-.86)):0.; brillant=.30; rug=.085; c=mix(vec3(.072,.072,.082),vec3(.30),a); return true; }
`;
const lire = '\n  if(appareil(p,n,m,brillant,rug,c)) return c;';
Object.assign(window.COMMUNS_SERVICES, { APPAREILS, avecAppareils: (matiere) => matiere.replace('vec3 c;', () => 'vec3 c;' + lire) });
})();
