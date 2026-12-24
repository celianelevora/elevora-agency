# Le mouvement du site (16/12/2026)

Accord de Célian du 16/12/2026 : « typé motion design, beau, propre ». Registre : musée, lumière,
lenteur maîtrisée. Peu d'effets, parfaitement réglés. GSAP 3.12 (déjà installé), aucune autre bibliothèque.

## Les règles

- On n'anime que `transform`, `opacity`, `clip-path` (et un filtre léger s'il tient 60 images par seconde).
  Jamais de largeur, de hauteur, de marge : aucun décalage de mise en page.
- Sans JavaScript, tout est lisible et cliquable : les états de départ sont posés par le script, jamais par le CSS.
- « Réduire les animations » : fondus de 150 ms, sans aucun déplacement, et rien n'est jamais caché.
- Quand la préférence change ce qui est rendu, lire `useMouvementReduit()` (`lib/use-mouvement-reduit.ts`),
  jamais `useReducedMotion` de Framer Motion : le serveur ne connaît pas la préférence (erreur React #418).
- Le premier affichage n'est jamais retardé ; une entrée de scène attend la fin de l'écran d'ouverture
  (`apresPreloader()`), jamais plus. Cet écran (première visite, environ 1 s) est tout en CSS : quand la page est déjà
  visible à l'arrivée du script (`dejaALEcran()`), une entrée ne recache rien de ce qui est à l'écran (`dansLEcran()`).
- Pas de rebond, pas d'élastique, jamais de mouvement linéaire dans l'espace.

## Les réglages (`lib/mouvement.ts`, équivalents CSS dans `components/mouvement/mouvement.css`)

| Nom | Valeur | Pour quoi |
|---|---|---|
| `DUREE.reduit` | 0,15 s | fondu « réduire les animations », retour d'un survol |
| `DUREE.court` | 0,35 s | survol, focus, petite pièce, sortie d'un texte |
| `DUREE.standard` | 0,7 s | apparition d'un bloc, d'un titre, d'une carte |
| `DUREE.ample` | 1 s | geste ample : coupe du seuil |
| `DUREE.scene` | 1,6 s | lumière qui monte sur une image entière |
| `COURBE.entree` | `expo.out` (`--m-entree`) | tout ce qui arrive |
| `COURBE.geste` | `power4.inOut` (`--m-geste`) | ce qui traverse l'écran |
| `COURBE.sortie` | `power3.in` (`--m-sortie`) | ce qui part |
| `COURBE.souffle` | `sine.inOut` | fonds qui respirent (boucles) |
| `DECALAGE` | 0,04 / 0,08 / 0,14 s | entre éléments d'un groupe (un groupe dure moins d'une demi-seconde) |
| `MONTEE` | 24 px | distance d'une apparition qui monte |

## Les composants

- **`<Revele>`** (`components/mouvement/Revele.tsx`) : apparition au défilement, une fois. On marque les
  enfants : `data-revele="monte"` (paragraphes, cartes, boutons), `"lignes"` (titre écrit avec `<Mots>` :
  `<h2 data-revele="lignes"><Mots texte="Un titre" /></h2>`, chaque ligne monte à son tour), `"masque"`
  (`<h2 className="m-ligne" data-revele="masque"><span>…</span></h2>`, une seule ligne), `"compte"` (nombre
  entier qui monte), `"trait"` (filet), `"image"` (l'image se découvre et se pose), `"fondu"` (grands fonds).
  L'entrée attend la fin de l'écran de chargement et du rideau de passage ; une fois jouée, aucun style en
  ligne ne reste (les survols CSS reprennent la main) ; au clavier, l'élément atteint s'affiche aussitôt.
  Les déclencheurs se recalent quand la hauteur de la page change (`suivreHauteur()`, une fois le défilement arrêté et sans déplacer la page). C'est l'outil à
  utiliser pour animer le contenu des pages.
- **Ouvertures et changements** (sans script, `mouvement.css`) : `animation: m-ouvre` (accordéon, onglet,
  carte qui arrive) ou `m-fondu` (texte remplacé) ; en mouvement réduit, fondu seul.
- **Le passage commun** (24/12/2026, `components/mouvement/PassageCommun.tsx` et `passage-commun.css`, monté une fois dans
  `app/layout.tsx`) : tout lien interne ordinaire, agence et logiciel. Rien à ajouter sur un nouveau lien. Voir la section
  « Le passage d'une page à l'autre » plus bas.
- **Le passage entre les deux univers** (`components/mouvement/PassageUnivers.tsx`, monté une fois dans `app/layout.tsx`) : tout lien
  `a[data-passage="agence|produit"]` qui change de monde joue un balayage vers le haut, comme une page que l'on
  recharge : un pan aux couleurs du monde d'arrivée couvre l'écran (0,33 s), la page change dessous, puis il
  s'en va (0,35 s). Le défilement n'est jamais montré en train de remonter ; le retour du navigateur joue le même
  balayage et retrouve sa hauteur. Mouvement réduit : court fondu. L'ancienne version (colonnes et dalles) est
  dans `docs/archives/retours-2026-12-23/`. Pour un nouveau lien d'un monde vers l'autre, ajouter `data-passage`.
- **Le seuil** (`components/seuil/Seuil.tsx` et `SeuilMouvement.tsx`) : la statue partagée, premier écran de
  l'accueil. Réglage unique pour le débrancher : `SEUIL_SUR_ACCUEIL` dans `lib/produit.ts`. Images : manifeste
  `lib/fonds.ts` (`SEUIL_IMAGES_DEFINITIVES`, `STATUE_SEUIL`).

## L'accueil à deux univers (23/12/2026)

`/` et `/elevora-crm` partagent une scène d'ouverture (`app/(accueils)/layout.tsx`, `components/accueil/`) : la
statue en 3D (three.js) et ses scènes côté agence, les écrans vivants côté logiciel (cartes à déplacer, modules
à ajouter), un geste par scène, la bascule au nuage (perle, bord, glissement au doigt, flèches). Sur `/`, l'écran arrive
scindé en deux, en biais ; au milieu rien ne bouge, il faut aller tout à gauche ou tout à droite (24/12/2026), puis seul le bord opposé change d'univers. Réglages
en haut de `components/accueil/moteur/bascule.js` : `BORDS` (7 % et 94 % de la largeur) et `MAINTIEN` (260 ms). L'adresse suit
la bascule. La 3D se charge après le premier affichage ; images immobiles d'ici là et sans WebGL (`?sans3d`) ;
« réduire les animations » : courts fondus. `SEUIL_SUR_ACCUEIL` est à `false` : le seuil ci-dessus ne s'affiche
plus sur l'accueil (il reste sur `/seuil`). En essai, `?essai` expose `window.__essai`.

## Le passage d'une page à l'autre (24/12/2026)

La page s'efface en 140 ms, la suivante arrive en 320 ms en montant de quelques pixels (départ à 110 ms), l'en-tête reste en
place. Le navigateur anime une image de l'ancienne page (View Transitions) : la nouvelle est déjà là et répond aux clics.

- **Qui fait quoi.** Lien ordinaire : `PassageCommun`. Bascule vers l'autre univers (`data-passage`) : `PassageUnivers`. D'un
  métier à l'autre (`data-metier`) : `PassageMetier`. Laissés au navigateur : ancre de la même page, fichier, autre site,
  Ctrl+clic, clic milieu, `target`, `download`. Ce que les passages se partagent est dans `passage-registre.ts`.
- **Page pas prête en 250 ms** (`ATTENTE`) : l'ancienne reste vivante, la nouvelle apparaît en fondu à son arrivée. Même fondu
  sans View Transitions. Sans JavaScript : liens ordinaires.
- **L'en-tête** garde sa place entre deux pages d'un même univers. Vers un accueil, ou posé à même sa scène, il suit sa page.
- **La couleur traversée** est celle de la page d'arrivée, lue au bord de l'écran. Une scène en image ou en 3D annonce la sienne :
  `--passage-teinte` (`components/accueil/scene.css`), une couleur ou un dégradé.
- **Où l'on arrive.** Un lien mène en haut, ou à son ancre. Au clic, `figerDefilement()` arrête un défilement doux en cours : sans
  cela il se reporte sur la page d'arrivée. Tout nouveau passage doit l'appeler avant de changer de page.
- **Retour et avance du navigateur** : la page revient tout de suite, à la hauteur quittée, en fondu. Le défilement doux est coupé
  500 ms. Sur les accueils, `data-retour` rend sa hauteur à la scène avant qu'elle ne s'ouvre : toute règle CSS qui change la
  hauteur de la piste avec `.anime` doit s'écrire `:is(.anime, [data-retour='anime'])`. Une scène qui change de hauteur après
  l'affichage passe par `sansBouger()` (`components/accueil/moteur/etats.js`).
- **Après un lien**, le focus va au contenu ou à l'ancre visée ; le titre de la page est annoncé par Next.
- **« Réduire les animations »** : fondu de 150 ms, rien ne se déplace.

En local, sans `NEXT_PUBLIC_CRM_API_DEMO=1`, `/elevora-crm/tarifs` écrit « ERR_NAME_NOT_RESOLVED » dans la console : la page demande
ses prix à `app.elevora-agency.com`, adresse qui n'existe pas encore (24/12/2026). Rien à voir avec les passages ; elle affiche
alors la grille écrite dans le site (`lib/elevora-crm/grille-v3.ts`).

## Ce qui est animé (16/12/2026, deuxième passe)

- **Espace produit** (`/elevora-crm` et sous-pages) : titres ligne à ligne, listes et cartes en cascade,
  trois chiffres qui montent (accueil), cartes des offres posées quand on les atteint, prix qui roule et
  badge qui glisse au curseur, ouverture des questions et des détails de modules, carte d'un métier qui se
  soulève au survol.
- **Agence** : les animations d'avant sont inchangées ; ajout seulement sur ce qui était fixe (Portfolio :
  images, repères, chiffres clés, bouton final ; Tarifs : listes de prix, carte du produit, note ; lien
  CRM/ERP en haut des pages de sites ; encart du produit sur la page CRM/ERP).

## Régler image par image

En développement seulement (`npm run dev`), ajouter `?mouvement-debug` à l'adresse : GSAP est exposé dans la console. Exemple sur l'accueil :
`gsap.globalTimeline.pause(); __seuilEntree.time(1.2)` fige l'entrée du seuil à 1,2 s.

## Passe visuelle du 16/12/2026 (soir)

- **En-têtes du produit** : le fond est un calque (`.pdt-entete::before`) qui dérive lentement au
  défilement (9 % de sa hauteur, léger zoom), en CSS pur (`animation-timeline: view()`) : rien côté
  script, aucun décalage de mise en page. Navigateurs sans cette fonction ou « réduire les animations » :
  fond immobile.
- **Écran par écran** (`components/produit/EcransProduit.tsx`) : changement d'écran en fondu (`m-fondu`).
- **Bandeau des modules** (`components/produit/BandeauModules.tsx`) : défilement lent (70 s), pause au
  survol ; « réduire les animations » : immobile, les noms passent à la ligne.

## Les montants qui roulent (23/12/2026)
`components/elevora-crm/Chiffres.tsx` : chaque chiffre roule vers sa nouvelle valeur (0,9 s, plus 45 ms par rang, 1,13 s
au plus). Colonnes à largeur fixe, vrai montant dans un texte masqué, aucun roulement en mouvement réduit.
