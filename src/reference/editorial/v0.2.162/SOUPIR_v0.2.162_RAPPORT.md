# SOUPIR: The Bastion - v0.2.162 consolidée

## Récupération

Base exclusive : archive source complète v0.2.161, SHA-256 `07db91db3b47f0e921e45e29c52b25f4ed0d9a094bfd6b4b5956ce36d81f5d60`.

Le travail interrompu n'était pas perdu. Le point de reprise cumulatif 013 a été retrouvé dans la bibliothèque, restauré sur cette base et contrôlé : CRC ZIP, empreintes des 29 fichiers récupérés et contenu de l'historique des points 001 à 013. Les validations annoncées dans les anciens fichiers n'ont pas été prises pour des validations du nouvel environnement.

Travail récupéré : sept événements contextuels, les quatre arbitrages entre lieutenants de la pègre, les neuf conversations préalables au vote du Conseil, trois coquilles des histoires persistantes et leurs manuscrits sources, deux règles CSS pour afficher les retours à la ligne. Les quatre langues sont conservées.

## Travail poursuivi

Les points 014, 015 et 016 reprennent complètement l'arc du casier 47 : vol, revente au marché, puis confrontation avec le propriétaire. Cela représente trois introductions et vingt et une conclusions, soit 24 textes dans chacune des quatre langues. Tous les choix existants sont préservés.

Le voleur se défend avec une mauvaise excuse et s'agace; la revente devient une négociation mesquine, non une formule de gangster; le propriétaire s'intéresse à ses outils et n'accorde pas un pardon automatique. Les issues n'inventent ni arrestation, ni restitution d'objets, ni paiement qui n'a pas lieu. La branche de dédommagement reste cohérente avec zéro, trois ou six jetons disponibles. Le point 017 lève une ambiguïté sur le sens du paiement dans les quatre langues.

Le point 018 corrige un problème d'affichage reproduit dans Chromium : le focus automatique du premier choix faisait défiler le texte de 358 pixels et masquait le début d'une scène longue sur petit écran. Les fenêtres d'événement s'ouvrent maintenant au début du texte, focus sur le titre; la touche Tab atteint toujours le premier choix. Les autres modales gardent leur comportement antérieur.

Chaque point 014 à 018 a été sauvegardé individuellement dans la bibliothèque après son application. Le point 019 rassemble aussi les scripts de contrôle, le suivi et les comparaisons finales. Les sauvegardes antérieures ne sont pas supprimées.

## Couverture réelle - ne pas additionner les unités

| Ensemble | Fait dans cette version | Reste |
|---|---|---|
| Événements contextuels ciblés | 10 sur 46, dont 7 récupérés et 3 ajoutés | 36 : 35 retouches et 1 reconstruction profonde |
| Reconstruction profonde | 5 sur 6 | `npc_spontaneous_approach` |
| Pègre | 4 résultats de décision entre lieutenants | Le reste des textes de carrière et d'interaction reste à reprendre |
| Conseil | 9 conversations de conseillers avant vote | Campagnes, coalitions, audiences, enquêtes et autres ensembles restent à examiner/réécrire |
| 50 histoires persistantes | Acquis conservé; 3 coquilles françaises corrigées | Pas de réécriture générale engagée |

Au total, le diff runtime comprend 419 valeurs changées : 107 FR, 104 EN, 104 ES, 104 HU. C'est un inventaire technique, pas une mesure de qualité littéraire. Les 54 événements initialement classés à conserver et les 4 passerelles ne sont pas comptés comme des réécritures effectuées. Les estimations initiales de fragments mafieux/politiques ne sont pas transformées en pourcentages artificiellement précis.

## Contrôles exécutés après les dernières modifications

- Compilation Tweego 2.1.1 / SugarCube réussie; 563 modules JS; 99 ressources copiées.
- Suite Node ciblée élargie : **373/373**, zéro échec, sur 2 852 tests enregistrés. La suite intégrale n'a pas été exécutée dans cette reprise.
- Audit i18n complet : **12 877 clés par langue**, 51 508 valeurs; variables et rendu contrôlés. La version `0.2.136` dans le JSON de cet audit est l'identifiant historique de l'outil, pas celle du jeu testé.
- **428 correspondances exactes** entre les derniers textes d'auteur sauvegardés et les traductions réellement chargées après compilation. Ce nombre inclut neuf traductions inchangées conservées dans les fiches des trois coquilles.
- **212 scénarios différentiels** : branches du casier 47 dans les quatre langues, réussite/échec, part promise ou non, receleur distinct ou identique au voleur, paiements nuls/partiels/complets. Les états de simulation, montants, relations, dettes et issues correspondent exactement à la v0.2.161. Les résultats de tests de compétence y sont forcés pour couvrir les branches.
- Après retrait des dictionnaires de traduction, **562 modules sur 563 restent strictement identiques**. Le seul changement de code exécutable concerne le focus des fenêtres narratives décrit ci-dessus. Identifiants, clés de traduction, coûts, jets et conséquences n'ont pas été modifiés.
- Chromium 144.0.7559.96 : parcours Conseil `politics099` et pègre `street080` réussis.
- Nouveau parcours Chromium : trois événements du casier 47 effectivement ouverts et boutons cliqués; gain au marché, paiement partiel, fermeture du fil; contrôle clavier et **8 contrôles de présentation** (4 langues x 2 tailles, 1280x900 et 390x844). Aucune exception ni alerte navigateur dans ce parcours. Captures inspectées pour l'ouverture et la conclusion sur petit écran.

### Limites explicites

Les tests Chromium isolés injectent le HTML dans `about:blank`, utilisent un stockage émulé et remplacent les gros médias dans le test seulement. Cela ne valide ni F5 natif, ni la fermeture/réouverture réelle du navigateur, ni un appareil Android. Les archives jouables gardent les ressources originales. La sérialisation JSON des fils est testée, mais ne remplace pas un test complet de toutes les anciennes sauvegardes. Les vérifications techniques ne certifient pas la qualité d'auteur; les textes complets sont fournis pour la juger.

## Reprendre sans perdre le travail

La base complète livrée est `SOUPIR_The_Bastion_src_v0.2.162.zip`. Elle contient le projet entier, les ressources, les références littéraires déjà présentes et les nouveaux contrôles. Le jeu compilé est dans l'archive `jouable`.

Le point 019 est une sauvegarde **cumulative indépendante des points précédents**, à restaurer sur la base v0.2.161 extraite ou un point compatible. Son historique contient chaque correction et ses avant/après. Le script refuse d'écraser un fichier dont l'empreinte n'est pas reconnue. Les prochains travaux doivent partir de cette v0.2.162, pas réappliquer les trois scènes du casier sur une ancienne version.

Le fichier `SOUPIR_v0.2.162_SUIVI.json` donne les 104 entrées et les 36 interventions encore en attente, sans double compter les passerelles.
