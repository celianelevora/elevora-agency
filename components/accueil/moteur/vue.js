/**
 * LE MOTEUR de l'accueil (modèle validé par Célian le 23/12/2026) : une caméra, deux partitions, un rendu par
 * image. Chargé après le premier affichage (CoquilleAccueil), il prend le relais de l'image de la statue.
 * Il s'arrête quand la scène n'est plus à l'écran ou que l'onglet est caché.
 */
import * as THREE from 'three';
import gsap from 'gsap';
import { creerDecors } from './decors';
import { creerCadrage, creerPartitions, ARRETS, OU, PORTRAIT, REPOS } from './partitions';
import { creerEcrans } from './ecrans/index';
import { reveillerCarte } from './reveil';
import { creerFragments } from './ecrans/fragments';
import { creerPlacement } from './ecrans-places';
import { auCalme, rendrePlace, sansBouger } from './etats';
import { creerNavigation, defiler } from './navigation';
import { MESURES as M } from './statue';

const D2 = Math.PI / 180,
  F = M.f,
  Y = new THREE.Vector3(0, 1, 0),
  /** Le bas de l'en-tête posé sur la scène (26 + 85 px, entetes.css) et un peu d'air : la fenêtre du CRM commence dessous. */
  SOUS_TETE = 118;
const image = () => new Promise((f) => requestAnimationFrame(f));

/**
 * @param {object} o
 * @param {HTMLElement} o.piste ce qui défile
 * @param {HTMLElement} o.scene ce qui reste à l'écran
 * @param {HTMLElement} o.hoteToile @param {HTMLElement} o.hoteEcrans des hôtes vides, remplis ici
 * @param {any} o.etats @param {any} o.bascule
 * @param {boolean} o.calme @param {boolean} o.tactile
 * @param {string} o.logo adresse du logo blanc
 * @param {{ titre: string, ecran: string }} o.polices noms réels des polices
 * @param {AbortSignal} o.signal la page a changé : on abandonne
 * @param {() => void} o.surPerte la carte graphique a lâché : place au repli
 */
export async function demarrer({ piste, scene, hoteToile, hoteEcrans, etats, bascule, calme, tactile, logo, polices, signal, surPerte }) {
  const { S, souris } = bascule;
  await reveillerCarte();
  if (signal.aborted) return null;
  const toile = document.createElement('canvas');
  const r = new THREE.WebGLRenderer({
    canvas: toile,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
    failIfMajorPerformanceCaveat: true, // sans carte graphique, le repli est plus agréable qu'une 3D saccadée
  });
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.NoToneMapping;
  // En ligne, on ne relit pas le journal de chaque programme : cette question fige la page tant que la carte travaille.
  r.debug.checkShaderErrors = process.env.NODE_ENV !== 'production';
  const petit = Math.min(window.innerWidth, window.innerHeight) < 600;
  const pleine = Math.min(window.devicePixelRatio || 1, petit ? 2 : 1.75); // la finesse visée
  let ratio = pleine,
    vivant = true,
    dec = null,
    ecrans = null,
    fragments = null,
    part = null,
    nav = null,
    demande = 0;
  const arret = new AbortController(),
    ecoute = { signal: arret.signal };
  const finir = () => {
    if (!vivant && !dec && !ecrans) return;
    vivant = false;
    cancelAnimationFrame(demande);
    arret.abort();
    vigie?.disconnect();
    scene.removeAttribute('data-hors-vue');
    nav?.detruire();
    part?.detruire();
    fragments?.detruire();
    ecrans?.detruire();
    dec?.detruire();
    ecrans = dec = null;
    r.dispose();
    r.forceContextLoss();
    toile.remove();
  };
  let vigie = null;
  const abandon = () => {
    if (!signal.aborted) return false;
    finir();
    return true;
  };

  try {
    await Promise.all([
      ...['400', '500', '600'].map((g) => document.fonts.load(`${g} 16px ${polices.ecran}`)),
      ...['400', '500', 'italic 400', 'italic 500'].map((g) => document.fonts.load(`${g} 20px ${polices.titre}`)),
    ]);
    dec = await creerDecors({ r, petit, famille: polices.titre });
  } catch (e) {
    finir();
    throw e;
  }
  if (abandon()) return null;
  hoteToile.append(toile);
  const { sc, piv, st, bu, fo, po, gr, vo, et, ca, t1, t2, le, bN, bD, bPied, bJ, jour, tous } = dec;

  ecrans = creerEcrans({ calme, tactile, logo, occupe: bascule.tenir });
  fragments = creerFragments(ecrans, scene);
  ecrans.hote.classList.add('coulisse'); // invisibles jusqu'à la relève de l'image d'attente
  hoteEcrans.append(ecrans.hote);
  bascule.inertes();
  // la page reprend la main : mise en forme des écrans d'un côté, leurs mesures de l'autre, et non en un seul bloc
  await image();
  if (abandon()) return null;

  const cam = new THREE.PerspectiveCamera(20, 1, 0.04, 14),
    R = new THREE.Euler(0, 0, 0, 'YXZ'),
    v3 = new THREE.Vector3(),
    dA = new THREE.Vector3(),
    dB = new THREE.Vector3(),
    // les écrans suivent la caméra SANS le jeu de la souris : à l'arrêt, ils tombent sur les points de l'écran et leur texte est net
    oeil = new THREE.PerspectiveCamera(20, 1, 0.04, 14),
    placement = creerPlacement({ ecrans, cam: oeil, calme });
  let cadre = null,
    points = [],
    V = null,
    W = null,
    monde = bascule.monde(),
    hauteur = 0, // hauteur de la piste : relue seulement quand elle peut changer
    p = 0,
    pVu = '',
    racontable = monde === 'saas',
    prepare = true,
    fige = null,
    repos8 = 0, // décalage horizontal du cadre au repos ; l'écran scindé y ajoute le sien
    ouvert = 0, // le cadran a sa propre inertie : il ne s'emballe pas avec le défilement
    present = 0;
  const etape = (nom) => scene.querySelector(`[data-etape="${nom}"]`);
  const course = () => Math.max(1, hauteur - cadre.h);
  const { ouverture, arrets: enHauteur } = PORTRAIT;
  let lameVue = false;
  /** En hauteur : où commence le texte posé sous chaque écran, à ses arrêts ; l'écran s'y tient (tenir.js). */
  function sousLeTexte() {
    const { h, portrait } = cadre;
    lameVue = S.lame;
    if (!portrait) return placement.tenir([], 0);
    const haut = (quoi) => {
      let e = scene.querySelector(quoi),
        y = 0;
      if (!e?.offsetHeight) return h;
      for (; e && e !== scene; e = e.offsetParent) y += e.offsetTop;
      return y;
    };
    const repos = enHauteur.map((y, i) => [{ p: ARRETS.saas[i + 1], cy: y * h, s: 1, texte: haut(`[data-etape="s${i + 1}"] .etape__titre`) }]);
    repos[0].unshift({ p: 0, cy: ouverture.y * h, s: ouverture.echelle, texte: haut('.monde.saas .grand-titre') });
    // le bas de ce qui se lit dans l'en-tête, et non de sa barre, qui garde une marge
    const entete = piste.ownerDocument.querySelector('.acc-tete .pdt-hdr__barre');
    placement.tenir(repos, Math.max(0, ...[...(entete?.children ?? [])].map((e) => e.getBoundingClientRect().bottom)));
  }

  /** Tout ce qui dépend du nombre de points dessinés, et rien d'autre : changer de finesse en route ne touche pas au voyage. */
  function finesse() {
    const { w, h, ech, cx, cy, portrait } = cadre;
    r.setPixelRatio(ratio);
    r.setSize(w, h, false);
    for (const o of tous) o.u.ecran.value.set(w * ratio, h * ratio);
    po.u.taille.value = et.u.taille.value = gr.u.taille.value = ratio * Math.max(ech, 0.7);
    const k = 1 / (ech * ratio);
    fo.u.repere.value.set(k, k, cx - w / 2 / ech, portrait ? 0 : 540 - h / 2 / ech);
    if (portrait) fo.u.repere.value.set(k * 0.8, k * 0.8, 60, 0);
    vo.u.repere.value.copy(fo.u.repere.value);
    if (portrait) vo.u.repere.value.set(k * 0.9, k * 0.9, 1010, 0);
    etats.classe('leger', ratio < pleine * 0.8);
  }
  function taille() {
    const etapes = etapesTaille();
    while (!etapes.next().done);
  }
  /** La mise aux dimensions, coupée là où elle coûte : `taille` l'enchaîne d'un trait, la préparation cachée image par image. */
  function* etapesTaille() {
    const w = scene.clientWidth,
      h = scene.clientHeight;
    cadre = creerCadrage(w, h, F);
    const { ech, cx, cy, portrait, devant } = cadre;
    hauteur = piste.offsetHeight;
    cam.aspect = w / h;
    cam.fov = (2 * Math.atan(h / 2 / (F * ech))) / D2;
    cam.updateProjectionMatrix();
    const pr = cam.projectionMatrix.elements;
    pr[8] = ((cx - 958) * ech) / (w / 2);
    pr[9] = (-(cy - 540) * ech) / (h / 2);
    repos8 = pr[8];
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    st.u.bas.value = portrait ? 1 : 0;
    fo.u.serre.value = portrait ? Math.min(1, 1060 / ((h / ech) * 0.8)) : 1;
    yield;
    finesse();
    yield;
    // la taille des écrans : lisibles d'abord, puis la place laissée au texte. Sur un écran bas (portable), la vue d'ensemble
    // tient entre l'en-tête (SOUS_TETE) et l'accroche du bas : rien du CRM ne passe sous le bouton « Essayer gratuitement ».
    // Mêmes formules dans scene.css (.repli-crm) pour l'image d'attente.
    const U = portrait ? Math.min((w * 0.93) / 3.62, (h * 0.5) / 4.3) : Math.min((w * 0.56) / 8.72, (h * 0.69) / 5.7, Math.max((h - SOUS_TETE - 138) / 5.368, (h * 0.55) / 5.7)),
      haut = Math.max(0.435, (SOUS_TETE + 2.464 * U) / h);
    etats.variable('--U', U.toFixed(2) + 'px');
    for (const geste of ecrans.format(portrait)) {
      geste();
      yield;
    }
    points = [devant(...(portrait ? [0.5, ouverture.y] : [0.695, haut]), REPOS / (portrait ? ouverture.echelle : 1)), ...OU.map((o) => new THREE.Vector3(...o))];
    placement.mesurer();
    sousLeTexte();
    yield;
    part?.detruire();
    part = creerPartitions({ cadre, piv, points, etape });
    ({ V, W } = part);
    part.poserTitres(t1, t2);
    pVu = '';
  }

  // ---------- à chaque image ----------
  const cible = () => Math.min(1, Math.max(0, window.scrollY / course()));
  const proche = (but) => ARRETS[monde].reduce((x, y) => (Math.abs(y - but) < Math.abs(x - but) ? y : x));
  let dernier = 0;
  function lire(t) {
    const but = cible();
    if (calme) p = proche(but);
    else if (nav?.enRoute()) p = Math.min(1, Math.max(0, nav.position() / course()));
    else {
      const dt = Math.min(0.1, Math.max(0, t - dernier));
      p += (but - p) * (1 - Math.exp(-dt * 7));
      if (Math.abs(but - p) < 0.00004) p = but;
    }
    dernier = t;
    appliquer();
  }
  function appliquer() {
    const cle = p + monde;
    if (cle === pVu) return;
    pVu = cle;
    const autre = monde === 'agence' ? 'saas' : 'agence';
    part.lignes[monde].progress(p);
    if (part.lignes[autre].progress() > 0) part.lignes[autre].progress(0);
    const X = monde === 'agence' ? V : W;
    etats.variable('--v', X.voile.toFixed(3));
    etats.classe('descend', p > 0.012);
    etats.classe('clair', X.lever > 0.76);
  }
  const q1 = new THREE.Quaternion(),
    q2 = new THREE.Quaternion(),
    e1 = new THREE.Euler(0, 0, 0, 'YXZ'),
    centre = new THREE.Vector3();
  const t0 = performance.now();
  let vuA = t0;
  // Inertie en temps réel : la même douceur sur un écran à 60 ou à 240 images par seconde.
  const suit = (dt, vitesse) => 1 - Math.exp(-dt * vitesse);
  function dessiner() {
    if (!dec) return;
    const { ech, portrait, orbite, w, h } = cadre;
    const t = fige ?? (calme ? 0 : (performance.now() - t0) / 1000),
      sf = 0.5 - 0.5 * Math.cos((t * 2 * Math.PI) / 9 + 1.35),
      immobile = tactile || calme;
    const mt = performance.now(),
      dt = Math.min(0.1, (mt - vuA) / 1000);
    vuA = mt;
    if (fige === null) {
      const k = suit(dt, 1.7);
      souris.cx += ((immobile ? 0 : souris.x) - souris.cx) * k;
      souris.cy += ((immobile ? 0 : souris.y) - souris.cy) * k;
    }
    // l'écran scindé glisse la statue vers sa moitié, sans toucher au ciel
    const glisse = S.lame && !portrait ? S.na * 0.2 : 0;
    if (cam.projectionMatrix.elements[8] !== repos8 + glisse) {
      cam.projectionMatrix.elements[8] = repos8 + glisse;
      cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    }
    const front = S.lame ? S.bascule + (portrait ? 4 : 2) : S.bascule,
      j = S.lame || S.bascule > 0.001,
      n = S.lame || S.bascule < 0.999,
      ag = monde === 'agence',
      X = ag ? V : W,
      k = Math.min(1, p * 12),
      pas = 1 + 0.9 * k,
      lac = X.lac,
      tan = X.tan;
    // caméra : la vue de la partition, puis un léger mouvement de la souris autour de ce qu'on regarde
    let c;
    if (ag) {
      c = orbite(piv, V.x, V.y, V.d, lac, tan);
      centre.copy(piv);
    } else {
      c = v3.set(W.x, W.y, W.z).clone();
      R.set(-tan * D2, lac * D2, 0);
      centre.copy(piv).lerp(dA.set(0, 0, -0.52).applyEuler(R).add(c), k);
    }
    const l2 = souris.cx * (ag ? 1.5 + 0.1 * k : 0.24 + 0.3 * k),
      h2 = souris.cy * (ag ? 0.55 * pas : 0.1 + 0.1 * k);
    q1.setFromEuler(e1.set(-tan * D2, lac * D2, 0, 'YXZ'));
    oeil.position.copy(c);
    oeil.quaternion.copy(q1);
    oeil.projectionMatrix.copy(cam.projectionMatrix);
    q2.setFromEuler(e1.set(-(tan + h2) * D2, (lac + l2) * D2, 0, 'YXZ'));
    c.sub(centre).applyQuaternion(q1.invert()).applyQuaternion(q2).add(centre);
    cam.position.copy(c);
    cam.quaternion.copy(q2);
    const la = (lac + l2) * D2,
      ta = (tan + h2) * D2,
      f = ag ? 0.32 - 0.2 * V.profond : 0.32;
    fo.u.decal.value.set(-la * f, -ta * f);
    vo.u.decal.value.copy(fo.u.decal.value);
    vo.u.monte.value = (portrait ? 0.02 : 0) - (ag ? 0 : W.pres * 0.42);
    for (const o of tous) {
      o.u.temps.value = t;
      o.u.bascule.value = front;
    }
    fo.u.souffle.value = sf;
    for (const o of jour) o.mesh.visible = j;
    vo.mesh.visible = j && (ag || W.pres < 0.98);
    bJ.mesh.visible = j && !ag && W.pres > 0.001;
    bJ.u.present.value = W.pres;
    // statue : de près le visage validé, de loin le buste entier, au même endroit
    st.mesh.visible = n && V.tete > 0.001;
    bu.mesh.visible = n && ag && V.buste > 0.001;
    st.u.present.value = V.tete;
    bu.u.present.value = V.buste;
    st.u.fondu.value = Math.min(1, (Math.abs(la) + Math.abs(ta)) * 14 + Math.abs(V.d + piv.z) * 8);
    bu.u.fondu.value = 0;
    bu.u.pied.value = portrait ? 1 : V.pied;
    bPied.mesh.visible = n && ag && portrait && V.profond > 0.001;
    bPied.u.present.value = V.profond;
    st.u.vue.value.copy(c);
    bu.u.vue.value.copy(c).applyMatrix4(bu.inverse);
    bu.u.foyer.value.set(0.46, 0.72, 0.4, V.foyer * 0.8);
    bu.u.ambiance.value = V.ambiance;
    for (const o of [st, bu]) {
      const a = V.lampe * 1.25;
      o.u.dA.value.copy(dA.copy(o.coul.dBleu).applyAxisAngle(Y, -a));
      o.u.dB.value.copy(dB.copy(o.coul.dRose).applyAxisAngle(Y, -a * 0.25));
      o.u.bouge.value = o === st ? Math.min(1, Math.abs(V.lampe) / 0.9) : 0;
      o.u.cA.value.copy(o.coul.bleu).multiplyScalar(1 + 0.1 * sf);
      o.u.cB.value.copy(o.coul.rose).multiplyScalar(1 + 0.14 * (1 - sf) - 0.07);
    }
    for (const o of [et, bN, bD]) {
      o.mesh.visible = n && ag && V.profond > 0.001;
      o.u.present.value = V.profond;
    }
    fo.u.suite.value = ag ? V.profond : 0;
    fo.u.voyage.value = ag ? 0 : Math.max(0, -c.z) * 0.62;
    // le cadran d'or et ses comètes
    // (retour de Célian du 23/12/2026 : « un peu plus léger ». Les traînées s'ouvrent à leur propre rythme, le
    // tour ne dépend presque plus du défilement et la souris incline à peine l'ensemble)
    const douce = fige === null && !calme;
    ouvert += (V.ouvre - ouvert) * (douce ? suit(dt, V.ouvre < ouvert ? 5 : 0.9) : 1);
    present += (V.cadran - present) * (douce ? suit(dt, V.cadran < present ? 6 : 1.6) : 1);
    ca.mesh.visible = n && ag && present > 0.001 && V.cadran > 0.001;
    ca.u.present.value = present * Math.min(1, V.cadran * 4) * 0.82;
    ca.u.ouvre.value = ouvert;
    ca.u.tour.value = V.tour * 0.9 + t * 0.5;
    ca.u.milieu.value = c.distanceTo(piv) * 0.98;
    ca.u.taille.value = F * ech * ratio;
    ca.mesh.rotation.set((-67 + souris.cy * 0.9) * D2, (lac + souris.cx * 1.2) * D2, (9 + souris.cx * 0.5) * D2, 'YXZ');
    ca.u.curseur.value.set(souris.cx * 0.5 + 0.5, 0.5 - souris.cy * 0.5, immobile ? 0 : 1);
    if (portrait) ca.u.texte.value.set(0.5, 0.16, 0.5, 0.14);
    else ca.u.texte.value.set(0.19, 0.5, 0.16, 0.09);
    ca.suivre();
    ca.tete.forEach((x, i) => {
      bu.u.comP.value[i].copy(x).applyMatrix4(bu.inverse);
      bu.u.comC.value[i].copy(ca.couleurs[i]);
    });
    bu.u.comete.value = present * Math.min(1, ouvert * 2);
    for (const [o, x] of [
      [t1, V.t1],
      [t2, V.t2],
    ]) {
      o.mesh.visible = n && ag && x > 0.001 && V.tp > 0.001;
      o.u.leve.value = x;
      o.u.present.value = V.tp;
    }
    le.mesh.visible = X.lever > 0.001;
    le.u.leve.value = X.lever;
    le.u.claire.value = ag ? 0 : 1;
    if (ag) le.u.teinte.value.set(0.9176, 0.9137, 0.9333);
    else le.u.teinte.value.set(0.965, 0.972, 0.988);
    // l'écran scindé a sa propre mise en page : le texte est relu quand elle change
    if (S.lame !== lameVue) sousLeTexte();
    placement.placer({
      jour: j,
      agence: ag,
      vivant: racontable && !prepare,
      p,
      bascule: S.bascule,
      coupe: S.lame,
      moitie: S.lame ? S.ns : 0,
      decale: (glisse / 2) * w,
      points,
      arrets: ARRETS.saas,
      w,
      h,
      portrait,
      souris,
      t: fige === null ? performance.now() : null,
    });
    r.render(sc, cam);
  }

  // ---------- cadence : si la machine peine longtemps, on baisse un peu la finesse, puis on la rend ----------
  // (24/12/2026, retour de Célian « tout est flou » : l'ancienne règle divisait la finesse par deux dès que le PC était
  // occupé quelques secondes, et ne la rendait jamais.) Un à-coup ne compte pas : on juge sur l'image du milieu, pas sur
  // la moyenne. Plancher net ; on ne descend plus bas que sur une machine vraiment trop lente. Dès que c'est fluide, on remonte.
  // (29/12/2026) La première mesure a lieu avant que la scène ne s'ouvre (plus bas). En route, une série se juge au bout de
  // 60 images comme avant, ou d'une seconde et demie quand elles viennent au compte-gouttes : à 4 images par seconde,
  // l'ancienne règle attendait trois quarts de minute avant le premier palier.
  const NET = pleine * 0.85,
    BAS = Math.min(pleine, 0.7),
    LENT = 30, // un dessin qui prend plus de 30 ms (deux images à 60 par seconde) avant d'ouvrir : la machine peine
    INJOUABLE = 100; // encore plus de 100 ms au plus bas palier : l'accueil sans 3D
  let der = 0,
    durees = [],
    lentes = 0,
    fluides = 0,
    patience = 2, // séries fluides à attendre avant de remonter ; double quand une remontée n'a pas tenu
    remonte = 0,
    debut = 0, // début de la série en cours
    aLEcran = true;
  const juger = () => {
    const milieu = durees.sort((a, b) => a - b)[durees.length >> 1];
    durees = [];
    if (milieu > 22) {
      fluides = 0;
      lentes += milieu > 50 ? 2 : 1; // très lent : deux séries suffisent
      const but = ratio > NET + 0.001 ? NET : milieu > 33 && lentes >= 5 ? Math.max(BAS, ratio * 0.85) : ratio;
      if (lentes >= 3 && but < ratio - 0.001) {
        if (remonte && performance.now() - remonte < 15000) patience = Math.min(32, patience * 2);
        ratio = but;
        lentes = 0;
        finesse();
      }
    } else {
      lentes = 0;
      fluides = milieu < 18 ? fluides + 1 : 0;
      if (ratio < pleine && fluides >= patience) {
        ratio = Math.min(pleine, ratio / 0.85);
        if (ratio > pleine * 0.99) ratio = pleine;
        fluides = 0;
        remonte = performance.now();
        finesse();
      }
    }
  };
  const boucle = (t) => {
    demande = 0;
    if (!vivant || !aLEcran) return;
    demande = requestAnimationFrame(boucle);
    if (document.hidden) {
      der = 0;
      return;
    }
    if (der) {
      if (!durees.length) debut = der;
      durees.push(t - der);
      if (durees.length === 60 || (durees.length >= 8 && t - debut > 1500)) juger();
    }
    der = t;
    lire(t / 1000); // lit la page avant que la bascule n'y écrive : un seul calcul de style par image
    bascule.image(); // le trait et les textes, dans la même image que la 3D
    dessiner();
  };
  const relancer = () => {
    if (calme || demande || !vivant || !aLEcran || prepare) return;
    der = 0;
    durees = [];
    demande = requestAnimationFrame(boucle);
  };
  // Un pixel de marge : collée au bord de l'écran sans être vue (une ancre mène là), la scène comptait encore comme visible.
  vigie = new IntersectionObserver(
    ([e]) => {
      aLEcran = e.isIntersecting;
      scene.toggleAttribute('data-hors-vue', !aLEcran);
      relancer();
    },
    { rootMargin: '-1px 0px' },
  );

  // mouvement réduit : pas de voyage, chaque étape apparaît par un court fondu
  let etapeVue = 0;
  const parFondu = () => {
    const n = proche(cible());
    if (n === etapeVue) return;
    etapeVue = n;
    const quoi = [toile, scene.querySelector('.etapes'), ecrans.hote];
    gsap.to(quoi, {
      opacity: 0,
      duration: 0.15,
      ease: 'none',
      overwrite: true,
      onComplete: () => {
        if (!vivant) return;
        lire(0);
        dessiner();
        gsap.to(quoi, { opacity: 1, duration: 0.15, ease: 'none', clearProps: 'opacity' });
      },
    });
  };
  let large = window.innerWidth,
    aRefaire = false;
  window.addEventListener(
    'resize',
    () => {
      if (tactile && window.innerWidth === large) return; // la barre d'adresse du téléphone va et vient
      large = window.innerWidth;
      if (!part) return (aRefaire = true); // la préparation s'en charge
      taille();
      lire(performance.now() / 1000);
      dessiner();
    },
    ecoute,
  );
  toile.addEventListener(
    'webglcontextlost',
    (e) => {
      e.preventDefault();
      if (!vivant) return;
      finir();
      surPerte();
    },
    ecoute,
  );

  // ---------- préparation cachée : tout est compilé, chargé et parcouru une fois, image par image ----------
  for (const etapes = etapesTaille(); !etapes.next().done; ) {
    await image();
    if (abandon()) return null;
  }
  if (aRefaire) taille(); // la fenêtre a changé entre deux étapes
  const hors = [];
  sc.traverse((o) => {
    o.visible = true;
    if (o.frustumCulled) {
      hors.push(o);
      o.frustumCulled = false;
    }
  });
  await r.compileAsync(sc, cam);
  if (abandon()) return null;
  // les images partent vers la carte graphique une par une : toutes à la première image, la page se figeait
  const images = new Set();
  sc.traverse((o) => {
    for (const m of [o.material ?? []].flat())
      for (const v of [...Object.values(m), ...Object.values(m.uniforms ?? {}).map((u) => u.value)]) if (v?.isTexture && !v.isRenderTargetTexture && v.image) images.add(v);
  });
  for (const t of images) {
    r.initTexture(t);
    await image();
    if (abandon()) return null;
  }
  r.render(sc, cam);
  for (const o of hors) o.frustumCulled = true;
  const PAS = 14;
  for (const [m, b] of [
    ['agence', 0],
    ['saas', 1],
  ])
    for (let i = 0; i <= PAS; i++) {
      await image();
      if (abandon()) return null;
      // l'état vrai revient avant la fin de l'image : le visiteur ne voit rien et peut déjà basculer
      const m0 = monde,
        b0 = S.bascule,
        l0 = S.lame,
        p0 = p;
      monde = m;
      S.bascule = b;
      S.lame = false;
      p = i / PAS;
      appliquer();
      dessiner();
      monde = m0;
      S.bascule = b0;
      S.lame = l0;
      p = p0;
      pVu = '';
      appliquer();
    }

  if (abandon()) return null;
  // les écrans du logiciel sont peints une fois, presque transparents : aucun à-coup à leur première apparition
  dessiner();
  {
    const v = ecrans.L.map((o) => o.el.style.cssText),
      vis = ecrans.hote.style.visibility;
    ecrans.hote.style.visibility = 'visible';
    for (const o of ecrans.L) o.el.style.cssText = 'transform:translate3d(0,0,0)';
    piste.classList.add('chauffe');
    const fin = performance.now() + (calme ? 60 : 420);
    if (!calme) {
      ecrans.E.vue.debut();
      ecrans.E.fac.debut();
    }
    while (performance.now() < fin) await image();
    if (abandon()) return null;
    piste.classList.remove('chauffe');
    if (!calme) {
      ecrans.E.vue.vide();
      ecrans.E.vue.raz();
      ecrans.E.fac.raz();
    }
    ecrans.L.forEach((o, i) => {
      o.el.style.cssText = v[i];
      o.vu = '';
    });
    ecrans.hote.style.visibility = vis;
  }

  // La machine peine-t-elle ? Le prix d'un dessin, carte graphique comprise : relire un point oblige à attendre qu'elle
  // ait fini (l'intervalle entre deux images, lui, ne dit rien tant que la scène est cachée). Sur une machine fluide,
  // rien ne suit. Sinon la finesse baisse par paliers, la scène encore cachée ; si cela ne fait rien gagner, c'est le
  // processeur et non le dessin : autant rester net. En dernier recours, l'accueil sans 3D, celui des appareils sans
  // carte graphique. Mouvement réduit : la scène ne bouge pas, on n'y touche pas.
  const gl = r.getContext(),
    point = new Uint8Array(4);
  const prix = async () => {
    const l = [];
    for (let i = 0; i < 3; i++) {
      await image();
      const a = performance.now();
      r.render(sc, cam);
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, point);
      l.push(performance.now() - a);
    }
    return l.sort((a, b) => a - b)[1];
  };
  if (!calme && !document.hidden) {
    dessiner(); // la pose d'ouverture, celle qu'on va voir
    const depart = await prix();
    let m = depart;
    for (const palier of [NET, Math.max(BAS, pleine * 0.7), BAS]) {
      if (m <= LENT || abandon()) break;
      if (palier >= ratio - 0.001 || (m > INJOUABLE * 1.5 && palier > BAS)) continue; // très lent : droit au plus bas
      ratio = palier;
      finesse();
      m = await prix();
    }
    if (abandon()) return null;
    if (m > INJOUABLE && !document.hidden) {
      finir();
      throw new Error('machine trop lente pour la 3D');
    }
    if (ratio < pleine && m > depart * 0.85) {
      ratio = pleine;
      finesse();
    } else if (ratio < pleine) patience = 4; // pas d'aller-retour visible juste après l'ouverture
  }

  // ---------- la scène s'ouvre : la piste prend sa hauteur, la suite de la page garde sa place sous les yeux ----------
  // (au retour du navigateur, elle a déjà cette hauteur : rien ne bouge)
  await auCalme();
  if (abandon()) return null;
  sansBouger(piste, () => {
    etats.classe('anime', true);
    rendrePlace(piste);
  });
  prepare = false;
  monde = bascule.monde();
  if (monde === 'saas') racontable = true;
  // l'image d'attente montrait déjà les chiffres : l'histoire continue au lieu de recommencer à zéro
  if (S.lame || monde === 'saas') ecrans.E.vue.garder();
  taille();
  p = calme ? proche(cible()) : cible();
  etapeVue = p;
  dernier = performance.now() / 1000;
  appliquer();
  dessiner();
  if (!calme)
    nav = creerNavigation({
      arrets: () => ARRETS[monde],
      course,
      fin: () => Math.min(document.documentElement.scrollHeight - window.innerHeight, hauteur - cadre.h * (monde === 'agence' ? 0.42 : 0.16)),
      actif: () => vivant && !document.body.style.overflow,
      occupe: () => bascule.saisie() || bascule.occupe(),
    });
  ecrans.hote.classList.remove('coulisse');
  etats.classe('pret', true);

  const arretDe = (e) => ARRETS[monde][[...scene.querySelectorAll(`.etape[data-de="${monde}"]`)].indexOf(e) + 1];
  // un lien atteint au clavier dans une étape encore invisible : on descend jusqu'à elle
  scene.addEventListener(
    'focusin',
    (e) => {
      const et = e.target.closest?.('.etape');
      if (nav?.enRoute()) return;
      if (et && Math.abs(p - arretDe(et)) > 0.02) moteur.vers(arretDe(et) * course(), 1.2);
      else if (!et && e.target.closest?.('.monde') && p > 0.05) moteur.vers(0, 1);
    },
    ecoute,
  );
  // le focus passe après la scène : un voyage encore en cours tirerait la page loin de l'élément visé
  document.addEventListener(
    'focusin',
    (e) => {
      if (!piste.contains(e.target) && piste.compareDocumentPosition(e.target) & Node.DOCUMENT_POSITION_FOLLOWING) nav?.stop();
    },
    ecoute,
  );

  const moteur = {
    p: () => p,
    dessiner,
    vers: (y, duree) => (nav ? nav.vers(y, duree) : defiler(y)),
    bas: () => course(),
    /** La suite de la page commence ici : au-delà, les en-têtes reprennent leur fond. */
    seuil: () => course(), // au-delà, la scène s'en va : l'en-tête reprend son fond
    surChoix(m, ouverture = false) {
      nav?.stop();
      monde = m;
      hauteur = piste.offsetHeight;
      pVu = '';
      if (window.scrollY <= 2) p = 0;
      if (m === 'saas') {
        racontable = true;
        if (ouverture) ecrans.E.vue.garder();
        else ecrans.E.vue.vide();
      }
      relancer();
    },
    detruire: finir,
    enMarche: () => demande !== 0 && !document.hidden,
    // crochets d'essai (captures comparées au modèle), exposés seulement avec ?essai
    essai: {
      arrets: () => ARRETS,
      choisir: bascule.choisir,
      ecrans,
      renderer: r,
      ratio: () => ratio,
      p: () => p,
      triangles: st.triangles + bu.triangles,
      enMarche: () => demande !== 0,
      figer(t) {
        fige = t;
        cancelAnimationFrame(demande);
        lire(performance.now() / 1000);
        dessiner();
      },
    },
  };
  bascule.brancher(moteur);
  if (calme) window.addEventListener('scroll', parFondu, { ...ecoute, passive: true });
  else vigie.observe(scene);
  relancer();
  return moteur;
}
