# Comparaison visuelle : site d'origine et espace produit (16/12/2026)

Captures du 16/12/2026 à 1440 px : site d'origine en ligne (https://elevora-agency.com, lecture seule :
accueil sous l'ouverture, Agence, Méthode, Tarifs, Contact, pages de services) et espace produit
(`/elevora-crm` et sous-pages) servi en local avec le catalogue d'exemple (`NEXT_PUBLIC_CRM_API_DEMO=1`).
Images avant/après : `Site web Elevora\Captures 2026-12-16 iteration\`.

## Ce que fait le site d'origine

- **Des fonds photographiques partout.** Aucune section claire n'est unie : marbre veiné, voiles de soie,
  colonnes, arches, escalier, amphore, olivier, chaque fois dans un coin et très pâles (`method-fond`,
  `faq-fond`, `fond-tarifs-master`, `methode-step-*`, `agence-bg-*`). Le texte reste sur la partie unie.
- **Des statues qui débordent.** Le buste de `faq-fond` sort du cadre à droite de la FAQ ; le buste de
  `eng-fond` est posé sur une déchirure de papier ; la statue à la main levée de `reali-cta-bg`. La statue
  n'est pas une illustration dans une boîte : elle fait partie de la page.
- **La profondeur.** Cartes en verre dépoli posées sur l'image (les engagements, la FAQ), halos bleu et
  framboise qui passent derrière, fondus de nuit vers le gris perle entre deux sections (pas de couture).
- **Le rythme clair / nuit.** Une scène de nuit environ toutes les deux sections claires (méthode, équipe,
  valeurs, appel final), chacune avec sa propre image (porte de lumière, arche, voûte étoilée).
- **La typographie éditoriale.** Grands titres Noto Serif Light, souvent centrés, mot en italique bleu ou
  framboise ; intitulés numérotés « 02 — LE CONSTAT » ; grands chiffres fantômes en italique derrière les
  cartes (01, 02, 03) ou en chiffres romains framboise (I. II. III.).
- **Les détails.** Bandeau défilant entre deux sections, mot « ELEVORA » géant en filigrane sous l'appel
  final, fil vertical avec points lumineux (méthode), grain photographique fin sur les fonds.

## Ce que l'espace produit ne fait pas (avant cette passe)

### Accueil `/elevora-crm`
- En-tête : dégradé rose et bleu avec trois rectangles flous (fond provisoire). Aucune matière, aucune statue.
- « Écran par écran » : quatre petites fenêtres grises identiques « Capture d'écran à ajouter » : la section
  la plus importante pour vendre un logiciel est la plus pauvre visuellement.
- Modules : trois chiffres sur fond uni, rien ne montre les modules eux-mêmes.
- Métiers (nuit) : dégradé bleu avec des courbes ; la seule scène sombre de la page n'a pas d'image.
- Confiance et questions : longues listes sur un fond uni, sans repère ni respiration.
- Fin : dégradé, aucune statue, aucun filigrane.

### Modules `/elevora-crm/modules`
- Quatorze familles à la suite, sur le même gris, avec la même grille de cartes blanches : 14 000 px de mur
  de cartes, aucun changement de scène, aucun repère de progression (pas de numéro de famille).

### Tarifs `/elevora-crm/tarifs`
- En-tête au même dégradé que les autres pages ; le fond de page est un dégradé rose qui ne rappelle pas le
  marbre et les voiles de la page Tarifs de l'agence.
- Le questionnaire n'a pas sa statue (fond provisoire).

### Métiers et 7 pages métier
- Les huit en-têtes ont le même dégradé et les mêmes rectangles : rien ne distingue le bâtiment du traiteur.
- Pages métier : cartes de modules sur fond uni, comme la page Modules.

### Sécurité
- En-tête provisoire ; la page la plus longue du produit n'a aucune scène de nuit ni aucune image : les trois
  « lieux » (base, application, sauvegardes) sont trois cartes grises, alors que c'est l'information clé.

### Pages agence ajoutées ou modifiées
- **Tarifs** : la carte du produit est un encadré gris plat entre deux listes de prix éditoriales.
- **CRM/ERP sur mesure** : l'encart vers le produit est une simple ligne de texte sur fond uni, entre deux
  scènes très travaillées.
- **Portfolio** et **liens CRM/ERP des pages de sites** : au niveau du reste du site (pas d'écart notable).

## Ce que cette passe change (résumé, détail dans le rapport du 16/12/2026)

1. Dix-huit fonds de travail composés à partir des visuels du site (statues, colonnes, arches, amphore,
   escalier, marbre), aux dimensions du manifeste `lib/fonds.ts` : chaque page a sa scène.
2. En-têtes en profondeur : le fond dérive lentement au défilement (CSS, sans script), grain fin.
3. « Écran par écran » : une liste numérotée et un grand écran (structure reprise de 21st.dev).
4. Bandeau défilant des modules en vente, numéros fantômes des familles, scène de nuit sur la page Sécurité,
   filigrane du nom du produit dans l'appel final, cartes en verre sur fond de marbre.
5. Agence : carte du produit (Tarifs) et encart (CRM/ERP) avec leur image.
