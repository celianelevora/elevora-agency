/** Sans la 3D : chaque écran du logiciel se lit sous son texte, à la suite, encore manipulable. */
import { creerEcrans } from './ecrans/index';
import { creerFragments } from './ecrans/fragments';

/** @param {{ scene: HTMLElement, etats: any, tactile: boolean, logo: string }} o */
export function poserEcrans({ scene, etats, tactile, logo }) {
  const etroit = window.innerWidth / window.innerHeight < 0.8,
    U = etroit ? (window.innerWidth * 0.9) / 3.62 : Math.min((window.innerWidth * 0.8) / 9, 118);
  etats.variable('--U', U.toFixed(2) + 'px');
  const ecrans = creerEcrans({ calme: true, tactile, logo, occupe: () => {} });
  const fragments = creerFragments(ecrans, scene),
    poses = [];
  ecrans.etroit(etroit);
  ecrans.L.forEach((o, i) => {
    const z = document.createElement('div');
    z.className = 'ecrans fixe' + (etroit ? ' etroit' : '');
    z.append(o.el);
    o.el.classList.add('active');
    scene.querySelector(`[data-ecran="${i + 1}"]`)?.append(z);
    poses.push(z);
    o.raz?.();
    o.debut?.();
  });
  return {
    detruire() {
      fragments.detruire();
      ecrans.detruire();
      for (const z of poses) z.remove();
    },
  };
}
