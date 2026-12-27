/**
 * LES BILLES DE L'ENTONNOIR, dessinées (K5, 27/12/2026) : la chute est calculée dans billes-chute.ts, le décor vient de deux images de la scène sans
 * ses billes, l'une au soleil, l'autre à l'ombre. À chaque point : quelle bille voit-on, quelles billes cachent le soleil, lesquelles touchent.
 * Une ombre de bille fait donc passer de la première image à la seconde, au bon endroit, sur le mur, l'estrade ou la coupelle. La couleur d'une
 * bille se lit sur une vraie bille du rendu (billes-mate.webp : au soleil, puis à l'ombre). Images : scripts/rendu/billes.mjs.
 * La forme du décor (`decor`) recopie L.entonnoir (scripts/rendu/lieux-landing.js) : elle dit ce qui passe devant une bille et ce qui lui fait de l'ombre.
 */
import { chute, NOMBRE, R } from './billes-chute';
import PLAN from './billes.json';

export const ZONE = PLAN.zone;
const f = (x: number) => x.toFixed(6), v2 = (a: number[]) => `vec2(${a.map(f).join(',')})`, v4 = (a: number[]) => `vec4(${a.map(f).join(',')})`;

const COMMUN = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
const vec3 OEIL=vec3(0.,${f(PLAN.oeil)},${f(PLAN.recul)}); const vec2 DEMI=${v2(PLAN.demi)}, DEC=${v2(PLAN.decalage)}; const vec4 ZONE=${v4(PLAN.zone)};
const vec3 L=normalize(vec3(-.40,.54,.74)); const float R=${f(R)};
vec3 regard(vec2 q){ q=ZONE.xy+q*ZONE.zw; return normalize(vec3((q.x*2.-1.)*DEMI.x+DEC.x,(1.-q.y*2.)*DEMI.y+DEC.y,-1.)); } // q : de 0 à 1 dans la zone, depuis le haut
float boite(vec3 p, vec3 b){ vec3 q=abs(p)-b; return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.); }
float cyl(vec3 q, float r, float h){ vec2 w=vec2(length(q.xz)-r+.01,abs(q.y)-h+.01); return min(max(w.x,w.y),0.)+length(max(w,0.))-.01; }
float coupelle(vec3 q, float h){ q/=h; float l=length(q.xz); float e=max(abs(length(vec2(l,(q.y-1.02)*1.15))-1.02)-.045,q.y-1.); e=min(e,max(l-.42,abs(q.y-.04)-.04)-.01); return e*h*.75; }
float decor(vec3 p){
  float d=min(p.z,p.z>1.6?1e3:p.y); d=min(d,boite(p-vec3(0.,-.065,-14.4),vec3(16.,.065,16.)));
  d=min(d,boite(p-vec3(-2.44,.040,.72),vec3(1.968,.028,.628))-.012); d=min(d,boite(p-vec3(-2.90,.903,.52),vec3(.86,.548,.028)));
  d=min(d,length(p-vec3(-.86,.142,1.02))-R); d=min(d,length(p-vec3(-.70,.142,.90))-R);
  vec3 q=p-vec3(-1.36,.080,.74); float g=boite(q-vec3(0.,.80,0.),vec3(.44,.82,.44)); if(g>.12) return min(d,g);
  d=min(d,min(cyl(q-vec3(0.,.034,0.),.40,.034),cyl(q-vec3(0.,.090,0.),.34,.028))); d=min(d,coupelle(q-vec3(0.,.118,0.),.200));
  float l=length(q.xz), y=q.y, r=y>1.02?mix(.075,.360,pow(clamp((y-1.02)/.42,0.,1.),.85)):.075; d=min(d,max(abs(l-r)-.011,abs(y-1.11)-.330)*.70); d=min(d,length(vec2(l-.362,y-1.44))-.020);
  for(int i=0;i<3;i++){ float a=float(i)*2.0944+.5236; d=min(d,max(length(q.xz-vec2(cos(a),sin(a))*.285)-.011,y-1.265)); } return d; }
`;
const PLEIN = `#version 300 es
void main(){ gl_Position=vec4(vec2[3](vec2(-1.,-1.),vec2(3.,-1.),vec2(-1.,3.))[gl_VertexID],0.,1.); }`;
/** une fois pour toutes : la distance du décor et sa pente, deux fois plus fines que l'image */
const FOND = COMMUN + `uniform vec2 uT; out vec4 c;
void main(){ vec3 d=regard(vec2(gl_FragCoord.x/uT.x,1.-gl_FragCoord.y/uT.y)), p; float t=3.2; for(int i=0;i<200;i++){ float s=decor(OEIL+d*t); t+=s*.95; if(s<.0004||t>8.) break; }
  p=OEIL+d*t; vec3 n=vec3(0.); for(int i=0;i<4;i++){ vec3 k=2.*vec3(float(((i+3)>>1)&1),float((i>>1)&1),float(i&1))-1.; n+=k*decor(p+k*.0015); } n=normalize(n);
  float u=clamp((t-3.)/5.,0.,1.)*65535., h=floor(u/256.); vec2 o=n.xy/(abs(n.x)+abs(n.y)+abs(n.z)); if(n.z<0.) o=(1.-abs(o.yx))*vec2(o.x<0.?-1.:1.,o.y<0.?-1.:1.); c=vec4(h/255.,floor(u-h*256.)/255.,o*.5+.5); }`;
const IMAGE = COMMUN + `uniform vec2 uT; uniform int uN; uniform vec3 uB[${NOMBRE}]; uniform sampler2D uFond, uSoleil, uOmbre, uMate; out vec4 c;
vec3 lin(vec3 v){ v=mix(v/12.92,pow((v+.055)/1.055,vec3(2.4)),step(.04045,v)); return -log(max(1.-v,.004)); } // l'image, avant son développement
vec3 dev(vec3 x){ vec3 v=1.-exp(-x); return mix(v*12.92,1.055*pow(max(v,1e-5),vec3(1./2.4))-.055,step(.0031308,v)); }
float dist(vec4 t){ return 3.+5.*(floor(t.r*255.+.5)*256.+floor(t.g*255.+.5))/65535.; }
vec3 pente(vec4 t){ vec2 o=t.ba*2.-1.; vec3 n=vec3(o,1.-abs(o.x)-abs(o.y)); if(n.z<0.) n.xy=(1.-abs(n.yx))*vec2(n.x<0.?-1.:1.,n.y<0.?-1.:1.); return normalize(n); }
// ce que les billes prennent au point q : x, la part du soleil qui reste ; y, la part du ciel
vec2 voile(vec3 q, vec3 n, int moi){ float s=1., a=1.; for(int i=0;i<uN;i++){ if(i==moi) continue; vec3 v=uB[i]-q; float d2=dot(v,v), k=dot(v,L);
    if(k>0.){ float h=sqrt(max(d2-k*k,0.)), p=.016*k+.0015; s*=smoothstep(R-p,R+p,h); }
    if(d2<.09){ float d=sqrt(d2); a*=1.-.92*clamp(dot(n,v)/d,0.,1.)*min(R*R/d2,1.); } } return vec2(s,a); }
vec3 bille(int i, vec3 q){ vec3 n=normalize(q-uB[i]); vec2 o=voile(q+n*.001,n,i);
  float t=.012; for(int k=0;k<26;k++){ float s=decor(q+n*.004+L*t); o.x=min(o.x,smoothstep(-.4,1.,s/(.016*t+.002))); t+=clamp(s,.012,.12); if(o.x<.01||t>1.4) break; }
  o.y*=.40+.60*clamp(decor(q+n*.06)/.06,0.,1.);
  vec2 w=q.xy-L.xy/L.z*q.z-vec2(-2.45,1.36); w=abs(w)-vec2(1.80,1.58)+.26; float f=.46+.66*(1.-smoothstep(-.035,.035,length(max(w,0.))+min(max(w.x,w.y),0.)-.26)); // la lumière entre par la fenêtre
  vec3 m=vec3(${PLAN.mate.map(f).join(',')}), V=normalize(OEIL-m); n=normalize(n+V*max(0.,.22-dot(n,V))); vec3 r=m+n*R*.97; vec2 u=vec2(((r.x/(OEIL.z-r.z)-DEC.x)/DEMI.x+1.)*.5,(1.-((r.y-OEIL.y)/(OEIL.z-r.z)-DEC.y)/DEMI.y)*.5); u=clamp((u-${v2(PLAN.zoneMate.slice(0, 2))})/${v2(PLAN.zoneMate.slice(2))},.01,.99); u.x*=.5;
  vec3 b=lin(texture(uMate,u+vec2(.5,0.)).rgb), a=lin(texture(uMate,u).rgb); return b*mix(vec3(o.y),vec3(1.),vec3(.22,.02,.05))+max(a-b,0.)*o.x*f; }
void main(){ vec2 z=vec2(gl_FragCoord.x/uT.x,1.-gl_FragCoord.y/uT.y); vec3 d=regard(z); ivec2 e=ivec2(gl_FragCoord.xy)*2; float pixel=ZONE.z*2.*DEMI.x/uT.x*-d.z;
  vec4 F[4]=vec4[4](texelFetch(uFond,e,0),texelFetch(uFond,e+ivec2(1,0),0),texelFetch(uFond,e+ivec2(0,1),0),texelFetch(uFond,e+ivec2(1,1),0)); vec4 T=vec4(dist(F[0]),dist(F[1]),dist(F[2]),dist(F[3]));
  int i1=-1, i2=-1; float t1=1e3, t2=1e3, c1=0., c2=0.; // les deux billes les plus proches sous ce point, et la part du point qu'elles couvrent
  for(int i=0;i<uN;i++){ vec3 v=uB[i]-OEIL; float k=dot(v,d), h2=dot(v,v)-k*k; if(h2>R*R*1.2) continue; float part=clamp((R-sqrt(max(h2,0.)))/(pixel*k)+.5,0.,1.), t=k-sqrt(max(R*R-h2,0.)); part*=dot(vec4(lessThan(vec4(t),T)),vec4(.25)); if(part<=0.) continue;
    if(t<t1){ i2=i1; t2=t1; c2=c1; i1=i; t1=t; c1=part; } else if(t<t2){ i2=i; t2=t; c2=part; } }
  vec3 x=vec3(0.); if(c1<.999&&(c2<.999||c1<.001)||i1<0){ vec2 o=vec2(0.); int fin=max(max(T.x,T.y),max(T.z,T.w))-min(min(T.x,T.y),min(T.z,T.w))>.012?4:1; // au bord d'un objet, les quatre points : pas d'escalier
    for(int k=0;k<fin;k++){ vec3 p=OEIL+d*T[k], n=pente(F[k]); o+=voile(p+n*.0015,n,-1)/float(fin); } vec3 a=lin(texture(uSoleil,z).rgb), b=lin(texture(uOmbre,z).rgb); b=min(a,b); x=b*mix(vec3(o.y),vec3(1.),vec3(.34,.10,.15)*(1.-o.y))+(a-b)*o.x; }
  if(i2>=0) x=mix(x,bille(i2,OEIL+d*t2),c2); if(i1>=0) x=mix(x,bille(i1,OEIL+d*t1),c1);
  vec2 g=min(z,1.-z)*vec2(1.,uT.y/uT.x)/.03; float k=smoothstep(0.,1.,min(min(g.x,g.y),1.)); float grain=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.; c=vec4((dev(x)+grain)*k,k); }`;

export interface Billes { avancer: (secondes: number) => void; recommencer: () => void; retirer: () => void }

/** Prépare la scène dans `cadre` ; `large` : la largeur de la zone à l'écran, en points. Rejette si l'appareil ne sait pas faire : l'image fixe reste. */
export async function billes(cadre: HTMLElement, large: number): Promise<Billes> {
  const toile = document.createElement('canvas'), l = (toile.width = Math.round(Math.min(1300, Math.max(320, large * (large < 700 ? 1.5 : 1))))), h = (toile.height = Math.round(l * PLAN.forme));
  const gl = toile.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: 'low-power' }); if (!gl) throw new Error('webgl2');
  const attente = gl.getExtension('KHR_parallel_shader_compile'), fermer = () => gl.getExtension('WEBGL_lose_context')?.loseContext();
  const programme = async (source: string) => {
    const p = gl.createProgram(), bouts = [[gl.VERTEX_SHADER, PLEIN], [gl.FRAGMENT_SHADER, source]].map(([genre, texte]) => { const s = gl.createShader(genre as number)!; gl.shaderSource(s, texte as string); gl.compileShader(s); gl.attachShader(p, s); return s; });
    gl.linkProgram(p); if (attente) while (!gl.getProgramParameter(p, attente.COMPLETION_STATUS_KHR) && !gl.isContextLost()) await new Promise((r) => setTimeout(r, 30)); // préparé à côté : la page ne saccade pas
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { const dit = bouts.map((s) => gl.getShaderInfoLog(s)).join(' '); fermer(); throw new Error(dit || 'webgl2'); } return p;
  };
  const texture = (unite: number, filtre: number) => { gl.activeTexture(gl.TEXTURE0 + unite); const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const c of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, c, filtre); for (const c of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, c, gl.CLAMP_TO_EDGE); return t; };
  const [images, fond, image] = await Promise.all([
    Promise.all(['soleil', 'ombre', 'mate'].map(async (n) => { const r = await fetch(`/agence/gestes/billes-${n}.webp`); if (!r.ok) throw new Error(n); return createImageBitmap(await r.blob()); })), programme(FOND), programme(IMAGE)]);
  const loin = texture(0, gl.NEAREST); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, l * 2, h * 2);
  images.forEach((m, i) => { texture(i + 1, gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, m); m.close(); });
  const tampon = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, tampon); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, loin, 0); gl.bindVertexArray(gl.createVertexArray());
  gl.useProgram(fond); gl.uniform2f(gl.getUniformLocation(fond, 'uT'), l * 2, h * 2); gl.viewport(0, 0, l * 2, h * 2); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, l, h);
  gl.useProgram(image); const ou = (n: string) => gl.getUniformLocation(image, n), places = ou('uB'), combien = ou('uN'); gl.uniform2f(ou('uT'), l, h); ['uFond', 'uSoleil', 'uOmbre', 'uMate'].forEach((n, i) => gl.uniform1i(ou(n), i));
  const c = chute(), dessiner = () => { gl.uniform1i(combien, c.sorties); gl.uniform3fv(places, Float32Array.from(c.p)); gl.drawArrays(gl.TRIANGLES, 0, 3); }; let cumul = 0;
  toile.addEventListener('webglcontextlost', () => toile.remove(), { once: true }); // la puce graphique a repris la main : l'image fixe est dessous
  dessiner(); cadre.replaceChildren(toile);
  return {
    // au plus 125 images par seconde ; plus rien à dessiner quand toutes les billes sont posées
    avancer: (s) => { if (c.finie) return; cumul += Math.min(s, 0.05); if (cumul < 0.0075) return; c.avancer(cumul); cumul = 0; dessiner(); },
    recommencer: () => { c.recommencer(); cumul = 0; dessiner(); }, retirer: () => { toile.remove(); fermer(); },
  };
}
