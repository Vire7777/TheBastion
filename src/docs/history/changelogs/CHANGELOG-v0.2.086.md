# SOUPIR: The Bastion — v0.2.086

Base : v0.2.085. Cette livraison est une extension du systeme de traits et des jeux, sans nouvelle racine de sauvegarde.

## Chanceux (Lucky)

- Trait positif achetable a la creation du personnage, cout de 5 points, en FR/EN/ES/HU.
- Casino et roulette : ajustement des probabilites selon la politique du gerant en tenant compte de la mise reelle et de l'arrondi reel du paiement. L'esperance reste negative : environ 2 % d'avantage maison sous une politique prudente, 5 % sous une politique equilibree, 10 % sous une politique agressive, avec des variations discretes dues aux probabilites entieres.
- Fosse : une defaite peut exceptionnellement se retourner en faveur du personnage, en fonction du cote choisi et de la politique de la fosse ; le bonus est borne et ne peut rendre rentable une mise qui etait perdante en esperance. Le calcul de probas est uniquement interne : aucun trucage cache n'est devoile par l'UI.
- Panneau des probabilites du casino (v085) et de la roulette : affichage du taux reel, avec une note de contexte lorsque le trait s'applique ; pas de nouveau bonus aux autres activites.
- Trait distinct de la tricherie. Aucune mise en place de mecanique clandestine de triche, detection ou sanction.

## Integrite et QA

- Tests nouveaux dans `tests/suites/gambling-luck-086.test.mjs` ; matrice exhaustive dans `tests/gambling-luck-audit-086.mjs` ; parcours Chromium `--focus gaming086`.
- 2 016 combinaisons casino/roulette auditees, aucune esperance positive.
- 990 combinaisons de cotes et combat de fosse auditees : aucune mise initialement perdante ne devient rentable par le trait. Certaines anciennes cotes de la fosse etaient deja favorables au parieur sans le trait ; elles sont conservees pour eviter une modification non sollicitee des regles existantes.
- Protocole STANDARD V1 strictement inchange.
