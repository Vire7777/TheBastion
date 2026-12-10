# SOUPIR: The Bastion — QA v0.3.48 CANDIDATE

## Source de référence

Archive originale `SOUPIR_The_Bastion_src_v0.3.47_CANDIDAT.zip`, SHA-256 `64eeb7a5d074edfe656ea2e8d44ba61ca74464f820c45c4a41577dfe9787a52b` ; original non modifié.

## Régressions ciblées

- 5 nouveaux tests `v348` : cinq issues de mission avec durées courtes/longues, 24 h de catastrophe, maladie préexistante et ordinaire hors mission, blessure + stress + maladie déclenchées, niveaux au départ, et reprise d'une ancienne sauvegarde sans snapshot.
- 112/112 contrôles Node sur les expéditions, la survie, les blessures, les maladies, les effondrements et les régressions liées.
- `browser-expedition-survival-348.mjs` : vraie partie SugarCube en Chromium, récolte des Rondes à risque extrême avec rapport de catastrophe de 24 h et 4 jetons, plaie et maladie. Avant/après faim 25/25, soif 20/20, fatigue 18/18, santé 86/86, stress 44/44 ; 0 sauvetage, retour dans la cour des expéditions, horloge +1440 min, blessure et maladie maintenues.
- Chromium existant : couleurs des choix, 12 fiches de compétences (3 missions × 4 langues), fermeture exceptionnelle de la cour et accès aux registres, sommeil et dette d'infirmerie.
- 570 modules JavaScript valides ; 103 ressources déclarées validées ; 52 856 traductions parité FR/EN/ES/HU.
- Deux compilations Tweego 2.1.1 byte-for-byte identiques : HTML SHA-256 `4b9df59b18727a824d16cc0852de929b04c9453ba4e3fa2ac41a58e913caf770`.

## Suite intégrale

**2 921 / 2 921 tests Node réussis, zéro échec** sur les 16 groupes de la suite complète. Exécution réelle en 3 processus parallèles, logs indépendants conservés dans l'archive de preuves. Chaque groupe s'est terminé avec le code de sortie zéro et 182 ou 183 tests réussis.

## Limites

Tests avec véritables anciennes sauvegardes et appareil Android physique non réalisés. Le correctif empêche les nouvelles hausses artificielles des besoins, mais n'efface pas les handicaps vitaux déjà présents dans une sauvegarde ancienne. Le risque médical peut toujours conduire à l'infirmerie lorsque la santé est réellement critique.
