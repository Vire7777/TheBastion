# SOUPIR: The Bastion — v0.2.125 (11 novembre 2026)

## Inspections de l’infirmerie

- Les six inspections descriptives de l’infirmerie (accueil, rideaux, brûlures, isolement, réserves médicales, récupération) ne peuvent être réalisées qu’une fois par partie. Les boutons disparaissent une fois l’inspection achevée.
- Le moteur refuse une inspection déjà effectuée, y compris lors d’un appel direct ou depuis une ancienne interface. Une inspection interrompue ne marque pas le secteur comme terminé.
- Réutilisation du champ `infirmaryDistrict.inspectedSectors` déjà présent dans les sauvegardes des versions précédentes. Les inspections déjà accomplies sont reconnues au chargement.
- Le bouton **Demander des soins ou un examen**, les soins récurrents, les emplois, les missions médicales et les incidents dynamiques restent inchangés.
- Aucun changement des salaires, soins, soins urgents, chances de réussite ou limites de temps. Journal bêta toujours activé par défaut.

Validation : tests ciblés et compilation Tweego documentés dans le rapport v0.2.125.
