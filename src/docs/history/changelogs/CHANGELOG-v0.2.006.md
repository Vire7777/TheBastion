# SOUPIR: The Bastion — v0.2.006

## Objet

Passe de robustesse **limitée** du stockage, après l'optimisation majeure v0.2.005. Elle ne modifie ni les règles démographiques, ni les Brûleurs, ni les intrigues, ni la fréquence des autosauvegardes.

## Code modifié

- `src/javascript/10-core/00b-fast-storage-codec.js` : remplacement du tableau temporaire de taille proportionnelle à tout le flux compressé par des blocs bornés de **2048 caractères** pendant l'empaquetage UTF-16. Les mots encodés (15 bits + 32) et les marqueurs `!B5Z2!` restent **identiques octet pour octet** ; une sauvegarde créée par v0.2.005 est lisible par v0.2.006, et le nouveau codec produit le même encodage.
- `src/tests/suites/fast-storage-codec-005.test.mjs` : nouveau test de compatibilité exacte des représentations sur chaînes courtes, accents, emojis et grands historiques.
- `src/tests/browser-fresh-process-storage-006.mjs` et `src/tests/run-fresh-process-storage-006.mjs` : contrôle croisé de sauvegarde/restauration **dans des processus JavaScript neufs** (versions actuelle et historique, bureau et écran mobile 390×844), avec stockage simulé parce que Chrome est administrativement bloqué pour toute navigation HTTP.
- `src/docs/history/qa-audits/ANDROID-F5-RECETTE-v006.md` : étapes vérifiables de recette sur **vrai** Chrome/Edge HTTP et vrai Android/APK. Ce document est une recette, non une attestation de tests matériels.
- `src/version.json` : passage à `0.2.006`.

## Résultat et limites

- Codec : 8/8 tests unitaires, compatibilité de représentation stricte sur sauvegarde J180 : **86 561 caractères identiques** v0.2.005/v0.2.006.
- La mesure VM de cette même charge ne révèle pas de régression de vitesse perceptible (médiane ~261 ms auparavant et ~255 ms après dans ce microbenchmark). Ce résultat n'est pas une mesure du navigateur ni une promesse de gain de FPS sur Android.
- Sauvegardes / stockage / migration : 115/115 tests Node ciblés.
- Chromium isolé : 6/6 phases de lancement à froid réussies, y compris session + autosave + slot manuel dans un nouveau processus pour les deux encodages, avec viewport de type Android pour trois phases ; smoke navigateur général réussi.
- Validation JS et compilation Tweego réussies.
- Suite Node historique exhaustive : **non certifiée sur cette version**. Huit groupes de 32 ont été achevés avec succès (304 tests) ; les autres groupes n'ont pas terminé pendant la campagne limitée. Ne pas annoncer 1 213/1 213 pour la v0.2.006.
- Vrai F5 sur origine HTTP et Android WebView/APK : **non validés ici** (`ERR_BLOCKED_BY_ADMINISTRATOR` sur toute navigation HTTP/HTTPS, aucun Android SDK/appareil disponible).

Les tests de restauration avec simulation du stockage ne doivent jamais être présentés comme une validation de persistance native après F5 ou fermeture forcée sur un appareil Android.
