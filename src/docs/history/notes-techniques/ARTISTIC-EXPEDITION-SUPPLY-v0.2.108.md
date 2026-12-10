# Contrat technique et narratif — approvisionnement artistique v0.2.108

## Origine et chronologie

L'approvisionnement est un effet du **rapport de retour** (`ExpeditionYard.pushReport`) d'une expédition déjà programmée et terminée. Seuls `salvageSweep` et le nouveau manifeste `scoutRecon` donnent des objets ; le rapport doit annoncer `success` ou `exceptional`. Les convois des Brûleurs n'alimentent jamais le marché des curiosités. Le retour déclenche `Art108.onReport`, avec un identifiant de rapport et le reçu `art108Delivered` qui préviennent le double crédit, y compris après consultation répétée.

Chaque retour donne 4–6 rebuts d'atelier (`Art107.yardStock`) et 1–3 reliques (`ExpeditionYard.relicMarket.stock`). Aucun stock n'apparaît simplement parce que le calendrier avance ou que le joueur ouvre un comptoir. La cour peut donc être temporairement à court de ressources.

## Valeur cachée

Chaque nouvelle unité reçoit un numéro de série persistant et une marque artistique, attribuée par une permutation déterministe du rang d'arrivée : `((serial * 37 + 17) % 100) < 12`. Ceci produit **12 marques pour 100 unités consécutives**, sans assurer une pièce notable à chaque expédition. Il n'y a pas de relance du tirage à l'inspection ni de déplacement rétroactif des marques.

Le trait `artisticMind` ouvre un commentaire d'observation à l'achat pour les pièces marquées. Si le joueur les achète, elles deviennent une fiche d'œuvre *foundRelic* distincte de l'inventaire ordinaire et revendable via le revendeur artistique existant. Pour un joueur sans ce trait, la même curiosité demeure un objet normal : le stock du marchand et le prix initial ne changent pas.

## Conservation des stocks et de la monnaie

- `relicMarket.stock[id].lots` garde prix d'achat, provenance, marque et numéro de série de chaque pièce proposée.
- `artistCareer107.yardStock` représente les matériaux d'atelier disponibles. Les unités artistiques de rebut sont marquées dans `yardSpecials`.
- Une fois les plafonds de présentation atteints, des unités vont dans `backroom` / `yardBackroom` ; il n'y a ni création d'un nouveau lot ni vente fictive d'un lot ancien.
- Acheter consomme une unité du comptoir et des jetons de la bourse réelle du joueur ; la trouvaille appartient au joueur et ne peut être achetée à nouveau.
- Le revendeur n'achète qu'avec sa bourse réelle. Le statut de l'objet et les récits ultérieurs suivent la machine à états de la carrière v0.2.107.

## Équilibre et visibilité

La carrière ne devient pas une route de richesse garantie. Le trait ouvre une opportunité de reconnaissance, pas un bonus fixe à tous les objets. Le joueur peut continuer les fouilles ordinaires, l'assemblage, le rachat ou le dépôt-vente avec le même revendeur, puis la vente sur l'étal existant.

La disponibilité effective des objets doit être signalée dans l'interface et les rapports de retour. Les commentaires des acheteurs n'interviennent qu'après un achat réellement enregistré. Il reste à mesurer la fréquence des expéditions, les profits de l'artisan sur 100–365 jours, la solvabilité des clients et les limites de rétention.

## Parcours de contrôle

12 nouveaux tests Node dans `tests/suites/expedition-art-108.test.mjs` : retours éligibles, sorties exclues, rapports idempotents, absence de réassort automatique, exactement 12 % de marques sur 100 unités, persistance du marquage, achat exceptionnel/ordinaire, transfert réel de bourse et sauvegarde. Le focus Chromium `hotfix108` contrôle une expédition, l'arrivée des objets, l'indice artistique et l'achat depuis l'interface réelle.
