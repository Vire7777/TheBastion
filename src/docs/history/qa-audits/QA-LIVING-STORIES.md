# Vérifications de l’extension Vies entremêlées

Le numéro exact de la livraison est dans `src/version.json`. Les résultats ci-dessous portent sur cette livraison, pas sur une promesse de compatibilité future.

## Résultats

| Contrôle | Résultat |
| --- | --- |
| Construction déterministe du JavaScript | Réussie ; 319 modules, 9 615 917 octets |
| SHA-256 du bundle contrôlé | `9f49b039edda893b6302cd16f50c66bca0893ce18d881dfa06767386e6b438b1` |
| Suite déterministe | 487 réussites, aucun échec, huit lots |
| Nouveaux tests | 33, inclus dans les 487 |
| Histoires / scènes / choix distincts | 50 / 119 / 305 |
| Parcours structurels exhaustifs | 395 chemins complets, 165 identifiants d’issue |
| Traductions narratives | 906 clés dans chacune des quatre langues |
| Interface ajoutée | Sept clés dans chacune des quatre langues |
| Ressources de la base précédente | 38 assets et le favicon conservés à l’identique |
| Chromium : scène et choix | Affichage, clic, résultat et état persistant du fil vérifiés |
| Chromium : présentation | Capture sur grand écran et capture mobile examinées |
| Chromium : langues | Français, anglais, espagnol, hongrois affichés sans erreur d’exécution |

Les tests vérifient notamment l’éligibilité différée, le maintien des rôles adultes distincts, la présence, la mort, les coûts, les doubles clics, les témoins, les réactions selon la personnalité, la sérialisation, les graines différentes, les effets économiques et leur expiration. Les durées respectent les quarts d’heure du moteur existant.

## Ce qui a été corrigé pendant la vérification

Des durées éditoriales de dix, vingt ou quarante minutes ont été alignées sur la grille réelle de quinze minutes. Quelques traductions trop abrégées ont été complétées. Le test des fournisseurs de conversation a été mis à jour pour vérifier aussi le nouveau fournisseur, sans retirer les précédents. La vérification du navigateur lit désormais la version dans le fichier unique prévu à cet effet.

Les décisions explicitement invisibles ne produisent plus de remerciement ou de rancune chez une personne qui les ignore. Une personne mourant entre la préparation et l’ouverture d’une scène ne peut pas être ramenée par cette fenêtre. Les fenêtres abandonnées ne laissent pas un verrou définitif sur la suite.

## Limites importantes

La compilation finale avec l’exécutable Tweego n’a pas été effectuée dans cet environnement. Le document de contrôle navigateur a été assemblé à partir du moteur SugarCube 2.30.0+9082 déjà fourni, des passages actuels, du JavaScript courant et des feuilles de style courantes. Il n’est pas livré comme un jeu compilé ou un APK.

Le test Chromium utilise une page locale isolée, sans navigation vers un site, avec les ressources de la copie de contrôle intégrées et un stockage simulé en mémoire. Il exécute réellement le moteur, le DOM et les clics. Il ne valide pas le stockage natif du navigateur, une mise à jour d’APK, les politiques audio Android ou les performances sur un téléphone physique.

Les parcours exhaustifs utilisent une population et des lieux contrôlés pour atteindre toutes les branches. Ils prouvent que les choix peuvent s’exécuter et se terminer dans ces conditions ; ils ne garantissent pas qu’un joueur rencontrera chaque fil dans une partie normale. Les professions rares, les horaires et le hasard peuvent laisser certaines histoires invisibles, conformément au fonctionnement voulu.

Les quatre langues ont des contrôles structurels, des variables cohérentes et des textes relus pendant l’écriture. Il ne s’agit pas d’une certification littéraire par quatre relecteurs indépendants. Une campagne humaine longue reste utile pour juger le rythme, la répétition et la justesse des dialogues.

## Reproduire

Depuis la racine contenant `src` :

```text
node src/build/build-javascript.mjs
node src/tests/run-tests.mjs
```

Pour répartir la suite, définir `TEST_SHARD_COUNT=8`, puis lancer une fois chaque valeur de `TEST_SHARD_INDEX` de 0 à 7. Les sorties doivent totaliser 487 succès et aucun échec.

Pour les tests nouveaux seulement, définir `TEST_FILTER=living stories`. Pour un HTML déjà compilé :

```text
node src/tests/browser-living-stories.mjs chemin/du/jeu.html dossier/de/resultats
```

Le paramètre `--isolated` reproduit le mode isolé décrit ci-dessus. `CHROMIUM_BIN` permet de sélectionner l’exécutable Chromium. Les captures et rapports de contrôle sont des fichiers de travail ; ils ne font pas partie des ressources chargées par le jeu.