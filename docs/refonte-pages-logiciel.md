# Refonte des pages logiciel (S15, étape 1 : présentation et tarifs)

Référence : la scène d'ouverture de `/elevora-crm` (ciel clair et nuages, grands titres serif avec une fin
en italique bleu, boutons pilule bleus brillants, fenêtres du CRM en verre posées dans le ciel).

## Idée directrice

Une seule journée de ciel. Sous la scène, on continue dans le même ciel : matin clair, puis bleu plus
franc, lavande de fin d'après-midi, et le soir pour l'appel final. Aucune image de fond, aucune statue,
aucun rond ni trait de décor : seulement le dégradé du ciel et les trois nuages de la scène, très doux.
Chaque section montre un morceau du logiciel qu'on manipule, avec une composition qui lui est propre.
Données fictives (Atelier Brindeval, Les Épis Dorés), les mêmes que dans la scène.

## Présentation (`/elevora-crm`), après la scène

| n | Section | Composition | Geste | Ce qui bouge |
|---|---|---|---|---|
| 1 | La phrase qui pilote | La phrase « Un CRM simple pour gérer vos clients, vos devis et vos factures » en très grand ; ses trois fins sont des boutons ; dessous, une seule grande fenêtre CRM | Choisir clients, devis ou factures ; chercher un client, voir ses chiffres et ses documents, cocher une tâche, changer une quantité, faire signer, relancer, encaisser ; « Recommencer » | Fondu et montée courte de l'écran choisi, total recalculé, signature qui se trace |
| 2 | Les vrais écrans | Les quatre captures réelles, à plat, pleine largeur, légendes en ligne au-dessus | Onglets ; cliquer pour agrandir, déplacer pour explorer | Fondu, zoom doux |
| 3 | Le menu qui grandit (titre « Les modules, famille par famille », la scène disant déjà « Commencez simple ») | À gauche la barre sombre du CRM, à droite tous les modules par famille en interrupteurs | Ajouter des modules : ils entrent dans le menu ; recommencer | L'entrée du menu glisse en place, le compteur change |
| 4 | Les métiers | Les neuf métiers en grande liste typographique ; à côté, la feuille des modules du métier pointé | Survol, focus ou clic ; lien vers la page du métier | La feuille change en fondu |
| 5 | Votre essai, jour par jour | Qui est derrière, les quatre garanties numérotées, une réglette des jours après l'inscription | Faire glisser le jour : accès complet, lecture seule, effacement | L'état et le calendrier se colorent |
| 6 | Questions | Titre collant, recherche et familles, réponses qui s'ouvrent | Chercher, filtrer, ouvrir | Ouverture, état vide si rien ne répond |
| 7 | Le soir | Ciel du soir, nuages teintés, grand titre, bouton clair | Un clic | Nuages très lents |

## Tarifs (`/elevora-crm/tarifs`)

| n | Section | Composition | Geste | Ce qui bouge |
|---|---|---|---|---|
| 1 | En-tête court | Titre et phrase sur le ciel, le configurateur commence sous les yeux | | Nuages |
| 2 | La facture de votre abonnement | À gauche les réglages (profil, rythme, volume, offres en lignes avec leur prix) ; à droite la facture Elevora CRM qui reste visible avec le total ; au téléphone, barre de total fixe (aussi pour la composition à la carte) | Glisser le volume, choisir une offre, ajouter des personnes (Entreprise) | La ligne et le total changent en fondu, jamais de compteur qui défile (inversé par Célian le 23/12/2026 : trois cartes côte à côte et chiffres qui roulent, voir `components/elevora-crm/EcrmCards.tsx` et `Chiffres.tsx`) |
| 3 | Comparatif | Tableau, en-tête collant, colonne de l'offre choisie éclairée | « Voir seulement les différences » | Fondu des lignes |
| 4 | Quelle offre pour moi | Trois grandes questions à interrupteur, conseil à côté | Répondre ; le conseil règle aussi le configurateur | Fondu du conseil |
| 5 | À la carte | Modules par famille en interrupteurs, bon de commande à droite | Cocher | Lignes du bon |
| 6 | Le soir | Comme en présentation | | |

## Règles d'interaction

- Chaque démonstration se remet à zéro (bouton « Recommencer », et quand elle sort de l'écran).
- Clavier partout (boutons et contrôles natifs), annonces `aria-live` pour les résultats.
- Sans JavaScript : textes, prix de départ, captures, métiers et questions restent lisibles.
- « Réduire les animations » : courts fondus, aucun déplacement, nuages immobiles.
- Démonstrations chargées à l'approche (`IntersectionObserver` puis `import()`), aucune bibliothèque de plus.

## Ce qui reste commun aux autres pages (Modules, Métiers, Sécurité, à refaire plus tard)

`components/produit/ciel/` (ciel, nuages, boutons, titres, fenêtre CRM) et l'appel final. Classes préfixées
`cl-` pour ne rien changer aux pages non refaites.
