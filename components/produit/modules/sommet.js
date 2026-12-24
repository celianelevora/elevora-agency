/**
 * Les nuages du premier écran de Modules : de vrais volumes en plein jour, calculés par la carte graphique. Même méthode
 * que la mer de nuages du pied de page (components/produit/final/mer.js) : un bruit en trois dimensions peint une fois,
 * des rayons qui traversent la couche en petit, une mémoire qui efface le grain, un assemblage en grand.
 *
 * Ce qui est propre à cette scène, le creux (CREUX) : une petite carte retient de combien l'air est écarté à chaque
 * endroit. La souris y pose une montagne : le vent en fait le tour, les nuages s'écartent, le creux dérive avec le vent
 * et se referme derrière. Le texte et la fenêtre du logiciel sont deux montagnes fixes, plus discrètes.
 * La toile est transparente : le ciel reste en CSS. Sa partie basse, cachée, sert aux nuages qui passent devant.
 */

const SOMMET = `#version 300 es
in vec2 a; void main(){ gl_Position = vec4(a,0.,1.); }`;

const TETE = `#version 300 es
precision highp float; precision highp sampler3D;
#define sat(x) clamp(x,0.,1.)
float lie(float v,float a,float b,float c,float d){ return c+(v-a)/(b-a)*(d-c); }
`;

const BRUITS = `
vec3 h33(vec3 p){ uvec3 q=uvec3(ivec3(p))*uvec3(1597334673u,3812015801u,2798796415u); q=(q.x^q.y^q.z)*uvec3(1597334673u,3812015801u,2798796415u); return -1.+2.*vec3(q)*(1./float(0xffffffffu)); }
float perlin(vec3 x,float f){ vec3 p=floor(x),w=fract(x),u=w*w*w*(w*(w*6.-15.)+10.); float r=0.;
  for(int i=0;i<8;i++){ vec3 o=vec3(i&1,(i>>1)&1,(i>>2)&1); vec3 k=mix(1.-u,u,o); r+=dot(h33(mod(p+o,f)),w-o)*k.x*k.y*k.z; } return r; }
float worley(vec3 x,float f){ vec3 id=floor(x),w=fract(x); float m=1e4;
  for(int i=0;i<27;i++){ vec3 o=vec3(i%3,(i/3)%3,i/9)-1.; vec3 h=h33(mod(id+o,vec3(f)))*.5+.5+o; vec3 d=w-h; m=min(m,dot(d,d)); } return 1.-m; }
float wfbm(vec3 p,float f){ return worley(p*f,f)*.625+worley(p*f*2.,f*2.)*.25+worley(p*f*4.,f*4.)*.125; }
float pfbm(vec3 p,float f,int o){ float g=exp2(-.85),a=1.,n=0.; for(int i=0;i<o;i++){ n+=a*perlin(p*f,f); f*=2.; a*=g; } return n; }
`;

const VOLUME = TETE + BRUITS + `uniform float z; uniform float n; out vec4 o;
void main(){ vec3 p=vec3(gl_FragCoord.xy/n,z);
  float pf=mix(1.,pfbm(p,4.,6),.5); pf=abs(pf*2.-1.);
  float g=wfbm(p,4.),b=wfbm(p,8.),a=wfbm(p,16.);
  o=vec4(sat(lie(pf,0.,1.,g,1.)),g,b,a); }`;

/** Carte vue du ciel : r = épaisseur du tapis, g = hauteur des sommets. */
const CARTE = TETE + BRUITS + `uniform float n; out vec4 o;
void main(){ vec3 p=vec3(gl_FragCoord.xy/n,.37);
  float w=worley(p*7.,7.)*.6+worley(p*15.,15.)*.3+worley(p*31.,31.)*.1;
  float g=pfbm(p+.11,3.,4)*.5+.5;
  float t=worley(vec3(p.xy,.71)*5.,5.);
  o=vec4(sat(w*.72+g*.42-.12), sat(pow(t,3.2)*smoothstep(.32,.66,g)*1.15), g, 1.); }`;

/** Le creux : xy = de combien l'air est écarté (en hauteurs d'écran), z = à quel point il est vide. */
const CREUX = TETE + `
uniform sampler2D S; uniform vec2 R; uniform float asp,dt; uniform vec3 m; uniform vec2 el; out vec4 o;
void main(){
  vec2 q=(gl_FragCoord.xy/R-.5)*vec2(asp,1.), e=q-m.xy; float r2=dot(e,e)+1e-4; const float A=.150;
  // le vent contourne la montagne posée par la souris (écoulement autour d'un cylindre), et le geste entraîne un peu d'air
  float k=min(A*A/r2,1.)*m.z; vec2 W=vec2(.060,.006);
  vec2 w=W-k*W.x*vec2(e.x*e.x-e.y*e.y,2.*e.x*e.y)/r2+el*exp(-r2/(A*A*1.6))*.30;
  vec3 s=textureLod(S,(q-w*dt)/vec2(asp,1.)+.5,0.).xyz*exp(-dt/vec3(2.6,2.6,2.9));
  float pied=m.z*exp(-r2/(A*A)*.95), v=1.-exp(-dt/.42);
  s.z=mix(s.z,max(s.z,pied),v);
  vec2 cible=e/sqrt(r2)*A*.62*smoothstep(0.,.7,sqrt(r2)/A)*exp(-r2/(A*A*3.4));
  s.xy=mix(s.xy,cible,v*m.z*exp(-r2/(A*A*4.2)));
  o=vec4(s,1.);
}`;

const CAMERA = `
uniform vec3 cam; uniform mat3 rep; uniform vec2 ouv; uniform vec3 sol; uniform float t;
vec3 rayon(vec2 u){ return normalize(rep*vec3((u*2.-1.)*ouv,1.)); }
const float COURBE=.00042;
`;

const MARCHE = TETE + CAMERA + `
uniform sampler3D V; uniform sampler2D M,S; uniform vec2 R; uniform float img,plan,ouvre,asp; uniform int pasMax; uniform vec4 z1,z2;
layout(location=0) out vec4 o; layout(location=1) out vec4 av; layout(location=2) out vec4 pr;
const float HAUT=2.55;
float dens(vec3 p,float lod,bool fin,float vide){
  vec2 q=p.xz-cam.xz; float y=p.y+dot(q,q)*COURBE;
  if(y<0.||y>HAUT) return 0.;
  vec3 m=textureLod(M,p.xz*.0235,0.).rgb;
  float tour=smoothstep(.50,1.,m.g); float top=.40+.30*m.r+.62*m.g+1.62*tour*tour;
  float h=y/top; if(h>1.) return 0.;
  vec3 s=(p+vec3(t*.018,-t*.004,t*.010))*vec3(.205,.235,.205);
  vec4 v=textureLod(V,s,lod);
  float b=sat(lie(v.r,v.g*.625+v.b*.25+v.a*.125-1.,1.,0.,1.));
  float c=sat((m.r*.42+.44+(.40-h)*.55)*(1.-pow(h,1.9))-vide*(.42+1.1*v.g*m.r));
  float d=sat(lie(b,1.-c,1.,0.,1.));
  if(!fin||d<=0.) return d;
  float k=1.-d*.55;
  vec3 e=textureLod(V,s*vec3(3.1,2.9,3.3)+vec3(.13,.41,.27)+vec3(0.,t*.006,0.),lod+.3).gba;
  d=sat(lie(d,(1.-(e.x*.58+e.y*.29+e.z*.13))*.60*k,1.,0.,1.));
  if(lod<1.5&&d>0.){ vec3 f=textureLod(V,s*vec3(11.3,10.7,12.1)+vec3(.57,.21,.73),lod+1.1).gba; d=sat(lie(d,(1.-(f.x*.6+f.y*.4))*.28*(1.-d*.8)*(1.-lod*.6),1.,0.,1.)); }
  return d;
}
float hg(float c,float g){ float k=g*g; return (1.-k)/(12.566*pow(1.+k-2.*g*c,1.5)); }
float fixe(vec2 u,vec4 z){ vec2 q=(u-z.xy)/z.zw; return exp(-dot(q,q)*dot(q,q)); }
void main(){
  vec2 u=gl_FragCoord.xy/R; vec4 cx=textureLod(S,u,0.);
  float vide=cx.z*1.05+fixe(u,z1)*.22+fixe(u,z2)*.16+ouvre*.34;
  vec3 d=rayon(u-cx.xy/vec2(asp,1.));
  // la brume claire de l'horizon, qui se dissout vers le haut
  const vec3 BRUME=vec3(.88,1.12,1.95); float ha=exp(-max(d.y,0.)*15.);
  float A=COURBE*(d.x*d.x+d.z*d.z), B=d.y, C=cam.y-HAUT, D=cam.y, ta=0., tb=46.;
  if(C>0.){ float q=B*B-4.*A*C; if(q<0.||B>0.){ o=vec4(BRUME*ha,1.-ha); av=vec4(0,0,0,1); pr=vec4(900.); return; } ta=(-B-sqrt(q))/(2.*A); }
  else { float q=B*B-4.*A*C; tb=min(tb,(-B+sqrt(max(q,0.)))/(2.*A)); }
  { float q=B*B-4.*A*D; if(q>0.&&B<0.) tb=min(tb,(-B-sqrt(q))/(2.*A)); }
  float g=fract(52.9829189*fract(dot(gl_FragCoord.xy+5.588238*mod(img,64.),vec2(.06711056,.00583715))));
  float T=1.,x=ta,mu=dot(d,sol),pd=0.,pw=0.,rien=0.; vec3 L=vec3(0.); vec4 devant=vec4(0,0,0,1); bool passe=false;
  float ph=mix(hg(mu,.55),hg(mu,-.16),.5)*12.566;
  x+=g*max(.03,x*.03);
  for(int i=0;i<pasMax;i++){
    if(x>tb||T<.015) break;
    if(!passe&&x>plan){ devant=vec4(L,T); passe=true; }
    float base=clamp(x*.0165,.018,.55)*150./float(pasMax), lod=clamp(log2(max(x,.4)*.085),0.,4.);
    vec3 q=cam+d*x; float n=dens(q,lod,x<22.,vide);
    if(n>.003){
      rien=0.; vec2 k=q.xz-cam.xz; float y=q.y+dot(k,k)*COURBE;
      float od=0., s=.055+.02*g, l=0.;
      for(int j=0;j<4;j++){ vec3 r=q+sol*(l+s*.5); od+=dens(r,lod+.7*float(j),j<2&&x<8.,vide)*s; l+=s; s*=2.2; }
      od*=15.;
      // le jour : le soleil qui traverse, la lumière du ciel par-dessus, un peu de bleu dans les creux
      float ecl=exp(-od)*.62+.30*exp(-od*.30)+.10*exp(-od*.08), hh=sat(y/1.15);
      vec3 Sx=vec3(1.,.975,.94)*ecl*mix(.86,1.12,sat(ph*.5))*mix(.80,1.,1.-exp(-n*9.-.45))*1.18+mix(vec3(.40,.58,.92),vec3(.52,.64,.86),smoothstep(.05,.95,hh))*.70;
      float tr=exp(-n*19.*mix(.55,1.,sat(hh*3.))*base);
      float br=1.-exp(-max(x-3.,0.)*.040);
      Sx=mix(Sx,BRUME,br*.88);
      L+=T*Sx*(1.-tr); pd+=T*(1.-tr)*x; pw+=T*(1.-tr); T*=tr; x+=base;
    } else { rien+=1.; x+=base*min(1.4+rien*.35,3.2); }
  }
  if(!passe) devant=vec4(L,T);
  // sous les nuages : l'air bleu, plus clair au loin. C'est lui qu'on voit dans le creux.
  if(B<0.){ float br=1.-exp(-max(cam.y/max(-B,.004)-3.,0.)*.06); L+=T*mix(vec3(.40,.66,1.12),BRUME,br); T=0.; } else { L+=T*BRUME*ha; T*=1.-ha; }
  o=vec4(L,T); av=devant; pr=vec4(pw>.02?pd/pw:900.);
}`;

const MEMOIRE = TETE + CAMERA + `
uniform sampler2D C0,C1,C2,H0,H1; uniform vec2 R; uniform vec3 cam0; uniform mat3 rep0; uniform float part;
layout(location=0) out vec4 o; layout(location=1) out vec4 av;
void main(){
  ivec2 i=ivec2(gl_FragCoord.xy); vec2 u=gl_FragCoord.xy/R;
  vec4 a=texelFetch(C0,i,0), b=texelFetch(C1,i,0); float z=texelFetch(C2,i,0).x;
  vec4 m1=vec4(0),m2=vec4(0),k1=vec4(0),k2=vec4(0);
  for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){ ivec2 q=clamp(i+ivec2(x,y),ivec2(0),ivec2(R)-1); vec4 s=texelFetch(C0,q,0),r=texelFetch(C1,q,0); m1+=s; m2+=s*s; k1+=r; k2+=r*r; z=min(z,texelFetch(C2,q,0).x); }
  m1/=9.; k1/=9.; m2=sqrt(max(m2/9.-m1*m1,0.)); k2=sqrt(max(k2/9.-k1*k1,0.));
  vec3 p=cam+rayon(u)*z, d=transpose(rep0)*(p-cam0); vec2 v=d.xy/d.z/ouv*.5+.5; float f=part;
  if(d.z<=0.||any(lessThan(v,vec2(0.)))||any(greaterThan(v,vec2(1.)))) f=1.;
  vec4 h=clamp(textureLod(H0,v,0.),m1-m2*1.5-.004,m1+m2*1.5+.004), g=clamp(textureLod(H1,v,0.),k1-k2*1.5-.004,k1+k2*1.5+.004);
  o=mix(h,a,f); av=mix(g,b,f);
}`;

/** En grand : les nuages seuls, sur fond transparent, fondus en haut et en bas. devant : la bande qui passe devant. */
const TABLEAU = TETE + `
uniform sampler2D N; uniform vec2 R,r; uniform vec4 zone,bord; uniform float force; out vec4 o;
vec4 doux(sampler2D s,vec2 u){
  vec2 q=u*r-.5,f=fract(q); q-=f; vec2 f2=f*f,f3=f2*f;
  vec2 w0=(1.-f)*(1.-f)*(1.-f)/6.,w1=(4.-6.*f2+3.*f3)/6.,w3=f3/6.,w2=1.-w0-w1-w3;
  vec2 g0=w0+w1,g1=w2+w3,h0=(q+w1/g0-.5)/r,h1=(q+w3/g1+1.5)/r;
  return (textureLod(s,vec2(h0.x,h0.y),0.)*g0.x+textureLod(s,vec2(h1.x,h0.y),0.)*g1.x)*g0.y+(textureLod(s,vec2(h0.x,h1.y),0.)*g0.x+textureLod(s,vec2(h1.x,h1.y),0.)*g1.x)*g1.y; }
float al(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
void main(){
  vec2 w=(gl_FragCoord.xy-zone.xy)/zone.zw, u=mix(bord.xy,bord.zw,w);
  vec4 c=doux(N,u); float a=1.-c.a; vec3 col=a>.001?c.rgb/a:vec3(1.);
  col=sat(1.-exp(-col*2.05)); col=mix(col,vec3(1.),smoothstep(.72,1.,dot(col,vec3(.333)))*.5);
  a*=force*smoothstep(0.,.20,u.y)*smoothstep(1.,.86,u.y);
  if(bord.w<1.) a*=smoothstep(0.,.16,w.x)*smoothstep(0.,.14,1.-w.x)*smoothstep(1.,.55,w.y);
  col+=(al(gl_FragCoord.xy)-.5)/220.;
  o=vec4(col*a,a);
}`;

const FOV = 0.44;

function pose(e, asp) {
  const haut = asp < 1;
  const site = (haut ? 0.13 : 0.155) + e.y * 0.010, lacet = 0.8 + e.x * 0.020;
  const cs = Math.cos(site), ss = Math.sin(site), cl = Math.cos(lacet), sl = Math.sin(lacet);
  // colonnes : droite, haut, avant ; la caméra regarde un peu vers le bas
  const rep = new Float32Array([cl, 0, -sl, -sl * -ss, cs, -cl * -ss, sl * cs, -ss, cl * cs]);
  const oy = haut ? FOV * 1.15 : FOV;
  const n = Math.hypot(-0.62, 0.62, -0.22);
  return { cam: [40 + e.x * 0.05 + Math.sin(e.t * 0.02) * 0.45, 1.78 + e.y * 0.02 + e.o * 0.55, 28 + Math.sin(e.t * 0.013) * 0.3], rep, ouv: [oy * asp, oy], sol: [-0.62 / n, 0.62 / n, -0.22 / n] };
}

/** @param {HTMLCanvasElement} toile la toile du fond  @param {HTMLCanvasElement} avant une toile 2D pour les nuages qui passent devant */
export function creerSommet(toile, avant) {
  const gl = toile.getContext('webgl2', { antialias: false, alpha: true, premultipliedAlpha: true, depth: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true });
  if (!gl || !gl.getExtension('EXT_color_buffer_float')) return null;
  const parallele = gl.getExtension('KHR_parallel_shader_compile');
  const deux = avant.getContext('2d');
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const programme = (code) => {
    const p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, SOMMET], [gl.FRAGMENT_SHADER, code]]) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); }
    gl.bindAttribLocation(p, 0, 'a');
    gl.linkProgram(p);
    const lieux = {};
    return { p, u: (n) => (n in lieux ? lieux[n] : (lieux[n] = gl.getUniformLocation(p, n))) };
  };
  const prog = { volume: programme(VOLUME), carte: programme(CARTE), creux: programme(CREUX), marche: programme(MARCHE), memoire: programme(MEMOIRE), tableau: programme(TABLEAU) };
  const texture = (cible, filtre, bord) => {
    const x = gl.createTexture();
    gl.bindTexture(cible, x);
    gl.texParameteri(cible, gl.TEXTURE_MIN_FILTER, filtre);
    gl.texParameteri(cible, gl.TEXTURE_MAG_FILTER, filtre === gl.NEAREST ? gl.NEAREST : gl.LINEAR);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, ...(cible === gl.TEXTURE_3D ? [gl.TEXTURE_WRAP_R] : [])]) gl.texParameteri(cible, k, bord);
    return x;
  };
  const NV = 128, NC = 512;
  const V = texture(gl.TEXTURE_3D, gl.LINEAR_MIPMAP_LINEAR, gl.REPEAT);
  gl.texStorage3D(gl.TEXTURE_3D, 6, gl.RGBA8, NV, NV, NV);
  const M = texture(gl.TEXTURE_2D, gl.LINEAR_MIPMAP_LINEAR, gl.REPEAT);
  gl.texStorage2D(gl.TEXTURE_2D, 8, gl.RGBA8, NC, NC);
  const atelier = gl.createFramebuffer();
  const lier = (g, nom, unite, cible, tex) => { gl.activeTexture(gl.TEXTURE0 + unite); gl.bindTexture(cible, tex); gl.uniform1i(g.u(nom), unite); };
  const trace = () => gl.drawArrays(gl.TRIANGLES, 0, 3);
  const jeu = (formats, w, h) => {
    const tx = formats.map((fm) => { const x = texture(gl.TEXTURE_2D, fm === gl.R16F ? gl.NEAREST : gl.LINEAR, gl.CLAMP_TO_EDGE); gl.texStorage2D(gl.TEXTURE_2D, 1, fm, w, h); return x; });
    const f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    tx.forEach((x, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, x, 0));
    gl.drawBuffers(tx.map((_, i) => gl.COLOR_ATTACHMENT0 + i));
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    return { f, tx };
  };
  // la carte des creux, indépendante de la taille de l'écran
  const NX = 160, NY = 72, creux = [jeu([gl.RGBA16F], NX, NY), jeu([gl.RGBA16F], NX, NY)];
  let k = 0.44, pasMax = 88, w = 0, h = 0, L = 0, H = 0, bl = 0, bh = 0, cibles = null, tour = 0, cote = 0, img = 0, vieux = null, neuf = 0;
  // la bande de devant, en parts de l'écran : gauche, bas, droite, haut
  let bande = [0.42, 0.0, 1, 0.4];
  const taille = () => {
    const b = toile.parentElement.getBoundingClientRect(), W = b.width, Hc = b.height;
    if (!W || !Hc) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt((k < 0.28 ? 1.1e6 : k < 0.4 ? 2.6e6 : 4.6e6) / (W * Hc)));
    L = Math.round(W * dpr); H = Math.round(Hc * dpr);
    bl = Math.round(L * (bande[2] - bande[0]) * 0.6); bh = Math.round(H * (bande[3] - bande[1]) * 0.6);
    if (toile.width !== L || toile.height !== H + bh) { toile.width = L; toile.height = H + bh; toile.style.height = `${((H + bh) / H) * 100}%`; }
    if (avant.width !== bl || avant.height !== bh) { avant.width = bl; avant.height = bh; }
    const nw = Math.max(16, Math.round(W * k)), nh = Math.max(16, Math.round(Hc * k));
    if (nw !== w || nh !== h) {
      cibles?.forEach((c) => { gl.deleteFramebuffer(c.f); c.tx.forEach((x) => gl.deleteTexture(x)); });
      w = nw; h = nh; vieux = null; neuf = 0;
      cibles = [jeu([gl.RGBA16F, gl.RGBA16F, gl.R16F], w, h), jeu([gl.RGBA16F, gl.RGBA16F], w, h), jeu([gl.RGBA16F, gl.RGBA16F], w, h)];
    }
  };
  const camera = (g, c, e) => { gl.uniform3fv(g.u('cam'), c.cam); gl.uniformMatrix3fv(g.u('rep'), false, c.rep); gl.uniform2fv(g.u('ouv'), c.ouv); gl.uniform3fv(g.u('sol'), c.sol); gl.uniform1f(g.u('t'), e.t); };

  return {
    taille,
    finesse(q) { k = 0.2 + 0.24 * q; pasMax = Math.round(52 + 36 * q); taille(); },
    async preparer(continuer) {
      const image = () => new Promise((r) => requestAnimationFrame(r));
      for (const { p } of Object.values(prog)) {
        while (parallele && !gl.isContextLost() && !gl.getProgramParameter(p, parallele.COMPLETION_STATUS_KHR)) { await image(); if (!continuer()) return false; }
        if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.info('Nuages de Modules sans WebGL : ' + (gl.getAttachedShaders(p) || []).map((s) => gl.getShaderInfoLog(s) || '').join(' ')); return false; }
      }
      for (let z = 0; z < NV; z += 8) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, atelier);
        gl.viewport(0, 0, NV, NV);
        gl.useProgram(prog.volume.p);
        gl.uniform1f(prog.volume.u('n'), NV);
        for (let i = z; i < z + 8; i++) { gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, V, 0, i); gl.uniform1f(prog.volume.u('z'), (i + 0.5) / NV); trace(); }
        gl.flush();
        await image();
        if (!continuer() || gl.isContextLost()) return false;
      }
      gl.bindTexture(gl.TEXTURE_3D, V);
      gl.generateMipmap(gl.TEXTURE_3D);
      gl.bindFramebuffer(gl.FRAMEBUFFER, atelier);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, M, 0);
      gl.viewport(0, 0, NC, NC);
      gl.useProgram(prog.carte.p);
      gl.uniform1f(prog.carte.u('n'), NC);
      trace();
      gl.bindTexture(gl.TEXTURE_2D, M);
      gl.generateMipmap(gl.TEXTURE_2D);
      taille();
      return true;
    },
    /** e : { t, dt, x, y (vue), sx, sy, f (souris et force), vx, vy (geste), o (assemblage), texte, fenetre (ellipses) } */
    image(e) {
      if (!cibles || gl.isContextLost()) return;
      const asp = L / H, c = pose(e, asp);
      img++;
      gl.disable(gl.BLEND);
      // 1. la carte des creux avance
      let g = prog.creux;
      const lu = creux[cote], ecrit = creux[1 - cote];
      gl.bindFramebuffer(gl.FRAMEBUFFER, ecrit.f);
      gl.viewport(0, 0, NX, NY);
      gl.useProgram(g.p);
      lier(g, 'S', 0, gl.TEXTURE_2D, lu.tx[0]);
      gl.uniform2f(g.u('R'), NX, NY);
      gl.uniform1f(g.u('asp'), asp);
      gl.uniform1f(g.u('dt'), Math.min(0.05, e.dt));
      gl.uniform3f(g.u('m'), (e.sx - 0.5) * asp, e.sy - 0.5, e.f);
      gl.uniform2f(g.u('el'), e.vx, e.vy);
      trace();
      cote = 1 - cote;
      // 2. les nuages de cette image
      gl.bindFramebuffer(gl.FRAMEBUFFER, cibles[0].f);
      gl.viewport(0, 0, w, h);
      g = prog.marche;
      gl.useProgram(g.p);
      camera(g, c, e);
      lier(g, 'V', 0, gl.TEXTURE_3D, V);
      lier(g, 'M', 1, gl.TEXTURE_2D, M);
      lier(g, 'S', 2, gl.TEXTURE_2D, ecrit.tx[0]);
      gl.uniform2f(g.u('R'), w, h);
      gl.uniform1f(g.u('asp'), asp);
      gl.uniform1f(g.u('img'), img);
      gl.uniform1f(g.u('plan'), 3.5);
      gl.uniform1f(g.u('ouvre'), e.o);
      gl.uniform1i(g.u('pasMax'), pasMax);
      gl.uniform4fv(g.u('z1'), e.texte);
      gl.uniform4fv(g.u('z2'), e.fenetre);
      trace();
      // 3. la mémoire
      const ici = cibles[1 + tour], la = cibles[2 - tour], a = vieux || c;
      gl.bindFramebuffer(gl.FRAMEBUFFER, ici.f);
      g = prog.memoire;
      gl.useProgram(g.p);
      camera(g, c, e);
      gl.uniform3fv(g.u('cam0'), a.cam);
      gl.uniformMatrix3fv(g.u('rep0'), false, a.rep);
      gl.uniform2f(g.u('R'), w, h);
      neuf++;
      gl.uniform1f(g.u('part'), vieux ? Math.max(0.09, 1 / neuf) : 1);
      [['C0', cibles[0].tx[0]], ['C1', cibles[0].tx[1]], ['C2', cibles[0].tx[2]], ['H0', la.tx[0]], ['H1', la.tx[1]]].forEach(([nom, tx], i) => lier(g, nom, i, gl.TEXTURE_2D, tx));
      trace();
      // 4. en grand : le fond, puis dessous la bande qui passera devant la fenêtre du logiciel
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      g = prog.tableau;
      gl.useProgram(g.p);
      gl.uniform2f(g.u('r'), w, h);
      gl.viewport(0, bh, L, H);
      lier(g, 'N', 0, gl.TEXTURE_2D, ici.tx[0]);
      gl.uniform4f(g.u('zone'), 0, bh, L, H);
      gl.uniform4f(g.u('bord'), 0, 0, 1, 1);
      gl.uniform1f(g.u('force'), 1);
      trace();
      gl.viewport(0, 0, bl, bh);
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(0, 0, L, bh);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.disable(gl.SCISSOR_TEST);
      lier(g, 'N', 0, gl.TEXTURE_2D, ici.tx[1]);
      gl.uniform4f(g.u('zone'), 0, 0, bl, bh);
      gl.uniform4f(g.u('bord'), bande[0], bande[1], bande[2], bande[3]);
      gl.uniform1f(g.u('force'), 1 - 0.75 * e.o);
      trace();
      deux.clearRect(0, 0, bl, bh);
      deux.drawImage(toile, 0, H, bl, bh, 0, 0, bl, bh);
      tour = 1 - tour;
      vieux = c;
    },
    detruire() { gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}
