# SOUPIR: The Bastion — v0.2.113 — compétences métiers, embauche, garde

Date : 10 novembre 2026. Base : v0.2.112.

## Corrections de gameplay

- **Étal du marché / coursier** : l'autorisation d'embauche et les petits travaux requièrent toujours l'examen médical d'arrivée, mais plus l'obtention d'un logement (`CentralSquare.requireProcessedArrival`). L'interface est corrigée dans les quatre langues. Aucune règle de logement, de loyer ou de fabrication domestique n'est supprimée.
- **Garde** : `EntranceBarracks.workShift()` renvoie `true` uniquement lorsqu'un service est effectivement achevé (y compris un service jugé mauvais), `false` en cas d'inéligibilité, double service, confirmation différée ou interruption. Les rémunérations, incidents et performances continuent d'être calculés par le moteur habituel.

## Benchmark V4 — nouvelle référence de compétence professionnelle

- Le V3 historique et son protocole SHA-256 restent strictement inchangés, idem V1 et V2.
- Le nouveau `src/tests/benchmark-standard-v4/` conserve 26 parcours × trois personnalités actives × cinq mondes A–E et horizons 30/100/300 jours.
- Chaque parcours reçoit une création de personnage **légale** et adaptée (ancien métier, tranche d'âge, passé, traits, distribution des points), **identique pour les trois personnalités du même métier**.
- Les compétences invalides de certaines voies dans l'ancien catalogue de test (`chemistry`, `husbandry`) sont remplacées dans les **builds V4 uniquement** par des compétences effectivement présentes (`mycology`, `trapping`, `preservation`, etc.). Le catalogue V3 gelé reste intact.
- L'automate d'activité V3, les recherches mafieuses dans les quartiers, le vrai recrutement, les refus et le compteur social V1 sont réutilisés. Aucun grade, réussite, revenu ou informateur n'est attribué par le test.

## Vérification / limites

- 9 tests spécifiques et 65 tests de régression pertinents, zéro échec.
- 556 modules validés et bundle déterministe construit ; empreintes V1/V2/V3/V4 vérifiées.
- 7 carrières échantillonnées en pilotage V4 à J1, avec une répétition identique pour le forgeron ; deux essais marchand J12 attestent un recrutement réel sans logement.
- **La régression exhaustive de 2 633 tests n'a pas été finalisée** dans cette session ; certains lots ont été lancés mais pas achevés. Ces tests partiels ne sont pas comptés comme une réussite globale.
- **Pas de nouvelle matrice exhaustive 390 cellules ni de simulation de survie**. Six parcours gardent une couverture professionnelle incomplète (un partiel, cinq non automatisés), comme en V3.
- L'atelier d'artiste exige toujours un lieu d'activité pour fabriquer, ce qui ne constitue pas une condition d'embauche.
- La reconstruction du HTML utilise l'enveloppe Twine validée de v0.2.112 et le nouveau bundle JS ; **pas de compilation Tweego intégrale** (outil indisponible ici). Android/F5 natif non certifiés.
