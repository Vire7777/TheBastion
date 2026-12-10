# SOUPIR: The Bastion — v0.2.085

Base intégrale **v0.2.084** ; incrément +0.0.1 ; aucune modification de l’économie des jeux ni des systèmes narratifs et criminels.

1. Audit de survie : 36 simulations sur six métiers et trois difficultés, avec graines et observations traçables. Diagnostic supplémentaire des gardes et correction de la politique d’inventaire du **simulateur seulement** : achat d’eau prioritaire et consommation légale d’une ration lorsque les fournitures de l’employeur bloquent l’inventaire.
2. Casino : affichage facultatif et accessible du risque calculé avec les **règles du jeu**, avec probabilités exactes, arrondis et perte moyenne sur 5 jetons. Les gains et chances réels ne changent pas.
3. Fosse : correction des descriptions « a iron hornet » et du singulier « 1 tokens » dans quatre langues ; libellés dépendant de la langue à l’affichage et non stockés comme mots dans le résultat persistant.
4. Banc QA : assertion de dette médicale dynamique, population canonique 180 pour la performance, nouveau test navigateur `--focus gaming085`, tests Node et export CSV casino.
5. Documentation : changelog, matrice de survie, note mathématique casino, clarifications des limites des tests et des overrides de modules.

**Aucun ajustement spéculatif des probabilités ou salaires**. La difficulté ressentie du garde en Facile n’est pas considérée comme un bug certain après correction du simulateur (un décès persiste sur deux graines). Pour les chiffres détaillés, voir `docs/history/notes-techniques/EQUILIBRAGE-SURVIE-CASINO-v0.2.085.md`.
