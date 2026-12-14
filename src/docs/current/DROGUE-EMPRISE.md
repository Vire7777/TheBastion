# Drogue : l'emprise (v0.3.94)

Module : `javascript/52-drugs/21-drug-predation.js` (`setup.DrugPredation`).
Textes : `22-drug-predation-copy-{en,fr,es,hu}.js` (51 clés).
Tests : `tests/suites/drug-predation.test.mjs`.

La dépendance existait déjà. Ce module ajoute ce que les autres en font, dans les deux sens.
Les scènes intimes ne sont jamais décrites : le texte coupe et ne garde que leur coût.

## Le joueur accro

Le joueur est « accro » à partir d'une dépendance de 35, ou pendant un sevrage.

- **Le dealer augmente ses prix.** La majoration se cumule :
  - de 0 à +55 % selon la dépendance ;
  - +20 % en sevrage ;
  - +15 % pour un dealer cupide, manipulateur ou cruel ;
  - +5 % par faveur déjà rendue (au plus +30 %).

  Au total, elle peut aller jusqu'à +110 %.
- **Le dealer propose une fiole contre une faveur**, une fois par jour :
  - porter un paquet : un jet de discrétion. En cas d'échec, la garde saisit le paquet, le joueur devient plus visible pour la garde, et il doit la perte au dealer ;
  - cacher sa marchandise chez soi pendant 3 à 5 jours. Une fouille peut tomber : il faut alors la rembourser, et la réputation baisse ;
  - tabasser un de ses débiteurs : un vrai combat ;
  - coucher avec lui. Le dealer le demande s'il est cupide ou cruel, ou dès que le joueur a déjà cédé deux fois.
- **Chaque faveur rendue apprend au dealer que le joueur dira oui.** Les demandes deviennent plus personnelles et les prix montent.

## Le joueur dealer

- **Le prix de gros** (−40 %) s'ouvre après 4 ventes, mais seulement pour un revendeur qui n'est pas lui-même accro. Sinon, la majoration ci-dessus s'applique.
- **Le carnet des clients.** Chaque vente et chaque client exploité y sont notés, avec l'argent qu'il doit et sa rancune.
- **Sur un client désespéré**, une fois par jour, le joueur peut :
  - tout lui prendre : jusqu'à 30 jetons ;
  - lui faire crédit : 18 jetons par fiole, avec une usure de +15 % tous les 3 jours ;
  - le faire voler à son travail : 8 à 16 jetons, et une chance sur cinq qu'il se fasse prendre ;
  - exiger son corps ;
  - **s'il est le supérieur du joueur**, lui faire appuyer sa promotion : +10 de standing.
- **Récupérer une dette** : à l'amiable, ou par la menace. Une menace qui réussit lui fait trouver au moins 60 % de la dette, même sans argent.
- **Couper** une fiole donne deux fioles diluées et contaminées. Un client qui en boit une peut s'effondrer (9 % avant le réglage de difficulté), et la rue sait d'où elle venait.

## Ce qui revient

- **La rancune** monte avec chaque exploitation. Une exigence sexuelle fait +30, le reste de +4 à +12.
- **Au-delà de 40 de rancune**, chaque jour, le client peut dénoncer le joueur à la garde ou lui tendre une embuscade dans une ruelle (un jet de combat).
- **Un nom de prédateur** finit par circuler : la réputation dans le Bastion baisse chaque semaine une fois la cruauté au-delà de 10.
- **Être visible pour la garde** rend aussi les achats plus risqués (saisies).

## Les règlements de comptes

Module : `23-drug-reckoning.js` (`setup.DrugReckoning`), textes `24-drug-reckoning-copy-*.js`.
Ces visites passent par un événement contextuel forcé : il s'ouvre dès que le joueur est libre, jamais au milieu d'une autre scène. Il y a au plus une visite à la fois, et 3 jours au moins entre deux.

- **Un proche** (conjoint, famille ou foyer) vient le lendemain d'un effondrement, ou parfois quand un client a été saigné (3 exploitations et une rancune de 30). Le joueur peut :
  - s'excuser et payer 10 jetons de soins ;
  - promettre de ne plus lui vendre pendant 14 jours. Rompre la promesse vaut une dénonciation ;
  - nier (un jet de tromperie) ;
  - menacer (un jet d'intimidation) ;
  - se battre.
- **Le chantage** arrive une fois la cruauté au-delà de 4. Il commence à 12 jetons, et chaque paiement ajoute 8 jetons à la demande suivante. Un maître chanteur payé revient 2 fois sur 3. Si le joueur refuse, il dénonce 3 fois sur 5.
- **Une dénonciation** amène la garde : le joueur est plus surveillé, 2 fioles sont saisies, il paie 10 jetons d'amende, et sa réputation baisse.

## Les fausses fioles

- **Le risque :** 5 % de base. On y ajoute 8 pour un dealer sans scrupules, 6 si le joueur est accro et 4 si la confiance avec le réseau est faible. On retire 2 par niveau d'estimation et de pharmacologie.
- **Ce que c'est vraiment :** une fiole diluée et frelatée.
- **Dans l'inventaire,** elle s'affiche avec la qualité annoncée pendant 2 heures. Ensuite, une note apparaît : vendue comme pure, elle a pourtant l'air frelatée.
- **On peut alors aller se plaindre au dealer,** poliment ou par la menace : il rembourse, refuse, ou se moque.

## Mesures

Sur 50 jours, un dealer subit 2 à 5 règlements de comptes (Moyen et Difficile). Avant la baisse de leur chance de base, les arnaques touchaient environ 15 % des achats.


La simulation tourne sur 50 jours avec le vrai moteur, sans faim ni soif : elle mesure le commerce de la drogue, pas la survie. Le joueur reçoit un salaire de 12 jetons par jour.

| Dealer | Bénéfice net de la drogue | Dénonciations | Embuscades perdues |
|---|---|---|---|
| Facile | +146 à +265 | 1 à 3 | 0 à 3 |
| Moyen | +58 à +310 | 1 à 5 | 1 à 3 |
| Difficile | +21 à +231 | 3 à 7 | 1 à 2 |
| Impossible | −196 à +9 | 4 à 7 | 3 à 6 |

L'accro en Moyen, avec une dépendance fixée à 60 :

| Choix | Dépensé en 50 jours | Prix d'une fiole | Coûts |
|---|---|---|---|
| Refuser toutes les faveurs | 474 à 613 jetons | 8 → 23, 27 → 42 | aucun |
| Accepter toutes les faveurs | 101 à 214 jetons | jusqu'à 55 | 5 à 12 faveurs sexuelles, plus de visibilité auprès de la garde, réputation de −7 à −28 |
