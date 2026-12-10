# SOUPIR: The Bastion — v0.3.57 CANDIDATE

## Ajustement global du camion et vitesse variable de la route (laboratoire TEST)

Source : archive complète v0.3.56 CANDIDATE. Aucun changement aux missions officielles ni aux règles de jeu.

- Le camion SVG brun historique est conservé à l'identique.
- Dans les paysages routiers standards du laboratoire TEST, le camion est abaissé : `bottom:20%` -> `bottom:7%`. Les roues ne flottent plus au-dessus de la chaussée et se placent désormais dans la moitié basse de la route.
- Sur le viaduc ferroviaire, l'ajustement spécifique est abaissé encore : `bottom:33%` -> `bottom:27%`, afin de rapprocher les pneus du milieu de la bande roulante peinte.
- Les vitesses de défilement ne sont plus fixes : chaque segment tranquille du convoi reçoit maintenant une cadence propre, tirée aléatoirement dans des fourchettes cohérentes pour le paysage, l'avant-plan et la route. Certains tronçons défilent donc sensiblement plus lentement que d'autres.
- Les 13 décors, le mode TEST isolé, l'aller-retour, le contenu narratif et les règles de jeu restent inchangés.

## Contrôles

- Vérification manuelle des changements CSS/JS appliqués à `10-expedition-world-351.css` et `10-expedition-world-351.js`.
- Aucune règle de campagne officielle modifiée : changement limité au rendu du laboratoire d'expéditions TEST.
- La suite intégrale Node / Chromium n'a pas été relancée dans cette reprise rapide de sources.

Statut : CANDIDATE / prototype dans TEST. Les missions officielles ne changent pas.
