# Textes remplacés le 21/12/2026 (page Cookies v2.3, bandeau, mentions légales, FAQ produit)

Rien n'est perdu : chaque ancien texte est recopié ci-dessous. Raison commune : écart de fait constaté en relisant
le site contre ce qu'il dépose vraiment (mesure du 21/12/2026 sur le build de production : aucun en-tête Set-Cookie,
`document.cookie` vide, une seule clé de stockage local avant action de l'utilisateur, aucune requête vers un service tiers
hors `app.elevora-agency.com`). « À VALIDER » : texte juridique à faire relire (voir les questions du 21/12).

| Fichier | Ancien texte | Raison |
|---|---|---|
| `components/CookieBanner.tsx` | Ce site utilise uniquement des cookies strictement nécessaires à son bon fonctionnement. Vous pouvez accepter ou refuser leur dépôt. | Le site ne dépose aucun cookie. À VALIDER |
| `app/(agence)/mentions-legales/page.tsx` (07) | Le site n'utilise actuellement que des cookies strictement nécessaires à son fonctionnement, dispensés du recueil du consentement préalable conformément à la délibération CNIL du 17 septembre 2020. | Idem : aucun cookie, seulement du stockage local. À VALIDER |
| `app/(agence)/cookies/page.tsx` (03) | il indique que le site n'utilise que des cookies strictement nécessaires et vous propose d'« Accepter » ou de « Refuser ». | Idem |
| `app/(agence)/cookies/page.tsx` (05) | Conformément aux recommandations de la CNIL, la durée de vie des cookies est limitée à 13 mois maximum. Au-delà de cette durée, le cookie expire automatiquement et un nouveau consentement (si applicable) doit être recueilli. | Contredisait le tableau 2.1 (stockage local « jusqu'à effacement par vous », sans expiration). À VALIDER |
| `lib/elevora-crm/copy.ts` (FAQ « Puis-je me rétracter ? », « Comment résilier ? ») | Un mois offert n'est pas un paiement : pendant ce mois, vous pouvez simplement résilier, sans frais. / (un mois offert n'est pas un paiement) | L'essai du serveur dure 30 jours sans carte (`trial_days` = 30) : « essai gratuit », comme partout ailleurs |
