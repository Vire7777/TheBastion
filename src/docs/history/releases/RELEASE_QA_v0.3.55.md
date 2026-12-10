# SOUPIR: The Bastion v0.3.55 CANDIDATE — retour du camion original

## Demande

Le créateur préfère le premier camion de convoi de la v0.3.53, simple, arrondi, « mignon » et plus grand dans l'image, au camion militaire réaliste réduit dans la v0.3.54.

## Modification réalisée

- Restauration **exacte du dessin SVG à deux roues d'origine v0.3.53** dans le mode TEST des convois. Le camion reste un élément séparé des décors défilants, et non un véhicule peint dans le fond.
- Mise à l'échelle sur les paysages naturels : 61 % de la largeur de la scène, maximum 390 px, avec réajustement du positionnement pour que les pneus touchent la route.
- Sur le viaduc ferroviaire : 50 % de la scène, maximum 325 px ; roues alignées sur le tablier, route générique toujours masquée pour éviter le doublon. Le camion est nettement plus grand que la version réaliste précédente, mais dimensionné pour tenir dans le cadre et sur le pont.
- Les 13 environnements restent actifs, dont la ville en ruines, sans modification de leurs images.
- L'illustration militaire de la v0.3.54 est conservée comme archive optionnelle non utilisée dans `src/assets/backgrounds/convoy/convoy-truck.webp`. Son entrée est facultative dans le manifeste des ressources.

**Périmètre** : uniquement l'apparence du véhicule dans les convois du laboratoire TEST. Aucun changement aux vraies missions, aux PNJ, aux sauvegardes, aux besoins, aux blessures, au déroulement des convois ou au moteur narratif.

## Validation

- Compilations Tweego de la même source : déterministes (voir journal et SHA-256 dans le kit QA).
- Chromium `browser-expedition-world-352.mjs` étendu à la v0.3.55 : les 13 paysages, SVG original, proportions de l'ancien modèle, placement spécifique au viaduc, aller/retour, exploration, brouillard, secours, récolte unique et isolation de la campagne passent.
- Vérification statique permanente `src/tests/verify-convoy-vehicle-355.mjs` : PASS.
- Node ciblé : 82/82 tests PASS.
- Sidebar sur 11 résolutions : 11/11 PASS.
- Localisation : 52 856 traductions / 13 214 clés et quatre langues, PASS.

**Limites** : suite intégrale 2 921 tests non relancée ; appareil mobile physique non testé. Le mode TEST reste expérimental et ne remplace pas les expéditions officielles.

Base source : v0.3.54 intacte. Nouvelle version : v0.3.55 CANDIDATE.
