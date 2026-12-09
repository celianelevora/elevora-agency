# Page Elevora CRM : images à générer (ChatGPT)

Page `/elevora-crm`. En attendant, la page réutilise des images déjà présentes dans `public/`.
Pour remplacer une image : déposer le fichier dans `public/` sous le nom indiqué, puis changer
l'adresse dans `components/elevora-crm/styles.ts` (une ligne par emplacement, repérée ci-dessous).

Style commun à toutes les images (celui du site) : statues antiques grecques en marbre blanc,
marbre veiné, lumière douce bleue (#2B6CC4) et rose framboise (#E8527E) en reflets irisés sur
le marbre, fond gris rosé très clair (#EAE9EE) pour les pages claires, bleu nuit (#0D0D1A à
#0D2B50) pour les scènes sombres. Rendu photographique doux, grain fin, beaucoup d'air. Aucun
texte, aucun logo, aucune interface, aucun écran dans l'image. Pas de noir pur, pas de couleur
saturée hors du bleu et du rose.

## 1. En-tête (fond du haut de page)

- Emplacement : `.ecrm-hero::before`, image actuelle `/faq-fond.webp`.
- Fichier : `public/elevora-crm-entete.webp`, 2560 x 1280 px (format 2:1), moins de 350 Ko.
- Prompt : « Buste de statue grecque en marbre blanc, de trois quarts, tourné vers la gauche,
  placé dans le tiers droit de l'image et coupé au niveau des épaules ; reflets irisés bleu et
  rose sur les cheveux et la joue ; derrière, une arche fine en verre dépoli et une branche
  d'olivier très pâle. Les deux tiers gauches restent vides : marbre gris rosé très clair
  (#EAE9EE), presque uni, pour poser un grand titre sombre par-dessus. Lumière douce venant de
  la gauche, aucune ombre dure. Haut et bas de l'image fondus dans #EAE9EE sur 15 % de la
  hauteur. Style éditorial, photographique, calme. »
- Sur téléphone, l'image est réduite à 38 % d'opacité derrière le texte : le visage doit
  rester lisible même pâli.

## 2. Fond de page (derrière la confiance, les offres et le tableau)

- Emplacement : `.ecrm-page` (deux lignes `background-image`), image actuelle
  `/fond-tarifs-master.webp`.
- Fichier : `public/elevora-crm-fond.webp`, 1920 x 4000 px (portrait très haut), moins de 450 Ko.
- Prompt : « Grande texture verticale de marbre blanc rosé, veines grises très fines, voiles de
  soie translucide qui ondulent en diagonale, halos de lumière rose pâle à gauche et lavande à
  droite ; colonnes antiques à peine visibles sur les bords, très pâles. Couleur moyenne
  #EAE9EE, contraste très faible partout : des cartes blanches et du texte sombre seront posés
  par-dessus sur toute la largeur. Le dernier quart du bas se fond progressivement en #EAE9EE uni. »

## 3. Questionnaire « Quelle offre pour moi ? »

- Emplacement : `.ecrm-quiz-sec::before`, image actuelle `/reali-cta-bg.jpg`.
- Fichier : `public/elevora-crm-questionnaire.webp`, 1800 x 1100 px, moins de 250 Ko.
- Prompt : « Statue grecque féminine en marbre blanc, en pied, la main droite levée comme pour
  indiquer un chemin, placée dans le quart droit de l'image ; arche et colonne ionique pâles
  derrière ; lumière lavande et rose douce. Toute la moitié gauche est un marbre gris rosé
  très clair presque uni (#EAE9EE). Bords de l'image fondus dans #EAE9EE. Aucun texte. »
- L'image est affichée à 50 % d'opacité, fondue en ellipse vers les bords.

## 4. Fin de page « Prêt à essayer Elevora CRM ? »

- Emplacement : `.ecrm-final__bg`, image actuelle `/tarifs-bg-cta.jpg`.
- Fichier : `public/elevora-crm-fin.webp`, 2400 x 900 px (format 8:3), moins de 300 Ko.
- Prompt : « Scène sombre bleu nuit (#0D0D1A vers #0D2B50), marbre noir veiné très discret ;
  dans le tiers droit, une colonne antique et un grand arc de lumière fine, éclairés par un
  halo rose framboise (#C9266A) en bas à droite et un halo bleu (#2B6CC4) en haut. La moitié
  gauche reste sombre et unie pour un titre clair et un bouton framboise. Aucun texte. »
- Un voile sombre est posé par-dessus (lisibilité du texte crème) : l'image peut être riche.

## 5. Quatre captures du CRM (bloc de confiance)

Ce ne sont PAS des images à générer : ce sont de vraies captures d'écran d'Elevora CRM, faites
dans le SaaS avec des données fictives. Format 1600 x 1000 px (16:10), WebP, interface claire.
Emplacements : les quatre cadres « Capture d'écran à ajouter » de `components/elevora-crm/EcrmTrust.tsx`
(à remplacer par `next/image`). Une capture par légende du livret :

1. « La vue du jour : ce qui compte aujourd'hui, dès l'ouverture » : l'accueil du CRM.
2. « Un devis en quelques minutes, par IA ou à la main » : l'écran de devis par IA.
3. « Vos factures et vos relances de paiement » : la liste des factures avec les relances.
4. « Le suivi de vos prospects, de la demande à la signature » : le pipeline.
