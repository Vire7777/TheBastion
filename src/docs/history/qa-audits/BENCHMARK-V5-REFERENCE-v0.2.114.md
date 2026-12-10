# Nouvelle référence à conserver lors de la prochaine session : V5

- Base du jeu : v0.2.114.
- `tests/benchmark-standard-v5/` : voir `METHOD-v5.md`, `verify-contract.mjs`, `matrix-v5.mjs`, `career-bot-v5.mjs`.
- Carrières : catalogue des 26 parcours du V3, avec création légale et qualifiée du V4.
- Personnalités **actives** : Habitué et Explorateur fidèle seulement.
- 5 graines de monde A–E ; observations J10, J30, J60, J100.
- Historique V1/V2/V3/V4 SHA intact ; ne jamais modifier les fichiers épinglés.
- Retour de journée travaillé : `true` même sur un échec professionnel ; le `grade` et les `shifts` doivent être observés indépendamment.
- Promotions : `career-bot-v5` observe une offre existante dans le métier réel puis l'accepte par l'API du district ; ne crée aucun droit à la promotion.
- **Ne jamais prétendre que V5 mesure la survie** : alimentation, logement, dette, fatigue et expéditions ne sont pas simulés dans leur totalité.
- `tests/career-balance-audit.mjs` est une étude contrôlée de survie complémentaire, pas une vie sociale de monde entier.
- Le modèle artistique de v0.2.108 ne crée de nouveaux matériaux qu'au retour d'une expédition `salvageSweep` ou `scoutRecon` réellement réussie.
- Pour la reprise, prioriser un simulateur de vie multi-seeds et les voies sans promotion, mais conserver la variété et le risque du monde : éviter les enrichissements garantis.

- Diagnostic de compétences du **forgeron** : V5 affiche maintenant `fireHandling` (2 points déjà reçus de l’ancien métier dans V4). Aucune réallocation des compétences initiales : la dégradation de réputation observée reste une question ouverte.
