# Reprise du développement — v0.3.20

Source officielle de référence : `SOUPIR_The_Bastion_src_v0.3.20.zip`, issue exclusivement de la v0.3.19 officielle.

Le clic sur `Inspect the residences` doit produire **uniquement** un résultat narratif de résidence. L'ancien mécanisme comparait les références d'objets `lastResult`, rendues obsolètes après clonage SugarCube ; le correctif compare la valeur sérialisable et ignore les indicateurs de présentation. La file d'attente existante et les événements différés ne sont pas rejoués.

Dans « The Upper Lanes », les quatre observations de 30 minutes deviennent des inspections uniques. Elles disparaissent après une réalisation non interrompue ; les indicateurs sont sauvegardés dans `upperDistrict.exploredLanes`, compatible avec les anciennes sauvegardes. Les autres activités restent disponibles et inchangées.

Régression permanente : `tests/regressions/action-result-isolation-v0320.mjs`, tests intégrés `tests/suites/action-results-320.test.mjs` et smoke Chromium `--focus upper320`. Les livres, la démographie, les ressources, la pègre, les règles du casino et les événements narratifs ne changent pas.
