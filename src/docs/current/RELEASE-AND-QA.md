# Livraison et validation — v0.2.087

## Sources

Les sources complètes sont sous `src/`, les builds reproductibles par `node src/build/build-story.mjs`, avec Tweego 2.1.1, `TWEGO_PATH` pointant vers `storyformats`, et SugarCube 2.30. N'éditer que la copie de travail, jamais la version de référence.

## Contrôles obligatoires

1. `cd src && node build/validate-javascript.mjs`, `node build/validate-book-library.mjs`, `node build/check-audio-rights.mjs`.
2. `node tests/run-tests.mjs` (ou partitionner sans omission avec `TEST_START=... TEST_LIMIT=...`). Les exceptions des `WorldTimeHooks` sont maintenant des échecs du banc Node.
3. Vérifier `node tests/benchmark-standard-v1/verify-contract.mjs` et les octets des fichiers de benchmark et médias face à la version précédente.
4. Recompiler **deux fois** avec Tweego et vérifier les SHA-256 identiques.
5. `node tests/browser-smoke-isolated.mjs --html ../build/index.html --expect-version 0.2.087 --focus ... --timeout 24000` sur les parcours concernés, puis le parcours général.
6. Vérifier chaque entrée du ZIP sources, jouable et QA (CRC, octets, nombre et manifeste SHA-256).

## Limites d'interprétation

Le smoke `about:blank` utilise du stockage simulé pour certains contrôles : il ne certifie pas F5 en origine HTTP, le stockage persistant natif, ni Android WebView. Si Chromium administré bloque HTTP sur 127.0.0.1, noter le blocage **environnemental**, sans prétendre que le jeu ou F5 a échoué. Les tests linguistiques vérifient la structure et les caractères mais pas la qualité littéraire de toutes les phrases (une relecture native reste souhaitable).
