/** Le relief en porcelaine, avec ses courbes de niveau : le trajet des données est posé dessus. */
export const SCENES_SECURITE = {
  relief: `
float haut3(vec2 p){ float a=fbm3(p*.95+vec2(3.1+t*.006,1.7)), m=exp(-dot(p*vec2(.75,1.15),p*vec2(.75,1.15))*1.6); return a*.62+m*.34*(.80+.5*abs(fbm3(p*1.9+9.)-.5)); }
vec3 scene(vec2 u,vec2 p,float asp){
  p+=souris*.008; float e=.004, h=haut3(p); vec2 g=vec2(haut3(p+vec2(e,0.))-h,haut3(p+vec2(0.,e))-h)/e;
  float l=dot(normalize(vec3(-g*.75,1.)),normalize(vec3(-.55,.65,.75)));
  vec3 c=mix(vec3(.830,.885,.965),vec3(.985,.992,1.),smoothstep(.40,1.,l)); c=mix(c,vec3(1.,.985,.960),smoothstep(.55,.80,h)*.5);
  float k=h*22., w=fwidth(k), f=abs(fract(k+.5)-.5), F=abs(fract(k/5.+.5)-.5)*5.;
  c=mix(c,vec3(.42,.56,.80),(1.-smoothstep(w*.4,w*1.3,f))*.16+(1.-smoothstep(w*.7,w*1.7,F))*.22);
  return c; }`,
};
