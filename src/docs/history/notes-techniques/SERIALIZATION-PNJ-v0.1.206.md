# SOUPIR: The Bastion — v0.1.206 : sauvegardes plus légères

**Base de comparaison :** v0.1.205.  
**Objet :** réduire le temps de sérialisation et de compression de la population des 130 habitants, sans modifier le moteur narratif, les relations, les souvenirs, les tirages aléatoires ni le format de sauvegarde.  
**Version de format :** `SOUPIR_THE_BASTION_SAVE_V3`, inchangée.

## Cause mesurée

Dans une partie de test nouvellement peuplée, les 130 résidents représentent plus de 99 % de l'état JSON initial. Parmi les données des PNJ, `appearancePreferences` contient environ **118 300 octets** de notes déterministes sur dix catégories d'apparence. Leur construction utilise `preferenceShuffle(person, category, values)` et une chaîne de hachage dépendant seulement de `person.id`, sans RNG, sans heure et sans relation avec le joueur. Les garder dans chaque copie de l'état SugarCube est inutile.

## Correction

- `setup.NPC.buildAppearancePreferences(person)` retourne exactement le profil précédemment généré, sans le stocker sur le PNJ.
- `setup.NPC.ensureAppearancePreferences(person)` consulte **en priorité** un profil déjà présent sur le résident (sauvegarde ancienne ou modification intentionnelle). Dans le cas ordinaire, elle retourne un profil déterministe, mis en cache dans `setup.NPC._derivedAppearancePreferences` ; ce cache mémoire n'est pas sérialisé.
- `setup.NPC.compactAppearancePreferences(population)` retire une ancienne table uniquement si elle est en version **3** et si son contenu JSON correspond exactement à la table déterministe du même PNJ. Le profil modifié, partiel ou d'une autre version est **conservé**.
- `setup.SaveSystem.compactNPCPreferences` assure cette migration aux frontières `Config.saves.onLoad`, `Config.saves.onSave` (état actif + tous les moments) et lors de l'activation des passages (y compris restaurations `sessionStorage` héritées). Les contrôles de format anciens restent inchangés.
- Aucun enregistrement `socialLinks`, `conversationMemory`, `playerRelation`, `initialPlayerPerception`, `state`, `rngState`, nom, âge ou affiliation n'est supprimé ou reconstruit.

Aucune modification des 32 pas de quinze minutes, des données d'histoire, des sons ou des illustrations.

## Résultats : états complets avant/après 8 h de jeu

Commande reproductible depuis le dossier contenant `src/` :

```sh
node src/tests/npc-serialization-audit.mjs --baseline-src /chemin/vers/v0.1.205/src --seeds 3
```

Trois graines indépendantes, 130 habitants, tous les hooks de monde exécutés et sommeil réel de 480 minutes.

| Graine | État initial v205 | État initial v206 | État après 8h v205 | État après 8h v206 |
|---|---:|---:|---:|---:|
| 0 | 542 979 o | 424 679 o | 624 079 o | 505 779 o |
| 1 | 530 769 o | 412 469 o | 611 864 o | 493 564 o |
| 2 | 532 782 o | 414 482 o | 613 853 o | 495 553 o |
| **Gain moyen** | **−22,09 %** | | **−19,19 %** | |

Sur chaque scénario : mêmes 130 identités, caractéristiques, relations, souvenirs, objets, événements, horloges, conditions et compteurs RNG une fois exclue **uniquement** la table dérivable. `ensureAppearancePreferences` retourne les mêmes profils avant/après huit heures. Une sauvegarde issue de v205 chargée par v206 puis compactée correspond à la sauvegarde directement générée par v206, avec `SAVE_FORMAT.version = 3`.

### Coût de compression SugarCube (microbenchmark Node 22)

En utilisant l'implémentation originale `LZString.compressToUTF16` embarquée par SugarCube 2.30, sur trois graines et après préchauffage :

| Mesure approximative | v205 | v206 |
|---|---:|---:|
| JSON initial | 533–539 Ko | 414–421 Ko |
| UTF-16 compressé (taille mémoire en octets) | 107–108 Ko | 81–82 Ko |
| Compression, médianes par graine | 315–375 ms | 235–260 ms |

Le temps de compression baisse ici d'environ un quart et la taille compressée d'environ 24 %. Ce sont des **mesures de fonction sous Node**, pas une mesure réelle d'un clic complet sous Android. Le moteur SugarCube réalise aussi d'autres opérations (clonage, diff, rendu), donc ne pas annoncer un « jeu 25 % plus rapide ».

## Couverture et limites

- Neuf tests ciblés dans `tests/suites/audit-npc-serialization-206.test.mjs` couvrent génération, égalité déterministe, RNG, compatibilité des formats, migration de tous les moments, conservation des profils modifiés, restauration de session et simulation de 8 h.
- `tests/npc-serialization-audit.mjs` permet une comparaison complète entre les *vrais bundles* des versions 205 et 206, y compris un ancien état migré.
- Smoke browser SugarCube 2.30 : présence d'une population compacte, consultation des préférences, migration d'un ancien moment du bon format sans perte.
- Les sauvegardes du **format v3** de v205 restent compatibles. Les formats v1/v2 étaient déjà incompatibles avant cette modification et n'ont **pas** été rendus compatibles.
- Un vrai F5 et un chargement manuel avec stockage permanent sous origine HTTP ou APK n'ont **toujours pas pu être certifiés** par le Chromium administré de cet environnement. Utiliser `tests/test-f5-windows.bat` sur Windows puis un essai Android. Les tests isolés Chromium ne remplacent pas ces essais.
- Les caches calculés sont des valeurs de lecture : toute future mécanique souhaitant **modifier** les préférences individuelles devra définir un profil explicite sur `person.appearancePreferences`, qui restera sauvegardé.

## Suites possibles

`socialLinks` et les impressions initiales représentent encore une grande part de la sauvegarde, mais contiennent des informations **persistantes qui évoluent avec les événements**. Il serait dangereux de les régénérer par graine. Ne pas entreprendre une nouvelle réduction de ces données sans preuve de déterminisme, migrations et tests d'équivalence complets.
