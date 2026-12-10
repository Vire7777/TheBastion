# SOUPIR: The Bastion — v0.1.213

**Correction ciblée E9 : rejouer une sauvegarde ne change plus l'événement contextuel proposé.**  
Base : v0.1.212, moteur Tweego 2.1.1 / SugarCube 2.30.0.  
Livraison : archive `src/` intégrale, sans fichiers compilés dans `build/`.

## Défaut reproduit

Le système de rencontres avait une chance de déclenchement déjà persistante (`context-event-trigger`) et des tirages de casting et de conséquences persistants, mais le classement **des types d'événement** utilisait `setup.RNG.volatileNext('context-event-selection')`. Ce flux est volontairement extérieur aux sauvegardes : après un F5 ou un chargement manuel de la même partie, le classement pouvait être différent, et donc une nouvelle rencontre pouvait être proposée.

Avant la modification, trois des cinq nouvelles régressions E9 ont échoué exactement sur l'absence de compteur sauvegardé pour `context-event-selection`. Il ne s'agissait donc pas d'un changement de simple description : un joueur pouvait chercher un meilleur événement en répétant une action après rechargement.

## Modification

- `src/javascript/40-world/35-context-events-system.js` : le classement pondéré des événements consomme désormais `setup.RNG.next('context-event-selection')`, un canal **distinct et sauvegardé** dans `rngState.counters`. Les poids, la rareté des répétitions, la sélection pondérée et les règles d'éligibilité sont inchangés.
- `src/javascript/10-core/01-rng.js` : commentaire clarifiant que les flux volatils ne doivent pas décider d'un résultat jouable. Les flux volatils restent disponibles pour le diagnostic, mais ne sont plus utilisés pour sélectionner les événements publics.
- Aucun changement du `SAVE_FORMAT.version` : les sauvegardes **v3** restent lisibles. Les compteurs manquants sont créés naturellement au premier tirage de la nouvelle version. Une rencontre déjà enregistrée dans `activeEvent` ou `pendingEvent` reste intacte et n'est pas refaite.
- Aucun changement de probabilités : la chance de déclenchement reste de 5 % par occasion admissible ; les métiers, le combat, les personnages et les autres canaux aléatoires conservent leur séquence.

## Tests ajoutés et modifiés

- `src/tests/suites/audit-context-rng-213.test.mjs` : cinq régressions pour la restauration exacte d'un classement, le déclenchement à 5 %, le même casting et identifiant d'événement, l'indépendance des autres canaux, la reprise d'un événement déjà en attente, et la diversité des événements au fil des occasions.
- `src/tests/suites/economy-events-npc.test.mjs` : l'ancien test autorisant volontairement la variation après chargement exige désormais un classement déterministe et des compteurs séparés.
- `src/tests/browser-smoke-isolated.mjs` : huit chargements successifs du **même slot SugarCube 2.30**, avec huit graines volatiles différentes, doivent reproduire le même classement pondéré de trois événements.
- `src/tests/browser-save-reload.mjs` : nouveau contrôle `f5-context-event-selection` utilisant un véritable navigateur avec `localStorage`, un slot v3 et un rechargement HTTP/F5. Ce contrôle **est prêt à être exécuté sur Windows**, mais ne peut pas être déclaré réussi ici, le navigateur local étant bloqué sur l'origine HTTP par la politique de l'environnement.

## Bilan de validation

| Contrôle | Résultat |
|---|---|
| Validation d'architecture et de syntaxe | Réussie, 0 erreur |
| Tests Node | **760 / 760 réussis** en 16 groupes |
| Compilation Tweego 2.1.1 / SugarCube 2.30.0 | Réussie |
| Smoke Chromium isolé, vrai moteur SugarCube (sans stockage durable) | Réussi |
| 8 chargements du même slot et classement E9 identique | Réussi en Chromium isolé |
| Affichage mobile 390 x 844 | Réussi |
| Simulations sur 30 jours : nouveaux arrivants facile/moyen/difficile et établis moyen/difficile | Cinq exécutions terminées sans erreur technique |
| Vrai F5 sur origine HTTP persistante **v0.1.213** | **Non validé ici ; test Windows prêt** |
| Test dans une véritable APK Android | Non effectué |

**Attention à l'équilibrage :** le profil « nouvel arrivant, Difficile » atteint toujours une santé de 0 au jour 30 dans le scénario de simulation. Ce point existait avant le correctif E9 et n'est pas présenté comme résolu.

## Limites et suite

La détermination d'une rencontre dépend toujours de **l'état effectivement sauvegardé et des actions rejouées** : modifier ses choix ou importer une sauvegarde altérée change légitimement les résultats. Ce correctif E9 ne transforme pas toutes les décisions du jeu en résultats figés ; il supprime seulement la variation injustifiée du type d'événement pour une répétition strictement identique.

Le registre mémoriel (E7), les défauts de survie S7–S10, la protection durable de l'APK et les traductions résiduelles ne sont pas modifiés dans cette passe. Les fichiers audio, illustrations et favicon sont tous conservés octet pour octet.

Pour faire le test HTTP réel sous Windows : reconstruire le jeu avec le nouveau `src`, puis lancer `src/tests/test-f5-windows.bat` et transmettre `src/tests/dernier-test-f5.json`.
