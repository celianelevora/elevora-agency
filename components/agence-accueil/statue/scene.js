// La statue blanche des questions : maillage, lumières et boucle de rendu (voir StatueBlanche.tsx).
// Chaque point reste sur le rayon de son pixel : au repos, vu de face, on retrouve exactement l'image.
import * as THREE from 'three';
import normales from './normales.webp';
import relief from './relief.webp';

const IMAGE = '/agence/statue-blanche.webp';
const [L, H, PROFOND, FOCALE] = [760, 2000, 700, 3200];
/* la toile déborde un peu de l'image, pour que la statue puisse tourner sans être rognée */
const BORD = { x: 0.07, y: 0.03 };

const SOMMET = /* glsl */ `
varying vec2 v; varying vec3 pos; varying mat3 tourne;
void main(){ v = uv; tourne = mat3(modelMatrix); pos = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(pos, 1.); }`;

const FRAGMENT = /* glsl */ `
precision highp float;
uniform sampler2D tC, tN; uniform vec2 souris; uniform float temps, present;
varying vec2 v; varying vec3 pos; varying mat3 tourne;
float diffus(vec3 n, vec3 l){ float d = clamp(dot(n, l) * .62 + .38, 0., 1.); return d * d; }
void main(){
  float a = texture2D(tC, v).a;
  if (a < .004) discard;
  vec3 c = texture2D(tC, v).rgb;
  vec3 n = normalize(tourne * (texture2D(tN, v).rgb * 2. - 1.));
  vec3 oeil = normalize(cameraPosition - pos);
  // la lumière principale suit la souris : ce qui change par rapport au repos seulement
  vec3 clef0 = normalize(vec3(-.5, .45, .75)), clef = normalize(vec3(-.5 + souris.x * .9 + .25 * sin(temps * .19), .45 + souris.y * .5, .75));
  vec3 o = c * (.66 + .5 * diffus(n, clef)) / (.66 + .5 * diffus(n, clef0));
  // les deux reflets tournent autour du marbre, plus francs sur les bords
  float bord = .05 + .95 * pow(1. - clamp(dot(n, oeil), 0., 1.), 1.4);
  float t = temps * .26;
  vec3 lr = normalize(vec3(cos(t) * 1. + souris.x * .4, .25 + .35 * sin(t * .7), .35 + .25 * sin(t)));
  vec3 lb = normalize(vec3(cos(t + 2.7) * 1. + souris.x * .4, -.15 + .3 * sin(t * .9 + 1.), .35 + .25 * sin(t + 2.7)));
  float kr = smoothstep(.3, 1., dot(n, lr)) * bord, kb = smoothstep(.3, 1., dot(n, lb)) * bord;
  o = mix(o, o * vec3(1.02, .78, .88) + vec3(.1, .02, .05), kr * .75);
  o = mix(o, o * vec3(.76, .87, 1.05) + vec3(.02, .05, .12), kb * .75);
  o += vec3(1., .62, .8) * pow(max(dot(n, normalize(lr + oeil)), 0.), 36.) * .1 + vec3(.6, .76, 1.) * pow(max(dot(n, normalize(lb + oeil)), 0.), 36.) * .1;
  gl_FragColor = vec4(min(o, 1.), a * present);
}`;

export async function creerStatueBlanche(cadre) {
  const lire = async (url, brut = false) => {
    const b = await (await fetch(url)).blob();
    return createImageBitmap(b, brut ? { premultiplyAlpha: 'none', colorSpaceConversion: 'none' } : { premultiplyAlpha: 'none' });
  };
  const [couleur, normale, prof] = await Promise.all([lire(IMAGE), lire(normales.src, true), lire(relief.src, true)]);

  const toile = document.createElement('canvas');
  toile.className = 'ga-statue__toile';
  toile.setAttribute('aria-hidden', 'true');
  const rendu = new THREE.WebGLRenderer({ canvas: toile, alpha: true, antialias: true, premultipliedAlpha: false, powerPreference: 'high-performance' });
  rendu.outputColorSpace = THREE.LinearSRGBColorSpace;

  // la profondeur, lue une fois
  const { width: l, height: h } = prof;
  const k = document.createElement('canvas');
  k.width = l;
  k.height = h;
  const x2d = k.getContext('2d', { willReadFrequently: true });
  if (!x2d) return;
  x2d.drawImage(prof, 0, 0);
  const d = x2d.getImageData(0, 0, l, h).data;

  // chaque point reste sur le rayon de son pixel : vu de face, on retrouve exactement l'image
  const pas = innerWidth < 1024 ? 3 : 2;
  const nx = Math.floor((l - 1) / pas) + 2, // une colonne de plus, hors image, à droite
    ny = Math.floor((h - 1) / pas) + 1;
  const points = new Float32Array(nx * ny * 3),
    uv = new Float32Array(nx * ny * 2);
  const PIVOT = 200;
  for (let j = 0, o = 0; j < ny; j++)
    for (let i = 0; i < nx; i++, o++) {
      const a = Math.min(i * pas, l - 1),
        b = Math.min(j * pas, h - 1),
        z = ((d[(b * l + a) * 4] * 256 + d[(b * l + a) * 4 + 1]) / 65535) * PROFOND - PIVOT;
      const u = (a + 0.5) / l,
        w = (b + 0.5) / h,
        loin = (FOCALE - z) / FOCALE;
      points[o * 3] = ((i === nx - 1 ? 1.1 : u) - 0.5) * L * loin;
      points[o * 3 + 1] = (0.5 - w) * H * loin;
      points[o * 3 + 2] = z;
      uv[o * 2] = u;
      uv[o * 2 + 1] = w;
    }
  const faces = new Uint32Array((nx - 1) * (ny - 1) * 6);
  for (let j = 0, q = 0; j < ny - 1; j++)
    for (let i = 0; i < nx - 1; i++) {
      const a = j * nx + i;
      faces.set([a, a + nx, a + 1, a + 1, a + nx, a + nx + 1], q);
      q += 6;
    }
  const forme = new THREE.BufferGeometry();
  forme.setAttribute('position', new THREE.BufferAttribute(points, 3));
  forme.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  forme.setIndex(new THREE.BufferAttribute(faces, 1));

  const texture = (img, mip) => {
    const t = new THREE.Texture(img);
    t.colorSpace = THREE.NoColorSpace;
    t.flipY = false;
    t.minFilter = mip ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter;
    t.generateMipmaps = mip;
    t.needsUpdate = true;
    return t;
  };
  const u = {
    tC: { value: texture(couleur, true) },
    tN: { value: texture(normale, true) },
    souris: { value: new THREE.Vector2() },
    temps: { value: 0 },
    present: { value: 0 },
  };
  const matiere = new THREE.ShaderMaterial({ uniforms: u, vertexShader: SOMMET, fragmentShader: FRAGMENT, transparent: true, side: THREE.DoubleSide });
  const buste = new THREE.Mesh(forme, matiere);
  buste.frustumCulled = false;
  const scene = new THREE.Scene().add(buste);
  const hautVu = H * (1 + 2 * BORD.y);
  const camera = new THREE.PerspectiveCamera((2 * Math.atan(hautVu / 2 / FOCALE) * 180) / Math.PI, (L * (1 + 2 * BORD.x)) / hautVu, 100, FOCALE * 2);
  camera.position.z = FOCALE;

  const tailler = () => {
    const r = toile.getBoundingClientRect();
    if (!r.width) return;
    rendu.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    rendu.setSize(r.width, r.height, false);
  };
  const vise = { x: 0, y: 0 };
  const souris = (e) => {
    if (e.pointerType !== 'mouse') return;
    vise.x = (e.clientX / innerWidth) * 2 - 1;
    vise.y = 1 - (e.clientY / innerHeight) * 2;
  };

  let image = 0,
    avant = 0,
    vu = false;
  const boucle = (t) => {
    image = 0;
    if (!vu || document.hidden) return;
    const dt = Math.min(0.05, (t - (avant || t)) / 1000);
    avant = t;
    u.temps.value += dt;
    u.present.value = Math.min(1, u.present.value + dt / 0.6);
    u.souris.value.x += (vise.x - u.souris.value.x) * Math.min(1, dt * 2.5);
    u.souris.value.y += (vise.y - u.souris.value.y) * Math.min(1, dt * 2.5);
    const doux = u.present.value;
    buste.rotation.y = doux * (Math.sin(u.temps.value * 0.21) * 0.045 + u.souris.value.x * 0.06);
    buste.rotation.x = doux * -u.souris.value.y * 0.025;
    rendu.render(scene, camera);
    if (u.present.value >= 1) cadre.classList.add('est-vivante');
    image = requestAnimationFrame(boucle);
  };
  const reprendre = () => {
    avant = 0;
    if (!image && vu && !document.hidden) image = requestAnimationFrame(boucle);
  };

  cadre.appendChild(toile);
  tailler();
  await rendu.compileAsync(scene, camera);
  const vigie = new IntersectionObserver((e) => {
    vu = e[0].isIntersecting;
    reprendre();
  });
  const taille = new ResizeObserver(tailler);
  vigie.observe(cadre);
  taille.observe(toile);
  addEventListener('pointermove', souris, { passive: true });
  document.addEventListener('visibilitychange', reprendre);

  const ranger = () => {
    cancelAnimationFrame(image);
    vu = false;
    vigie.disconnect();
    taille.disconnect();
    removeEventListener('pointermove', souris);
    document.removeEventListener('visibilitychange', reprendre);
    toile.remove();
    cadre.classList.remove('est-vivante');
  };
  toile.addEventListener('webglcontextlost', ranger);
  return () => {
    ranger();
    forme.dispose();
    matiere.dispose();
    for (const t of [u.tC, u.tN]) t.value.dispose();
    rendu.dispose();
  };
}
