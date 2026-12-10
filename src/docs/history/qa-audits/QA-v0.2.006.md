# QA — v0.2.006

## Ce qui est validé

| Contrôle | Résultat | Support |
| --- | --- | --- |
| Codec historique et actuel, Unicode, corruption | 8/8 | `src/tests/suites/fast-storage-codec-005.test.mjs` |
| Identité du payload compressé sur J180 | 86 561 caractères strictement égaux | `qa/compare-006.json` dans le QA annexe |
| Régressions sur sauvegardes/stockage/migrations | 115/115 | `qa/focused-regression.log` |
| Nouveau processus Chromium (desktop) | 3/3 | `qa/cold-start-cross-process.log` |
| Nouveau processus Chromium (émulation Android) | 3/3 | `qa/cold-start-cross-process.log` |
| Smoke Chromium intégré | succès | `qa/browser-smoke.log` |
| Validation et compilation Tweego | succès | `qa/validate-js.log`, `qa/build.log` |
| Suite générale Node complète | non terminée | 8/32 groupes réussis ; journaux partiels inclus |
| Vrai F5 HTTP natif / vraie WebView Android | non testé | blocage Chromium par politique d'administration ; pas de SDK/appareil |

## Important : limite des essais d'intégration

`Page.setDocumentContent` injecte le vrai HTML SugarCube dans Chromium `about:blank` pour éviter le blocage réseau imposé à ce laboratoire. Le `localStorage` et le `sessionStorage` y sont remplacés par des doubles synchrones. Pour simuler un redémarrage, le premier processus crée une sauvegarde + session et exporte les deux chaînes de stockage; un **second processus**, avec un moteur SugarCube neuf, réimporte ces chaînes et vérifie la capacité à restaurer l'état. C'est plus fort qu'un simple `State.reset()` dans le même document, mais **ne prouve ni le F5 natif ni la durabilité du support physique**.

La nouvelle optimisation allège les allocations temporaires : l'ancien empaquetage utilisait un tableau pouvant grandir avec tous les mots compressés. Le nouveau limite ce tableau à 2048 éléments et concatène les blocs. L'encodage persistant est inchangé; aucune migration supplémentaire n'est nécessaire. Les longues parties continuent de produire un état plus volumineux avec le temps, et le temps des changements de quartier peut encore croître.

## Reproduction

```sh
node src/build/validate-javascript.mjs
node src/build/build-story.mjs --tweego /path/to/tweego --storyformats /path/to/storyformats
node --test src/tests/suites/fast-storage-codec-005.test.mjs
TEST_FILTER='save|storage|sugarcube|session|restore|f5|checkpoint|durable|version|autosave|serialization|compression' node src/tests/run-tests.mjs
node src/tests/run-fresh-process-storage-006.mjs build/SoupirTheBastion.html
node src/tests/browser-smoke-isolated.mjs --html build/SoupirTheBastion.html
```

Pour le vrai F5 et Android, suivre `src/docs/history/qa-audits/ANDROID-F5-RECETTE-v006.md` sur un appareil ou navigateur non restreint, en testant avec des **copies** des sauvegardes importantes.
