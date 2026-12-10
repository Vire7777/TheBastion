# Benchmark professionnel V7 — QA exploratory

Une seule construction professionnelle par métier, 26 carrières, mondes reproductibles A–E.
Les traits sociaux ne sont pas croisés dans cette matrice : les profils narratifs
« Habitué » et « Explorateur fidèle » continuent à être évalués séparément.

## Exemple

Depuis la racine `src` :

```
node tests/benchmark-profession-v7/run.mjs --career reparateur --world A --days 100 --housing shared --mode progression --out /tmp/reparateur.json
```

Options : `--career` (ID du catalogue benchmark-standard-v3), `--world A|B|C|D|E`,
`--days 1..100`, `--housing private|shared`, `--mode progression|economy`.
Les deux modes **conservent les mécaniques de survie et loyer**, mais `progression`
désactive certains événements narratifs coûteux ; ne jamais confondre avec le
monde complet. `run-smart.mjs` est une stratégie expérimentale d'approvisionnement,
non validée en benchmark principal.

Conditions initiales contrôlées : 24 jetons, 2 rations, 2 flasques d'eau,
personnage légal créé par les APIs du jeu et logement officiel choisi au départ.
Aucun salaire, expérience, réputation, promotion, découverte ou ressource
n'est octroyé au cours de la partie par le test : les activités appellent
les APIs du jeu.

## Limitations importantes

1. Le dispatch V3 employé par les carrières salariées place encore l'horloge
   à des heures fixes avec `WorldState.setClock` : les temps de trajet et
   toutes les tranches chronologiques ne sont pas fidèlement simulés.
2. L'achat de provisions et le traitement des dettes restent une politique de
   robot limitée, pas un humain jouant avec une vraie gestion optimale.
3. Les parcours politiques et mafieux complexes n'accomplissent pas toutes
   leurs étapes ; leur absence de revenu n'est pas un verdict de design.
4. Les seuils de grade ne sont pas comparables entre métiers salariés,
   indépendants et politiques. L'inspecteur commence au grade 1.
5. Le moteur peut provoquer un secours médical ou une expulsion en raison de
   ses risques réels ; **ce n'est pas automatiquement une preuve de pauvreté**.
6. Les résultats doivent identifier logement, monde, date, version et méthode.
   Le benchmark n'est pas encore certifié pour classer les 26 carrières selon
   la survie à J100.

Tous les détails figurent dans `SOUPIR_BENCHMARK_26_METIERS_v0.2.119_RAPPORT.md`
à la racine des livrables associés.
