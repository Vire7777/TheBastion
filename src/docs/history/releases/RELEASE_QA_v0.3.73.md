# SOUPIR: The Bastion — v0.3.73 CANDIDAT

Base : archive complète v0.3.72. Correction de présentation des cartes Missions, sans changement des règles ni du format de sauvegarde.

## Modification

- Cartes de largeur et de hauteur identiques à chaque résolution, y compris entre rangées et entre Active, Completed et Failed. Hauteur de 16 rem sur ordinateur/tablette, 19 rem sur petit écran.
- Les textes (titre, description, progression) défilent à l'intérieur de la carte lorsque nécessaire ; le lieu et les dates restent ancrés en bas. Un contenu exceptionnellement long dans le bloc de métadonnées peut également défiler. Les deux zones sont accessibles au clavier.
- Le défilement général des missions et la géométrie stable du journal v0.3.72 sont conservés.

## Validation

- Compilation Tweego réussie : 576 modules, aucune erreur de syntaxe ni problème de routage. SHA-256 du HTML : 1807052d27c84f74deee8cc0a456a8fe4e6c8cc18aa15f267701fa9caebdc9cf.
- Tests Node ciblés : 19/19 (chronique, missions, indices et commits modaux).
- Chromium : 29 tâches (11 actives, 9 terminées, 9 échouées) et quatre langues. Contrôle de dimensions sur les trois états et plusieurs rangées, ancrage des métadonnées et défilement de textes volontairement allongés. Aucune perte de données, aucune modification du temps ou du registre pendant les changements d'onglet. Contrôles supplémentaires de People, des notes historiques, de la stabilité des onglets et du prologue réussis. Aucune exception JavaScript enregistrée.
- Dimensions mesurées des cartes (largeur x hauteur, CSS px) : 593 x 256 à 1440 ; 573 x 256 à 1280 ; 317 x 256 à 768 ; 301,625 x 304 à 390. Écart maximal autorisé entre cartes : 0,1 px. Aucun débordement horizontal significatif.
- Les captures utilisent des données contrôlées, notamment des textes courts et longs pour tester les cartes.

## Limites

Stockage du navigateur émulé. La suite intégrale (2921 tests), Android natif et la persistance native ne sont pas certifiés sur cette révision. L'ancien échec de calibration des convois signalé en v0.3.71 n'a pas été rejoué. Aucun asset, roman, living story ni moteur d'expédition modifié.
