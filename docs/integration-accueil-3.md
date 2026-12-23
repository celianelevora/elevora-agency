# Intégration de l'accueil à deux univers : point de reprise

Arrêt demandé le 23/12/2026, chantier EN COURS. Branche `claude/2026-12-23-accueil-3` (depuis `fa680f1`). Rien n'est en ligne.
**L'état commité n'a été ni compilé, ni testé, ni vu au navigateur. La page d'accueil est cassée à ce stade.**
(`components/accueil/entetes.css` n'existe pas encore, et `app/(accueils)/page.tsx` appelle encore CinematicHero, archivé.)

Référence : `Site web Elevora\Accueil - propositions (22-12-2026)\statue-3d\livraison\essai-accueil-3.html` (ne pas modifier).

## Fait
- `three` 0.188.0 exact ; données dans `components/accueil/donnees/`.
- `components/accueil/moteur/` : statue, fond, decor, navigation, partitions, ecrans/ (repris du modèle) ; etats, bascule, decors, ecrans-places, vue, repli (découpe de `main.js`).
- Composants : CoquilleAccueil, SceneAccueil, MondeAgence, MondeLogiciel, PassagePerle, Fleche ; `components/Perle.tsx`, `perle-trace.ts`, CommutateurUnivers refait.
- `scene.css`, `ecrans.css` sous la classe `.acc` ; textes dans `SCENE_LOGICIEL` (`lib/produit-textes.ts`).
- Pages déplacées : `app/(accueils)/page.tsx`, `app/(accueils)/elevora-crm/page.tsx`, avec layouts et `error.tsx`.
- En-tête du produit : styles sortis de `produit.css` vers `components/produit/entete-produit.css`.
- Header (`surScene`), RomanRail (`suivre`), PassageUnivers (pas de rideau entre les deux accueils), globals.css (`.acc-tete.sur-scene:not(.clair) .hdr`), `SEUIL_SUR_ACCUEIL = false`.
- CinematicHero archivé : `docs/archives/accueil-cinematique-2026-12-23/`.

## Reste
1. Écrire `components/accueil/entetes.css` : en-têtes posés sur la scène, opacités par `--b`, masques pendant `.passe`, `.passage-rang` fixe, commutateurs des barres masqués sur la scène, `.skip-link`, `.acc-main` sans marge haute, `.acc-suite` (-34vh agence, -8vh logiciel, 0 en portrait), `.pdt--suite`.
2. `app/(accueils)/page.tsx` : retirer Seuil, CinematicHero, RomanRail (rendu par la coquille) et le videoSchema de l'ouverture (`/hero-intro.mp4`, plus sur la page : à signaler).
3. `app/(accueils)/elevora-crm/page.tsx` : h1 de la Promesse en h2 (doublon à signaler) ; attributs `data-roman*` sur les sections.
4. Vérifier les imports relatifs des pages déplacées, le `<noscript>`, le retour du navigateur (position rendue), `inert` et le focus. `donnees/logo.webp` ne sert plus (remplacé par `logo-blanc.webp`).
5. `tests/elevora-crm/elevora-crm.check.mjs` : adapter seulement le chemin de la page déplacée.
6. Mettre à jour `docs/motion.md`.
7. Contrôles : tsc, lint, build, `seo.check`, `securite.check`, `elevora-crm.check` (seul échec admis : « tailles des modules vendus »).
8. Navigateur : 1920, 1440, 768, 390 ; toutes les scènes, souris et doigt, retour arrière, console, sans WebGL (`?sans3d`), mouvement réduit ; captures côte à côte avec le modèle (`?essai` expose `window.__essai`) ; mesures « après ».

## Choix pris
- Une mise en page commune aux deux adresses ; l'adresse suit la bascule (`replace` au survol, `push` au clic ou au glissement).
- Le serveur ne rend que l'univers de la page ; l'autre est posé après l'hydratation. Un seul h1 : le titre de l'univers courant.
- La 3D se charge après `load`, quand le navigateur est libre ; image immobile d'ici là. Sans carte graphique ou en économie de données : version lue à la suite.
- Classes et variables d'état posées sur `.acc-tete` et `.acc-piste`, jamais sur `<html>`.

## Mesures « avant » (build `fa680f1`, 10 Mbit/s, 60 ms, médiane de 5)
| Page | FCP | LCP | load | TBT | poids total |
|---|---|---|---|---|---|
| `/` 1440 | 580 ms | 920 | 1141 | 11 | 6446 Ko (1003 avant load) |
| `/elevora-crm` 1440 | 444 ms | 696 | 1057 | 0 | 983 Ko |
| `/` 390 | 516 ms | 872 | 1097 | 10 | 5144 Ko (981 avant load) |
| `/elevora-crm` 390 | 448 ms | 616 | 953 | non noté | 844 Ko |

Contrôles « avant » : build, `seo.check`, `securite.check` réussis ; `elevora-crm.check` : 1 échec connu, 22 réussis.
