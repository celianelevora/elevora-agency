// La statue blanche des questions : l'image d'origine, rééclairée en direct d'après une carte de relief
// (scripts/statue/relief.mjs). La toile ne montre que la statue ; au repos, c'est l'image elle-même.
import * as THREE from 'three';
import normales from './normales.webp';
import relief from './relief.webp';

/* la part de public/faq-fond.webp qu'occupe la statue : contre le bord droit */
const [X, L, H] = [1288, 760, 2000];

const SOMMET = /* glsl */ `
varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }`;

const FRAGMENT = /* glsl */ `
precision highp float;
uniform sampler2D tC, tN, tR; uniform vec2 souris; uniform float temps, present;
varying vec2 v;
float diffus(vec3 n, vec3 l){ float d = clamp(dot(n, l) * .62 + .38, 0., 1.); return d * d; }
float fond(vec2 q){ vec3 t = texture2D(tR, q).rgb; return (t.r * 256. + t.g) / 257.; }
void main(){
  vec2 q = vec2(v.x, 1. - v.y);
  float a = texture2D(tR, q).b * present;
  if (a < .004) discard;
  // un léger effet de volume : ce qui est en avant glisse un peu avec la souris
  float z = (fond(q) + fond(q + vec2(.03, 0.)) + fond(q - vec2(.03, 0.)) + fond(q + vec2(0., .012)) + fond(q - vec2(0., .012))) / 5.;
  vec2 r = q - souris * vec2(.012, -.004) * (z - .3) * a;
  vec3 c = texture2D(tC, r).rgb;
  vec3 n = normalize(texture2D(tN, r).rgb * 2. - 1.);
  // la lumière principale suit la souris : seul ce qui change par rapport au repos compte
  vec3 clef0 = normalize(vec3(-.5, .45, .75));
  vec3 clef = normalize(vec3(-.5 + souris.x * .5 + .25 * sin(temps * .23), .45 + souris.y * .35, .75));
  // la lumière éclaircit ce qu'elle gagne et n'assombrit presque pas : le marbre reste blanc
  float gain = diffus(n, clef) - diffus(n, clef0);
  vec3 o = c + (1. - c) * max(gain, 0.) * .6 + c * min(gain, 0.) * .05;
  // les deux reflets, rose et bleu, tournent autour du marbre
  float bord = .08 + .92 * pow(1. - clamp(n.z, 0., 1.), 1.2);
  float t = temps * .32;
  vec3 lr = normalize(vec3(cos(t) + souris.x * .4, .25 + .35 * sin(t * .7), .4 + .25 * sin(t)));
  vec3 lb = normalize(vec3(cos(t + 2.7) + souris.x * .4, -.15 + .3 * sin(t * .9 + 1.), .4 + .25 * sin(t + 2.7)));
  float kr = smoothstep(.3, 1., dot(n, lr)) * bord, kb = smoothstep(.3, 1., dot(n, lb)) * bord;
  // le marbre reste du marbre : les reflets teintent sans assombrir
  o = mix(o, o * vec3(1.02, .9, .95) + vec3(.05, .005, .02), kr * .55);
  o = mix(o, o * vec3(.93, .97, 1.02) + vec3(.012, .026, .055), kb * .55);
  gl_FragColor = vec4(min(o, 1.), a);
}`;

export async function creerStatueBlanche(cadre) {
  const lire = async (url, ...decoupe) => {
    const b = await (await fetch(url)).blob();
    return createImageBitmap(b, ...decoupe, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
  };
  const images = await Promise.all([lire('/faq-fond.webp', X, 0, L, H), lire(normales.src), lire(relief.src)]);

  const toile = document.createElement('canvas');
  toile.className = 'ga-statue__toile';
  const rendu = new THREE.WebGLRenderer({ canvas: toile, alpha: true });
  rendu.outputColorSpace = THREE.LinearSRGBColorSpace;
  const textures = images.map((img) => {
    const t = new THREE.Texture(img);
    t.colorSpace = THREE.NoColorSpace;
    t.flipY = false;
    t.minFilter = THREE.LinearFilter;
    t.generateMipmaps = false;
    t.needsUpdate = true;
    return t;
  });
  const u = {
    tC: { value: textures[0] },
    tN: { value: textures[1] },
    tR: { value: textures[2] },
    souris: { value: new THREE.Vector2() },
    temps: { value: 0 },
    present: { value: 0 },
  };
  const forme = new THREE.PlaneGeometry(2, 2);
  const matiere = new THREE.ShaderMaterial({ uniforms: u, vertexShader: SOMMET, fragmentShader: FRAGMENT, transparent: true });
  const scene = new THREE.Scene().add(new THREE.Mesh(forme, matiere));
  const camera = new THREE.Camera();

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
    u.present.value = Math.min(1, u.present.value + dt / 0.8);
    u.souris.value.x += (vise.x - u.souris.value.x) * Math.min(1, dt * 2.5);
    u.souris.value.y += (vise.y - u.souris.value.y) * Math.min(1, dt * 2.5);
    rendu.render(scene, camera);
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
  };
  toile.addEventListener('webglcontextlost', ranger);
  return () => {
    ranger();
    forme.dispose();
    matiere.dispose();
    for (const t of textures) t.dispose();
    rendu.dispose();
  };
}
