# QA v0.3.81 — vérifications exécutées

## Résultat de la suite principale

4 shards de 731 tests chacun : 731 + 731 + 729 + 731 réussites au premier passage, 2 échecs (fixtures historiques qui ne retiraient que field364). Les deux tests ont été corrigés pour recréer un authentique run antérieur sans les nouveaux champs et rejoués : 2/2. Total final : 2 924 assertions de test distinctes réussies, **sur plusieurs exécutions**, pas un seul passage intégral sans échec. Aucun code runtime n'a changé entre ces exécutions. Logs bruts et sorties conservés.

## Régressions ciblées

- `TEST_FILTER='living stories' node tests/run-tests.mjs` : 38/38 ; 119 scènes, 305 choix, 165 fins nommées, 395 chemins complets. Trois nouveaux tests de transactions (portefeuilles insuffisants, transferts, verrou et sérialisation, cohérence des 32 choix).
- `node tests/regressions/expedition-field-364.mjs` : PASS, 8 manifestes, corruption JSON/vide/nulle, erreurs d'identité et d'équipage, copie invalide, restauration exacte, anciens runs, anti-duplication, retour et conséquences réelles.
- `node tests/browser-recovery-381.mjs <index.html> <qa>` : PASS Chromium isolé. Clic effectif sur restauration, comparaison de la chaîne du checkpoint, de l'horloge, de l'argent et de l'équipage ; menu natif des sauvegardes réellement ouvert sans copie de secours ; aucune exception JS détectée. Captures PNG. Stockage WebStorage émulé ; pas de F5 natif.
- `node tests/browser-smoke-isolated.mjs --html <index.html> --focus gate381` : PASS avertissement d'âge, acceptation, refus et nouvelle acceptation, outils de debug public désactivés. Pas la totalité du parcours navigateur historique.
- `QA_I18N_REPORT=<qa/i18n.json> node tests/qa-i18n-full-136.mjs` : PASS 13 272 clés, 53 088 valeurs sur quatre langues et rendu de paramètres. Les libellés de secours locaux sont également définis dans les quatre langues, sans changement des textes d'histoire.
- Compilation Tweego commerciale : PASS 576 modules, 1 437 dépendances déclarées, 0 erreur, validation des 44 chapitres et des ressources runtime. Aucun échec de préflight.

Aucune mesure de comportement simulé n'est utilisée pour décider d'une difficulté. Les tests de distribution historiques inclus dans la suite générale n'ont pas servi à juger l'équilibre. Les benchmarks standard n'ont pas été modifiés.

## Limites

Stockage persistant sur origine réelle, F5, fermeture/réouverture de navigateur et appareils Android physiques non validés. Cas de corruption simultanée de la source et de la copie : menu de sauvegarde/diagnostic, pas de reconstruction inventée. La charge supplémentaire du checkpoint miroir n'a pas été mesurée en situation réelle. Objets abstraits, visibilité sociale et décisions de conception ne sont pas déclarés corrigés. Statut CANDIDAT.
