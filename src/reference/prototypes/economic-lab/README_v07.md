# Economic Lab v0.7 — protection budgétaire expérimentale
Réserve de trois jours de masse salariale essentielle pour les importations officielles et achats au marché noir. Alerte sous sept jours de masse salariale essentielle; priorité de recrutement et report des postes publics non essentiels. Comptabilité hebdomadaire mafieuse après entretien, avant investissements; cotisations incluses. Aucun changement de salaires ou prix. 30 simulations, une graine par configuration; 16 tests existants réussis. Le catalogue supplémentaire et la redistribution approfondie ne sont pas implémentés. Les résultats ne constituent pas une validation statistique. Les réserves sont des hypothèses expérimentales. Les prêts existants restent inchangés. Le paramètre budget_guard=False désactive la protection budgétaire, mais pas la correction comptable.


**Note du 9 décembre 2026 :** voir `SYNCHRONISATION_GODOT_v0.0.38.md` pour les divergences et le plan de convergence. Les résultats v0.7 sont historiques.


## Règles validées v0.0.53d
Voir docs/RAPPORT_v0.0.53d.md : production horaire individuelle, aspirations au coucher, services selon présence, rotations et foi indépendante des donations. Portage partiel, parité non validée.

### Suivi v0.0.53e
Production horaire : voir `docs/RAPPORT_v0.0.53e.md`. Portage partiel, horaires nominaux et condition non simulee dans le Lab; Godot utilise des lots de recette entiers exacts.

### v0.0.53f — rotations religieuses (partiel)
Les clerks publics sont repartis par religion et rang dans leur groupe sur trois plages de huit heures (0–8, 8–16, 16–24). Les autres metiers conservent 9–17. Godot distingue une plage de repos cyclique pour les clerks; le Lab ne simule que leur presence nominale. Le B23 est potentiellement ouvert 24 h/24, mais la presence par religion, les visites, les dons et les aspirations au coucher restent a synchroniser. Le Lab groupe encore les instances par type de batiment.

### v0.0.53g — culte et présence horaire
Une visite publique ordinaire nécessite un clerk de la religion concernée, présent au travail. Le B23 conserve la rotation quotidienne des cultes. Le gain de foi est indépendant du don : 0,02 × multiplicateur de maîtrise clerk, plafonné à 1. Le don facultatif vaut un jeton, avec probabilité égale à la croyance après interaction et sous réserve de liquidités. Les visites peuvent être proposées hors de la plage de loisirs payants habituelle, pendant le temps libre. Le Lab utilise les présences horaires agrégées et choisit le clerk le plus expérimenté disponible ; Godot vérifie la présence physique. Les aspirations de donation, la fréquence des tentatives, les réserves financières et les capacités de service restent à harmoniser. Godot non exécuté.

### v0.0.53h — aspirations religieuses
Un don public motivé par une aspiration exige un clerk disponible de la religion concernée. Le gain de foi dépend de sa maîtrise. La réalisation physique des aspirations et leur évaluation au coucher restent à implémenter.

## v0.0.53i — aspirations
La sélection des objectifs intervient au coucher, leur réalisation pendant le temps libre, sous réserve de liquidités et de services disponibles. Le Lab sépare les phases mais reste agrégé; Godot utilise les transitions de repos. Voir docs/RAPPORT_v0.0.53i.md pour les limites.
