# Équilibrage et finitions — v0.2.085

Base **v0.2.084**. Aucune modification des probabilités, paiements ni coûts des jeux du casino. Toutes les observations sont issues du moteur réel, mais les simulations utilisent un automate de décisions ; elles ne démontrent pas le comportement des joueurs humains.

## Méthode

- **36 parties de 30 jours**, six profils × trois difficultés (Facile / Moyen / Difficile) × deux graines ; personnages, métiers, services, revenus, achats, consommation, repos et promotions via le moteur existant ; NPC autonomie non exhaustive, car audit de carrière concentré sur économie et survie.
- Le profil contrôle « prédicateur au marché » est volontairement peu adapté et exclut le développement intelligent.
- Calcul exhaustif des résultats de **448 configurations casino** (4 difficultés × 7 compétences × 2 états de fatigue × 2 jeux × 4 mises) et **10 000 tirages par configuration** pour comparaison statistique avec l’espérance exacte.
- La v0.2.085 introduit un affichage facultatif des probabilités/espérances du casino par jeu, à la mise **de référence de 5 jetons**, calculées en temps réel. Les risques varient avec la fatigue, la compétence, la difficulté et la mise ; les arrondis sont inclus.
- Le banc de test a été corrigé sans toucher aux gains des carrières : quand des rations d’employeur occupent tout l’inventaire, il peut légalement en manger une pour faire place à l’eau ; il achète de l’eau avant la nourriture. Cela reproduit une action possible du joueur, avec le coût de soif et le risque associé.

## Survie : matrice initiale de 36 parties

| Profil | Facile | Moyen | Difficile | Observation |
|---|---:|---:|---:|---|
| Manoeuvre du marché | 2/2 | 2/2 | 2/2 | Revenus faibles et assez réguliers |
| Forgeron | 2/2 | 2/2 | 2/2 | Ressources financières relativement abondantes |
| Éleveur d’insectes | 2/2 | 2/2 | 2/2 | Bonne viabilité ; avantages en nature |
| Soignant de l’infirmerie | 2/2 | 2/2 | 2/2 | Bonne viabilité ; rémunération intermédiaire |
| Garde | 0/2 | 2/2 | 2/2 | Échec surprenant en Facile, suivi d’un diagnostic ciblé |
| Contrôle : prédicateur au marché | 2/2 | 1/2 | 1/2 | Métier mal apparié : risques de pénurie et expulsion |

Bilan initial : **32/36 survivants**, **3 décès et 1 expulsion(s)**. La difficulté Facile ne garantit pas automatiquement l’absence de décès, car les trajectoires de ressources et les décisions de l’automate influencent le risque.

### Contre-enquête : garde novice et inventaire saturé

Le premier protocole donnait **0/2 gardes survivants en Facile** (puis 0/3 sur des graines de contrôle supplémentaires). Les traces de jours 27–30 montrent : rations 10–11, aucune eau, inventaire à sa capacité de 10, prix de l’eau à 1 jeton et solde disponible (jusqu’à 61 jetons), marché ouvert, mais achat impossible à cause du poids. Ces morts sont en partie le fruit d’une **politique du simulateur inadaptée**, et non une preuve d’une économie trop chère.

Après correction de cette politique, mêmes graines, toujours 30 jours :

| Difficulté | Avant (sur 2) | Après (sur 2) | Rations excédentaires consommées (sur 2 parties) |
|---|---:|---:|---:|
| Easy | 0/2 | 1/2 | 11 |
| Medium | 2/2 | 2/2 | 0 |
| Hard | 2/2 | 2/2 | 0 |

**Limite majeure :** même après correction, un des deux gardes en Facile termine mort au jour 30. Il faut examiner le cumul des effondrements, la disponibilité de l’eau après une longue garde et les décisions de consommation avant d’attribuer ce cas à l’équilibrage du jeu. Le simulateur n'a pas été présenté comme une IA optimale et n’a pas été corrigé artificiellement en lui octroyant des ressources.

## Casino : calculs exacts, aucune modification des gains

| Jeu | Paramètre | Valeur observée |
|---|---|---|
| Os de cendre | Avantage de la maison | 12.0 % sur toutes les situations |
| Cartes du registre | Avantage de la maison | De 2.8 % à 47.8 % ; moyenne 22.13 % |
| Tous | Joueur en espérance de gain | Aucune des 448 configurations | 

La mise minimale relative souffre des arrondis des paiements. Pour les **Cartes du registre**, l’avantage moyen calculé selon la mise vaut :

| Mise | Avantage moyen de la maison |
|---|---:|
| 5 jetons | 26.24 % |
| 10 jetons | 22.13 % |
| 20 jetons | 20.08 % |
| 40 jetons | 20.08 % |

L’affichage des probabilités est dépliable, fermé par défaut, compatible avec les quatre langues et avec un lecteur au clavier (élément HTML `<details>`). Il donne les probabilités de **gros gain, gain, remboursement et perte**, ainsi que la perte moyenne théorique d’une mise de 5 jetons. Il signale explicitement que la valeur est une moyenne, non une prédiction sur la prochaine partie.

**Recommandation :** ne pas diminuer arbitrairement l’avantage de la maison sans étude de l’économie globale (revenus, revenus en nature, risque de ruine et casino comme loisir). Envisager plus tard un plafonnement de l’écart de rendement entre mises faibles et fortes si les retours des joueurs le confirment.

## Finitions et documentation

- Résultats de fosse : correction des unités au singulier/pluriel (« 1 token », « 1 jeton », « 1 ficha », « 1 zseton ») ; suppression des articles indéfinis devant les noms d’espèces, dont l’anglais « a iron hornet ». Formats des résultats indépendants de la langue de sauvegarde.
- Alignement des 4 traductions pour les probabilités du casino et les libellés de fosse.
- Correction du smoke test général : facture médicale fondée sur le tarif réel du sauvetage, plus sur 35 jetons historiques.
- Actualisation du test de performance PNJ à **180 habitants** (les mesures anciennes à 130 restent historiques).
- Explication des dérogations JavaScript : **28 collisions délibérées documentées**, pas « zéro override ».
- Protocole STANDARD V1 inchangé : aucun fichier de sa référence n’a été modifié.

## Restrictions

L’analyse ne couvre pas un vrai Android/WebView, ni les sauvegardes F5 persistantes HTTP sur cet environnement. Les simulations représentent un style d’automate de survie, pas la répartition de comportements des joueurs. Une mortalité sur deux graines ne donne pas une estimation statistique robuste. La présentation des probabilités n’est pas une invitation à jouer : les mathématiques démontrent une espérance négative.
