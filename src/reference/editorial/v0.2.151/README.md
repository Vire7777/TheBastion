# Réécriture contextuelle v0.2.151

Ce lot prolonge exclusivement la v0.2.150. Il reprend les six types des Bas Quartiers, dans leurs quatre langues : racket, provocation, jetons trouvés, agression d'un enfant, rencontre avec son père et chat affamé.

- `AVANT_APRES.json` : relevé intégral de **65 clés × quatre langues**, avec fichier source, valeur précédente et nouvelle valeur. **55 clés de récit + 10 feedbacks = 260 textes.**
- `COUVERTURE_CONTEXTUELLE.json` : **104 définitions réellement enregistrées**, leur provenance et leur statut éditorial. Les lots v149–v151 couvrent 18 types ; les travaux antérieurs sont distingués.
- `REPRISE-v0.2.151.md` : consignes de poursuite, référence canonique et état des validations.

Les textes exécutés sont dans `javascript/81-lower-district/{00,01,02,03}-lower-district-texts-{en,fr,es,hu}.js`. La modification est intégrée à ces sources ; elle ne dépend d'aucun correctif appliqué après compilation.

## Règle de reprise

Lire l'événement et toutes ses branches avant de réécrire sa prose. Le texte doit suivre les résultats du jeu : pas de nouveaux personnages nommés, pas de gain inventé, pas de saut de temps ni de suite promise qui n'existent pas dans le moteur. Préserver les variables et la compatibilité des noms, genres et âges tirés par le jeu.

Les titres et boutons déjà clairs sont conservés. Les personnages peuvent être secs, maladroits, lâches, généreux ou hostiles ; la narration ne doit pas fournir à chaque scène une morale ou une formule de conclusion. L'ambiance sombre n'oblige pas à surenchérir dans la violence ou la misère.

Les 50 histoires persistantes déjà reprises et les scènes approuvées de l'atelier sont conservées. Le jeu n'a pas reçu de changement de mécanique ni de nouvelle quête dans cette version.

## Lecture du compteur

Le nombre historique 102 était incorrect pour le registre chargé : il comporte 104 types. Le statut `not_reviewed_in_contextual_campaign` signifie seulement qu'aucun lot v149–v151 ne documente une réécriture complète du type. Il ne prouve pas que son texte n'a jamais été amélioré. Les quatre routeurs `living_*` ne constituent pas quatre histoires nouvelles à ajouter aux 50 histoires persistantes.

Les contrôles automatiques établissent l'intégrité des clés, des variables, des routes et des effets ; ils ne remplacent pas une appréciation littéraire ni une relecture native indépendante.
