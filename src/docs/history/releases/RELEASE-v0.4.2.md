# v0.4.2 — Achats aux étals

- L'étal reste ouvert après un achat, un achat à crédit ou une vente. Le résultat s'affiche en haut de l'étal au lieu de le remplacer. Vaut pour la nourriture, les objets divers, les matériaux et les fournitures d'art, ainsi que le comptoir de matériaux des ateliers.
- Si l'étal ferme pendant l'achat (fin de journée), sa fenêtre se ferme et le résultat s'affiche à part.
- Choix de la quantité (− / +) quand on peut acheter au moins deux unités, dans la limite du stock, des jetons et de la place dans le sac. Un achat groupé prend 15 minutes, comme un achat simple.
- Tests : `tests/suites/market-assortment.test.mjs`.
