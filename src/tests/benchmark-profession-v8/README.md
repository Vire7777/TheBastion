# SOUPIR - Audit professionnel V8 (un profil par metier)

26 carrieres x 5 mondes A-E, jalons J10/J30/J60/J100, personnage
professionnel legal, travail/formation/achats/loyer/soins via les APIs du jeu.

```sh
node tests/benchmark-profession-v8/run.mjs --career reparateur --world A --days 100 --housing shared --mode career-economy --out /tmp/reparateur.json
```

## Regles et limites

- Aucune injection en cours de test de jetons, d'XP, de rang, de logement,
  de decouverte ou de guerison.
- Les demandes de reglage d'horloge de l'ancien bot sont converties en avance
  via GameTime, jamais en retour arriere. Les deplacements de district des
  anciens bots restent instantanes : les minutes de trajet ne sont pas
  toutes simulees. Consulter `clockAudit`.
- Les checkpoints sont observes lors du franchissement de minuit ; quand
  une longue action traverse plusieurs jours, tous les jours franchis
  peuvent avoir une observation identique. Ce cas est identifiable dans
  les champs `observedDay` et `absoluteMinute`.
- `career-economy` conserve survie, logements, expeditions, economie, pegre
  et Conseil mais pas les hooks narratifs tres lourds. `full` garde tout.
- Les branches mafieuses/politiques et le commerce d'un etal sans achat
  valide sont des observations partielles : ne pas noter leur rentabilite.
- L'agent est une politique specifique, pas un joueur humain optimal. L'audit
  distingue deficit monetaire, dette medicale, expulsion et deces.
