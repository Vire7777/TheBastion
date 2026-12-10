# SOUPIR: The Bastion — v0.3.46 CANDIDATE

**Base de travail :** `SOUPIR_The_Bastion_src_v0.3.45_CANDIDAT.zip`, archive originale non modifiée.

## 1. Fenêtre « Résultat de l’action » : petits travaux de forge

Lorsqu’un travail à la forge produit un résultat initial puis une blessure ou une retenue modifiant ce résultat, les deux messages apparaissaient côte à côte dans la même fenêtre. Désormais, le résultat enrichi **remplace** la version initiale pendant la même transaction. Un second travail n’affiche pas le résultat du premier ; deux événements réellement distincts ne sont pas fusionnés.

Implémentation : `setup.ActionResults.replacePrepared(previous, revised)` cherche l’entrée préparée de la transaction active en utilisant la clé, les variables et le ton. Elle remplace uniquement cette entrée, conserve la provenance/les métadonnées d’événement si elles existent, et évite les doublons après un clonage de l’état. Les décorateurs de blessure (`09-survival-activity-system.js`), de retenue de salaire et de crédit (`27-dirty-economy-system.js`) utilisent ce remplacement.

## 2. Choix des expéditions : suppression du bleu SugarCube

Le menu des choix d’expédition utilisait le style natif du bouton SugarCube (fond `rgb(51,85,170)`, bordure bleue) car ses éléments ne portaient que la classe `expedition-choice`. Les choix et le bouton final « Retour » portent désormais **`central-action`** en plus de leur classe spécifique : mêmes styles cuivre/brun que les actions des autres quartiers, y compris au survol et à l’état désactivé. Mise en page, largeur des choix, textes, compétences, scores, probabilités et conséquences inchangés.

## 3. Test et périmètre

- 570 modules JavaScript validés, aucune erreur de syntaxe ou conflit de dépendances.
- 52 856 traductions FR/EN/ES/HU validées ; trois livres anglais / 44 chapitres en accès jeu, 68/68 sources audio documentées.
- Deux constructions Tweego 2.1.1 identiques (empreinte HTML stable).
- **111 tests Node ciblés réussis sur 111**, sélectionnés parmi **2 908** tests disponibles.
- Chromium : scénario réel de forge avec deux petits travaux consécutifs, une blessure et un seul résultat final ; boutons d’expédition en état normal, survol et désactivé, action qui avance d’une étape, bouton final ; trois fiches de missions en quatre langues (12 vérifications) ; fermeture du dépôt liée à l’enquête ; préférence de flou enregistrée.
- Captures et journaux disponibles dans `SOUPIR_The_Bastion_QA_v0.3.46.zip`.

**Limites :** la suite Node intégrale (2 908 cas), une vraie sauvegarde ancienne et un appareil Android physique n’ont pas été testés pour cette version. Le P1 indépendant de confiscation de lots d’eau de mycélium identifié en v0.3.41 reste ouvert. Cette version est **CANDIDATE**, pas une release officielle.

## 4. Fichiers de logique modifiés

- `src/javascript/10-core/15-district-ui.js`
- `src/javascript/35-survival/09-survival-activity-system.js`
- `src/javascript/40-world/27-dirty-economy-system.js`
- `src/javascript/85-expedition-yard/60-expedition-yard-interface.js`
- `src/version.json`

Nouveaux tests : `src/tests/suites/action-result-final-346.test.mjs`, `src/tests/browser-forge-action-result-346.mjs`, `src/tests/browser-expedition-choice-style-346.mjs`. Le test de profils `browser-expedition-skills-345.mjs` lit dorénavant dynamiquement le numéro de version, sans toucher aux compétences du jeu.
