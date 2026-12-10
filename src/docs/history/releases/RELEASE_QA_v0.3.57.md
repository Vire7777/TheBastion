# QA — v0.3.57

Reprise des sources complètes v0.3.56.

Correctifs appliqués dans le laboratoire TEST des expéditions :
- Position générique du camion abaissée : `bottom:20%` -> `bottom:7%`.
- Position spécifique sur le viaduc abaissée : `bottom:33%` -> `bottom:27%`.
- Ajout de durées d'animation variables via propriétés CSS personnalisées et tirage pseudo-aléatoire par segment (`scenery`, `scrap`, `ground`).

Contrôles réalisés :
- Relecture ciblée des fichiers modifiés.
- Vérification de présence des nouvelles variables CSS et de l'initialisation `routeMotion` dans le JS.

Non rejoué dans cette reprise : compilation Tweego, suite Node, parcours Chromium.
