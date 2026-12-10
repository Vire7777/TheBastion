# SOUPIR — BENCHMARK STANDARD V2 — 10 novembre 2026

V2 replaces the **active** profile roster, **not** historical V1. V1 is immutable and must still pass its frozen SHA-256 contract.

## Six profils exclusivement

| ID | Profil | Stratégie |
|---|---|---|
| habitue | Habitué | Quartiers récurrents, suites d’histoires réellement connues |
| explorateur-fidele | Explorateur fidèle | Découverte puis retours auprès de témoins déjà rencontrés, sans connaissance des horaires secrets |
| a-lecoute | À l’écoute | Conversations fréquentes, écoute et confidences |
| artiste | Artiste | Trait Esprit artistique légal, fouille des rebuts, fabrication à domicile, revendeur, vrai argent |
| mafieux | Mafieux | Contact réel au bar, vraie épreuve d’accès, audience, missions de livraison avec présence réelle de la cible |
| politique | Politique | Service civique, visites réelles, courriers, parrainage, candidature uniquement en cas de vraie vacance |

Les profils `isole`, `travailleur-discret`, `explorateur` et `mixte` sont exclus du V2 actif. Leur définition V1 reste disponible uniquement à des fins d'historique et de comparaison avec des résultats V1.

## Couloir de simulation actuel : social-careers

Le couloir V2 fait progresser un **vrai monde de jeu** avec les producteurs sociaux et les véritables fournisseurs de conversations/rendus, puis exerce les fonctions publiques des carrières. Chaque profil reçoit le même capital initial et commence après l'admission normale dans le Bastion. Les métiers n'obtiennent **aucun membre, promotion, stock, succès, siège ou connaissance gratuite**. Un refus ou une absence de PNJ est enregistré comme blocage, pas transformé en succès. Les achats et ventes s'appuient sur la trésorerie réelle.

⚠️ Il s'agit d'un **observateur social et fonctionnel**, et NON d'un test économique complet de survie : l'horloge est positionnée pour les visites d'observation et le bot ne paie pas toute une vie de nourriture, de logement, fatigue et trajets. Les chiffres de trésorerie ne prouvent pas qu'une carrière soit viable sur 100 jours. Les parcours politiques et mafieux peuvent n'atteindre aucun grade sans évolution du monde, ce qui doit être rapporté.

Le benchmark social conserve trois conversations maximum par visite, des habitants jeunes et adultes, 5 mondes déterministes A–E et l'absence d'omniscience. Les faits dans le monde ne sont jamais comptés comme entendus avant rendu.

## Commandes

```sh
node tests/benchmark-standard-v1/verify-contract.mjs
node tests/benchmark-standard-v2/verify-contract.mjs
node tests/benchmark-standard-v2/social-100d-v2.mjs --world A --profile artiste --days 30 --out /tmp/artiste_A.json
sh tests/benchmark-standard-v2/run-reference-v2.sh ../benchmark-standard-v2-results 30
python3 tests/benchmark-standard-v2/analyze-v2.py ../benchmark-standard-v2-results --allow-partial
```

Le protocole V2 est scellé par `PINNED_SHA256.json`. Si un défaut du simulateur nécessite correction après publication des mesures, créer V2.1/V3 et **ne pas remplacer silencieusement le V2 figé**.
