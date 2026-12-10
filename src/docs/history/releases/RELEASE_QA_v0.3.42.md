# SOUPIR: The Bastion — Validation v0.3.42 CANDIDATE

## Reproduction et correctif

Sur v0.3.41, la mesure Chromium d'une fenêtre 1280×430 constatait :
`#ui-bar-body.bottom=470`, alors que `window.innerHeight=430`.
Même au défilement maximal, `RESTART.bottom=452.53`, donc 22.53 px sous l'écran.

Sur v0.3.42, avec les commandes personnalisées du jeu activées
(7 boutons additionnels), le dernier bouton est entièrement visible
et atteignable après défilement.

- 11/11 géométries vérifiées en Chromium : 1280×320, 1280×430, 1280×600,
  1280×900, 901×430, 850×430, 406×430, 390×430, 390×600,
  390×844, 320×480.
- Dernier lien visible et sous le pointeur, pas d'écrêtage du conteneur
  défilant ; distance au bas de l'écran >=49 px desktop et >=81 px étroit.
- Script : `src/tests/browser-sidebar-viewport-342.mjs`.

## Sécurité et régressions

- **2 901/2 901 tests Node** : 16 groupes, aucun échec.
- **11/11 tests de géométrie Chromium** : barre latérale réelle avec 7 liens de jeu.
- **3/3 parcours Chromium complémentaires** : `map133`, `inventory326`, `ui317`.
- **52 844/52 844 traductions** : 13 211 clés × 4 langues, validateur i18n complet.
- **570 modules JS**, **103 assets**, reconstruction Tweego 2.1.1 conforme.
- **Aucun changement aux scripts de gameplay** ; la différence de sources
  est limitée aux deux fichiers CSS, au numéro de version et à la documentation/test ajoutés.

L'état du P1 de confiscation reporté dans l'audit v0.3.41 reste inchangé :
aucune correction silencieuse de gameplay.

## Limites

Tests DOM dans Chromium headless, pas de superposition réelle de la barre
des tâches Windows ni d'appareil Android physique. Les marges de sécurité
ont été choisies pour maintenir le dernier élément au-dessus des barres
qui se superposent parfois à la fenêtre.
