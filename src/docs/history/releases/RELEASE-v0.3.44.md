# SOUPIR: The Bastion — v0.3.44 CANDIDATE

**Base unique :** `SOUPIR_The_Bastion_src_v0.3.43_CANDIDAT.zip`, SHA-256 `cba043d24a2c55a94bf37342567b7f2764d0fc0961144684907cf8c58c9aec46`. L'archive d'origine reste intacte.

## Modification demandée

Dans Options, le **flou des décors est désormais « Moyen (3 px) » par défaut**, au lieu de « Aucun (net) ». Le changement se fait dans `src/javascript/10-core/10-scene-backgrounds.js` (`setup.SceneBackgrounds.BLUR_DEFAULT = "medium"`). Les autres niveaux restent inchangés : Aucun = 0 px, Léger = 1 px, Moyen = 3 px, Fort = 6 px.

La préférence est un réglage global de SugarCube, indépendant des sauvegardes de campagne. **Les choix explicitement enregistrés par les joueurs ne sont pas écrasés.** La valeur par défaut s'applique aux installations sans préférence de flou enregistrée, ou lorsque l'utilisateur réinitialise les options aux valeurs par défaut. Les textes, boutons et panneaux restent nets : seul le filtre des images de décor est concerné.

## Périmètre des fichiers

- `src/javascript/10-core/10-scene-backgrounds.js` : valeur par défaut « medium ».
- `src/tests/suites/content-save-debug.test.mjs` : attentes de test adaptées à « medium » (3 px), y compris la valeur de secours invalide.
- `src/tests/browser-blur-default-344.mjs` : nouveau test navigateur, valeur par défaut, menu Options et conservation d'un choix personnel après chargement des réglages.
- `src/version.json` : version 0.3.44.
- Notes de livraison, QA et kit de test actualisés. Aucune autre modification fonctionnelle.

## Validation

- Contrôle de syntaxe et de structure : 570/570 modules JavaScript valides ; 103/103 ressources runtime.
- Traductions FR/EN/ES/HU : 52 856 valeurs, 13 214 clés, contrôle validé.
- 2/2 tests Node ciblés sur les options de flou ; 1/1 test Node sur la fermeture exceptionnelle du dépôt d'expédition.
- Chromium : configuration initiale « Moyen (3 px) » dans l'interface réelle ; sélection manuelle « Aucun » (0 px), puis rechargement de la préférence sauvegardée sans écrasement ; PASS.
- Chromium : test des expéditions à 18 h pendant une fermeture exceptionnelle, PASS ; géométrie du menu latéral 11/11 PASS.
- Deux constructions Tweego 2.1.1 consécutives identiques (SHA-256 `b4cc6bd4b9cc72c7f4cae2697b9ed53bedfaf016ed53798709636d3dc4594aeb`).

## Réserves maintenues

La suite générale de 2 902 tests Node n'a **pas été relancée intégralement** pour ce changement cosmétique ; ses résultats ne doivent pas être inventés. Vraies anciennes sauvegardes et appareil Android physique non vérifiés. Le P1 indépendant concernant la double suppression des métadonnées de lots lors d'une confiscation d'eau de mycélium demeure ouvert et hors périmètre.
