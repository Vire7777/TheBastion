# SOUPIR: The Bastion v0.3.16 candidate — audit, tests, interfaces

Base intégrale : v0.3.15.

- Boutons grisés : explication visible au toucher pour réserve commune, fabrication, rachat/depot-vente artistique, mises du casino, achats de marché et crédit, certains votes et permis du Conseil.
- Corrections de texte : les deux mentions « 20 perc » de l’interrogatoire de l’atelier sont remplacées par « 30 perc » conformément au temps réellement pris ; deux traductions des événements de dette (ES/HU) récupèrent une variable `{name}` qui manquait.
- Régressions de tests : contrôle de version sémantique plutôt que verrouillage historique à `0.2.*` ; contrôles de date civile, d’âge et du nombre actuel de pistes sonores ; scénario des ventes de mycélium aligné sur le fonctionnement physique des doses acquises avant consommation ; test d’atelier isolant la réserve commune, qui existe désormais réellement.
- Aucune modification de règle de fouilles, vente, alcool, blessures, politique ou probabilité de jeu.

## Réserve

Ceci est un lot ciblé de corrections vérifiées. Ne pas le présenter comme certification complète de la suite générale de 2 879 tests, des simulations sur plusieurs centaines de jours ni de toutes les traductions.
