# Protocole de benchmark V3 — métiers × personnalités

Date : 10 novembre 2026. Basé sur SOUPIR: The Bastion v0.2.111.

## Objectif

On teste **deux axes indépendants**, et non six archétypes mêlant carrière et tempérament :

- **Personnalités** : Habitué, À l'écoute, Explorateur fidèle. Toutes privilégient les conversations, la fréquentation de lieux publics, la récurrence et les suites d'histoires. Aucune personnalité discrète, isolée ou passive.
- **Parcours** : 26 voies de carrière ou spécialisations effectivement présentes dans les systèmes du jeu, par exemple forgeron, marchand, soignant, artiste-récupérateur, enquête du Conseil, élu, missions mafieuses (livraison, recouvrement, protection, collecte), fosse d'insectes. Ne pas confondre ces voies avec des emplois salariés exclusivement.

La matrice comporte **26 × 3 = 78 cellules par monde**, soit **390 cellules pour les cinq graines A à E**, par horizon (30, 100 ou 300 jours). Chaque cellule part des mêmes règles et de la même graine du monde, mais l'ordre d'interaction et les tirages peuvent diverger après les choix du joueur. La répétabilité porte sur une cellule identique rejouée, pas sur l'identité stricte de tous les événements à travers les métiers.

## Simulation réelle contre observation synthétique

Les conversations sont découvertes et leurs effets enregistrés en utilisant les API de jeu et le narrateur de référence V1. Les actes professionnels passent par les API de recrutement, de service, de fabrication, de vente, de service civique et de missions ; **un grade, un siège, une œuvre, un client, une somme ou une réussite ne sont jamais attribués directement par le simulateur**. Un refus ou une absence de client demeure un refus.

**Ce n'est pas une partie complète de survie.** L'horloge est repositionnée pour permettre des observations, sans routine exhaustive de nourriture, fatigue, logement, blessures, déplacements ni véritable coût de vie. Les soldes ne prouvent pas qu'une carrière est vivable en jouant normalement. Ces questions exigent une seconde campagne survival.

## Le cas des missions mafieuses

Après l'épreuve et l'admission réelles, le bot demande **directement la spécialisation choisie** : contrairement à l'ancien automate V2, il ne signe pas une mission de livraison par défaut. Pour les missions ciblées, il examine jusqu'à six quartiers publics et les trois lieux nommés du Quartier bas, à **des heures variées et ordonnées chronologiquement**. Il inspecte seulement les PNJ physiquement visibles dans le lieu visité. Il ne lit pas leur résidence privée, ne connaît pas à distance leur lieu actuel, ne crée pas de cible, ne cible pas les mineurs, n'assure ni paiement ni réussite. S'il ne rencontre personne, le contrat peut échouer. Les essais de recouvrement réels appellent le résolveur de conséquences de la pègre, pas une fonction de succès simulé.

Le bot ne simule **pas** tous les métiers avec un niveau de fidélité identique. Les métiers dont les démarches sont trop conditionnelles sont conservés au catalogue, mais leurs limitations apparaissent explicitement dans `COVERAGE-v3.json` et les champs `blocked` / `attempts` des résultats. Les trois spécialisations de pègre exigeant un grade supérieur peuvent être refusées pendant une campagne courte sans que cela constitue un bug.

## Commandes

Depuis `src/` :

```sh
node tests/benchmark-standard-v1/verify-contract.mjs
node tests/benchmark-standard-v2/verify-contract.mjs
node tests/benchmark-standard-v3/verify-contract.mjs
node tests/benchmark-standard-v3/matrix-v3.mjs --world B --career mafieux-recouvrement --personality a-lecoute --days 30 --out /tmp/exemple.json
sh tests/benchmark-standard-v3/run-matrix-v3.sh /tmp/bench-v3 30
```

La dernière commande lance toute la matrice de cinq mondes, donc elle est volontairement coûteuse. Pour garder les résultats comparables, employer les mêmes graines et les mêmes paramètres entre versions. Le test ne doit pas être déclaré effectué avant la présence et l'inspection de chaque résultat JSON.

## Mesures

Chaque JSON fournit `dayReached`, erreurs de moteur, nombre de conversations, histoires révélées dans les dialogues, fiches sociales réellement délivrées, actions offertes/tentées/rendues, métier actif, candidatures, journées travaillées, missions réussies ou ratées, recherches de personnes, et les refus. Les observations de progression de carrière sont **distinctes** des découvertes narratives. Les comptages de suites doivent utiliser l'analyseur canonique V1 sur `deliveredStoryRecords`, pas confondre toutes les confessions avec une suite de Living Story.

## Contrôles de non-régression

Les fichiers canoniques des benchmarks V1 et V2 restent **inchangés**, vérifiés par leurs empreintes historiques. Le V3 possède un contrat et des empreintes propres. Ce dispositif remplace les anciens profils actifs pour les nouveaux tests sans effacer l'historique.
