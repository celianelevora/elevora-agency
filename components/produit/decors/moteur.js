/**
 * Le moteur des décors (Modules, Métiers) : une toile, plusieurs scènes calculées par la carte graphique, sans image.
 * Une scène est un texte GLSL qui définit « vec3 scene(vec2 u, vec2 p, float asp) » : u de 0 à 1, p centré (hauteur 1).
 * On peint une liste de morceaux : chaque morceau a sa scène, son rectangle (en pixels de la toile, depuis le haut) et
 * son avancée (0 à 1). Un seul morceau : un décor. Six : la mosaïque des métiers. Deux l'un sur l'autre : un passage.
 */

const SOMMET = `#version 300 es
in vec2 a; void main(){ gl_Position = vec4(a,0.,1.); }`;

const OUTILS = `#version 300 es
precision highp float;
uniform vec4 zone; uniform float t,avance,haut,voile,zoom; uniform vec2 souris; out vec4 sortie;
#define sat(x) clamp(x,0.,1.)
const float PI=3.14159265;
float al(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float al1(float x){ return fract(sin(x*127.1)*43758.5453); }
float br(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.); return mix(mix(al(i),al(i+vec2(1,0)),f.x),mix(al(i+vec2(0,1)),al(i+vec2(1,1)),f.x),f.y); }
const mat2 TOUR=mat2(.80,.60,-.60,.80);
float fbm(vec2 p){ float s=0.,a=.5; for(int i=0;i<5;i++){ s+=a*br(p); p=TOUR*p*2.03+17.3; a*=.5; } return s; }
float fbm3(vec2 p){ float s=0.,a=.55; for(int i=0;i<3;i++){ s+=a*br(p); p=TOUR*p*2.03+17.3; a*=.5; } return s; }
mat2 rot(float a){ float c=cos(a),s=sin(a); return mat2(c,s,-s,c); }
float boite(vec2 p,vec2 b){ vec2 d=abs(p)-b; return length(max(d,0.))+min(max(d.x,d.y),0.); }
float seg(vec2 p,vec2 a,vec2 b){ vec2 q=p-a,d=b-a; return length(q-d*sat(dot(q,d)/dot(d,d))); }
float plein(float d,float f){ return 1.-smoothstep(-f,f,d); }
/* une feuille en amande : 1 dedans, flou réglable */
float feuille(vec2 p,float l,float w,float f){ p.x/=l; float e=w*(1.-p.x*p.x)*(1.-.25*p.x); float g=f/l; return plein(abs(p.y)-max(e,0.),f)*smoothstep(-1.-g,-1.+g,p.x)*(1.-smoothstep(1.-2.5*g,1.+.5*g,p.x)); }
/* une branche qui part de l'origine vers la droite, et bouge un peu dans l'air */
float branche(vec2 p,float lon,float f,float g){ float s=0.; float v=sin(t*.55+g*7.)*.020+sin(t*.91+g*3.)*.012;
  p=rot(-v*2.)*p; float cy=.16*sin(p.x*2.2+g); s=plein(abs(p.y-cy)-.0035*(1.2-p.x/lon),f)*step(0.,p.x)*step(p.x,lon);
  for(int i=0;i<13;i++){ float k=(float(i)+.6)/13.; float x=k*lon; float c=(i%2==0)?1.:-1.; float a=c*(.85-.35*k)+sin(t*.8+g*5.+float(i)*1.7)*.07;
    vec2 q=p-vec2(x,.16*sin(x*2.2+g)); float L=lon*.115*(1.15-.6*k)*(.85+.3*al1(float(i)+g*9.)); q=rot(-a)*q; s=max(s,feuille(q-vec2(L*1.05,0.),L,L*.30,f)); }
  return s; }
`;

const FIN = `
void main(){
  vec2 u=(gl_FragCoord.xy-zone.xy)/zone.zw; float asp=zone.z/zone.w; u=(u-.5)/zoom+.5; vec2 p=(u-.5)*vec2(asp,1.);
  vec3 c=scene(u,p,asp);
  c+=(al(gl_FragCoord.xy)-.5)/190.;
  // le passage : la nouvelle scène entre par un bord souple, un peu irrégulier, qui monte
  float m=1.;
  if(avance<1.){ float b=(u.y*.72+u.x*.28)+(fbm3(p*2.6)-.5)*.30; m=1.-smoothstep(avance*1.5-.32,avance*1.5-.02,b); }
  sortie=vec4(c*m,m);
}`;

export function creerDecor(toile, scenes) {
  const gl = toile.getContext('webgl2', { antialias: false, alpha: true, premultipliedAlpha: true, depth: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true });
  if (!gl) return null;
  const parallele = gl.getExtension('KHR_parallel_shader_compile');
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const prets = {};
  const attentes = {};

  /** Compile une scène sans bloquer la page. */
  function charger(nom) {
    if (attentes[nom]) return attentes[nom];
    const p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, SOMMET], [gl.FRAGMENT_SHADER, OUTILS + scenes[nom] + FIN]]) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); }
    gl.bindAttribLocation(p, 0, 'a');
    gl.linkProgram(p);
    attentes[nom] = (async () => {
      while (parallele && !gl.isContextLost() && !gl.getProgramParameter(p, parallele.COMPLETION_STATUS_KHR)) await new Promise((r) => requestAnimationFrame(r));
      if (gl.isContextLost()) return false;
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.info(`Décor ${nom} sans WebGL : ` + (gl.getAttachedShaders(p) || []).map((s) => gl.getShaderInfoLog(s) || '').join(' ')); return false; }
      const u = {};
      for (const n of ['zone', 't', 'avance', 'haut', 'souris', 'voile', 'zoom']) u[n] = gl.getUniformLocation(p, n);
      prets[nom] = { p, u };
      return true;
    })();
    return attentes[nom];
  }

  return {
    charger,
    pret: (nom) => Boolean(prets[nom]),
    /** morceaux : [{ scene, x, y, w, h, avance, voile, zoom, t }]. voile 0 : sans la zone calme du texte. */
    peindre(morceaux, t, sx = 0, sy = 0) {
      if (gl.isContextLost()) return;
      gl.disable(gl.SCISSOR_TEST);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.SCISSOR_TEST);
      for (const m of morceaux) {
        const g = prets[m.scene];
        if (!g || m.w < 1 || m.h < 1) continue;
        const y = toile.height - m.y - m.h;
        gl.viewport(0, 0, toile.width, toile.height);
        gl.scissor(Math.round(m.x), Math.round(y), Math.round(m.w), Math.round(m.h));
        gl.useProgram(g.p);
        gl.uniform4f(g.u.zone, m.x, y, m.w, m.h);
        gl.uniform1f(g.u.t, m.t ?? t);
        gl.uniform1f(g.u.zoom, m.zoom ?? 1);
        gl.uniform1f(g.u.avance, m.avance ?? 1);
        gl.uniform1f(g.u.haut, m.h);
        gl.uniform1f(g.u.voile, m.voile ?? 1);
        gl.uniform2f(g.u.souris, sx, sy);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
    },
    detruire() { gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}
