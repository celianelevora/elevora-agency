// Le premier contexte 3D d'une page attend que la carte graphique soit libre, parfois plus d'une seconde.
// Ouvert ici, dans un ouvrier, cette attente ne fige pas la page (voir components/accueil/moteur/reveil.js).
const gl = new OffscreenCanvas(1, 1).getContext('webgl2', { powerPreference: 'high-performance' });
if (gl) gl.getParameter(gl.VERSION);
gl?.getExtension('WEBGL_lose_context')?.loseContext();
postMessage(1);
