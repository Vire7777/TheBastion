# QA v0.3.49 — prototypes des expéditions

- `node src/build/validate-javascript.mjs` : PASS (571 JS, 103 ressources).
- `node src/build/build-story.mjs --output build/SoupirTheBastion.html` : PASS avec Tweego 2.1.1, libération commerciale.
- `node src/tests/qa-i18n-full-136.mjs` : PASS — 52 856 traductions du noyau. Le nouveau laboratoire utilise en plus sa propre table multilingue complète, FR/EN/ES/HU, sans modifier les textes du jeu normal.
- `node src/tests/browser-expedition-prototypes-349.mjs build/SoupirTheBastion.html qa/browser349` : PASS — menu et Settings, huit fiches, toutes les difficultés, 37 hexagones et géométrie jointive, affichage conditionnel, portage / secours, animation convoi, livraison et retour, abandon, écran mobile, isolement de `State.variables`.
- Tests Node ciblés préexistants : 16/16 PASS, filtration `v348|expedition crime closure keeps|expedition manifest useful skill profiles v0345|v347 clandestine confiscation`.
- Chromium de régression : `browser-sidebar-viewport-342` (11/11), `browser-expedition-closure-343`, `browser-expedition-skills-345` (12/12 langues/compétences), `browser-expedition-choice-style-346`, `browser-expedition-survival-348`, `browser-blur-default-344` PASS.
- Deux compilations de l'HTML final : SHA-256 identiques (voir rapport et manifest).

**Limites :** les quatre premiers shards de la suite Node intégrale ont été interrompus par un délai global ; donc aucun « 2921/2921 » n'est revendiqué. Pas de test Android réel. Les mini-jeux sont des essais indépendants et non le gameplay d'expédition officiel.
