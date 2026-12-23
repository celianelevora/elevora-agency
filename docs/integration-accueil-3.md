# Intégration de l'accueil à deux univers : état au 23/12/2026

Branche `claude/2026-12-23-accueil-3` (depuis `fa680f1`). **Intégration faite, compilée, testée et vue au navigateur. Rien n'est en ligne, rien n'est poussé.**

Aperçu : `npm run build` puis `npx next start -p 3217`, pages `http://localhost:3217/` et `/elevora-crm`.
Référence : `Site web Elevora\Accueil - propositions (22-12-2026)\statue-3d\livraison\essai-accueil-3.html` (ne pas modifier).

## Contrôles
- `tsc` : OK. Build : OK. `seo.check` : OK (12 groupes). `securite.check` : OK (18 groupes).
- `elevora-crm.check` : 22 groupes OK, 1 échec connu (« tailles des modules vendus », module F3), non assoupli. Seul changement : le chemin de la page déplacée.
- `npm run lint` : sans objet (`next lint` n'existe plus, pas de configuration ESLint).
- Navigateur (Chrome) : 360 à 1920, toutes les scènes, côte à côte avec le modèle ; souris et doigt ; bascule, adresse, retour et avance ; clavier et lien d'évitement ; `?sans3d`, sans JavaScript, mouvement réduit ; aucun appel extérieur, aucune erreur CSP ; aucun script 3D sur les autres pages.

## Écarts avec le modèle
- Textes actuels du site (« Voir notre portfolio », phrase en bas à droite), vrais en-têtes (menu au téléphone, bouton d'essai à la tablette côté logiciel ; à la tablette la perle est à côté du logo et non à droite).
- Après la scène viennent les sections existantes (le modèle n'en montrait qu'une amorce).
- Quand la scène s'en va, l'en-tête reprend son fond (dans le modèle il part avec la scène).
- Sans moteur (avant son chargement, sans JavaScript), les textes des étapes sont masqués à l'œil au lieu de se poser sur l'ouverture.

## À signaler
- Doublon : la section « Un CRM simple pour gérer… » de `/elevora-crm` redit la scène d'ouverture (son h1 est passé en h2).
- La vidéo `/hero-intro.mp4` n'est plus sur la page : son `videoSchema` est retiré. Seuil et CinematicHero ne sont plus affichés (archive : `docs/archives/accueil-cinematique-2026-12-23/`).
- Présents aussi dans le modèle, non corrigés : à 768 px, les cartes recouvrent le titre des scènes pipeline et modules ; au téléphone sans 3D, « Glissez » touche le titre.
- `donnees/logo.webp` ne sert plus (laissé en place).

## Choix pris
- Une mise en page commune aux deux adresses ; l'adresse suit la bascule (`replace` au survol, `push` au clic ou au glissement). Depuis le 23/12/2026, `/` arrive scindé en deux : voir `docs/motion.md`.
- Le serveur ne rend que l'univers de la page ; l'autre est posé après l'hydratation. Un seul h1 : le titre de l'univers courant.
- La 3D se charge après `load`, quand le navigateur est libre ; image immobile d'ici là. Sans carte graphique ou en économie de données : version lue à la suite.
- Classes et variables d'état posées sur `.acc-tete` et `.acc-piste`, jamais sur `<html>`.

## Mesures (10 Mbit/s, 60 ms, médiane de 5, PC chargé à 60-80 %)
Avant = `fa680f1` (`claude/2026-12-20-site`), après = cette branche. FCP / LCP / load / TBT en ms, poids total en Ko.

| Page | FCP | LCP | load | TBT | poids |
|---|---|---|---|---|---|
| `/` 1440 | 580 → 620 | 920 → 620 | 1141 → 1186 | 11 → 336 | 6446 → 3225 |
| `/elevora-crm` 1440 | 444 → 524 | 696 → 524 | 1057 → 1252 | 0 → 269 | 983 → 3355 |
| `/` 390 | 516 → 608 | 872 → 612 | 1097 → 1166 | 10 → 435 | 5144 → 3105 |
| `/elevora-crm` 390 | 448 → 496 | 616 → 496 | 953 → 1165 | non noté → 445 | 844 → 3152 |

Faible : le TBT (mise en route de la 3D, après le premier affichage) et le poids de `/elevora-crm`, qui charge maintenant la même 3D que l'accueil (textures environ 1,7 Mo, comme le modèle).

## Non vérifié
Vrai téléphone, Safari et Firefox, petite carte graphique réelle, lecteur d'écran réel, mémoire sur longue durée.
