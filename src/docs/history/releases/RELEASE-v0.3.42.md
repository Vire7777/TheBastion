# SOUPIR: The Bastion — v0.3.42 CANDIDATE

**Base unique :** `SOUPIR_The_Bastion_src_v0.3.41_CANDIDAT.zip` (SHA-256 `5c2bb7abc0736cad3e5686fe93f54e941634774c08a0f8e3100dc3ce5195d0b2`), archivée intacte.

**Objet :** correction ciblée du menu latéral SugarCube, dont la dernière ligne
(`RESTART`, après `SAVES`, `ACHIEVEMENTS`, `LIBRARY`, `BETA JOURNAL`, `OPTIONS`)
pouvait être cachée derrière la barre inférieure / de tâches, en particulier
dans les petites fenêtres ou avec de nombreux boutons de jeu visibles.

**Cause reproductible v0.3.41 :** `#ui-bar-body` héritait du positionnement
SugarCube décalé de 2.5em sous le haut de la fenêtre, mais imposait
`min-height: 100vh`, de sorte que son bord inférieur se trouvait 40 px sous
le viewport. Une partie du dernier élément restait alors physiquement hors
écran même après défilement jusqu'à `scrollTop=scrollHeight`.

**Correctif :** la barre extérieure suit `100vh` (ou `100dvh` si compatible),
et la zone défilante a une hauteur effective de `calc(100% - 2.5em)`, `min-height:0`,
`margin: 2.5em 0 0`, `overflow-y:auto`. Une marge inférieure d'environ 3rem
(+ safe-area) protège le dernier lien des barres externes sur ordinateur,
complétée de 2rem sur les petites largeurs.

**Fichiers d'exécution modifiés :** uniquement
`src/styles/00-core/30-sidebar.css`,
`src/styles/30-interface/10-game-status.css`,
`src/version.json` (0.3.42).
Test autonome ajouté : `src/tests/browser-sidebar-viewport-342.mjs`.

**Hors périmètre :** aucune modification de JavaScript du jeu, des inventaires,
des 83 objets, des traductions, de l'univers, de l'équilibrage ou des
Living Stories. Le bug P1 de confiscation de plusieurs lots d'eau de mycélium
identifié dans l'audit v0.3.41 **reste à corriger** : cette version vise
uniquement l'anomalie d'affichage montrée par le créateur.

**État : CANDIDATE** — mise à jour de CSS sur le jeu HTML réel, mais sans
validation sur les appareils physiques des joueurs.
