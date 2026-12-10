# v0.2.138 — Explication des fouilles bloquées

- **Aucun quota de fouilles** n'a été réintroduit : les quatre fouilles de 15 minutes restent illimitées (entrepôts, forge, presses, cour des expéditions).
- Les entrepôts et les deux ateliers ouvrent à 06:00 et ferment à 22:00 : une fouille ne peut plus commencer après 21:45. À 20:30, six recherches successives occupent les 90 dernières minutes disponibles ; il ne s'agit pas d'une limite de six tentatives.
- L'inventaire a une capacité de base de 10 emplacements (avec bonus d'équipement possibles). Une fois plein, la fouille est également suspendue, même si elle est illimitée en nombre.
- Les quatre boutons affichent désormais **la raison exacte de leur désactivation**, lisible sur mobile (heures d'ouverture ou inventaire plein), en FR/EN/ES/HU. Une indication précise que les fouilles sont sans quota quotidien.
- Aucun changement de chance, objets, durée, économie, sauvegarde ou heures d'ouverture.
- Nouveau test de non-régression spécifique aux six fouilles et aux motifs de blocage.
