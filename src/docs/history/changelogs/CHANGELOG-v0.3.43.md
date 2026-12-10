# SOUPIR: The Bastion — v0.3.43 CANDIDATE

**Source de référence :** `SOUPIR_The_Bastion_src_v0.3.42_CANDIDAT.zip`, SHA-256 `730622ad2359ab579144fb10eb1fae6f5935b48e4feea2563c534fa7689485a4`. L'archive originale est conservée sans modification.

## Défaut corrigé : Cour des expéditions verrouillée par l'événement du tueur

Une scène de découverte de corps sur le convoi des Brûleurs déclenche `SerialKiller.closeVenueToday("expeditionYard")` et annule les seuls départs prévus pour le jour en cours. Dans la v0.3.42, `ExpeditionYard.renderPanel` ajoutait l'avertissement puis exécutait un `return` prématuré. Même à 18 h, heure d'ouverture normale, cela masquait tout le tableau des départs, les expéditions actives, les rapports des expéditions revenues, les annonces des Brûleurs, les sections de marchandises et de préparation, les fouilles et les rumeurs.

La v0.3.43 conserve le message narratif et les annulations du jour, mais continue de rendre toutes les sections d'information et leurs panneaux consultables. La synthèse « activité actuelle » indique la fermeture pour enquête au lieu des retours et du déchargement. L'avertissement explique que les inscriptions et les échanges sont suspendus. Les boutons d'inscription et de départ sont visibles mais inactifs, tout comme les activités et transactions exigeant un accès physique à la cour. Les contrôles métier interdisent aussi les inscriptions, départs et achats/ventes de reliques pendant la fermeture. Les listes affichées et les rapports restent accessibles. La fermeture expire le lendemain selon la règle préexistante.

Les inscriptions et le commerce fonctionnent normalement lorsque le dépôt rouvre. Aucune modification du calendrier, du destin des équipages, du tueur en série, des livres ou des Living Stories.

## Fichiers modifiés

- `src/javascript/85-expedition-yard/20-expedition-yard-state.js`
- `src/javascript/85-expedition-yard/30-expedition-yard-economy.js`
- `src/javascript/85-expedition-yard/50-expedition-yard-events.js`
- `src/javascript/85-expedition-yard/60-expedition-yard-interface.js`
- `src/javascript/85-expedition-yard/00-expedition-yard-texts-en.js` à `03-expedition-yard-texts-hu.js`
- `src/javascript/45-central-square/67-expedition-art-108.js`
- `src/tests/suites/expeditions.test.mjs` (un test supplémentaire)
- `src/version.json` (v0.3.43)

Nouveau test navigateur : `src/tests/browser-expedition-closure-343.mjs`.

## Limites et défauts connus

Les tests ciblés Node et Chromium sont verts et les deux reconstructions Tweego sont identiques, mais la suite générale de 2 902 tests n'a pas été achevée dans cette session (quatre des seize segments terminés : 728/728 ; exécution globale interrompue par délai). Les sauvegardes historiques réelles et un appareil Android n'ont pas été testés. La perte de métadonnées de plusieurs flacons de mycélium à la confiscation (P1 relevé dans l'audit v0.3.41) reste ouverte et hors du périmètre.
