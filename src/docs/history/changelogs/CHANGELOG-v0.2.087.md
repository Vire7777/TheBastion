# SOUPIR: The Bastion — v0.2.087 — Consolidation de maintenance

Base v0.2.086, **aucune nouvelle carrière ni changement volontaire de gameplay**. La population, les médias, les romans et le benchmark STANDARD V1 sont inchangés.

- Migration de huit wrappers de `NPC.updateAllLocations` vers un registre d'extensions ordonnées (`NPCScheduleHooks`). La liste des overrides autorisés passe de 28 à 20.
- Factorisation du filtrage des actions intimes adultes et du calcul des conséquences des petits travaux ; maintien des transactions et des effets locaux.
- Mutualisation de la modale de risque sans changer les conditions et actions propres à chaque contexte.
- Découpage des fonctions de planification des PNJ, résolution de logement, opportunités narratives, sérialisation sociale et rendu d'inventaire.
- `WorldTimeHooks` : diagnostics temporaires et remontée des erreurs de hooks dans la suite Node, sans bloquer le jeu ni persister les traces.
- Trois tests historiques fragiles remplacés par des vérifications de comportement et de véritables témoins ; nouvelle suite de tests d'architecture v087.
- Correction grammaticale française localisée (`goal064.racket.bossFavor`). Couverture de 4 dictionnaires vérifiée ; aucune suppression de traduction.
- Documentation actuelle et index conservateur des notes historiques. Les prétendus CSS/fonctions morts sont seulement **des candidats** : aucune suppression injustifiée.

Les résultats précis de la compilation, des régressions Chromium, de la suite Node complète et les limitations figurent dans le rapport de livraison et la QA attachée au ZIP.
