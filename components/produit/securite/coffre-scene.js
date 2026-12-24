/**
 * La chambre forte (premier écran de la page Sécurité) : une porte ronde en acier brossé, ses deux couronnes, ses douze
 * verrous, et derrière le hublot la fiche d'un client. Tout est calculé, aucun modèle ni aucune image chargés.
 * e : { verrou 0 à 1, couronne et contre en radians, x et y la souris de -1 à 1, lueur 0 à 1 }
 */
import {
  ACESFilmicToneMapping, AdditiveBlending, BackSide, BoxGeometry, CanvasTexture, CircleGeometry, Color, CylinderGeometry, DirectionalLight, Group, InstancedMesh,
  LatheGeometry, Matrix4, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, Object3D, PCFShadowMap, PMREMGenerator, PerspectiveCamera,
  PlaneGeometry, PointLight, RepeatWrapping, SRGBColorSpace, Scene, ShaderMaterial, Shape, ShapeGeometry, Path, Vector2, WebGLRenderer,
} from 'three';

const toileDe = (l, h) => { const c = document.createElement('canvas'); c.width = l; c.height = h; return [c, c.getContext('2d')]; };

/** La fiche, la même personne inventée que partout ailleurs sur la page. */
function fiche() {
  const [c, g] = toileDe(1000, 1000);
  const css = getComputedStyle(document.querySelector('.cl') ?? document.body);
  const sans = css.getPropertyValue('--font-cl-poppins').trim() || css.fontFamily, serif = css.getPropertyValue('--serif').trim() || 'serif';
  g.beginPath(); g.roundRect(8, 8, 984, 984, 60); g.fillStyle = '#fbfcff'; g.fill();
  g.fillStyle = '#2f6fd0'; g.beginPath(); g.roundRect(84, 92, 150, 150, 38); g.fill();
  g.fillStyle = '#fff'; g.font = `600 60px ${sans}`; g.textAlign = 'center'; g.fillText('ÉD', 159, 189); g.textAlign = 'left';
  g.fillStyle = '#14161f'; g.font = `500 78px ${serif}`; g.fillText('Les Épis Dorés', 276, 164);
  g.fillStyle = '#4a536c'; g.font = `400 42px ${sans}`; g.fillText('Nadia Courtil', 278, 228);
  [['Téléphone', '06 00 00 00 00'], ['E-mail', 'nadia@epis-dores.exemple'], ['Devis en cours', 'Façade de vitrine']].forEach(([a, b], i) => {
    const y = 380 + i * 190; g.fillStyle = '#dfe6f3'; g.fillRect(84, y - 58, 832, 4);
    g.fillStyle = '#4a536c'; g.font = `400 38px ${sans}`; g.fillText(a, 84, y + 12); g.fillStyle = '#14161f'; g.font = `600 50px ${sans}`; g.fillText(b, 84, y + 80);
  });
  return c;
}

/** Le mur : des plaques d'acier, leurs joints et leurs rivets (relief et brillance). */
function mur() {
  const [c, g] = toileDe(1024, 1024);
  g.fillStyle = '#8a8a8a'; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 9000; i++) { const v = 120 + Math.random() * 36; g.fillStyle = `rgba(${v},${v},${v},.28)`; g.fillRect(Math.random() * 1024, Math.random() * 1024, 1 + Math.random() * 120, 1); }
  g.fillStyle = '#101010'; g.fillRect(0, 0, 1024, 7); g.fillRect(0, 0, 7, 1024);
  g.fillStyle = '#c9c9c9'; g.fillRect(0, 7, 1024, 3); g.fillRect(7, 0, 3, 1024);
  for (const [x, y] of [[52, 52], [980, 52], [52, 980], [980, 980], [516, 52], [516, 980]]) {
    const d = g.createRadialGradient(x - 3, y - 3, 1, x, y, 15); d.addColorStop(0, '#fff'); d.addColorStop(0.75, '#9a9a9a'); d.addColorStop(1, '#2a2a2a'); g.fillStyle = d; g.beginPath(); g.arc(x, y, 15, 0, 7); g.fill();
  }
  return c;
}

/** Le brossage circulaire : u fait le tour, v suit le rayon. */
function brosse() {
  const [c, g] = toileDe(512, 512);
  g.fillStyle = '#808080'; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y++) { const v = 96 + Math.random() * 70; g.fillStyle = `rgba(${v},${v},${v},.8)`; g.fillRect(0, y, 512, 1); }
  for (let i = 0; i < 2600; i++) { const v = Math.random() < 0.5 ? 70 : 200; g.fillStyle = `rgba(${v},${v},${v},.2)`; g.fillRect(Math.random() * 512, Math.random() * 512, 20 + Math.random() * 160, 1); }
  return c;
}

/** Le studio qui se reflète dans l'acier : une nuit bleue, trois panneaux de lumière. */
function studio(rendu) {
  const s = new Scene();
  s.add(new Mesh(new BoxGeometry(24, 24, 24), new MeshBasicMaterial({ color: 0x0c1428, side: BackSide })));
  const panneau = (l, h, x, y, z, c, f) => { const m = new Mesh(new PlaneGeometry(l, h), new MeshBasicMaterial({ color: new Color(c).multiplyScalar(f) })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  panneau(3.2, 13, -9, 2, 6, 0xdfeaff, 7);
  panneau(9, 1.6, 2, 9.5, 5, 0xffffff, 8);
  panneau(1.2, 9, 9.5, 0, 5, 0x86aef0, 5);
  panneau(12, 2, 0, -9, 7, 0x2a3a60, 2.2);
  panneau(1.6, 4, 5, 5, 9, 0xffd9a0, 3);
  const pm = new PMREMGenerator(rendu), t = pm.fromScene(s, 0.02); pm.dispose();
  return t.texture;
}

/** Une couronne tournée : profil (rayon, épaisseur), face vers la caméra. */
function tour(points, matiere, segments = 420) {
  const g = new LatheGeometry(points.map(([r, z]) => new Vector2(r, z)), segments); g.rotateX(Math.PI / 2);
  const m = new Mesh(g, matiere); m.castShadow = m.receiveShadow = true; return m;
}

/** @param {HTMLCanvasElement} toile */
export function creerCoffre(toile) {
  const rendu = new WebGLRenderer({ canvas: toile, antialias: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true });
  rendu.toneMapping = ACESFilmicToneMapping; rendu.toneMappingExposure = 0.92; rendu.shadowMap.enabled = true; rendu.shadowMap.type = PCFShadowMap;
  const scene = new Scene(), camera = new PerspectiveCamera(26, 1, 0.1, 60), tout = new Group(), porte = new Group();
  scene.background = new Color(0x070d20); scene.environment = studio(rendu); scene.add(tout); tout.add(porte);

  const texBrosse = new CanvasTexture(brosse()); texBrosse.wrapS = texBrosse.wrapT = RepeatWrapping; texBrosse.repeat.set(3, 1); texBrosse.anisotropy = 8;
  const acier = new MeshPhysicalMaterial({ color: 0xb4bfd0, metalness: 1, roughness: 0.46, roughnessMap: texBrosse, bumpMap: texBrosse, bumpScale: 0.25, anisotropy: 0.8, envMapIntensity: 1.1 });
  const sombre = new MeshPhysicalMaterial({ color: 0x46546f, metalness: 1, roughness: 0.6, roughnessMap: texBrosse, anisotropy: 0.7, envMapIntensity: 0.95 });
  const poli = new MeshStandardMaterial({ color: 0xdfe6f1, metalness: 1, roughness: 0.16 });
  const laiton = new MeshStandardMaterial({ color: 0xd8b06a, metalness: 1, roughness: 0.28 });
  const noir = new MeshStandardMaterial({ color: 0x0b1226, metalness: 0.7, roughness: 0.6 });

  // le mur et son collier
  const texMur = new CanvasTexture(mur()); texMur.wrapS = texMur.wrapT = RepeatWrapping; texMur.repeat.set(0.28, 0.28); texMur.offset.set(0.22, 0.36); texMur.anisotropy = 8;
  const plaque = new Shape([[-17, -9], [17, -9], [17, 9], [-17, 9]].map(([x, y]) => new Vector2(x, y))), trou = new Path(); trou.absarc(0, 0, 2.3, 0, Math.PI * 2, true); plaque.holes.push(trou);
  const fond = new Mesh(new ShapeGeometry(plaque, 96), new MeshStandardMaterial({ color: 0x2c3a5a, metalness: 0.8, roughness: 0.74, roughnessMap: texMur, bumpMap: texMur, bumpScale: 2.2, envMapIntensity: 0.55 }));
  fond.position.z = -0.34; fond.receiveShadow = true; tout.add(fond);
  tout.add(tour([[2.68, -0.34], [2.68, -0.08], [2.6, 0], [2.24, 0], [2.18, -0.06], [2.18, -0.5]], sombre));
  tout.add(tour([[2.62, -0.02], [2.6, 0.02], [2.56, 0.02], [2.54, -0.02]], poli));

  // la porte : le corps, puis les deux couronnes qui tournent
  porte.add(tour([[2.13, -0.5], [2.13, 0], [2.07, 0.07], [1.9, 0.07], [1.88, 0.03], [1.0, 0.03], [1.0, -0.6]], sombre));
  const couronne = new Group(), contre = new Group(); porte.add(couronne, contre);
  couronne.add(tour([[1.86, 0.02], [1.86, 0.15], [1.82, 0.19], [1.55, 0.19], [1.51, 0.15], [1.51, 0.02]], acier));
  contre.add(tour([[1.46, 0.02], [1.46, 0.24], [1.41, 0.29], [1.17, 0.29], [1.12, 0.24], [1.12, 0.02]], acier));
  porte.add(tour([[1.1, 0], [1.1, 0.3], [1.06, 0.34], [1.03, 0.34], [0.99, 0.3], [0.99, -0.6]], poli));

  const o = new Object3D(), M = new Matrix4();
  const semer = (parent, geo, mat, n, poser) => { const m = new InstancedMesh(geo, mat, n); m.castShadow = true; for (let i = 0; i < n; i++) { o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.setScalar(1); poser(o, i, (i / n) * Math.PI * 2); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.instanceMatrix.needsUpdate = true; parent.add(m); return m; };
  const rond = (r, z) => (x, i, a) => { x.position.set(Math.cos(a) * r, Math.sin(a) * r, z); x.rotation.z = a; };
  // graduations du cadran : une longue en laiton toutes les six
  semer(couronne, new BoxGeometry(0.1, 0.012, 0.012), noir, 72, (x, i, a) => { if (i % 6 === 0) x.scale.setScalar(0.001); rond(1.76, 0.192)(x, i, a); });
  semer(couronne, new BoxGeometry(0.2, 0.024, 0.02), laiton, 12, rond(1.7, 0.193));
  // vis de la contre-couronne, creux et têtes
  const vis = new CylinderGeometry(0.058, 0.064, 0.05, 28); vis.rotateX(Math.PI / 2);
  semer(contre, vis, poli, 8, rond(1.29, 0.305));
  semer(contre, new BoxGeometry(0.076, 0.013, 0.01), noir, 8, (x, i, a) => { rond(1.29, 0.331)(x, i, a); x.rotation.z = a * 2.7; });
  const rivet = new CylinderGeometry(0.042, 0.05, 0.04, 22); rivet.rotateX(Math.PI / 2);
  semer(tout, rivet, poli, 24, (x, i, a) => rond(2.4, 0.015)(x, i, a + Math.PI / 24));
  // les verrous : douze barres d'acier poli dans leur guide, de la porte vers le mur
  const guide = new BoxGeometry(0.2, 0.27, 0.13), barre = new CylinderGeometry(0.066, 0.066, 0.62, 28); barre.rotateZ(Math.PI / 2);
  semer(porte, guide, sombre, 12, (x, i, a) => rond(1.99, 0.12)(x, i, a));
  semer(tout, new BoxGeometry(0.17, 0.25, 0.12), sombre, 12, (x, i, a) => rond(2.38, 0.07)(x, i, a));
  const barres = semer(porte, barre, poli, 12, (x, i, a) => rond(2, 0.12)(x, i, a));

  // la chambre, derrière le hublot : la fiche, éclairée
  const texFiche = new CanvasTexture(fiche()); texFiche.colorSpace = SRGBColorSpace; texFiche.anisotropy = 8;
  const niche = new Mesh(new CircleGeometry(1.2, 64), new MeshBasicMaterial({ color: 0x173a86, toneMapped: false })); niche.position.z = -0.62; tout.add(niche);
  const papier = new Mesh(new PlaneGeometry(1.38, 1.38), new MeshBasicMaterial({ map: texFiche, transparent: true, toneMapped: false })); papier.position.z = -0.42; tout.add(papier);
  const lueur = new PointLight(0xa9c8ff, 0, 6, 1.6); lueur.position.set(0, 0, 0.9); tout.add(lueur);
  const verre = new Mesh(new CircleGeometry(1, 64), new ShaderMaterial({
    transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { d: { value: 0 } },
    vertexShader: 'varying vec2 u; void main(){ u=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 u; uniform float d; float b(float x,float c,float l,float f){ return smoothstep(c-l-f,c-l,x)*(1.-smoothstep(c+l,c+l+f,x)); }
      void main(){ float r=length(u), x=u.x*.82+u.y*.57+d*.35; float a=b(x,-.62,.10,.02)*.075+b(x,-.42,.03,.015)*.05+b(x,.80,.05,.02)*.05; a+=smoothstep(.80,1.,r)*.22; gl_FragColor=vec4(vec3(.72,.84,1.)*a,1.); }`,
  })); verre.position.z = 0.16; tout.add(verre);

  const cle = new DirectionalLight(0xeaf1ff, 3.1); cle.position.set(-5, 6, 7); cle.castShadow = true; cle.shadow.mapSize.set(2048, 2048);
  Object.assign(cle.shadow.camera, { left: -3.4, right: 3.4, top: 3.4, bottom: -3.4, near: 1, far: 20 }); cle.shadow.bias = -0.0006; cle.shadow.radius = 5;
  tout.add(cle, cle.target);
  const bleue = new DirectionalLight(0x7ea4e8, 1.1); bleue.position.set(7, -1, 5); tout.add(bleue);

  let finesse = 1, base = 0;
  return {
    /** Place la porte : à droite du texte quand il y a la place, au milieu sinon. */
    taille(q = finesse) {
      finesse = q;
      const l = toile.clientWidth, h = toile.clientHeight; if (!l || !h) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2) * (0.6 + 0.4 * q);
      rendu.setPixelRatio(Math.min(dpr, 3440 / l)); rendu.setSize(l, h, false);
      const asp = l / h, large = window.innerWidth > 1000; camera.aspect = asp;
      const z = large ? (asp > 2.2 ? 11.6 : 12.4) : Math.max(11.6, 5.7 / asp / (2 * Math.tan((13 * Math.PI) / 180)));
      camera.position.set(0, 0, z); camera.lookAt(0, 0, 0); camera.updateProjectionMatrix();
      const demi = Math.tan((13 * Math.PI) / 180) * z * asp;
      tout.position.x = large ? Math.max(demi * 0.46, 2.72 + demi * 0.09) : 0; tout.position.y = large ? 0 : 0.02;
      base = large ? -0.3 : -0.12;
    },
    image(e) {
      tout.rotation.set(0.05 + e.y * 0.045, base + e.x * 0.085, 0);
      couronne.rotation.z = e.couronne; contre.rotation.z = e.contre;
      const r = 1.86 + 0.24 * e.verrou;
      for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; M.makeRotationZ(a); M.setPosition(Math.cos(a) * r, Math.sin(a) * r, 0.12); barres.setMatrixAt(i, M); }
      barres.instanceMatrix.needsUpdate = true;
      cle.position.set(-5 + e.x * 2.4, 6 + e.y * 1.6, 7); lueur.intensity = 6 * e.lueur;
      papier.material.color.setScalar(0.25 + 0.75 * e.lueur); niche.material.color.setRGB(0.012 + 0.03 * e.lueur, 0.03 + 0.09 * e.lueur, 0.09 + 0.26 * e.lueur);
      verre.material.uniforms.d.value = e.x;
      rendu.render(scene, camera);
    },
    detruire() {
      scene.traverse((x) => { x.geometry?.dispose(); });
      for (const t of [texBrosse, texMur, texFiche, scene.environment]) t.dispose();
      rendu.dispose(); rendu.forceContextLoss();
    },
  };
}
