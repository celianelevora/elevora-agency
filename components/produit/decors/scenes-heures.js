/**
 * « De 8 h à 18 h » : un monde par heure, avec sa lumière, sa matière et sa composition. Mêmes clés que MOMENTS
 * (lib/produit-journee.ts). Le texte est à gauche, la fenêtre du logiciel à droite : le décor se lit autour d'elles.
 */
const CALME = 'smoothstep(.05*asp,-.15*asp,p.x)*voile';
export const SCENES_HEURES = {
  // 8 h 00. Le soleil passe au-dessus d'une mer de nuages.
  chiffres: `
vec3 scene(vec2 u,vec2 p,float asp){
  p+=souris*.008; vec2 s=vec2(asp*.10,.255+.02*sat(t*.05)); float d=length(p-s);
  vec3 c=mix(vec3(1.,.835,.690),vec3(.985,.845,.850),smoothstep(-.06,.20,p.y)); c=mix(c,vec3(.590,.750,.965),smoothstep(.12,.54,p.y));
  c=1.-(1.-c)*(1.-(vec3(1.,.70,.40)*.50*exp(-d*3.6)+vec3(1.,.88,.66)*.42*exp(-d*11.)));
  float fil=fbm(p*vec2(1.1,7.)+vec2(t*.010,3.)); c=mix(c,vec3(1.,.90,.83),smoothstep(.50,.80,fil)*.55*smoothstep(.02,.3,p.y));
  c=mix(c,vec3(1.,.988,.94),plein(d-.066,.004));
  for(int i=0;i<6;i++){ float k=float(i)/5.; float e=2.6-1.75*k;
    float h=.045-.43*k*k-.10*k+(fbm(vec2(p.x*e+t*(.012+.020*k)+float(i)*4.7,p.y*e*1.5+float(i)*2.3))-.5)*(.13+.24*k);
    float m=smoothstep(-.004-.012*k,.014+.030*k,h-p.y), creux=sat((h-p.y)*(5.2-2.8*k));
    vec3 lum=mix(vec3(1.,.850,.735),vec3(1.,.965,.945),k), omb=mix(vec3(.805,.780,.880),vec3(.735,.810,.930),k);
    c=mix(c,mix(lum,omb,creux*(.65+.5*(fbm3(p*e*3.+9.*k)-.3))),m*.96); }
  c+=vec3(1.,.62,.34)*.12*exp(-abs(p.x-s.x)*2.6)*smoothstep(.2,-.3,p.y);
  return mix(c,vec3(.985,.975,.980),.44*${CALME}); }`,

  // 8 h 20. La buée sur la vitre, et la rue derrière.
  demande: `
vec3 rue(vec2 p){ vec3 c=mix(vec3(.560,.690,.700),vec3(.830,.905,.930),smoothstep(-.45,.4,p.y));
  float a=smoothstep(.40,.62,fbm3(p*vec2(1.9,1.3)+5.)); c=mix(c,vec3(.370,.530,.500),a*.75*smoothstep(.36,-.2,p.y));
  for(int i=0;i<7;i++){ float k=float(i); vec2 q=p-vec2((al1(k*3.1)-.5)*2.6,-.30+.34*al1(k*7.7)); c+=mix(vec3(1.,.72,.36),vec3(1.,.42,.30),step(.65,al1(k*5.3)))*.42*plein(length(q)-(.030+.030*al1(k)),.022); }
  return c; }
vec3 goutte(vec2 p,float n,float seuil){ vec2 g=floor(p*n), f=fract(p*n)-.5; float h=al(g+n); if(h<seuil) return vec3(0.); vec2 o=(vec2(al(g+3.1),al(g+7.7))-.5)*.5; float r=.10+.24*al(g+11.); vec2 q=f-o; q.y*=.86; float d=length(q)/r; return vec3(q/r*step(d,1.),smoothstep(1.,.82,d)); }
vec3 scene(vec2 u,vec2 p,float asp){
  vec3 loin=rue(p+souris*.012);
  float voileau=.74+.20*(fbm(p*3.2)-.5)+.05*(al(gl_FragCoord.xy)-.5);
  // les coulures : la buée s'efface derrière la goutte
  float net=0.; vec3 G=vec3(0.);
  for(int i=0;i<15;i++){ float k=float(i); float x=(k-6.)*.166+(al1(k*9.1)-.5)*.10; float v=.018+.030*al1(k*4.3); float y=.62-mod(t*v+al1(k*2.7+.37)*1.3,1.3); float lx=x+.010*sin(p.y*17.+k*3.)+.006*sin(p.y*41.+k);
    float l=.0065+.0055*al1(k*6.1); net=max(net,plein(abs(p.x-lx)-l,.0025)*smoothstep(y-.002,y+.01,p.y)*(1.-smoothstep(.10,.75,p.y-y)));
    vec2 q=(p-vec2(x+.010*sin(y*17.+k*3.)+.006*sin(y*41.+k),y))/vec2(l*1.45,l*1.9); float d=length(q); if(d<1.) G=vec3(q,smoothstep(1.,.80,d)); }
  vec3 a=goutte(p,17.,.72); if(a.z>G.z) G=a; a=goutte(p+.31,38.,.60); if(a.z>G.z) G=a; a=goutte(p+.77,84.,.52); if(a.z>G.z) G=a*vec3(1.,1.,.8);
  vec3 c=mix(loin,vec3(.880,.930,.945),voileau*(1.-net*.86));
  float zone=1.-.80*${CALME};
  vec3 dedans=rue(-G.xy*.55+vec2(p.x*.3,.05))*1.04; dedans+=vec3(.75)*smoothstep(.45,.05,length(G.xy-vec2(-.34,.42))); dedans*=1.-.34*smoothstep(.55,1.,length(G.xy));
  c=mix(c,dedans,G.z*zone);
  return mix(c,vec3(.925,.960,.970),.42*${CALME}); }`,

  // 9 h 30. Un store baissé, son ombre rayée sur un mur de plâtre.
  agenda: `
vec3 scene(vec2 u,vec2 p,float asp){
  p+=souris*.006; float grain=fbm(p*vec2(9.,10.)), fin=fbm(p*46.);
  vec2 q=p; q.y+=q.x*.40; q.x+=q.y*.10; float ouv=.50+.13*sin(t*.12);
  float f=mix(.13,.32,sat(.5-q.x*.32)); float y=q.y*11.5-t*.02; float r=abs(fract(y)-.5)*2.; float raie=smoothstep(ouv-f,ouv+f,r);
  float cadre=plein(abs(q.x-.16)-.98,.030)*plein(abs(q.y-.04)-.60,.030); cadre*=1.-plein(abs(q.x-.10)-.020,.012)*.92;
  float cordon=max(plein(abs(q.x+.36)-.0030,.0035),plein(abs(q.x-.62)-.0030,.0035));
  float l=cadre*raie*(1.-cordon*.7);
  vec3 omb=mix(vec3(.735,.745,.855),vec3(.800,.810,.900),u.x), clair=vec3(1.,.945,.830);
  vec3 c=mix(omb,clair,l); c+=vec3(1.,.70,.42)*.10*cadre*r*(1.-r)*4.*(1.-l);
  c*=.955+.10*grain-.028*smoothstep(.56,.70,fin);
  return mix(c,vec3(.965,.955,.960),.60*${CALME}); }`,

  // 11 h 00. Un marbre blanc, incrusté de laiton.
  devis: `
vec3 scene(vec2 u,vec2 p,float asp){
  vec2 m=p*1.05+vec2(2.3,.7); vec2 w=vec2(fbm(m*1.3),fbm(m*1.3+5.2)); vec2 z=rot(.62)*m;
  float a=1.-abs(2.*fbm(z*vec2(.95,2.1)+w*2.1)-1.), b=1.-abs(2.*fbm(z*vec2(2.1,4.2)+w*2.8+7.)-1.), n=fbm(z*vec2(.8,1.5)+w*1.5+3.);
  float g=pow(a,15.), fin=pow(b,24.);
  vec3 c=mix(vec3(.955,.958,.965),vec3(.840,.862,.900),smoothstep(.36,.78,n)*.85);
  c=mix(c,vec3(.470,.510,.590),sat(g*.62*smoothstep(.30,.72,n+.12))); c=mix(c,vec3(.700,.610,.460),fin*.42);
  // le laiton : un grand cercle, sa corde et son axe
  vec2 o=p-vec2(asp*.20,-.02); float r=length(o), px=1./haut; float d=min(abs(r-.64),abs(r-.70)); d=min(d,abs(o.x)+step(r,.70)*9.); d=min(d,min(abs(o.y-.36),abs(o.y+.36))+step(.70,r)*0.+step(r,.70)*9.);
  float ray=1e3; for(int i=0;i<24;i++){ float an=float(i)/24.*2.*PI; vec2 e=vec2(cos(an),sin(an)); ray=min(ray,seg(o,e*.64,e*.70)); } d=min(d,ray);
  float l=.0022+px*.4; float lt=plein(d-l,px); float ec=.5+.5*sin(atan(o.y,o.x)*3.+souris.x*1.6+t*.18+r*3.);
  c*=1.-.20*plein(d-l-.004,.005); c=mix(c,mix(vec3(.560,.410,.190),vec3(1.,.880,.600),ec*ec),lt);
  // le poli : une fenêtre s'y devine, et suit le regard
  float poli=plein(boite(rot(.38)*(p-vec2(asp*.24+souris.x*.05,.10+souris.y*.03)),vec2(.17,.90)),.11)+.6*plein(boite(rot(.38)*(p-vec2(asp*.24+.44+souris.x*.05,.10)),vec2(.10,.90)),.11); c+=vec3(.060,.056,.048)*poli;
  return mix(c,vec3(.975,.978,.985),.58*${CALME}); }`,

  // 14 h 10. Une arcade blanche en plein soleil, la mer au fond.
  signature: `
vec3 scene(vec2 u,vec2 p,float asp){
  p+=vec2(souris.x*.006,souris.y*.003); float pas=.74, X=p.x-asp*.03; float i=floor(X/pas+.5); float x=X-i*pas;
  float sol=-.345, imp=.115, R=.262;
  float d=p.y>imp?length(vec2(x,p.y-imp))-R:abs(x)-R; float ouv=p.y<sol?1.:d;
  vec2 v=p+souris*.010; vec3 ciel=mix(vec3(.700,.865,.985),vec3(.270,.540,.880),smoothstep(-.12,.42,v.y));
  float nu=fbm(v*vec2(1.6,3.4)+vec2(t*.008,2.)); ciel=mix(ciel,vec3(1.),smoothstep(.55,.80,nu)*.8*smoothstep(-.10,.10,v.y));
  float hor=-.135; float vague=fbm(vec2(v.x*7.,(hor-v.y)*70.)+vec2(t*.05,-t*.10)); vec3 mer=mix(vec3(.300,.610,.810),vec3(.120,.370,.680),sat((hor-v.y)*3.6))+vec3(.55)*smoothstep(.60,.80,vague)*.40;
  vec3 c=mix(mer,ciel,smoothstep(hor-.0015,hor+.0015,v.y));
  // l'épaisseur du mur : côté éclairé, côté à l'ombre
  float d2=p.y>imp?length(vec2(x-.050,p.y-imp+.020))-R:abs(x-.050)-R; float ep=smoothstep(-.0015,.0015,d2); vec3 ch=mix(vec3(.700,.745,.850),vec3(.850,.850,.885),sat((p.y-sol)*1.5)); c=mix(c,ch,ep);
  float gr=fbm(p*vec2(22.,26.)); vec3 mur=vec3(1.,.972,.920)*(.965+.055*gr);
  float mou=plein(abs(d-.030)-.0035,.0016)*step(sol,p.y); mur*=1.-.16*mou; mur*=1.-.13*plein(abs(p.y-imp)-.004,.0016)*step(R,abs(x));
  float cor=p.y-.448; mur=mix(mur,vec3(.800,.820,.890),plein(abs(cor+.018)-.010,.006)); 
  float mm=smoothstep(-.0012,.0012,ouv); if(p.y>=sol) c=mix(c,mur,mm);
  // le sol : la lumière passe sous les arches et s'y couche
  if(p.y<sol){ float pr=(sol-p.y); float zz=1./(pr+.09); vec2 s=vec2((X+pr*1.15)*(.62+.0*zz)/(.62+pr*1.10)*1.,zz); float sx=(X+pr*1.35); float q=sx-floor(sx/pas+.5)*pas; float lum=plein(abs(q)-R*(1.+pr*.4),.006+pr*.05);
    float jx=abs(fract(X*(.40/(pr+.10))+.5)-.5)*(pr+.10)/.40, jy=abs(fract(zz*1.1)-.5); vec3 dalle=mix(vec3(.690,.725,.835),vec3(1.,.960,.890),lum); dalle*=1.-.12*plein(jx-.0012,.0012)-.06*smoothstep(.43,.5,jy); c=dalle*(.97+.05*gr); }
  return mix(c,vec3(.970,.978,.990),.76*${CALME}); }`,

  // 15 h 00. Le soleil au fond d'un bassin.
  facture: `
float mailles(vec2 p,float T){ vec2 g=floor(p),f=fract(p); float m=9.; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 o=vec2(float(x),float(y)); float h=al(g+o); vec2 c=o+.5+.42*vec2(sin(T+6.28*h),cos(T*.8+17.*h))-f; m=min(m,dot(c,c)); } return m; }
float eau(vec2 p,float T){ float a=mailles(p,T), b=mailles(rot(.7)*p*1.37+4.3,-T*.9); return pow(sat(min(a,b)*1.75),2.2); }
vec3 scene(vec2 u,vec2 p,float asp){
  p+=souris*.008; vec2 pl=vec2(p.x*(1.12-.34*u.y),p.y*(1.18-.30*u.y)); vec2 o=vec2(fbm3(pl*3.2+t*.10),fbm3(pl*3.2+9.-t*.09))-.5; vec2 q=pl+o*.055;
  vec2 k=q*7.; vec2 j=abs(fract(k)-.5); float joint=smoothstep(.474,.496,max(j.x,j.y)); float nuance=al(floor(k))-.5;
  vec3 c=mix(vec3(.330,.720,.800),vec3(.620,.880,.905),u.y*.75+.12*nuance+.15); c=mix(c,vec3(.900,.985,.985),joint*.42);
  vec2 z=pl+o*.20; float ca=eau(z*vec2(5.2,7.6),t*.62)+.45*eau(z*vec2(9.6,13.)+3.,t*.8); c=1.-(1.-c)*(1.-vec3(.96,1.,.88)*sat(ca*.95)); c*=.95+.09*fbm3(pl*1.4+t*.03);
  float ref=smoothstep(.62,.86,fbm(vec2(pl.x*2.3,pl.y*12.)+vec2(t*.05,t*.12))); c=mix(c,vec3(.98,1.,1.),ref*.50*smoothstep(.1,1.,u.y));
  return mix(c,vec3(.905,.975,.980),.55*${CALME}); }`,

  // 16 h 40. Des dunes, une lumière rasante.
  depense: `
vec3 scene(vec2 u,vec2 p,float asp){
  p+=souris*.006; vec3 c=mix(vec3(1.,.905,.760),vec3(.800,.880,.945),smoothstep(-.02,.55,p.y)); float ds=length(p-vec2(-asp*.52,.20)); c=1.-(1.-c)*(1.-vec3(1.,.66,.30)*.42*exp(-ds*2.));
  for(int i=0;i<5;i++){ float k=float(i)/4.; float s=float(i)*5.31; float xx=p.x*(1.25-.55*k)+s;
    float h=.165-.50*k*k-.10*k+.115*(1.+.6*k)*sin(xx*1.55+s)+.050*sin(xx*3.7+s*2.); float pente=(.115*(1.+.6*k)*1.55*cos(xx*1.55+s)+.050*3.7*cos(xx*3.7+s*2.));
    float dd=h-p.y; float m=smoothstep(-.0012-.002*k,.0012+.002*k,dd);
    // la crête descend dans la dune : d'un côté le soleil, de l'autre l'ombre
    float cr=xx*1.55+s-dd*(2.6+1.4*sin(s))+.16*sin(dd*9.+s); float cote=smoothstep(-.10,.10,cos(cr)); cote=mix(.55,cote,smoothstep(0.,.05,dd));
    vec3 sol=mix(vec3(.985,.790,.560),vec3(1.,.835,.600),k), omb=mix(vec3(.800,.610,.560),vec3(.690,.480,.440),k);
    vec3 g=mix(omb,sol,cote*(.86+.14*sat(1.-dd*3.)));
    float rid=sin((p.y*(150.-70.*k)+p.x*(24.-8.*k)+fbm3(p*vec2(5.,7.)+s)*9.)); g*=1.+.045*rid*smoothstep(.02,.16,dd)*(.4+.6*k)*(.3+.7*cote); g*=.97+.05*al(gl_FragCoord.xy);
    c=mix(c,mix(g,vec3(1.,.890,.750),.46*(1.-k)),m);
    c=mix(c,vec3(1.,.93,.80),smoothstep(.35,.75,fbm(vec2(p.x*3.-t*.12,p.y*16.)+s))*exp(-abs(dd)*46.)*.55*step(0.,-dd)); }
  return mix(c,vec3(1.,.955,.895),.62*${CALME}); }`,

  // 18 h 00. La ville s'allume.
  pipeline: `
vec3 scene(vec2 u,vec2 p,float asp){
  p+=souris*.005; vec3 c=mix(vec3(.930,.500,.360),vec3(.330,.270,.520),smoothstep(-.20,.08,p.y)); c=mix(c,vec3(.045,.075,.215),smoothstep(-.02,.46,p.y));
  float nu=fbm(p*vec2(1.1,8.)+vec2(t*.006,1.)); c=mix(c,vec3(.900,.470,.420),smoothstep(.52,.76,nu)*.42*smoothstep(.36,-.10,p.y));
  vec2 e=floor(p*70.); float he=al(e); c+=vec3(.9,.95,1.)*step(.988,he)*exp(-dot(fract(p*70.)-.5,fract(p*70.)-.5)*50.)*smoothstep(.14,.42,p.y)*(.55+.45*sin(t*1.1+he*300.));
  for(int i=0;i<4;i++){ float k=float(i)/3.; float larg=.060+.070*k; float xx=(p.x+souris.x*.010*k)/larg+float(i)*13.7; float b=floor(xx), fx=fract(xx); float hb=al1(b*1.7+float(i)*3.1), h2=al1(b*3.9+float(i));
    float top=-.075-.250*k+.215*hb*hb*(1.+.25*k)+.030*h2; float W=.5-.05*h2; float mur=plein(abs(fx-.5)-W,.006)*smoothstep(.0008,-.0008,p.y-top);
    float ant=step(.72,h2)*plein(abs(fx-.5)*larg-.0008,.0009)*smoothstep(.001,-.001,p.y-top-.050); mur=max(mur,ant);
    vec3 cb=mix(vec3(.330,.245,.420),vec3(.028,.042,.115),k*.72+.28); cb*=.86+.28*h2;
    vec2 ce=vec2((fx-.5)*larg,top-p.y)*vec2(1.,1.); float cx=.0125+.0035*k, cy=.0165+.005*k; vec2 w=vec2(ce.x/cx,ce.y/cy); vec2 id=floor(w), fw=fract(w)-.5; float hw=al(id+vec2(b*7.,float(i)*31.));
    float allume=smoothstep(0.,.6,sat(t*.09)+.42-hw*1.55)*(.88+.12*sin(t*.4+hw*60.)); float fen=plein(boite(fw,vec2(.27,.31)),.05)*step(abs(ce.x),(W*larg)-.007)*step(.010,ce.y);
    vec3 lu=mix(vec3(1.,.735,.400),vec3(1.,.900,.700),fract(hw*17.)); cb=mix(cb,cb*1.35,fen*.5); cb+=lu*fen*allume*(.45+.45*k);
    c=mix(c,cb,mur); c+=vec3(.90,.46,.34)*.050*(1.-k)*smoothstep(.10,-.30,p.y); }
  return mix(c,vec3(.040,.062,.165),.82*${CALME}); }`,
};
