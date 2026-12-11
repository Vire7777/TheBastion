# Tests navigateur archivés

Anciens tests Chrome écrits version par version (0.1.x à 0.3.79).
Aucun script ne les lance : ils vérifiaient chacun une livraison précise et
beaucoup supposent un état d'interface qui a changé depuis.

Les trois tests navigateur maintenus sont dans `src/tests/` :

- `browser-smoke.mjs` : parcours complet dans un vrai Chrome (HTTP local) ;
- `browser-smoke-isolated.mjs` : mêmes contrôles de mise en page, page injectée sans serveur ;
- `browser-save-reload.mjs` : sauvegardes, F5, redémarrage du navigateur.

Les chemins d'import de ces archives ont été corrigés pour leur nouvel
emplacement, mais ils ne sont plus garantis de passer. Pour en réactiver un,
remettez-le dans `src/tests/` et adaptez-le à l'interface actuelle.
