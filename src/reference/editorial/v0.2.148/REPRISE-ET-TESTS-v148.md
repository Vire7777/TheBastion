# SOUPIR: The Bastion — Reprise éditoriale v0.2.148

Base : `SOUPIR_The_Bastion_src_v0.2.147.zip` (archive complète). Les sources historiques et les scripts de test de la v0.2.147 sont préservés, hormis les modifications explicitement journalisées.

## Livrable

- 106 enregistrements `TEXT` et `RESULT` restants des 15 histoires auparavant partielles, chacun réécrit en FR/EN/ES/HU : **424 passages localisés**.
- Complétude du chantier des **50 histoires persistantes** : 432 enregistrements narratifs `TEXT`/`RESULT` couverts au cumul v142–v148. Le registre contient toujours 50 histoires, 119 scènes et 305 choix.
- Choix, conditions, branches, coûts, effets et sauvegardes inchangés. Graphe stable SHA-256 `5c6bb137af9ba3cfc6c8fa97dce2f85ba7d46ee37e056c8a1781d611f86f1fbc`.
- Diff intégral avant/après (`SOUPIR_v0.2.148_AVANT_APRES.json`), couverture complète (`COUVERTURE_COMPLETE.json`) et tests éditoriaux.

## Commandes reproductibles

Depuis `/mnt/data/so148/src` :

```
node build/build-living-stories.mjs
node tests/qa-narrative-rewrite-148.mjs
node tests/qa-i18n-full-136.mjs
node build/qa-gate-v052.mjs
TEST_FILTER='living|story|narrative|context|social|v04[4-7]' node tests/run-tests.mjs
```

Compilation :

```
TWEEGO_BIN=/chemin/tweego/tweego TWEEGO_PATH=/chemin/tweego/storyformats node build/build-story.mjs --output /chemin/build/SoupirTheBastion-v0.2.148.html
```

Navigateur :

```
CHROMIUM_BIN=/usr/bin/chromium node tests/browser-living-stories-148.mjs ../build/SoupirTheBastion-v0.2.148.html ../qa/browser/living148 --isolated
```

`--isolated` remplace le stockage par une simulation ; **ce n'est pas un test de persistance F5 sur une origine réelle ni un test Android/WebView**.

## Résultats réels

- `build/build-living-stories.mjs` : 50 histoires, 119 scènes, 305 choix, 906 champs localisés.
- Révision éditoriale : 7 contrôles (versions 142 à 148) réussis, variables et textes prouvés.
- Traduction : 12 817 clés par langue × quatre = 51 268 chaînes, contrôlées structurellement.
- Tweego 2.1.1 : compilation complète réussie ; 563 modules JS valides ; audit des routes sans problème.
- QA gate : 6/6 contrôles réussis.
- Sélection Node narrative/sociale : **498/498 réussis**.
- Chromium isolé : ouverture des 15 histoires nouvellement complétées dans les quatre langues, vérification d'un choix réel/résultat, continuité d'un fil et affichage mobile 390 px : réussi, aucune erreur de script.
- Suite Node générale 2 821 : **NON achevée sur cette version**. Une exécution parallèle de quatre partitions sur seize a dépassé le temps limite du moteur de tests avant sa conclusion. Ne pas déclarer cette suite validée, et ne pas attribuer automatiquement à v148 les 14 échecs précédemment observés sur v147.

## Reste du projet

Le présent jalon clôt la relecture des textes `TEXT` et `RESULT` des **histoires persistantes uniquement**, pas des 102 événements contextuels ni des dialogues métiers, Conseil, pègre, scènes dynamiques/intimes, et ne constitue pas une relecture littéraire native exhaustive des langues. Les trois romans font partie du canon consulté mais n'ont pas été modifiés.
