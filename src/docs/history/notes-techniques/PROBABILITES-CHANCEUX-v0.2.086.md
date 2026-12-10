# Etude mathematique : trait Chanceux v0.2.086

L'avantage de la maison est `-E[gain net] / mise` ; il s'agit d'une esperance **theorique**, pas d'une perte garantie a chaque session. Les arrondis des gains et les probabilites entieres ont ete inclus dans le calcul. Toutes les sommes echangees sont des jetons du jeu.

| Politique maison | Cible du trait | Min./max. observes au casino | Moyenne mesuree |
|---|---:|---:|---:|
| Prudente (cautious) | 2 % | 2,0-2,8 % | 2,064 % |
| Equilibree (balanced) | 5 % | 2,8-5,5 % | 5,045 % |
| Agressive (aggressive) | 10 % | 2,8-10,6 % | 9,809 % |

Matrice : 2 016 combinaisons d'Os de cendre, Cartes du registre et roulette, quatre mises, difficultes, fatigue, competence et trois politiques ; **0** combinaisons d'esperance positive.

**Exemple (mise de 5 jetons, politique prudente) :** Os de cendre 12 % sans trait, 2 % avec ; Cartes du registre 25,8 % sans trait, 2,2 % avec ; roulette 25,2 % sans trait, 2,2 % avec.

**Fosse :** 990 combinaisons cote/combat/politique/mise dont 360 etaient deja favorables au joueur dans les anciennes regles sous ces conditions hypothetiques ; elles ne recoivent aucun bonus supplementaire. 0 mise anciennement defavorable rendue favorable par le trait. Le jeu ne garantit donc pas un avantage mathematique de la maison pour toutes les anciennes mises de fosse : point de conception a reexaminer separement si un plafond strict est desire.

Ce trait est une capacite de personnage, pas une garantie de gain, une indication de fraude, ni une modification des stocks ou de l'economie globale. Les tests donnent des esperances ; des sequences courtes peuvent naturellement etre gagnantes.

Preuves numeriques : fichier `gambling-luck-matrix-086.json` dans le dossier QA.
