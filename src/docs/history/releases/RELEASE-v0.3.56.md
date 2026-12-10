# SOUPIR: The Bastion — v0.3.56 CANDIDATE

## Correctif d'affichage du camion sur le viaduc (laboratoire TEST)

Source : archive complète v0.3.55 CANDIDATE. Aucun changement aux missions officielles ni aux règles de jeu.

- Le camion SVG brun original à deux roues de la v0.3.53, restauré en v0.3.55, est conservé à l'identique : pas de camion militaire.
- Sur le viaduc ferroviaire, le `bottom` spécifique passe de `41%` à `33%`. Les pneus sont abaissés à l'intérieur de la bande de chaussée peinte sur le pont, au lieu de flotter au-dessus.
- Le dessin, la taille, les coordonnées horizontales, les 13 décors, les animations, la route générique des autres environnements, l'aller-retour et l'isolation du mode TEST ne sont pas modifiés.
- Mise à jour du contrôle automatisé du véhicule et de la compatibilité de version des essais Chromium.

## Contrôles

- `verify-convoy-vehicle-355.mjs` : réussi sur la nouvelle valeur de position du viaduc.
- `verify-expedition-landscapes-352.mjs` : 13 décors, provenance et manifestes cohérents.
- `browser-expedition-world-352.mjs` : carte, bestiaire, convoi aller-retour, 13 paysages et isolation de la campagne validés sous Chromium.
- Compilation Tweego 2.1.1 réussie ; tests intégraux Node non rejoués.

Statut : CANDIDATE / prototype dans TEST. Les missions officielles ne changent pas.
