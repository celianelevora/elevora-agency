/**
 * Les matières des pages Métiers. Chaque scène garde une moitié gauche plus calme : le texte s'y lit.
 * table : la grande table vue de haut. Les autres : une par métier (mêmes clés que lib/metiers-produit.ts).
 */
export const SCENES_METIERS = {
  // La table : la lumière d'une fenêtre, l'ombre d'une branche, et celle des nuages qui passent.
  table: `
float vitres(vec2 q,float f){ float s=0.; for(int i=0;i<3;i++) for(int j=0;j<2;j++){ vec2 c=vec2(float(i)-1.,float(j)-.5)*vec2(.50,.62); s=max(s,plein(boite(q-c,vec2(.225,.285)),f)); } return s; }
vec3 scene(vec2 u,vec2 p,float asp){
  p+=souris*.006;
  float veine=fbm(vec2(p.x*1.3,p.y*34.)+vec2(0.,fbm3(p*1.7)*5.)), fil=br(vec2(p.x*7.,p.y*330.));
  vec2 q=p-vec2(.10,.02); q.x+=q.y*.55; q=rot(.12)*q; float f=.018+.05*sat(.5-q.x*.35);
  float sol=vitres(q*vec2(.62,.80),f);
  float b=branche(rot(-2.55)*(p-vec2(asp*.5+.02,.62)),1.25,.020,1.)*.95; b=max(b,branche(rot(-2.95)*(p-vec2(asp*.5+.04,.10)),.95,.026,2.6)*.9);
  b=max(b,branche(rot(.55)*(p-vec2(-asp*.5-.06,-.62)),.80,.028,4.1)*.8);
  float nue=smoothstep(.36,.68,fbm(p*vec2(.9,1.2)+vec2(-t*.030,t*.008)));
  float l=sol*(1.-b*.80)*mix(.55,1.,nue);
  vec3 ombre=mix(vec3(.735,.810,.935),vec3(.800,.862,.962),u.y), clair=vec3(1.,.985,.955);
  vec3 c=mix(ombre,clair,l*.92+.04);
  c*=1.-.030*(veine-.5)-.012*(fil-.5);
  c=mix(c,vec3(.93,.955,.99),.35*voile*smoothstep(.02*asp,-.40*asp,p.x));
  return c; }`,

  // Bâtiment : le plan bleu d'une extension, tracé à l'encre blanche.
  'batiment': `
const vec2 P[36]=vec2[36](vec2(-.62,-.30),vec2(.62,-.30),vec2(.62,-.30),vec2(.62,.26),vec2(.62,.26),vec2(-.18,.26),vec2(-.18,.26),vec2(-.18,.06),vec2(-.18,.06),vec2(-.62,.06),vec2(-.62,.06),vec2(-.62,-.30),
 vec2(-.18,.06),vec2(-.18,-.06),vec2(-.18,-.18),vec2(-.18,-.30),vec2(.20,.26),vec2(.20,.10),vec2(.20,-.04),vec2(.20,-.30),vec2(.20,-.04),vec2(.36,-.04),vec2(.48,-.04),vec2(.62,-.04),
 vec2(-.62,-.38),vec2(.62,-.38),vec2(-.62,-.36),vec2(-.62,-.40),vec2(.62,-.36),vec2(.62,-.40),vec2(-.18,-.36),vec2(-.18,-.40),vec2(.20,-.36),vec2(.20,-.40),vec2(.70,-.30),vec2(.70,.26));
float arc(vec2 p,vec2 c,float r,float a,float b){ vec2 q=p-c; float g=atan(q.y,q.x); return (g>a&&g<b)?abs(length(q)-r):1e3; }
vec3 scene(vec2 u,vec2 p,float asp){
  float px=1./haut;
  vec3 c=mix(vec3(.040,.120,.300),vec3(.070,.215,.490),sat(.35+.55*u.x+.30*u.y));
  c*=.93+.14*fbm(p*vec2(5.,6.)); c+=(al(floor(p*haut*.5))-.5)*.012;
  vec2 s=p+souris*.004; vec2 g=abs(fract(s*20.+.5)-.5)/20., G=abs(fract(s*4.+.5)-.5)/4.;
  float lf=plein(min(g.x,g.y)-.0002,px*1.0), lF=plein(min(G.x,G.y)-.0004,px*1.1);
  c+=vec3(.50,.70,1.)*(lf*.050+lF*.085);
  vec2 q=(s-vec2(asp*.13*voile,mix(.16,.03,voile)))/min(1.28,max(.62,asp*.72)); float w=px*.9/1.1, d=1e3, mur=1e3;
  float av=sat(t*.16)*18.5;
  for(int i=0;i<18;i++){ vec2 a=P[2*i],b=P[2*i+1]; float k=sat(av-float(i)); if(k<=0.) break; float e=seg(q,a,mix(a,b,k)); if(i<12) mur=min(mur,abs(e-.010)); else d=min(d,e); }
  d=min(d,min(arc(q,vec2(-.18,-.18),.12,0.,PI*.5),arc(q,vec2(.36,-.04),.12,0.,PI*.5)));
  d=min(d,seg(q,vec2(-.18,-.18),vec2(-.06,-.18))); d=min(d,seg(q,vec2(.36,-.04),vec2(.36,.08)));
  d=min(d,min(abs(length(q-vec2(.92,.34))-.055),min(seg(q,vec2(.92,.26),vec2(.92,.44)),seg(q,vec2(.84,.34),vec2(1.,.34)))));
  float hach=plein(abs(fract((q.x+q.y)*26.)-.5)/26.-.0016,px)*step(.20,q.x)*step(q.x,.62)*step(-.30,q.y)*step(q.y,-.04);
  float force=mix(1.,mix(.30,1.,smoothstep(-.10*asp,.20*asp,p.x)),voile);
  float tr=plein(mur-.0011,px)*1.+plein(d-.0008,px)*.62+hach*.16;
  c=mix(c,vec3(.86,.93,1.),sat(tr)*force*.62);
  c+=vec3(.20,.36,.62)*.30*exp(-dot(p-vec2(asp*.32,.36),p-vec2(asp*.32,.36))*2.4);
  return c; }`,

  // Entretien : une pelouse tondue en bandes, au petit matin, sous l'ombre d'un arbre.
  'entretien': `
vec3 scene(vec2 u,vec2 p,float asp){
  p+=souris*.006;
  vec2 q=vec2(p.x*(1.25-.52*u.y)+.18*p.y,p.y); float z=1./(1.32-u.y*.62);
  float bx=q.x*3.3+.22*sin(p.y*1.3), bande=smoothstep(-.10,.10,sin(bx*PI));
  float brin=fbm(vec2(p.x*96.,p.y*(26.*z)+bande*9.)), motte=fbm3(p*vec2(5.,9.));
  vec3 a=vec3(.690,.805,.690), b=vec3(.825,.895,.795);
  vec3 c=mix(a,b,bande*.85); c*=.90+.20*brin; c*=.965+.07*motte;
  float nue=smoothstep(.34,.66,fbm3(p*1.1+vec2(t*.022,0.)));
  float s=branche(rot(-2.62)*(p-vec2(asp*.5+.06,.60)),1.45,.022,1.4); s=max(s,branche(rot(-2.20)*(p-vec2(asp*.5-.10,.66)),1.05,.026,3.2)*.9); s=max(s,branche(rot(-3.02)*(p-vec2(asp*.5+.08,.05)),.95,.028,5.2)*.85);
  c=mix(c,c*vec3(.70,.80,.82),s*.72); c*=mix(.93,1.04,nue);
  c+=vec3(.12,.09,.05)*(1.-s)*exp(-dot(p-vec2(asp*.25,.35),p-vec2(asp*.25,.35))*2.);
  // la rosée : quelques points qui brillent
  vec2 gi=floor(p*62.), gf=fract(p*62.)-.5; float h=al(gi); c+=vec3(1.)*step(.985,h)*exp(-dot(gf,gf)*60.)*(.5+.5*sin(t*1.3+h*400.))*.55;
  c=mix(c,vec3(.925,.965,.945),.46*voile*smoothstep(.10*asp,-.42*asp,p.x));
  return c; }`,

  // Immobilier : une façade au crépuscule, des fenêtres qui s'allument.
  'immobilier': `
vec3 scene(vec2 u,vec2 p,float asp){
  p+=souris*.008; float px=1.2/haut;
  float vue=1.+.10*(p.x/asp); vec2 q=vec2(p.x*3.6*vue,(p.y+.06)*2.55*vue); vec2 id=floor(q), f=fract(q)-.5; float e=px*3.6;
  vec3 mur=mix(vec3(.045,.080,.175),vec3(.115,.170,.310),sat(u.y*.75+.10*fbm3(p*3.)+.15*u.x)); mur*=.93+.12*fbm(p*vec2(16.,18.));
  // la pierre : joints, bandeaux entre les étages
  float j=plein(abs(fract(q.y*6.)-.5)/6.-.003,e*.5)*.5; mur*=1.-.16*j;
  float bd=plein(abs(f.y+.455)-.030,e); mur=mix(mur,mur*1.55,bd*.55); mur*=1.-.40*plein(abs(f.y+.500)-.012,e);
  float h=al(id+3.7), h2=al(id+11.3);
  // l'encadrement, puis la fenêtre
  float cadre=plein(boite(f-vec2(0.,.02),vec2(.250,.365)),e), vitre=plein(boite(f-vec2(0.,.02),vec2(.200,.325)),e);
  vec3 c=mix(mur,mur*1.42+.006,cadre);
  float allume=smoothstep(.40,.62,.5+.5*sin(t*.10*(.6+h)+h*40.)+(h2-.62)*.9)*step(.30,h2);
  float rid=smoothstep(.55,1.,abs(f.x)/.200)*(.75+.25*sin(f.x*170.));
  vec3 lum=mix(vec3(1.,.74,.42),vec3(1.,.86,.62),h)*(1.05-.55*sat(-f.y*1.3+.25))*(1.-.40*rid);
  vec3 verre=mix(vec3(.050,.085,.180),vec3(.17,.26,.46),sat(f.y+.45+.25*fbm3(p*4.+id)));
  c=mix(c,mix(verre,lum,allume*.92),vitre);
  float bois=min(abs(f.x)-.006,min(abs(f.y-.13)-.006,abs(abs(f.x)-.196)-.008)); c=mix(c,vec3(.62,.66,.76)*mix(.32,.75,allume),plein(bois,e*.7)*vitre);
  // le garde-corps
  float gc=max(plein(abs(fract(f.x*26.)-.5)/26.-.004,e*.6),plein(abs(f.y+.185)-.007,e))*plein(boite(f-vec2(0.,-.255),vec2(.262,.076)),e); c=mix(c,vec3(.018,.026,.060),gc*.92);
  c+=vec3(1.,.70,.38)*allume*(1.-vitre)*exp(-max(boite(f-vec2(0.,.02),vec2(.200,.325)),0.)*13.)*.13;
  float k=voile*smoothstep(.16*asp,-.20*asp,p.x); c=mix(c,vec3(.050,.085,.185)+c*.22,k*.86);
  c=mix(c,vec3(.10,.13,.26),.30*smoothstep(.55,1.,u.y));
  return c; }`,

  // Camping : des crêtes les unes derrière les autres, la brume entre elles, des pins au premier plan.
  'camping-hebergement': `
float crete(float x,float g,float a,float f){ return a*(fbm(vec2(x*f+g*13.,g*7.))-.5)+a*.35*abs(br(vec2(x*f*2.3+g*5.,g))-.5); }
float pins(vec2 p,float g,float pas,float ht){ float s=0.; for(int k=0;k<3;k++){ float o=float(k); float i=floor(p.x/pas+o*.333+g)+o*31.; float x=(fract(p.x/pas+o*.333+g)-.5)*pas; float h=ht*(.45+.75*al1(i+g*3.)); x+=(al1(i+7.)-.5)*pas*.4+sin(t*.5+i)*.0010*sat(p.y/ht);
   float y=p.y/h; float w=pas*.36*(1.-y)*(.62+.38*abs(fract(y*7.)*2.-1.)); s=max(s,plein(abs(x)-w,.0016)*step(0.,y)*step(y,1.)); } return s; }
vec3 scene(vec2 u,vec2 p,float asp){
  vec2 m=souris*.010;
  vec3 c=mix(vec3(1.,.905,.800),vec3(.640,.790,.945),smoothstep(-.10,.52,p.y));
  vec2 so=vec2(asp*.27,.13); float d=length(p-so); c+=vec3(1.,.80,.55)*(.30*exp(-d*3.4)+.9*plein(d-.052,.003)*.5); 
  c=mix(c,vec3(1.),.35*smoothstep(.50,.72,fbm(p*vec2(1.3,4.6)+vec2(t*.012,0.)))*smoothstep(.0,.3,p.y));
  for(int i=0;i<6;i++){ float k=float(i)/5., g=float(i)+1.; vec2 q=p+m*k*1.4;
    float y=mix(.120,-.40,k)+crete(q.x,g,mix(.20,.16,k),mix(1.7,1.1,k)); 
    vec3 t1=mix(vec3(.700,.800,.905),vec3(.300,.480,.560),pow(k,1.25)); float bas=y-q.y;
    vec3 v=mix(t1,mix(vec3(.945,.935,.930),vec3(.800,.885,.920),k),sat(bas*mix(6.,3.2,k))*.86);
    float a=plein(q.y-y,mix(.0022,.0014,k));
    if(i==3||i==4) a=max(a,pins(vec2(q.x,q.y-y+.012),g,mix(.030,.052,k-.4),mix(.060,.12,k-.4)));
    c=mix(c,v,a);
    float br1=smoothstep(.40,.78,fbm3(vec2(q.x*1.3+t*(.010+.012*k)+g*4.,q.y*5.+g))); c=mix(c,vec3(.955,.955,.965),br1*a*.40*(1.-k*.4)); }
  float y=-.43+.05*sin(p.x*1.3); float av=max(plein(p.y-y,.002),pins(vec2(p.x+m.x*2.,p.y-y+.02),9.,.115,.30*smoothstep(-.05*asp,.40*asp,abs(p.x)))); c=mix(c,vec3(.150,.300,.350),av*mix(.55,.94,smoothstep(-.1*asp,.3*asp,p.x)));
  c=mix(c,vec3(.930,.955,.985),.50*voile*smoothstep(.08*asp,-.40*asp,p.x)*smoothstep(-.52,-.30,p.y));
  return c; }`,

  // Réception : une nappe de satin, ses plis, et la lumière qui glisse dessus.
  'traiteur-reception': `
float plis(vec2 p){ vec2 q=rot(.62)*p; q.x+=.16*sin(q.y*2.1+.5)+.05*sin(q.y*5.3+t*.10); q.x+=.10*(fbm3(p*1.3+4.)-.5);
  float a=sin(q.x*7.5+sin(q.y*1.4+t*.06)*.9), b=sin(q.x*17.+q.y*2.4+1.7+a*.8), e=sin(q.x*3.1-q.y*1.1+.4);
  return .55*pow(.5+.5*a,1.6)+.16*pow(.5+.5*b,2.2)+.42*(.5+.5*e); }
vec3 scene(vec2 u,vec2 p,float asp){
  p+=souris*.006; float e=.006; float h=plis(p); vec3 n=normalize(vec3(-(plis(p+vec2(e,0.))-h)/e*.19,-(plis(p+vec2(0.,e))-h)/e*.19,1.));
  vec3 l=normalize(vec3(.55+.16*sin(t*.16),.62,.60)), v=vec3(0.,0.,1.);
  float df=sat(dot(n,l)), sp=pow(sat(dot(n,normalize(l+v))),26.), dx=pow(sat(1.-abs(dot(n,normalize(vec3(-.6,.2,.75))))),2.);
  vec3 c=mix(vec3(.640,.500,.400),vec3(.985,.925,.845),smoothstep(.12,.96,df)); c=mix(c,vec3(.80,.66,.60),dx*.25); c+=vec3(1.,.93,.80)*sp*.26;
  c*=.985+.03*br(p*haut*.45);
  // une broderie fine, le long d'un pli
  vec2 q=rot(.62)*p; float bx=q.x+.16*sin(q.y*2.1+.5)-asp*.24; float o=abs(bx)-.0; float fe=plein(abs(o-.028)-.0011,1.2/haut)+plein(abs(o-.036)-.0008,1.2/haut); vec2 r=vec2(bx,mod(q.y,.056)-.028); fe+=plein(abs(length(r)-.013)-.0011,1.2/haut)+plein(length(r)-.0035,1.2/haut);
  c=mix(c,vec3(.72,.545,.29)*(.75+.5*df),sat(fe)*.80);
  c=mix(c,vec3(.975,.945,.900),.62*voile*smoothstep(.10*asp,-.36*asp,p.x));
  return c; }`,

  // Dossiers et juridique : des rayonnages de registres reliés, éclairés par une lampe.
  'dossiers-juridique': `
vec3 scene(vec2 u,vec2 p,float asp){
  p+=souris*.006; float px=1.1/haut; float H=.315; float r=floor((p.y+.80)/H), y=fract((p.y+.80)/H)*H; 
  float x=p.x+3.+al1(r)*1.7; float pas=.250, bloc=floor(x/pas), fx=(x-bloc*pas)/pas; float n=5.+floor(al(vec2(bloc,r))*3.);
  // des dos de largeurs inégales, mais sans trou
  float k=floor(fx*n), a=(k+ (k>0.?(al(vec2(bloc*9.+k,r))-.5)*.42:0.))/n; if(fx<a){ k-=1.; a=(k+(k>0.?(al(vec2(bloc*9.+k,r))-.5)*.42:0.))/n; }
  float b=(k+1.+(k+1.<n?(al(vec2(bloc*9.+k+1.,r))-.5)*.42:0.))/n; if(fx>b){ k+=1.; a=b; b=(k+1.+(k+1.<n?(al(vec2(bloc*9.+k+1.,r))-.5)*.42:0.))/n; }
  float w=(b-a)*pas, lx=(fx-a)*pas-w*.5; vec2 id=vec2(bloc*9.+k,r); float h=al(id+.5), ht=H*(.70+.17*al(id+2.5)), pl=H*.055;
  vec3 cuir=h<.34?vec3(.085,.125,.205):h<.58?vec3(.205,.078,.082):h<.80?vec3(.090,.140,.118):vec3(.250,.175,.110);
  float rond=sqrt(sat(1.-pow(lx/(w*.5),2.))); float yy=y-pl;
  vec3 c=vec3(.016,.018,.032);
  float dos=plein(abs(lx)-w*.5+.0012,px)*step(0.,yy)*plein(yy-ht,px);
  float grain=.86+.28*fbm(vec2(lx*70.+h*50.,y*26.));
  vec3 l=cuir*(.32+.95*pow(rond,.8))*grain; l+=vec3(.70,.72,.80)*pow(rond,14.)*.055;
  float ne=0.; for(int i=0;i<4;i++){ float q=ht*(.16+.225*float(i)); ne=max(ne,plein(abs(yy-q)-.0030,px)); } l*=1.+.55*ne;
  float or1=0.; for(int i=0;i<2;i++){ float q=ht*(i==0?.10:.90); or1=max(or1,plein(abs(yy-q)-.0011,px)); or1=max(or1,plein(abs(yy-q-(i==0?.006:-.006))-.0006,px)); }
  float et=plein(boite(vec2(lx,yy-ht*.72),vec2(w*.36,ht*.075)),px); l=mix(l,(h>.5?vec3(.27,.075,.075):vec3(.055,.065,.080))*(.5+.6*rond),et*.9);
  or1=max(or1,et*plein(abs(boite(vec2(lx,yy-ht*.72),vec2(w*.30,ht*.055)))-.0006,px)); or1=max(or1,et*plein(abs(yy-ht*.72)-.0022,px)*step(abs(lx),w*.18));
  l=mix(l,vec3(.92,.72,.38)*(.35+.80*rond),or1*.85); c=mix(c,l,dos);
  c*=mix(1.,.42,smoothstep(ht*.62,H,yy)*.9);
  float pt=plein(y-pl,px); vec3 bois=vec3(.235,.135,.070)*(.75+.5*fbm(vec2(p.x*3.,y*90.+r*9.))); bois*=.65+.70*smoothstep(0.,pl,y); c=mix(c,bois,pt);
  vec2 la=vec2(asp*.27,.30); float d=length((p-la)*vec2(.80,1.)); float lum=.20+1.45*exp(-d*d*2.6)+.02*sin(t*.7);
  c*=mix(vec3(.62,.78,1.15),vec3(1.12,.98,.80),exp(-d*d*2.2))*lum;
  float g=voile*smoothstep(.12*asp,-.18*asp,p.x); c=mix(c,vec3(.040,.050,.085)+c*.16,g*.88);
  return c; }`,

  // Commerce : le store d'une boutique, en plein soleil, et son ombre sur le mur.
  'commerce': `
float toile(vec2 p,float asp,out float bx,out float vy){ float v=sin(t*.9+p.x*5.)*.0035+sin(t*1.7+p.x*11.)*.0016; float L=.118; bx=p.x/L; float fx=fract(bx)-.5; float bord=.232+.105*voile+v; vy=(p.y-bord)/(.5-bord); float fest=bord-.034*sqrt(max(0.,1.-4.*fx*fx)); return p.y-fest; }
vec3 scene(vec2 u,vec2 p,float asp){
  p+=souris*.005; float px=1.2/haut, bx,vy;
  vec3 c=mix(vec3(.985,.950,.925),vec3(.965,.905,.895),u.x); c*=.975+.045*fbm(p*vec2(9.,10.));
  // des carreaux de faïence, très clairs, avec leur joint
  vec2 q=p*vec2(7.,14.); q.x+=.5*mod(floor(q.y),2.); vec2 f=abs(fract(q)-.5); float jo=max(plein(.5-f.x-.012,.02),plein(.5-f.y-.024,.03)); float h=al(floor(q)); c*=1.-.045*jo; c+=(h-.5)*.022; c+=vec3(1.)*.06*smoothstep(.30,.5,f.y)*step(fract(q.y),.5)*(.4+.6*h);
  // l'ombre du store, en biais
  float bs,vs; float o=toile(p+vec2(.085,.105),asp,bs,vs); c=mix(c,c*vec3(.735,.700,.800),smoothstep(-.012,.012,o)*.72);
  float b=branche(rot(2.62)*(p-vec2(asp*.5+.06,-.62)),.95,.020,2.2); c=mix(c,c*vec3(.76,.74,.84),b*.75*(1.-smoothstep(-.012,.012,o)));
  // le store
  float d=toile(p,asp,bx,vy); float ray=step(.5,fract(bx*.5)); 
  vec3 s=mix(vec3(.985,.965,.945),vec3(.835,.225,.375),ray); float fx=fract(bx)-.5; s*=.90+.14*cos(fx*3.4); s*=mix(.86,1.06,sat(vy)); s*=1.-.20*plein(abs(vy)-.022,px*4.); s*=.97+.05*br(p*haut*.4);
  c=mix(c,s,smoothstep(-px,px,d));
  c=mix(c,vec3(.990,.965,.950),.50*voile*smoothstep(.06*asp,-.36*asp,p.x)*(1.-smoothstep(-.012,.012,d)));
  return c; }`,
};
