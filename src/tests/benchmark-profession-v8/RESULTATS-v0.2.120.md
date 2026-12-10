# SOUPIR: The Bastion — benchmark professionnel V8, cinq mondes

**130/130 simulations J100 demandées**, un seul profil professionnel légal par métier ; 0 dossier(s) absent(s) ou corrompu(s).
La version testée est **v0.2.120**, sans modification des règles de salaire, de promotion ou de métier par rapport à v0.2.119.

## Lire correctement ce test

- Les jalons J10/J30/J60/J100 sont relevés par le temps réel du jeu. Un personnage mort/expulsé avant un jalon n’a **pas de solde à ce jalon** (il n’est pas remplacé par zéro).
- L’automate règle nourriture/eau/loyer, utilise les soins accessibles et entraîne les compétences par travail, lecture et livres. Les petits travaux d’appoint ne sont accessibles aux indépendants/factions que lorsqu’ils manquent de jetons, et leur revenu est tracé séparément.
- Le modèle n’est pas une preuve d’équilibre général : il décrit la **stratégie du bot V8**. Le nombre de survivants peut être faible en raison des risques et de l’efficacité imparfaite de cette politique.
- Temps chronologique monotone, hooks de survie, économie, expéditions, pègre et Conseil inclus. La plupart des hooks narratifs sont désactivés pour le test économique : les résultats ne sont donc pas un benchmark narratif complet.
- Les déplacements entre quartiers sont encore parfois instantanés dans les anciens robots. L’accès à la politique électorale et aux branches avancées de la pègre n’est pas complet : **ne pas les classer comme métiers non viables**.
- Un métier salarié qui ne parvient pas à obtenir son contrat ou à terminer au moins un service est marqué « non évalué », même si le personnage est mort ou expulsé avant J30.

## Survie par échéance

| Jalon | Tous les parcours /130 | Salariés /75 | Non salariés /55 |
|---|---:|---:|---:|
| J10 | 85/130 | 48/75 | 37/55 |
| J30 | 12/130 | 12/75 | 0/55 |
| J60 | 3/130 | 3/75 | 0/55 |
| J100 | 0/130 | 0/75 | 0/55 |

## Matrice des 26 carrières (survivants parmi cinq mondes)

| Carrière | J10 | J30 | J60 | J100 | Jour final moyen | Grade max observé | Qualité de couverture |
|---|---:|---:|---:|---:|---:|---:|---|
| Employé du marché | 3/5 | 0/5 | 0/5 | 0/5 | 11.8 | 0 | actions observées |
| Coursier | 0/5 | 0/5 | 0/5 | 0/5 | 8.2 | — | partielle / entrée métier non garantie |
| Forgeron | 5/5 | 0/5 | 0/5 | 0/5 | 16.8 | 2 | actions observées |
| Réparateur | 4/5 | 2/5 | 0/5 | 0/5 | 21.4 | 4 | actions observées |
| Éleveur d’insectes | 4/5 | 2/5 | 0/5 | 0/5 | 25.6 | 2 | partielle / entrée métier non garantie |
| Presse de mycélium | 4/5 | 0/5 | 0/5 | 0/5 | 13.6 | 2 | actions observées |
| Coupe de Rondes | 4/5 | 0/5 | 0/5 | 0/5 | 14.2 | 0 | actions observées |
| Cuisinier | 4/5 | 2/5 | 0/5 | 0/5 | 30 | 2 | actions observées |
| Réserve du restaurant | 2/5 | 0/5 | 0/5 | 0/5 | 11.2 | 0 | partielle / entrée métier non garantie |
| Manutentionnaire | 4/5 | 0/5 | 0/5 | 0/5 | 12.8 | 0 | partielle / entrée métier non garantie |
| Magasinier | 3/5 | 1/5 | 0/5 | 0/5 | 19 | 1 | actions observées |
| Infirmier | 2/5 | 0/5 | 0/5 | 0/5 | 12.2 | 1 | partielle / entrée métier non garantie |
| Pharmacien | 1/5 | 0/5 | 0/5 | 0/5 | 12 | 1 | partielle / entrée métier non garantie |
| Garde | 5/5 | 5/5 | 3/5 | 0/5 | 61.4 | 2 | actions observées |
| Inspecteur du Conseil | 3/5 | 0/5 | 0/5 | 0/5 | 15.6 | 2 | partielle / entrée métier non garantie |
| Artiste | 1/5 | 0/5 | 0/5 | 0/5 | 9.8 | — | partielle / entrée métier non garantie |
| Marchand indépendant | 1/5 | 0/5 | 0/5 | 0/5 | 8.8 | — | partielle / entrée métier non garantie |
| Expéditionnaire | 0/5 | 0/5 | 0/5 | 0/5 | 6.6 | — | actions observées |
| Pègre : livraison | 5/5 | 0/5 | 0/5 | 0/5 | 13.2 | — | partielle / entrée métier non garantie |
| Pègre : recouvrement | 5/5 | 0/5 | 0/5 | 0/5 | 13 | — | partielle / entrée métier non garantie |
| Pègre : protection | 5/5 | 0/5 | 0/5 | 0/5 | 13.4 | — | partielle / entrée métier non garantie |
| Pègre : collecte spécialisée | 5/5 | 0/5 | 0/5 | 0/5 | 13 | — | partielle / entrée métier non garantie |
| Pègre : eau de mycélium | 5/5 | 0/5 | 0/5 | 0/5 | 13.4 | — | partielle / entrée métier non garantie |
| Conseiller | 0/5 | 0/5 | 0/5 | 0/5 | 9 | — | partielle / entrée métier non garantie |
| Pègre : gestion des jeux | 5/5 | 0/5 | 0/5 | 0/5 | 13.4 | — | partielle / entrée métier non garantie |
| Pègre : fosse à insectes | 5/5 | 0/5 | 0/5 | 0/5 | 13.4 | — | partielle / entrée métier non garantie |

## Causes d’arrêt

- Décès : **71** ; expulsions médicales : **59** ; autres / encore en vie : **0**.
- Dossiers avec exception du moteur de test : **0**. Retours arrière de l'horloge : **0** ; tentatives anciennes empêchées : **277**.
- Les pertes précoces se lisent avec les champs `finalState` : jetons, provisions, dettes médicales, blessures, fatigue, réputation et loyer. Une mort avec des jetons ne signifie pas une faillite.

## Couverture du pilotage professionnel

Répartition des parcours par qualité d’exécution : **{'observed': 65, 'no-effective-employed-work': 15, 'limited-art-no-joint-works-or-relic-expedition-route': 5, 'prerequisite-only-no-stall-business': 5, 'partial-adapter-not-career-valid': 40}**. Les cas sans service effectif ne doivent pas être assimilés à une carrière évaluée.

## Couverture des voies indépendantes et des factions

Ces données ne valent pas une classification économique complète pour les parcours marqués « couverture partielle ». Il faut terminer les interactions des élections et de la pègre spécialisée, puis vérifier que les marchandises de l’étal et les expéditions peuvent être pilotées sur 100 jours.

## Classement prudent et prochaines actions

On peut comparer les promotions des salariés **uniquement lorsqu’ils restent vivants assez longtemps**. Les autres métiers ne doivent pas être sanctionnés pour une action non automatisée. Avant de modifier les salaires, identifier les causes dominantes de mortalité et vérifier plusieurs stratégies de logement, de repos et d’activité complémentaire.

## Reproductibilité

`node src/tests/benchmark-profession-v8/run-matrix.sh <dossier>` lance les 26×5 parcours. En sortie, JSON individuel, jalons CSV, synthèse et contrôles sont disponibles dans les fichiers QA.


## Conclusions par metier, sur les seuls parcours vraiment joues

1. **Garde** : cinq mondes sur cinq atteignent J30, trois J60 ; c'est le parcours le plus endurant dans ce protocole. Cependant, aucun n'atteint J100. Le garde du monde B meurt a J89 alors qu'il dispose encore de 138 jetons et a une fatigue de 97/100 : c'est une alerte sur le **repos**, non une faillite financiere.
2. **Reparateur** : deux mondes sur cinq atteignent J30 et l'un des personnages obtient le grade 4. Le verrouillage de promotion signale par les anciens essais n'est donc pas systematique. Sa survie reste tres variable.
3. **Cuisinier et eleveur d'insectes** : chacun atteint J30 dans deux mondes sur cinq et obtient au moins une promotion dans certains mondes. Aucune de ces trajectoires n'atteint J60.
4. **Forgeron** : cinq sur cinq atteignent J10 ; il peut atteindre le grade 2, mais aucun des cinq n'atteint J30. Un metier qui peut promouvoir et gagner des jetons ne permet pas necessairement a notre bot de traverser les risques de survie.
5. **Presse de mycelium** : deux promotions sur les cinq mondes, ce qui refute un blocage absolu. **Coupe de Rondes** : aucune promotion observee dans ces cinq essais ; ses resultats restent a verifier avec un bot qui gere mieux repos et relations hierarchiques.
6. **Coursier** : le bot n'obtient pas de contrat ni de service effectif dans les cinq mondes. C'est avant tout un **defaut de parcours de recrutement** du simulateur ; aucun jugement economique sur les services d'un coursier ne peut etre porte.
7. **Artiste** : le bot sait trouver l'atelier et vendre certaines oeuvres. Il ne joue pas encore toute la chaine de travail (expeditions rapportant des curiosites, revente de reliques, creations communes, diversification avancee). Il ne faut donc pas deduire des mauvaises statistiques a J30 que les prix v0.2.118 sont trop bas.
8. **Inspecteur du Conseil** : les enquêtes et rapports sont reellement realises quand le recrutement reussit ; cela ne simule pas la carriere d'un **conseiller elu**, qui reste distincte. La voie electorale et les branches mafieuses avancees ne sont pas couvertes a un niveau suffisant.

## Le principal avertissement methodologique

- **71 deces et 59 expulsions liees a la dette medicale** sont observes sur les 130 essais. Ils ne sont pas equivalents a 130 faillites professionnelles. Les etats finaux montrent dans certains cas une mortalite avec des reserves de jetons encore importantes.
- Chaque personnage commence avec **24 jetons, 2 rations et 2 gourdes**, et occupe un logement partage a **12 jetons par semaine**. La politique V8 essaie huit heures de sommeil par nuit, mais peut enchainer de longues series de travail : elle n'optimise pas encore les jours de recuperation, l'equipement protecteur, le confort de la literie ni les priorites budgetaires.
- Les actes des anciens robots font encore des **tentatives de retour dans le passe**, toutes bloquees par l'horloge V8. L'horloge ne recule plus, mais certaines convocations et interactions peuvent etre manquees a cause de cette incompatibilite. Les trajets instantanes sont une autre limitation.
- **Aucune exception JS** dans les 130 essais ne signifie pas que les actions du bot sont intelligentes ou qu'elles reproduisent integralement une partie Chromium.
- Les chiffres permettent de prioriser les diagnostics, mais ne justifient **aucune baisse immediate des exigences de promotion ni aucune hausse globale de salaires**. La priorite est de tester un agent qui prend de vrais jours de repos, se soigne en prevention et optimise la tresorerie avant d'en tirer un verdict sur les metiers.

## Validations techniques

- 26 carrières x 5 mondes = 130 résultats JSON uniques ; 520 lignes de jalons, événements irréversibles conservés.
- 130/130 exécutions sans exception JS, sans retour effectif de l'horloge.
- Compilation Tweego 2.1.1 de v0.2.120 et validation syntaxique du bundle de 558 modules ; aucun changement dans les règles de gameplay par rapport à v0.2.119.
- Cette suite économique n'est pas une certification Chromium ni la suite de regression integrale.
