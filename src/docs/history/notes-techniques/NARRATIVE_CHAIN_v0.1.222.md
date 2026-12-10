# SOUPIR: The Bastion — tranche narrative jouable v0.1.222

Base source intégrale: v0.1.221. Version livrée: **v0.1.222**.
Format des sauvegardes: **v3**, inchangé. Aucun nouvel asset nécessaire.

## Chaîne jouable

1. L'incident préexistant `Workshops.resolveIncident('injuredWorker', ...)` nomme un ouvrier adulte et émet la biographie `injuredAtWork`.
2. Un des jours suivants, un hook quotidien limité `NPCThreads.advanceDay()` peut provoquer une dette envers un **habitant réel** des Bas Quartiers. La dette porte un fait `inDebtTo`, un créancier identifié et une trace persistante, mais n'est pas connue automatiquement du joueur.
3. Si le joueur a connaissance de l'accident, il peut interroger l'ouvrier. Le prêt devient alors une information observée, puis trois décisions sont proposées : aide sans condition (10 jetons au maximum), rachat intéressé de la totalité du prêt, ou refus. Un choix ne s'applique qu'une fois par prêt. Un rachat intéressé alimente le mécanisme de faveurs existant `NPCMemory.favorsFromNpc` ; la gratitude et le refus restent consignés sans inventer une dette de faveur « gratuite ».
4. Lorsqu'un inspecteur du Conseil de grade 2+ reçoit la prochaine liste hebdomadaire, un dossier `workshopDebt` devient disponible si un ouvrier réel remplit les conditions biographiques. La sélection par tags `requireHistory` désigne l'ancien blessé. La règle générique `creditorOf` rattache son vrai prêteur, même après remboursement.
5. Le joueur convoque les témoins au Conseil, recueille les indices et peut déposer quatre conclusions. Le témoignage de l'ouvrier sur les pressions reflète l'aide, l'exploitation, le refus ou l'absence d'intervention. Le texte prononcé est enregistré au moment de l'interrogatoire (`witnessAnswers`) et ne peut pas changer rétrospectivement. Une accusation peut sanctionner réellement l'ouvrier ou le contremaître pendant sept jours, tout en laissant une trace définitive dans le carnet des personnes.

## Contraintes et canon

- Casting réservé aux adultes vivants. Aucun rôle d'enfant dans la dette, les faveurs, les accusations ou l'enquête.
- Seules les informations effectivement apprises sont consultables dans le carnet et le journal du joueur.
- Un second accident chez le même ouvrier ouvre un nouveau cycle sans hériter du jugement moral d'une dette précédente.
- Texte et labels en français, anglais, espagnol et hongrois.
- Sources d'atmosphère : **SOUPIR I**, scènes de rationnement, vulnérabilité, peur collective, Bourdon et ateliers ; dispositif d'enquête et personnages de cette tranche = **création ludique**, non événement canonique des romans.
- Mange-Douce = prédateur en forme de blob, jamais une drogue ; Verriers = hybride végétal/animal/fongique ; Ignifères = petits lézards ; inchangés.

## Validation reproductible

```bash
node src/build/validate-javascript.mjs
TEST_FILTER='v221|v222' node src/tests/run-tests.mjs
TEST_FILTER='(council|investigat|npc life|v222|event ledger|conversation|ledger|debt)' node src/tests/run-tests.mjs
node src/build/build-story.mjs --tweego /chemin/tweego --storyformats /chemin/storyformats --output build/SoupirTheBastion.html
```

Pour vérifier en jeu, déclencher l'incident « Un ouvrier se blesse » aux Ateliers, revenir discuter avec cet habitant les jours suivants après la création du prêt, choisir une intervention, puis ouvrir un dossier du Conseil de grade 2+. Les tests automatisés utilisent la même biographie et les mêmes API que les scènes jouées ; ils testent en outre un rechargement des données au jour 30, le casting réel, l'interrogatoire et le verdict.

## Limites de cette tranche

- Un accident du travail doit réellement avoir eu lieu ; pas de personnage fictif ajouté pour déclencher le dossier.
- L'accès au dossier exige le métier d'inspecteur du Conseil de **grade 2 ou plus**, et la liste se renouvelle une fois par semaine. Une première partie centrée sur un autre métier peut ne pas rencontrer cette chaîne immédiatement.
- Les vieux incidents survenus avant le déploiement de la mémoire v221 ne sont pas rétroactivement recréés.
- QA Android sur appareil et rechargement F5 persistant sur Windows à renouveler ; le smoke Chromium isolé dépend d'une simulation de stockage dans cet environnement.
