# SOUPIR: The Bastion — reprise v0.3.29

Base officielle v0.3.28, correction exclusivement visuelle. Les descriptions des objets dans l'inventaire ne peuvent plus être tronquées par les conteneurs défilants.

Le texte d'information déclenché par survol ou focus clavier est affiché dans une infobulle fixe placée directement sous `document.body`, au-dessus des fenêtres de jeu. Le positionnement est borné par la zone visible de l'écran ; l'infobulle passe au-dessus de l'objet près du bord inférieur. Une navigation, la fermeture de la fenêtre ou le retrait de l'élément masque l'infobulle. Le bouton ⓘ ouvre toujours la description dans la ligne de l'inventaire sur mobile.

Tests dédiés : `src/tests/regressions/inventory-tooltip-viewport-v0329.mjs` et `--focus hintplace329` dans `src/tests/browser-smoke-isolated.mjs` (ordinateur 1280 px et mobile 390 px). Compatibilité avec l'ancien scénario `itemhints328`.

Aucun changement de contenu, de traduction, de compétences, d'inventaire, de recettes, de sauvegardes ou d'équilibrage. Le catalogue reste à 105 objets actifs.
