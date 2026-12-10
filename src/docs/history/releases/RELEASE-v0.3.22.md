# SOUPIR: The Bastion — v0.3.22 : correction du message de pègre dans les Bas Quartiers

**Date :** 19 novembre 2026  
**Statut :** candidate (nouvelle base de correction, sans remplacement de v0.3.20 officielle)  
**Base exacte :** `SOUPIR_The_Bastion_src_v0.3.21_CANDIDAT.zip`, SHA-256 `e575c12559cb794bec2dce26e6ea50d7d0d1f71bb722210066c12c0472a81784`  

## Défauts constatés

Après avoir accepté une livraison clandestine, `LowerDistrict.lastResult`
conservait une copie destinée à l'affichage. Dans des sauvegardes antérieures,
ce résultat pouvait apparaître directement au-dessus de « Your Home » lors
d'une entrée dans les Bas Quartiers. Le moteur d'action dispose pourtant déjà
d'une file de résultats avec accusé de lecture distincte.

La narration en anglais pouvait contenir le titre français de la mission :
`startMission()` enregistrait une chaîne déjà traduite dans `values.task`,
puis la réutilisait quelle que soit la langue sélectionnée ultérieurement.

## Changements

1. **Compte rendu du boss dans une seule fenêtre :**
   `UnderworldCareer069.message()` enregistre le résultat dans le système
   `ActionResults` dès que la transaction d'un bouton est en cours, puis
   supprime sa copie purement visuelle `LowerDistrict.lastResult`. Aucun
   second déclenchement de la mission n'a lieu à la fermeture de la fenêtre.
2. **Nettoyage des anciennes sauvegardes :** une migration idempotente
   `feedbackCleaned322` retire seulement `lowerDistrict.lastResult` conservé
   avant la mise à jour. Les missions actives, le contact, l'emploi, les objets,
   les jetons, les faits du journal et la file des résultats encore à lire
   sont préservés. Les nouveaux états sont marqués d'emblée.
3. **Fin de l'écho après lecture :** `ActionResults.acknowledge()` efface le
   dernier résultat descriptif du district uniquement s'il correspond au
   reçu que le joueur vient de fermer. Un résultat plus récent n'est pas effacé.
4. **Mission traduite au rendu :** les nouvelles missions enregistrent
   `taskKey` et, pour un acheteur anonyme, `nameKey`. Les messages sont
   interprétés dans la langue actuelle. Les anciens titres stockés en
   français, anglais, espagnol ou hongrois sont reconnus par leurs intitulés
   canoniques exacts et retraduits, sans deviner le sens d'une saisie libre.
5. **Aucun texte de quartier converti en popup :** l'arrivée dans les lieux
   reste une description dans la page, selon la règle v0.3.21.

## Fichiers de code modifiés

- `src/javascript/10-core/15-district-ui.js`
- `src/javascript/81-lower-district/20-lower-district-state.js`
- `src/javascript/81-lower-district/41-underworld-career-069.js`
- `src/javascript/81-lower-district/60-lower-district-interface.js`
- `src/version.json`

Tests ajoutés : `src/tests/regressions/underworld-result-v0322.mjs` et
focus navigateur `lower322` dans `src/tests/browser-smoke-isolated.mjs`.

## Contrôles réellement réalisés

- **Tweego 2.1.1 : PASS**, build commercial et second build identiques,
  HTML SHA-256 `7e5ada10014700b43b68be3db1e31ca75b93589566771de514b8a209b529ffc0`.
- **JavaScript : PASS**, 563 modules, 103 ressources déclarées/référencées,
  zéro erreur de syntaxe ; 68 licences audio dans le précontrôle commercial.
- **Traductions : PASS**, 51 968 valeurs / 4 langues, aucune erreur.
- **Tests ciblés : PASS**, migration d'ancien état, préservation de la mission
  active et du résultat en attente, ouverture unique, absence de répétition,
  changement de langue, vrai `Underworld.startMission()`.
- **Chromium : PASS**, `lower322`, `upper320`, `action319`, `ui317` ; `action318`
  également PASS lors d'une répétition (une première exécution a rencontré
  une interruption non déterministe de fouille artistique, sans résultat
  disponible ; le scénario a réussi à la seconde exécution).
- **Suite Node existante : 14/16 tranches terminées**, **2 525 tests PASS**,
  **0 échec** sur ces 14 tranches. Les tranches 10 et 15 n'ont pas terminé dans
  les limites de l'environnement (journaux inclus). **Ne pas annoncer 2 885/2 885**.
- **Vraies sauvegardes de joueurs et appareils Android physiques : NON testés.**

## Compatibilité

La version de sauvegarde n'est pas augmentée : correction additive des seuls
marqueurs de présentation. Les règles de mission, l'économie et le comportement
des quêtes restent inchangés.
