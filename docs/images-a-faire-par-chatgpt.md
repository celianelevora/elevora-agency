# Images à faire par ChatGPT (fonds des pages nouvelles)

Fichier écrit par `scripts/fonds-provisoires.mjs` d'après le manifeste unique `lib/fonds.ts` : ne pas le modifier à la main,
changer le manifeste puis relancer `node scripts/fonds-provisoires.mjs` depuis la racine du site.

**Décision de Célian du 16/12/2026** : aucune image n'est générée pour l'instant. Chaque emplacement a déjà son fichier,
sous son nom définitif, en version provisoire (dégradés de la charte). ChatGPT fait plus tard la vraie image **aux dimensions
exactes** et la dépose **sous le même nom, au même endroit** (en WebP) : rien d'autre à changer dans le code. Le script ne
réécrit jamais une vraie image (il reconnaît les provisoires à une marque dans leurs métadonnées).

## Règles communes

- Style du site elevora-agency.com (« Musée digital ») : statues antiques grecques en marbre blanc, marbre veiné, lumière douce bleue (#2B6CC4) et rose framboise (#E8527E) en reflets irisés, grain photographique fin, beaucoup d'air. Scènes claires : fond gris perle (#EAE9EE). Scènes sombres : nuit #0D0D1A vers bleu nuit #0D2B50. Espace produit : la même matière, traversée de fragments d'interface abstraits (cartes, courbes, lignes de tableau) sans aucun texte lisible. Jamais de noir pur, jamais de blanc pur en fond, aucune couleur hors du bleu, du framboise, de la nuit et du gris. Aucun texte, aucun logo, aucune marque, aucun visage réel ni personne identifiable.
- Deux fichiers par fond : version ordinateur et version téléphone (suffixe `-mobile`, servie sous 768 px de large).
- Format WebP, poids maximal indiqué pour chaque fichier, nom en minuscules sans espace (celui de la liste).
- La **zone laissée au texte** reste presque unie et à faible contraste : le texte est posé en HTML par-dessus.
- Les fonds sont décoratifs (texte alternatif vide) : aucun message ne doit passer par l'image.
- L'ancienne liste `docs/images-a-generer-elevora-crm.md` (4 emplacements) est reprise ici : voir « Reprend ».

## Fichiers

### 1. produit-accueil-entete.webp (ordinateur)

- **Chemin complet** : `C:\Users\celia\OneDrive\Bureau\Elevora\Site web Elevora\Site-elevora-crm\public\fonds\produit-accueil-entete.webp`
- **Dimensions** : 2560 x 1280 px
- **Poids maximal** : 350 Ko
- **Scène** : claire (gris perle)
- **Usage** : Espace produit, page /elevora-crm : en-tête (titre, sous-titre, bouton d'essai).
- **Zone laissée au texte** : de 0 % à 58 % en largeur, de 0 % à 100 % en hauteur. Ordinateur : les 58 % de gauche restent presque unis (grand titre sombre). Téléphone : les deux tiers du haut restent presque unis, le sujet est en bas.
- **Reprend** : 1. En-tête (ancien fichier prévu : public/elevora-crm-entete.webp, 2560 x 1280)
- **État au moment de l'écriture de cette liste** : provisoire, 20 Ko
- **Prompt** : Buste de statue grecque en marbre blanc, de trois quarts, tourné vers la gauche, placé dans le tiers droit de l'image et coupé au niveau des épaules ; reflets irisés bleu et rose sur les cheveux et la joue ; quelques fragments d'interface très fins et translucides (une carte, une courbe, deux lignes de tableau, sans texte lisible) traversent le marbre comme des éclats de verre. Le reste de l'image : marbre gris perle très clair (#EAE9EE), presque uni, pour poser un grand titre sombre. Lumière douce venant de la gauche, aucune ombre dure. Haut et bas fondus dans #EAE9EE sur 15 % de la hauteur. Éditorial, photographique, calme.

### 2. produit-accueil-entete-mobile.webp (téléphone)

- **Chemin complet** : `C:\Users\celia\OneDrive\Bureau\Elevora\Site web Elevora\Site-elevora-crm\public\fonds\produit-accueil-entete-mobile.webp`
- **Dimensions** : 1080 x 1600 px
- **Poids maximal** : 220 Ko
- **Scène** : claire (gris perle)
- **Usage** : Espace produit, page /elevora-crm : en-tête (titre, sous-titre, bouton d'essai).
- **Zone laissée au texte** : de 0 % à 100 % en largeur, de 0 % à 66 % en hauteur. Ordinateur : les 58 % de gauche restent presque unis (grand titre sombre). Téléphone : les deux tiers du haut restent presque unis, le sujet est en bas.
- **Reprend** : 1. En-tête (ancien fichier prévu : public/elevora-crm-entete.webp, 2560 x 1280)
- **État au moment de l'écriture de cette liste** : provisoire, 11 Ko
- **Prompt** : Buste de statue grecque en marbre blanc, de trois quarts, tourné vers la gauche, placé dans le tiers droit de l'image et coupé au niveau des épaules ; reflets irisés bleu et rose sur les cheveux et la joue ; quelques fragments d'interface très fins et translucides (une carte, une courbe, deux lignes de tableau, sans texte lisible) traversent le marbre comme des éclats de verre. Le reste de l'image : marbre gris perle très clair (#EAE9EE), presque uni, pour poser un grand titre sombre. Lumière douce venant de la gauche, aucune ombre dure. Haut et bas fondus dans #EAE9EE sur 15 % de la hauteur. Éditorial, photographique, calme. Cadrage vertical pour téléphone : respecter la zone du texte ci-dessus.

### 3. produit-fond-page.webp (ordinateur)

- **Chemin complet** : `C:\Users\celia\OneDrive\Bureau\Elevora\Site web Elevora\Site-elevora-crm\public\fonds\produit-fond-page.webp`
- **Dimensions** : 1920 x 4000 px
- **Poids maximal** : 450 Ko
- **Scène** : claire (gris perle)
- **Usage** : Espace produit, page /elevora-crm/tarifs : fond derrière les offres, le curseur, les cartes et le tableau.
- **Zone laissée au texte** : de 6 % à 94 % en largeur, de 2 % à 98 % en hauteur. Des cartes claires et du texte sombre sont posés sur toute la largeur : contraste très faible partout.
- **Reprend** : 2. Fond de page (ancien fichier prévu : public/elevora-crm-fond.webp, 1920 x 4000)
- **État au moment de l'écriture de cette liste** : provisoire, 33 Ko
- **Prompt** : Grande texture verticale de marbre blanc rosé, veines grises très fines, voiles de soie translucide qui ondulent en diagonale, halos de lumière rose pâle à gauche et bleu lavande à droite ; colonnes antiques à peine visibles sur les bords, très pâles ; par endroits, de fines lignes de grille d'interface presque invisibles. Couleur moyenne #EAE9EE, contraste très faible partout. Le dernier quart du bas se fond progressivement en #EAE9EE uni.

### 4. produit-fond-page-mobile.webp (téléphone)

- **Chemin complet** : `C:\Users\celia\OneDrive\Bureau\Elevora\Site web Elevora\Site-elevora-crm\public\fonds\produit-fond-page-mobile.webp`
- **Dimensions** : 1080 x 3200 px
- **Poids maximal** : 300 Ko
- **Scène** : claire (gris perle)
- **Usage** : Espace produit, page /elevora-crm/tarifs : fond derrière les offres, le curseur, les cartes et le tableau.
- **Zone laissée au texte** : de 4 % à 96 % en largeur, de 2 % à 98 % en hauteur. Des cartes claires et du texte sombre sont posés sur toute la largeur : contraste très faible partout.
- **Reprend** : 2. Fond de page (ancien fichier prévu : public/elevora-crm-fond.webp, 1920 x 4000)
- **État au moment de l'écriture de cette liste** : provisoire, 17 Ko
- **Prompt** : Grande texture verticale de marbre blanc rosé, veines grises très fines, voiles de soie translucide qui ondulent en diagonale, halos de lumière rose pâle à gauche et bleu lavande à droite ; colonnes antiques à peine visibles sur les bords, très pâles ; par endroits, de fines lignes de grille d'interface presque invisibles. Couleur moyenne #EAE9EE, contraste très faible partout. Le dernier quart du bas se fond progressivement en #EAE9EE uni. Cadrage vertical pour téléphone : respecter la zone du texte ci-dessus.

### 5. produit-questionnaire.webp (ordinateur)

- **Chemin complet** : `C:\Users\celia\OneDrive\Bureau\Elevora\Site web Elevora\Site-elevora-crm\public\fonds\produit-questionnaire.webp`
- **Dimensions** : 1800 x 1100 px
- **Poids maximal** : 250 Ko
- **Scène** : claire (gris perle)
- **Usage** : Espace produit, page /elevora-crm/tarifs : section « Quelle offre pour moi ? ».
- **Zone laissée au texte** : de 0 % à 55 % en largeur, de 0 % à 100 % en hauteur. Ordinateur : la moitié gauche reste presque unie (questions et réponses). Téléphone : le sujet est en bas, très pâle.
- **Reprend** : 3. Questionnaire (ancien fichier prévu : public/elevora-crm-questionnaire.webp, 1800 x 1100)
- **État au moment de l'écriture de cette liste** : provisoire, 13 Ko
- **Prompt** : Statue grecque féminine en marbre blanc, en pied, la main droite levée comme pour indiquer un chemin, placée dans le quart droit de l'image ; arche et colonne ionique pâles derrière ; deux ou trois cartes d'interface translucides, sans texte, flottent près de sa main ; lumière lavande et rose douce. Toute la moitié gauche est un marbre gris perle très clair presque uni (#EAE9EE). Bords de l'image fondus dans #EAE9EE.

### 6. produit-questionnaire-mobile.webp (téléphone)

- **Chemin complet** : `C:\Users\celia\OneDrive\Bureau\Elevora\Site web Elevora\Site-elevora-crm\public\fonds\produit-questionnaire-mobile.webp`
- **Dimensions** : 1080 x 1350 px
- **Poids maximal** : 180 Ko
- **Scène** : claire (gris perle)
- **Usage** : Espace produit, page /elevora-crm/tarifs : section « Quelle offre pour moi ? ».
- **Zone laissée au texte** : de 0 % à 100 % en largeur, de 0 % à 70 % en hauteur. Ordinateur : la moitié gauche reste presque unie (questions et réponses). Téléphone : le sujet est en bas, très pâle.
- **Reprend** : 3. Questionnaire (ancien fichier prévu : public/elevora-crm-questionnaire.webp, 1800 x 1100)
- **État au moment de l'écriture de cette liste** : provisoire, 10 Ko
- **Prompt** : Statue grecque féminine en marbre blanc, en pied, la main droite levée comme pour indiquer un chemin, placée dans le quart droit de l'image ; arche et colonne ionique pâles derrière ; deux ou trois cartes d'interface translucides, sans texte, flottent près de sa main ; lumière lavande et rose douce. Toute la moitié gauche est un marbre gris perle très clair presque uni (#EAE9EE). Bords de l'image fondus dans #EAE9EE. Cadrage vertical pour téléphone : respecter la zone du texte ci-dessus.

### 7. produit-fin.webp (ordinateur)

- **Chemin complet** : `C:\Users\celia\OneDrive\Bureau\Elevora\Site web Elevora\Site-elevora-crm\public\fonds\produit-fin.webp`
- **Dimensions** : 2400 x 900 px
- **Poids maximal** : 300 Ko
- **Scène** : sombre (nuit vers bleu nuit)
- **Usage** : Espace produit, fin des pages /elevora-crm, /modules et /tarifs : « Prêt à essayer ? » et bouton d'essai.
- **Zone laissée au texte** : de 0 % à 55 % en largeur, de 0 % à 100 % en hauteur. Ordinateur : la moitié gauche reste sombre et unie (titre clair, bouton framboise). Téléphone : sujet en bas.
- **Reprend** : 4. Fin de page (ancien fichier prévu : public/elevora-crm-fin.webp, 2400 x 900)
- **État au moment de l'écriture de cette liste** : provisoire, 18 Ko
- **Prompt** : Scène sombre bleu nuit (#0D0D1A vers #0D2B50), marbre sombre veiné très discret ; dans le tiers droit, une colonne antique et un grand arc de lumière fine, où se dessinent quelques lignes d'interface lumineuses sans texte ; halo rose framboise (#C9266A) en bas à droite et halo bleu (#2B6CC4) en haut. La moitié gauche reste sombre et unie. Un voile sombre sera posé par-dessus : l'image peut être riche.

### 8. produit-fin-mobile.webp (téléphone)

- **Chemin complet** : `C:\Users\celia\OneDrive\Bureau\Elevora\Site web Elevora\Site-elevora-crm\public\fonds\produit-fin-mobile.webp`
- **Dimensions** : 1080 x 1350 px
- **Poids maximal** : 200 Ko
- **Scène** : sombre (nuit vers bleu nuit)
- **Usage** : Espace produit, fin des pages /elevora-crm, /modules et /tarifs : « Prêt à essayer ? » et bouton d'essai.
- **Zone laissée au texte** : de 0 % à 100 % en largeur, de 0 % à 70 % en hauteur. Ordinateur : la moitié gauche reste sombre et unie (titre clair, bouton framboise). Téléphone : sujet en bas.
- **Reprend** : 4. Fin de page (ancien fichier prévu : public/elevora-crm-fin.webp, 2400 x 900)
- **État au moment de l'écriture de cette liste** : provisoire, 12 Ko
- **Prompt** : Scène sombre bleu nuit (#0D0D1A vers #0D2B50), marbre sombre veiné très discret ; dans le tiers droit, une colonne antique et un grand arc de lumière fine, où se dessinent quelques lignes d'interface lumineuses sans texte ; halo rose framboise (#C9266A) en bas à droite et halo bleu (#2B6CC4) en haut. La moitié gauche reste sombre et unie. Un voile sombre sera posé par-dessus : l'image peut être riche. Cadrage vertical pour téléphone : respecter la zone du texte ci-dessus.

### 9. produit-modules-entete.webp (ordinateur)

- **Chemin complet** : `C:\Users\celia\OneDrive\Bureau\Elevora\Site web Elevora\Site-elevora-crm\public\fonds\produit-modules-entete.webp`
- **Dimensions** : 2560 x 1000 px
- **Poids maximal** : 300 Ko
- **Scène** : claire (gris perle)
- **Usage** : Espace produit, page /elevora-crm/modules : en-tête (titre et familles de modules).
- **Zone laissée au texte** : de 0 % à 60 % en largeur, de 0 % à 100 % en hauteur. Ordinateur : les 60 % de gauche restent presque unis. Téléphone : sujet en bas, pâle.
- **État au moment de l'écriture de cette liste** : provisoire, 17 Ko
- **Prompt** : Main de statue grecque en marbre blanc, posée comme sur un clavier invisible, dans le tiers droit de l'image ; autour d'elle, une grille de petites tuiles d'interface translucides (des modules), sans texte, rangées avec précision, certaines éclairées en bleu, une seule en framboise. Le reste : marbre gris perle très clair presque uni (#EAE9EE). Lumière de musée douce, grain fin.

### 10. produit-modules-entete-mobile.webp (téléphone)

- **Chemin complet** : `C:\Users\celia\OneDrive\Bureau\Elevora\Site web Elevora\Site-elevora-crm\public\fonds\produit-modules-entete-mobile.webp`
- **Dimensions** : 1080 x 1400 px
- **Poids maximal** : 200 Ko
- **Scène** : claire (gris perle)
- **Usage** : Espace produit, page /elevora-crm/modules : en-tête (titre et familles de modules).
- **Zone laissée au texte** : de 0 % à 100 % en largeur, de 0 % à 72 % en hauteur. Ordinateur : les 60 % de gauche restent presque unis. Téléphone : sujet en bas, pâle.
- **État au moment de l'écriture de cette liste** : provisoire, 10 Ko
- **Prompt** : Main de statue grecque en marbre blanc, posée comme sur un clavier invisible, dans le tiers droit de l'image ; autour d'elle, une grille de petites tuiles d'interface translucides (des modules), sans texte, rangées avec précision, certaines éclairées en bleu, une seule en framboise. Le reste : marbre gris perle très clair presque uni (#EAE9EE). Lumière de musée douce, grain fin. Cadrage vertical pour téléphone : respecter la zone du texte ci-dessus.

### 11. produit-tarifs-entete.webp (ordinateur)

- **Chemin complet** : `C:\Users\celia\OneDrive\Bureau\Elevora\Site web Elevora\Site-elevora-crm\public\fonds\produit-tarifs-entete.webp`
- **Dimensions** : 2560 x 1000 px
- **Poids maximal** : 300 Ko
- **Scène** : claire (gris perle)
- **Usage** : Espace produit, page /elevora-crm/tarifs : en-tête (titre de la page des tarifs).
- **Zone laissée au texte** : de 0 % à 60 % en largeur, de 0 % à 100 % en hauteur. Ordinateur : les 60 % de gauche restent presque unis. Téléphone : sujet en bas, pâle.
- **État au moment de l'écriture de cette liste** : provisoire, 16 Ko
- **Prompt** : Balance antique en bronze clair et marbre blanc, très épurée, dans le tiers droit de l'image ; ses plateaux sont deux fines cartes d'interface translucides, sans texte, en équilibre ; reflets bleu et rose sur le métal. Le reste : marbre gris perle très clair presque uni (#EAE9EE). Calme, précis, lumineux. Aucun chiffre, aucun symbole monétaire.

### 12. produit-tarifs-entete-mobile.webp (téléphone)

- **Chemin complet** : `C:\Users\celia\OneDrive\Bureau\Elevora\Site web Elevora\Site-elevora-crm\public\fonds\produit-tarifs-entete-mobile.webp`
- **Dimensions** : 1080 x 1400 px
- **Poids maximal** : 200 Ko
- **Scène** : claire (gris perle)
- **Usage** : Espace produit, page /elevora-crm/tarifs : en-tête (titre de la page des tarifs).
- **Zone laissée au texte** : de 0 % à 100 % en largeur, de 0 % à 72 % en hauteur. Ordinateur : les 60 % de gauche restent presque unis. Téléphone : sujet en bas, pâle.
- **État au moment de l'écriture de cette liste** : provisoire, 10 Ko
- **Prompt** : Balance antique en bronze clair et marbre blanc, très épurée, dans le tiers droit de l'image ; ses plateaux sont deux fines cartes d'interface translucides, sans texte, en équilibre ; reflets bleu et rose sur le métal. Le reste : marbre gris perle très clair presque uni (#EAE9EE). Calme, précis, lumineux. Aucun chiffre, aucun symbole monétaire. Cadrage vertical pour téléphone : respecter la zone du texte ci-dessus.

### 13. produit-metiers.webp (ordinateur)

- **Chemin complet** : `C:\Users\celia\OneDrive\Bureau\Elevora\Site web Elevora\Site-elevora-crm\public\fonds\produit-metiers.webp`
- **Dimensions** : 2400 x 1400 px
- **Poids maximal** : 320 Ko
- **Scène** : sombre (nuit vers bleu nuit)
- **Usage** : Espace produit, page /elevora-crm : section sombre « les métiers servis ».
- **Zone laissée au texte** : de 4 % à 96 % en largeur, de 8 % à 92 % en hauteur. Une liste de métiers en texte clair est posée sur presque toute la surface : la lumière reste sur les bords.
- **État au moment de l'écriture de cette liste** : provisoire, 25 Ko
- **Prompt** : Scène sombre de musée la nuit (#0D0D1A vers #0D2B50) : une galerie de socles en marbre sombre, chacun portant un petit objet de métier stylisé en marbre (une truelle, une clé, un rabot, une feuille d'olivier, un trousseau, une tente, une cloche de service, une balance, un panier, une roue), éclairés de côté par des halos bleus (#2B6CC4) et un seul halo framboise (#C9266A). Les objets restent petits et sur les bords ; le centre est sombre et uni pour du texte clair.

### 14. produit-metiers-mobile.webp (téléphone)

- **Chemin complet** : `C:\Users\celia\OneDrive\Bureau\Elevora\Site web Elevora\Site-elevora-crm\public\fonds\produit-metiers-mobile.webp`
- **Dimensions** : 1080 x 1920 px
- **Poids maximal** : 240 Ko
- **Scène** : sombre (nuit vers bleu nuit)
- **Usage** : Espace produit, page /elevora-crm : section sombre « les métiers servis ».
- **Zone laissée au texte** : de 4 % à 96 % en largeur, de 4 % à 96 % en hauteur. Une liste de métiers en texte clair est posée sur presque toute la surface : la lumière reste sur les bords.
- **État au moment de l'écriture de cette liste** : provisoire, 16 Ko
- **Prompt** : Scène sombre de musée la nuit (#0D0D1A vers #0D2B50) : une galerie de socles en marbre sombre, chacun portant un petit objet de métier stylisé en marbre (une truelle, une clé, un rabot, une feuille d'olivier, un trousseau, une tente, une cloche de service, une balance, un panier, une roue), éclairés de côté par des halos bleus (#2B6CC4) et un seul halo framboise (#C9266A). Les objets restent petits et sur les bords ; le centre est sombre et uni pour du texte clair. Cadrage vertical pour téléphone : respecter la zone du texte ci-dessus.

### 15. seuil-agence.webp (ordinateur)

- **Chemin complet** : `C:\Users\celia\OneDrive\Bureau\Elevora\Site web Elevora\Site-elevora-crm\public\fonds\seuil-agence.webp`
- **Dimensions** : 1440 x 1800 px
- **Poids maximal** : 280 Ko
- **Scène** : sombre (nuit vers bleu nuit)
- **Usage** : Page d'aperçu /seuil : porte « L'agence » (le monde de la matière).
- **Zone laissée au texte** : de 8 % à 92 % en largeur, de 52 % à 94 % en hauteur. La moitié du bas reste sombre et unie (titre, phrase, bouton). Le sujet occupe le haut.
- **État au moment de l'écriture de cette liste** : provisoire, 18 Ko
- **Prompt** : Statue grecque en marbre blanc, buste de face légèrement tourné, dans la moitié haute de l'image, éclairée comme dans un musée la nuit : contre-jour bleu (#2B6CC4) d'un côté, rose framboise (#E8527E) de l'autre ; marbre veiné, poussière de lumière, grain fin. Fond nuit #0D0D1A vers #0D2B50. La moitié basse est sombre et unie. Pure matière : aucune interface.

### 16. seuil-agence-mobile.webp (téléphone)

- **Chemin complet** : `C:\Users\celia\OneDrive\Bureau\Elevora\Site web Elevora\Site-elevora-crm\public\fonds\seuil-agence-mobile.webp`
- **Dimensions** : 1080 x 1350 px
- **Poids maximal** : 200 Ko
- **Scène** : sombre (nuit vers bleu nuit)
- **Usage** : Page d'aperçu /seuil : porte « L'agence » (le monde de la matière).
- **Zone laissée au texte** : de 6 % à 94 % en largeur, de 45 % à 95 % en hauteur. La moitié du bas reste sombre et unie (titre, phrase, bouton). Le sujet occupe le haut.
- **État au moment de l'écriture de cette liste** : provisoire, 11 Ko
- **Prompt** : Statue grecque en marbre blanc, buste de face légèrement tourné, dans la moitié haute de l'image, éclairée comme dans un musée la nuit : contre-jour bleu (#2B6CC4) d'un côté, rose framboise (#E8527E) de l'autre ; marbre veiné, poussière de lumière, grain fin. Fond nuit #0D0D1A vers #0D2B50. La moitié basse est sombre et unie. Pure matière : aucune interface. Cadrage vertical pour téléphone : respecter la zone du texte ci-dessus.

### 17. seuil-produit.webp (ordinateur)

- **Chemin complet** : `C:\Users\celia\OneDrive\Bureau\Elevora\Site web Elevora\Site-elevora-crm\public\fonds\seuil-produit.webp`
- **Dimensions** : 1440 x 1800 px
- **Poids maximal** : 280 Ko
- **Scène** : claire (gris perle)
- **Usage** : Page d'aperçu /seuil : porte « le produit » (le monde de l'interface).
- **Zone laissée au texte** : de 8 % à 92 % en largeur, de 52 % à 94 % en hauteur. La moitié du bas reste gris perle presque uni (titre sombre, phrase, bouton). Le sujet occupe le haut.
- **État au moment de l'écriture de cette liste** : provisoire, 15 Ko
- **Prompt** : La même statue grecque que la porte « L'agence », même cadrage, mais en lumière du jour sur fond gris perle (#EAE9EE) : son marbre est traversé et partiellement remplacé par des fragments d'interface nets et translucides (cartes, calendrier, courbe, lignes de facture), sans aucun texte lisible ; reflets bleus, un seul accent framboise. La moitié basse est gris perle presque uni.

### 18. seuil-produit-mobile.webp (téléphone)

- **Chemin complet** : `C:\Users\celia\OneDrive\Bureau\Elevora\Site web Elevora\Site-elevora-crm\public\fonds\seuil-produit-mobile.webp`
- **Dimensions** : 1080 x 1350 px
- **Poids maximal** : 200 Ko
- **Scène** : claire (gris perle)
- **Usage** : Page d'aperçu /seuil : porte « le produit » (le monde de l'interface).
- **Zone laissée au texte** : de 6 % à 94 % en largeur, de 45 % à 95 % en hauteur. La moitié du bas reste gris perle presque uni (titre sombre, phrase, bouton). Le sujet occupe le haut.
- **État au moment de l'écriture de cette liste** : provisoire, 10 Ko
- **Prompt** : La même statue grecque que la porte « L'agence », même cadrage, mais en lumière du jour sur fond gris perle (#EAE9EE) : son marbre est traversé et partiellement remplacé par des fragments d'interface nets et translucides (cartes, calendrier, courbe, lignes de facture), sans aucun texte lisible ; reflets bleus, un seul accent framboise. La moitié basse est gris perle presque uni. Cadrage vertical pour téléphone : respecter la zone du texte ci-dessus.

## Ce qui n'est PAS à générer : les captures du produit

Les quatre cadres « Capture d'écran à ajouter » de la page `/elevora-crm` (bloc de confiance) attendent de **vraies
captures d'écran** du produit, faites dans le SaaS avec des données fictives (1600 x 1000 px, WebP, interface claire) :
la vue du jour, l'écran de devis par IA, la liste des factures avec les relances, le pipeline. Aucune capture propre du
produit n'existe aujourd'hui dans les dossiers du site ni du SaaS (relevé du 16/12/2026).
