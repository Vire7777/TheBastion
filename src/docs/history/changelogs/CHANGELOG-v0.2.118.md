# SOUPIR: The Bastion — v0.2.118

## Économie de l'art : récupération sur sept jours

- La demande par recette reprend progressivement **chaque journée de jeu**. L'effet d'une vente récente passe linéairement de -10 % à 0 % en sept jours, sans anciens paliers de 21 et 42 jours.
- Les **quatre ventes les plus influentes** pour une recette déterminent la décote : 1 vente récente = -10 %, 3 ventes = -30 %, 4 ventes ou plus = -40 % maximum (plancher 60 %). La reprise commence dès le lendemain, **même si dix œuvres identiques ont été écoulées**.
- Sans nouvelle vente du même type, la demande revient à 100 % au septième jour. Avec six recettes en rotation quotidienne, une recette vendue six jours auparavant cote environ 98,6 % au moment de revenir dans la rotation ; au septième jour elle revient à 100 %.
- Les ventes d'une recette n'affectent pas celles des cinq autres, les œuvres non vendues n'entraînent aucune décote, et les trouvailles reliques restent exclues.
- La règle s'applique à la valeur de l'œuvre, puis aux prix calculés à partir de cette valeur. Les conditions de trésorerie des acheteurs, les matériaux, coûts de fabrication, possibilités de promotion et talents restent inchangés.
- Ajout de cinq tests de régression spécifiques à la récupération quotidienne, à la saturation, à la rotation des six recettes, à l'indépendance des marchés et aux ventes intervenant pendant une récupération. Actualisation du test de marché de la v117.
- Aucun changement de sauvegarde nécessaire : la demande est recalculée à partir des `soldDay` existants.

## Validation

- Tests ciblés et compilation Tweego requis avant diffusion ; audit économique J100 non encore réalisé pour ce changement.
