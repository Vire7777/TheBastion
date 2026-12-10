# SOUPIR: The Bastion — contre-audit v0.1.217

**Base précédente : v0.1.216.** Changements limités au passage de langue à chaud (N8), au masquage de la console interne dans les compilations publiques et aux tests d'intégration. **SugarCube 2.30 / Tweego 2.1.1**, sauvegardes **v3** inchangés.

## N8 — changement de langue sans réexécution

- `setup.getTranslation` enregistre, temporairement et avec limite de **3 500 chaînes par langue**, les clés utilisées pour les textes dynamiques d'interface (y compris les variables affichées). Cela couvre les éléments émis par les renderers JavaScript de quartiers et les passages `<<print setup.t(...)>>`.
- Lors du passage à FR/EN/ES/HU, `setup.refreshCurrentPassage(previousLanguage)` traduit **dans les nœuds existants** les textes de `#passages` et des modales, sans `Engine.show`, `Engine.play`, nouveau passage, nouvelle génération PNJ ni modification du RNG/état de campagne.
- `WeakMap` conserve la provenance des nœuds pour les changements successifs. En cas de clé ambiguë, le texte est conservé au lieu d'attribuer la mauvaise traduction. Les éléments déjà gérés par `<<i18n>>`/`<<i18nlink>>` restent sous leur mécanisme existant. Les attributs de présentation `title`, `placeholder` et `aria-label` provenant d'une traduction sont aussi actualisés.
- Les associations temporaires sont nettoyées à `:passagestart` ; les éléments sortis du DOM peuvent être récupérés par le GC.
- Réserve : un texte concaténé manuellement, une formulation hors dictionnaire ou une sortie complexe wikifiée **sans balise de traduction** peut encore nécessiter un marquage explicite. Les vérifications intégrées portent sur les panneaux Place centrale et Bas Quartiers, dont la description narrative.

## Console DEBUG — séparation public/développeur

- `setup.DEVELOPER_TOOLS` est injecté à la compilation, `false` **par défaut**. L'option `Setting.addToggle('soupirDebug')` n'est enregistrée **que** pour un bundle construit avec `BASTION_DEV_TOOLS=1` ; `setup.Debug.enabled` vérifie conjointement le drapeau et l'option.
- Une préférence obsolète `soupirDebug=true` ne réactive donc plus la console dans une version distribuée. Les outils restent disponibles dans un build de développement opt-in, sans modifier les sauvegardes ni les règles du jeu. Instructions dans `src/build/README.md`.
- Ce masquage n'est **pas** un mécanisme anti-triche contre quelqu'un qui modifie lui-même le code client : ce n'est pas son but.

## Vérifications

- Architecture : **329 modules**, aucune violation ni syntaxe invalide.
- Build Tweego 2.1.1 / SugarCube 2.30 : réussi.
- **792/792 tests Node** (16 groupes), dont **5 nouveaux** couvrant les bascules de langue dans les panneaux dynamiques, les variables interpolées, les nœuds préservés et la différenciation compilations publiques/de développement.
- Smoke Chromium isolé : réussi sur le **vrai moteur SugarCube 2.30**, avec bascule FR/EN/ES/HU sur **Place centrale et Bas Quartiers**, description narrative comprise ; panneau et boutons identiques et `State.variables`, `State.active`, `State.passage` inchangés. Simulation ancienne préférence DEBUG -> console inactive. Contrôles mobiles 390 px réussis.
- Un bundle de développement optionnel a été construit et vérifié avec `setup.DEVELOPER_TOOLS=true`, alors que le bundle distribué a `false`.
- **Cinq simulations de survie sur 30 jours** (nouveau venu Facile/Moyen/Difficile, établi Moyen/Difficile) réussies sans erreur technique. Nouveau venu / Moyen : santé 66,78 dans cette graine ; l'équilibrage n'a pas été modifié.
- **F5 réel sous origine HTTP persistante Windows : non réexécuté** en v217 ; le dernier rapport Windows validé concernait v209. **APK Android : non testé.**

## Non traité dans ce patch

- Migration de format des sauvegardes (E12), discipline mode strict du bundle (E6) et durabilité/backup automatique des sauvegardes Android.
- Relecture éditoriale complète des quatre langues et tous les accords de genre (L2/L6), ainsi que l'équilibrage de la survie. Aucun de ces travaux n'a été déclaré terminé.
