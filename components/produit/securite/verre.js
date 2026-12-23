/** La fiche client sous sa cloche de verre (première image de la page Sécurité). Tout est calculé, aucun modèle chargé. */
import {
  CanvasTexture, CylinderGeometry, DirectionalLight, DoubleSide, Group, HemisphereLight, LatheGeometry, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  PerspectiveCamera, PlaneGeometry, SRGBColorSpace, Scene, ShaderMaterial, SphereGeometry, TorusGeometry, Vector2, WebGLRenderer,
} from 'three';

const VERRE_V = `varying vec3 n; varying vec3 v; varying float h; varying vec3 o;
void main(){ vec4 p=modelViewMatrix*vec4(position,1.); n=normalize(normalMatrix*normal); v=normalize(-p.xyz); h=position.y; o=position; gl_Position=projectionMatrix*p; }`;
const VERRE_F = `varying vec3 n; varying vec3 v; varying float h; varying vec3 o; uniform float lum; uniform float dos;
float bande(float x,float c,float l,float f){ return smoothstep(c-l-f,c-l,x)*(1.-smoothstep(c+l,c+l+f,x)); }
void main(){
  vec3 N=normalize(n); float face=abs(dot(N,normalize(v))); float bord=pow(1.-face,2.4);
  float x=N.x*sign(N.z+.0001)+lum*.12;
  // deux fenêtres se reflètent, coupées par leur traverse
  float r=bande(x,-.60,.055,.03)*.95+bande(x,-.44,.018,.02)*.6+bande(x,.70,.03,.03)*.5;
  r*=smoothstep(.10,.5,h)*(1.-smoothstep(1.7,2.35,h))*(1.-.75*bande(h,1.18,.02,.012));
  float haut=smoothstep(.55,1.,N.y)*smoothstep(.0,.6,-x+.35)*.55;
  vec3 c=mix(vec3(.80,.89,1.),vec3(.26,.43,.72),smoothstep(.45,1.,bord));
  float a=.045+bord*.62+pow(bord,6.)*.3;
  c=mix(c,vec3(1.),clamp(r+haut,0.,1.)); a=max(a,(r+haut)*.86);
  a*=mix(1.,.42,dos);
  gl_FragColor=vec4(c,a);
}`;

function fiche() {
  const c = document.createElement('canvas'); c.width = 900; c.height = 1140;
  const g = c.getContext('2d');
  const css = getComputedStyle(document.querySelector('.cl') ?? document.body);
  const sans = css.getPropertyValue('--font-cl-poppins').trim() || css.fontFamily, serif = css.getPropertyValue('--serif').trim() || 'serif';
  g.beginPath(); g.roundRect(6, 6, 888, 1128, 54); g.fillStyle = '#fff'; g.fill(); g.strokeStyle = '#dbe4f4'; g.lineWidth = 3; g.stroke();
  g.fillStyle = '#2f6fd0'; g.beginPath(); g.roundRect(66, 72, 132, 132, 34); g.fill();
  g.fillStyle = '#fff'; g.font = `600 52px ${sans}`; g.textAlign = 'center'; g.fillText('ÉD', 132, 157); g.textAlign = 'left';
  g.fillStyle = '#14161f'; g.font = `500 62px ${serif}`; g.fillText('Les Épis Dorés', 234, 132);
  g.fillStyle = '#59607a'; g.font = `400 34px ${sans}`; g.fillText('Nadia Courtil', 234, 188);
  const l = [['Téléphone', '06 00 00 00 00'], ['E-mail', 'nadia@epis-dores.exemple'], ['Devis en cours', 'Façade de vitrine'], ['Dernier échange', 'Mardi, 16 h 20']];
  l.forEach(([a, b], i) => {
    const y = 300 + i * 150; g.fillStyle = '#e1e7f3'; g.fillRect(66, y - 44, 768, 3);
    g.fillStyle = '#59607a'; g.font = `400 31px ${sans}`; g.fillText(a, 66, y + 12); g.fillStyle = '#14161f'; g.font = `600 39px ${sans}`; g.fillText(b, 66, y + 66);
  });
  g.fillStyle = '#dcf5ea'; g.beginPath(); g.roundRect(66, 950, 356, 90, 45); g.fill(); g.fillStyle = '#0f7350'; g.font = `600 35px ${sans}`; g.fillText('Client fidèle', 128, 1007);
  return c;
}

function ombre() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  const d = g.createRadialGradient(128, 128, 20, 128, 128, 128); d.addColorStop(0, 'rgba(26,52,112,.55)'); d.addColorStop(0.55, 'rgba(26,52,112,.2)'); d.addColorStop(1, 'rgba(26,52,112,0)');
  g.fillStyle = d; g.fillRect(0, 0, 256, 256); return c;
}

/** @param {HTMLCanvasElement} toile */
export function creerCloche(toile) {
  const rendu = new WebGLRenderer({ canvas: toile, alpha: true, antialias: true, powerPreference: 'low-power' });
  rendu.setClearColor(0, 0);
  const scene = new Scene(), camera = new PerspectiveCamera(26.4, 1, 0.1, 40), tout = new Group();
  camera.position.set(0, 2.15, 8.1); camera.lookAt(0, 1.2, 0);
  scene.add(tout, new HemisphereLight(0xffffff, 0x9db7e6, 2.1));
  const soleil = new DirectionalLight(0xffffff, 1.7); soleil.position.set(-3, 5, 4); scene.add(soleil);

  const texOmbre = new CanvasTexture(ombre());
  const sol = new Mesh(new PlaneGeometry(3.7, 2.5), new MeshBasicMaterial({ map: texOmbre, transparent: true, depthWrite: false })); sol.rotation.x = -Math.PI / 2; sol.position.y = -0.3;
  const socle = new Mesh(new CylinderGeometry(1.52, 1.6, 0.24, 96), new MeshStandardMaterial({ color: 0xeaf1fd, roughness: 0.5 })); socle.position.y = -0.14;
  const cercle = new Mesh(new TorusGeometry(1.3, 0.022, 12, 120), new MeshStandardMaterial({ color: 0x2f6fd0, roughness: 0.35 })); cercle.rotation.x = Math.PI / 2; cercle.position.y = -0.012;
  tout.add(sol, socle, cercle);

  const tex = new CanvasTexture(fiche()); tex.colorSpace = SRGBColorSpace; tex.anisotropy = 8;
  const plan = new PlaneGeometry(1.24, 1.57), papier = new Group();
  for (let i = 2; i >= 0; i--) {
    const f = new Mesh(plan, new MeshBasicMaterial(i ? { map: tex, color: i === 2 ? 0xb9cbe9 : 0xd8e4f7, transparent: true } : { map: tex, transparent: true }));
    f.position.set(i * 0.085, i * 0.045, -i * 0.16); f.renderOrder = 3 - i; papier.add(f);
  }
  papier.scale.setScalar(1.12); papier.position.set(-0.05, 0.94, 0.12); papier.rotation.set(-0.05, 0.3, 0); tout.add(papier);
  const pied = new Mesh(new PlaneGeometry(1.9, 0.8), new MeshBasicMaterial({ map: texOmbre, transparent: true, depthWrite: false })); pied.rotation.x = -Math.PI / 2; pied.position.set(0, 0.004, 0); pied.renderOrder = 0; tout.add(pied);

  const profil = [new Vector2(1.2, 0), new Vector2(1.225, 0.02), new Vector2(1.2, 0.05)];
  for (let i = 1; i <= 8; i++) profil.push(new Vector2(1.18, 0.05 + (i / 8) * 1.15));
  for (let i = 1; i <= 40; i++) { const a = (i / 40) * (Math.PI / 2); profil.push(new Vector2(Math.max(0.001, 1.18 * Math.cos(a)), 1.2 + 1.14 * Math.sin(a))); }
  const forme = new LatheGeometry(profil, 128), cloche = new Group(), lum = { value: 0 };
  const verre = (dos) => new ShaderMaterial({ vertexShader: VERRE_V, fragmentShader: VERRE_F, uniforms: { lum, dos: { value: dos } }, transparent: true, depthWrite: false, side: dos ? 1 : 0 });
  const arriere = new Mesh(forme, verre(1)), avant = new Mesh(forme, verre(0)); arriere.renderOrder = 0; avant.renderOrder = 8;
  const bouton = new Mesh(new SphereGeometry(0.135, 40, 28), new MeshStandardMaterial({ color: 0x3b79d4, roughness: 0.22, metalness: 0.1, side: DoubleSide })); bouton.position.y = 2.5; bouton.renderOrder = 9;
  const col = new Mesh(new CylinderGeometry(0.05, 0.085, 0.09, 32), bouton.material); col.position.y = 2.36; cloche.add(arriere, avant, col, bouton); tout.add(cloche);

  return {
    taille() {
      const r = toile.getBoundingClientRect(); if (!r.width) return;
      rendu.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); rendu.setSize(r.width, r.height, false);
      camera.aspect = r.width / r.height; camera.fov = camera.aspect < 1 ? 26.4 / camera.aspect : 26.4; camera.updateProjectionMatrix();
    },
    /** leve : hauteur de la cloche ; x, y : souris (−1 à 1). @param {{ leve: number, x: number, y: number }} e */
    image({ leve, x, y }) {
      cloche.position.y = leve; cloche.rotation.z = -leve * 0.05; lum.value = x + leve * 1.4;
      tout.rotation.y = x * 0.07; tout.rotation.x = y * 0.018;
      rendu.render(scene, camera);
    },
    detruire() {
      scene.traverse((o) => { if (o instanceof Mesh) { o.geometry.dispose(); (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose()); } });
      tex.dispose(); texOmbre.dispose(); rendu.dispose();
    },
  };
}
