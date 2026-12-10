# QA — SOUPIR: The Bastion v0.2.005

## Portee

Optimisation du seul codec UTF16 de stockage pour la session SugarCube et les sauvegardes, basee sur les sources completes v0.2.004. Les fichiers preexistants sont conserves. La source de version officielle reste `src/version.json`.

## Controles de format et de rechargement

- 7/7 tests unitaires du nouveau codec (`tests/suites/fast-storage-codec-005.test.mjs`) : Unicode, gros objets, compatibilite ancienne, integrite et corruption, determinisme, repli vers le codec ancien, taille.
- 115/115 tests Node de regression concentres sur sauvegardes, stockage, version, serialization, autosave et migrations (suite historique `tests/run-tests.mjs` avec `TEST_FILTER`).
- 12/12 verifications du vrai HTML compile dans Chromium isole sur le HTML final, avec copie de session/sauvegarde et restauration effective via `State.restore()` ; y compris lecture d'emplacements anciens et nouveaux, cohabitation autosave et huit emplacements manuels. Le Web Storage est simule : ceci **n'est pas** une certification d'un vrai F5 en HTTP.
- **1 213/1 213 tests Node historiques reussis**, 32 groupes non chevauchants sur la source finale, sans echec.
- **Smoke Chromium general reussi** sur le HTML compile final : bibliotheque, langues, economie, enquetes, modalites de sauvegarde et mobile. Le controle historique v220 d'effacement des saves attend desormais la fin du verrou de transition entre deux clics ; cette mise au point du test ne change pas le gameplay.

## Benchmark

Les etats des jours 1, 60 et 180 sont issus de la meme graine et de la version v0.2.004, dans un Chromium isole avec personnage termine et autosave active. Pour chaque date, comparer l'ancien codec et le nouveau dans les memes conditions ; ecart mesure en temps mur sur changement de quartier complet (mediane des cinq trajets apres le premier) :

| Jour | Etat brut JSON | Ancien (ms) | Nouveau (ms) | Reduction |
| ---: | ---: | ---: | ---: | ---: |
| 1 | 563 720 octets | 303,9 | 104,1 | 65,7 % |
| 60 | 974 906 octets | 505,1 | 137,7 | 72,7 % |
| 180 | 1 284 344 octets | 599,3 | 171,3 | 71,4 % |

Au jour 180, huit emplacements natifs de sauvegarde ont ete ecrits et lus dans le banc Chromium isole, pour 829 323 caracteres de conteneurs compresses au total. La compression moderne reste compacte (moins de caracteres que l'ancien LZString dans l'essai de comparaison de l'etat brut).

## Tests non certifies

- Rafraichissement **F5 en vraie origine HTTP et vrai stockage navigateur** pour v0.2.005 : essai effectue, **bloque par la politique du navigateur** avant chargement du HTML (`127.0.0.1 is blocked / Your organization doesn't allow you to view this site`). Ce test n'est donc pas valide ni negatif pour le jeu. Journaux et rapport JSON joints au QA.
- Reprise et performance sur **Android WebView/APK**.
- Absence de toute regression dans les longues simulations de 365+ jours sur le moteur integre (non testee).
- Qualification sur des navigateurs anciens non disponibles au banc.

## Commandes reproductibles

```bash
node src/build/validate-javascript.mjs
node src/build/build-story.mjs --tweego tool/tweego --storyformats tool/storyformats
node --test src/tests/suites/fast-storage-codec-005.test.mjs
TEST_FILTER='save|storage|sugarcube|session|restore|f5|checkpoint|durable|version|autosave|serialization' node src/tests/run-tests.mjs
BASTION_BENCH_STATES=/chemin/vers/states BASTION_QA_REPORT=/tmp/results.json node src/tests/browser-fast-storage-005.mjs --html build/SoupirTheBastion.html --timeout 40000
```

Le test Chromium cible fonctionne en CDP `Page.setDocumentContent` (chromium headless disponible), pas en HTTP. Dans le dossier QA annexe figurent les journaux, les donnees de benchmark, les scripts et les limites de la suite integrale.
