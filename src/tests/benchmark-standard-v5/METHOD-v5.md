# Benchmark V5 — carrière et observation économique (11 novembre 2026)

Conserve les 26 métiers indépendants et les builds professionnels légaux du V4.
Personnalités actives : **Habitué** et **Explorateur fidèle** uniquement.
`À l’écoute` appartient aux archives V1–V4, dont les fichiers épinglés ne changent pas.
5 mondes A–E ; 260 cellules à l’horizon 100 jours, observations J10/J30/J60/J100.

`matrix-v5.mjs` : compétences et actions réelles de carrière, avec horloge synthétique. `career-bot-v5.mjs` corrige la lecture des offres de promotion qui était inopérante dans les bots V3/V4 : une offre réelle est acceptée via l’API du district, jamais créée artificiellement. Les observations de jetons, embauche et grades servent à repérer des anomalies **mais ne prouvent pas la survie** : frais de nourriture, logement, dettes, repos et voyages ne sont pas pris en charge.

Pour la survie, exécuter séparément `tests/career-balance-audit.mjs` (horloge réelle, repas, eau, sommeil, salaire, études et promotions). Son recrutement initial et logement sont préparés pour l'essai ; les événements mondiaux/NPC sont suspendus pour contrôler la variance, ce qui borne son interprétation.

Le réapprovisionnement des matériaux d’art dépend uniquement de retours réels d’expéditions (`Art108.onReport`), pas du nombre de jours. Le benchmark V5 n'effectue pas ces retours de manière simulée.

```sh
node tests/benchmark-standard-v5/verify-contract.mjs
node tests/benchmark-standard-v5/matrix-v5.mjs --world A --career forgeron --personality habitue --days 100 --out /tmp/v5-f0.json
sh tests/benchmark-standard-v5/run-matrix-v5.sh /tmp/v5-all 100
node tests/career-balance-audit.mjs --days 100 --difficulty medium --profile forge-blacksmith
```

**Forgeron — diagnostic V5 :** le résumé V4 ne mentionnait pas `fireHandling`, mais la profession antérieure de forgeron lui donne déjà **2 points de maniement du feu** par les règles du jeu. V5 rend cette compétence visible dans le rapport ; **aucune compétence n’est modifiée**. Le recul de réputation constaté en 30 jours reste donc à expliquer autrement.
