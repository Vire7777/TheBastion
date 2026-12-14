# Crises de ville (v0.3.94)

Module : `javascript/54-city-crises/10-city-crises.js` (`setup.CityCrises`).
Textes : `54-city-crises/0x-city-crises-copy-{en,fr,es,hu}.js` (les 4 premières crises) et
`0x-city-crises-news-copy-{en,fr,es,hu}.js` (nouvelles, tempête de cendre, invasions, sabotages),
environ 345 clés par langue.
Tests : `tests/suites/city-crises.test.mjs`.

De temps en temps, tout le Bastion traverse une crise. Personne n'y échappe, le joueur non plus.
Une crise touche l'économie réelle, les réserves des habitants, tue quelques-uns des plus faibles,
et place le joueur devant deux choix difficiles. À la fin, le jeu nomme les morts et rappelle ce que
le joueur a choisi.

## Le cycle

- **Pas avant le jour 9** (13 en Facile, 7 en Impossible), puis **10 à 16 jours entre deux crises**.
- Une fois ce délai passé : **18 % de chances par jour** (ajusté par la difficulté). Sur 50 jours, on en vit
  en général 2 ou 3.
- **La veille,** une rumeur de rue et un entrefilet de la gazette l'annoncent. Le joueur a une journée
  pour se préparer.
- **Le premier jour,** une scène l'annonce, et la gazette en fait sa une.
- **Pendant la crise,** chaque jour :
  - les prix et la disponibilité du secteur touché sont au niveau « crise » (influence d'un jour,
    renouvelée tant que dure la crise) ;
  - environ 30 % des habitants perdent une unité d'eau ou de nourriture. Cela alimente les pétitions
    au Conseil qui existaient déjà ;
  - des habitants peuvent mourir, répartis sur la durée de la crise.
- **La gazette et la rue suivent la crise du début à la fin :** avertissement la veille, une au premier
  jour, un point tous les 2 jours (jours restants et morts recensés), un avis de décès par mort, et le
  bilan à la fin (importance 9 : il passe en tête de la gazette).
- **À la fin,** le bilan passe par la gazette et la rue. Une scène de bilan n'apparaît que si les choix
  du joueur ont des conséquences (le père du voisin, la famille clouée, l'enfant, l'homme envoyé aux
  Rondes, le charlatan). L'espoir du Bastion baisse de 3 au début, de 1 par mort, et de 2 de plus
  au-delà de 3 morts.
- **Une seule crise à la fois,** jamais deux fois la même d'affilée. Les créatures du bestiaire sont
  moins fréquentes (poids 3) que les crises du Bastion (poids 5). L'émeute est plus probable quand
  l'espoir est bas ou la nourriture en pénurie.
- **Après une tempête de cendre, une fois sur deux, la cendre reste en suspension** : le froid noir
  suit 2 à 4 jours plus tard.

## Les invasions ferment des lieux

Les invasions passent par les mêmes leviers que les sabotages (`setup.Sabotage`) : prix, quotas,
fermetures et avertissements dans les quartiers. Le module des crises s'y ajoute comme couche
d'extension (`aggregateMultiplier`, `aggregateModifier`, `closed`, `expeditionPenalty`,
`appendDistrictWarnings`). Un service dans un lieu fermé est refusé avec le message de la crise.

| Crise | Lieux fermés | Prix |
|---|---|---|
| Mange-Fer | forge, atelier de réparation | commandes ×1,5, services ×1,4, travaux du logement ×1,3 |
| Criquets aux ailes dentelées | aucun | repas ×1,5, rations d'insectes ×1,4, réquisitions ×1,3 |
| Rondes dans les presses | presses, ligne de coupe | soins ×1,3 |
| Frelons-fumée | aucun (infirmerie débordée) | soins ×1,4 |
| Vipères de suie | manufacture d'insectes | rations d'insectes ×1,5, repas ×1,2 |
| Tisseurs gris | entrepôts | réquisitions ×1,5, repas ×1,1 |
| Tempête de cendre | aucun | expéditions : malus de 12 |

## Les sabotages dans la gazette

Chaque sabotage actif (de la Racine patiente ou d'un autre) est suivi par la rue et la gazette :
au début (cible et lieu), le lendemain tant que les réparations durent, et à la remise en service.
Quand le sabotage vient de la Racine et a été découvert, les textes la nomment.
Textes : `crises.sabotage.*`.

## Qui peut mourir

Seulement des adultes, de préférence les plus âgés et ceux qui n'ont plus d'eau ou de nourriture.
Pendant une émeute, plutôt de jeunes adultes des bas quartiers.

Ne meurent jamais hors écran : les conseillers et les chefs au plus haut grade, les supérieurs du joueur,
son colocataire, son médecin, son propriétaire, et les gens qu'il connaît bien (familiarité 40 ou plus,
relation amoureuse).

Nombre de morts prévu par crise, multiplié par 0,5 en Facile, 1,4 en Difficile et 1,8 en Impossible :

| Crise | Durée | Secteurs touchés | Morts prévus (Moyen) |
|---|---|---|---|
| La citerne fêlée (eau) | 6 à 8 jours | eau +3, social +1 | 0 à 2 |
| La toux grise (épidémie) | 8 à 11 jours | médicaments +3, social +1, nourriture +1 | 1 à 4 |
| Le froid noir | 5 à 7 jours | nourriture +2, matériaux +2, outils +1 | 1 à 3 |
| Les jours de colère (émeute) | 3 à 4 jours | social +3, nourriture +2 | 0 à 2 |
| La tempête qui ne finit pas | 5 à 7 jours | eau, nourriture, matériaux, médicaments, social +1 | 1 à 3 |
| Les Mange-Fer | 3 à 5 jours | outils +3, matériaux +2 | 0 |
| Les criquets aux ailes dentelées | 4 à 6 jours | nourriture +3, social +1 | 1 à 3 |
| Des Rondes dans les presses | 3 à 5 jours | médicaments +2, drogues +2, matériaux +1 | 0 à 1 |
| Les Frelons-fumée | 4 à 6 jours | médicaments +3, social +1 | 1 à 2 |
| Des vipères de suie dans les fosses | 3 à 5 jours | nourriture +2, social +1 | 0 à 2 |
| Des Tisseurs gris dans les entrepôts | 3 à 5 jours | nourriture +1, matériaux +2, outils +1 | 0 |

## Ce que le joueur subit

- **Toux grise :** le temps passé dans la foule (infirmerie, place centrale, insectes, restaurant, bas
  quartiers) compte. Chaque nuit, le risque d'attraper la toux vaut 4 % + 2 % par heure passée dans la
  foule la veille (au plus 22 %). Le masque à filtre le réduit de 40 %, le masque à cartouches de 70 %.
  Maladie : « toux grise », gravité 20 à 34, 3 à 5 nuits.
- **Froid noir :** la cendre en suspension cache le soleil, et la température chute.
  - dehors, la faim monte plus vite ;
  - une nuit sans logement coûte 9 de santé et 10 de stress, avec 40 % de risque de « froid profond » ;
  - une nuit dans un logement sans chauffage coûte 4 de santé et 5 de stress, avec 15 % de risque ;
  - un seul poêle (chauffage niveau 1) ne suffit plus : 1 de santé, 2 de stress, 5 % de risque ;
  - un chauffage de niveau 2 protège complètement. Le bois volé aussi, pour deux nuits.
- **Tempête de cendre :** la météo reste à « tempête de cendre ». Chaque heure dehors donne soif et
  compte pour le « poumon de cendre » (2 % + 3 % par heure dehors la veille, au plus 26 %). Les masques
  protègent comme contre la toux ; les chiffons mouillés de l'Assemblée réduisent le risque de 25 %
  pendant 2 jours.
- **Criquets :** chaque nuit, 25 % de chances qu'ils mangent une ration du sac.
- **Frelons-fumée et vipères de suie :** comme les charges de l'émeute, une piqûre (bas quartiers,
  place, Assemblée) ou une morsure (insectes, bas quartiers) peut blesser le joueur, au plus une fois
  par jour.
- **Émeute :** sur la place, aux entrepôts, aux bas quartiers et au Conseil, entre 8 h et 20 h, la garde
  peut charger (2 % par heure, au plus une fois par jour) : une blessure et du stress.
- **Pénurie d'eau :** l'eau est chère et rare au marché. Les scènes permettent d'en obtenir autrement.

## Les choix

Chaque crise a deux scènes, une par jour au plus, dans certains quartiers et entre 7 h et 22 h.
Les choix agressifs ou malhonnêtes sont marqués comme dangereux.

**La citerne fêlée**
- *La file de la citerne* (place, bas quartiers) : attendre (1 h 30, 60 % d'avoir une flasque),
  céder sa place (réputation, espoir), forcer le passage (intimidation : 2 flasques, ou des coups),
  voler à la charrette (discrétion : 3 flasques, ou amende de 10 et des coups).
- *À la porte* (le soir, si le joueur a au moins 2 flasques) : un voisin à sec demande de l'eau pour son
  père. Donner, vendre 8 jetons, exiger « autre chose » (scène coupée, rancune durable), ou refuser.
  **Si le joueur refuse, le père peut mourir** (45 %), et le voisin le lui fera payer.

**La toux grise**
- *La porte clouée* : passer de l'eau par le volet (le joueur s'expose à la toux), tenir la planche
  (4 jetons ; **la famille meurt à 60 %**), revenir arracher les planches (la famille fuit, mais la toux
  tue une personne de plus ; risque d'attraper la toux ou d'être pris), passer.
- *Le remède* : un charlatan vend de l'eau sucrée 12 jetons. Acheter (35 % d'adoucir une toux déjà
  attrapée), le démasquer (jet social), ou **crier pour lui contre 18 à 30 jetons**. S'il y a des morts,
  les bas quartiers s'en souviendront.

**Le froid noir**
- *L'enfant de la ruelle* (à partir de 15 h) : l'emmener à la maison de l'Assemblée, lui laisser une
  ration (il survit à 55 %), le ramener chez soi, ou passer (il meurt à 75 %).
- *Les planches du mort* : des voisins dépècent la cabane d'un mort. Passer, prendre sa part (deux nuits
  au chaud), les arrêter (intimidation), ou les dénoncer à la garde (3 jetons, mauvaise réputation aux
  bas quartiers).

**Les jours de colère**
- *Le grenier forcé* : partir, sortir un blessé de la foule, piller (2 à 4 rations, ou arrestation à
  35 % moins la discrétion : amende, coups, réputation), ou tenir la ligne avec la garde (6 jetons, mal
  vu des bas quartiers).
- *Les noms* (à partir du 2ᵉ jour) : un sergent paie 12 jetons par nom. Refuser, donner le nom d'un vrai
  pillard (qui l'apprend une fois sur deux), ou **dénoncer un innocent qu'on n'aime pas** (jet de
  tromperie).

**La tempête qui ne finit pas**
- *Perdue dans la cendre* : raccompagner une femme perdue (45 min dans la cendre), lui indiquer le
  chemin, **la dépouiller** (4 à 9 jetons, ou des coups), ou passer.
- *Le prix d'une respiration* (place) : acheter un masque 15 jetons, aider l'Assemblée à distribuer des
  chiffons mouillés (1 h 30), voler un masque dans la caisse, ou passer.

**Les Mange-Fer** — *Les râteliers en quarantaine* (forge) : gratter les râteliers (3 h, 12 jetons, risque
de blessure), **voler du métal sain** (10 à 16 jetons, et la forge reste fermée un jour de plus), ou passer.

**Les criquets** — *L'essaim dans les réserves* : défendre les réserves (2 h, une ration), attraper des
criquets à griller (1 ou 2 rations), **se servir dans les réserves communes** (3 rations, ou amende et
coups), ou s'éloigner.

**Les Rondes** — *Descendre aux Rondes* (champignonnière) : descendre soi-même (jet : 14 jetons, ou une
brûlure et 4 jetons), **payer 3 jetons à un affamé pour qu'il descende à sa place** (11 jetons nets ;
il meurt 4 fois sur 10, et la scène de bilan le rappelle), ou laisser faire.

**Les Frelons-fumée** — *La maison aux nids* (bas quartiers) : enfumer et brûler la maison (2 h, 10
jetons, 40 % de piqûres), **la fouiller avant l'incendie** (6 à 14 jetons, ou couvert de piqûres), ou
s'éloigner.

**Les vipères de suie** — *Payé à la tête* (manufacture d'insectes) : chasser (jet : 3 jetons par tête,
ou une morsure), poser des pièges (1 h 30, 6 jetons), ou rester dehors.

**Les Tisseurs gris** — *Sous les toiles* (entrepôts) : brûler les toiles (2 h, 10 jetons), **voler les
sacs scellés la nuit** (2 rations et 5 jetons, ou amende et coups), ou laisser faire.

Les choix cruels sont comptés (`marks.cruel`), les gestes de solidarité aussi (`marks.kind`), pour de
futurs événements.

## Ce qui n'est pas fait

- Pas de couvre-feu pendant l'émeute.
- Les Mange-Fer ne rongent pas encore les objets en métal du joueur.
- Le chauffage acheté pendant le froid ne coûte pas plus cher que d'habitude.
- Les PNJ ne réagissent pas encore aux marques `cruel` et `kind` en dehors des relations individuelles.

## Mesures (robots, niveau Moyen, 19 métiers × 5 graines, 50 jours)

Série avec les 11 crises, les fermetures et les nouvelles :

- **92 parcours sur 95 sont en vie au jour 50** (91 avec les 4 premières crises seulement).
  Aucun des 3 morts n'est dû à une fermeture : l'inspecteur E et le presseur de mycélium C mouraient
  déjà avant, et le parrain B meurt de soif au jour 43, hors de toute crise.
- **1 à 3 crises par parcours**, le plus souvent 2. Répartition : émeute 35, eau 25, froid noir 23,
  toux grise 16, Rondes 14, criquets 12, tempête de cendre 11, Tisseurs gris 10, Mange-Fer 9,
  Frelons-fumée 9, vipères de suie 8.
- **209 habitants morts** pendant ces crises, soit un peu plus de 2 par parcours.
- **Les métiers touchés par une fermeture survivent** (forgeron 5/5, éleveur d'insectes 5/5,
  magasinier et manutentionnaire 5/5) : ils font des petits boulots en attendant la réouverture.
- **Les scènes des invasions sont rarement jouées** par les robots, parce qu'elles ont lieu dans les
  lieux fermés (forge, champignonnière, manufacture, entrepôts) où ils ne vont plus. La scène des
  vipères n'a jamais été vue. Les tests automatiques couvrent tous leurs choix.
