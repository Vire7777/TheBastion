# SOUPIR: The Bastion — Refonte des outils v0.3.36 (candidate)

Base de travail : **v0.3.35 candidate**, conservée intacte. Les modifications concernent six objets et leurs usages, les traductions, les cadeaux professionnels et les anciennes sauvegardes.

## Les six corrections demandées

| Nouvel objet ou libellé | Remplace ou modifie | Compétences temporaires |
|---|---|---|
| **Boussole de poche** | ancien plan de ruelles (retiré) | Orientation +2 |
| **un jeu de collets et de petits pièges pour les terres mortes** | anciennes pinces à insectes | Piégeage et collecte +2 |
| **un petit traité manuscrit d’un ancien membre de la Racine Patiente** | anciennes cuillères doseuses | Mycologie +2 |
| **un couteau de coupe recourbé** | description enrichie | Piégeage et collecte +1, Agilité +1 |
| **un vieux livre d’herboristerie aux pages tachées de sève** | anciennes fioles vides | Pharmacologie +2 |
| **une courte matraque d’acier** | ancienne matraque en bois | Combat +2 |

## Descriptions françaises exactes en jeu

**Boussole de poche**

> Même lorsque tous les chemins ont disparu sous la cendre, elle continue de pointer le nord.

**un jeu de collets et de petits pièges pour les terres mortes**

> Quelques boucles de fil, des attaches et les bons nœuds : au-delà des murs, les rongeurs trouvent parfois le chemin d’un piège avant celui des provisions.

**un petit traité manuscrit d’un ancien membre de la Racine Patiente**

> Un ancien de la Racine Patiente y a consigné les secrets du mycélium : champignons, Mort Blanche, Crocheuses et Rondes. Certaines marges semblent écrites à la hâte.

**un couteau de coupe recourbé**

> Sa lame recourbée tranche les fibres d’une Ronde ; prise dans le bon mécanisme, elle peut aussi refermer un piège sur un rongeur.

**un vieux livre d’herboristerie aux pages tachées de sève**

> Des feuilles séchées marquent les pages où plantes, infusions et mélanges se répondent ; les recettes qui soignent y voisinent avec celles qui empoisonnent.

**une courte matraque d’acier**

> L’acier pèse dans la paume. Sa garde usée rappelle les heures passées à tenir une porte contre une foule en colère.

## Cohérence et couverture

- **79 objets physiques actifs** après le retrait du plan de ruelles.
- **25 outils ordinaires** restent équipables dans l’emplacement d’outil actif, et la boussole de poche est une **relique de l’Ancien Monde équipable** distincte et non comptée dans le quota.
- Les 25 outils ordinaires couvrent **31 compétences** (une ou deux fois chacune). La 32e, Orientation, est couverte par la **boussole-relique existante**, qui est hors quota à la demande du créateur. Aucun doublon de boussole n’a été créé.
- **26 parcours professionnels** conservent un outil d’activité pertinent. Pour l’élevage d’insectes, le carnet d’observation remplace les pinces ; dans la fosse, les dés répondent au travail de jeu et de paris ; lors des expéditions, les collets aident à piéger de petits animaux.
- Chaque objet équipable dans cette famille confère toujours **+2 points de compétence temporaires au total**. Aucune XP et aucun cumul d’outils actifs.
- Les 10 reliques gardent leur valeur et leurs systèmes. La boussole conserve sa rareté et le bonus +2 qu’elle n’accorde que lorsqu’elle est équipée.
- Tous les objets transportables non destinés aux chantiers restent offrables ; les nouveaux objets connaissent la logique d’affinité du métier.

## Conversion des anciennes sauvegardes

| Identifiant retiré | Destination |
|---|---|
| `courierRouteMap` | `peddlerCompass` |
| `insectTongs` | `snareKit` |
| `measuringSpoon` | `patientRootTreatise` |
| `medicineVials` | `herbalismBook` |
| `insectCage` | `notebook` |
| `doseVial` | `herbalismBook` |

Les conversions s’appliquent aux sacs, outils déjà équipés et récompenses en attente. Elles sont idempotentes et ne produisent pas de remboursement indu. Les matériaux de chantier, les recettes artistiques, le casino, la fosse et les sacs (+4/+8) ne sont pas modifiés.

## Catalogue complet des outils ordinaires

| Outil | Compétences exactes | Description en jeu |
|---|---|---|
| une trousse compacte d’outils | `mechanics +1, crafting +1` | Sous les plis de l’étui, il y a de quoi remettre un mécanisme en marche ou sauver une réparation mal engagée. |
| une loupe rayée | `appraisal +1, commerce +1` | Une rayure sur le métal ou une signature dissimulée : de pareils détails décident parfois du juste prix. |
| un marteau de forge compact | `metalworking +2` | Le fer résiste moins longtemps lorsqu’on sait où porter le coup, et cette tête a déjà connu bien des enclumes. |
| un jeu de collets et de petits pièges pour les terres mortes | `trapping +2` | Quelques boucles de fil, des attaches et les bons nœuds : au-delà des murs, les rongeurs trouvent parfois le chemin d’un piège avant celui des provisions. |
| un petit traité manuscrit d’un ancien membre de la Racine Patiente | `mycology +2` | Un ancien de la Racine Patiente y a consigné les secrets du mycélium : champignons, Mort Blanche, Crocheuses et Rondes. Certaines marges semblent écrites à la hâte. |
| un couteau de coupe recourbé | `trapping +1, agility +1` | Sa lame recourbée tranche les fibres d’une Ronde ; prise dans le bon mécanisme, elle peut aussi refermer un piège sur un rongeur. |
| un couteau à dépecer usé | `cooking +1, preservation +1` | La viande se conserve ou se gâte dès la première entaille ; cette lame connaît les bons tendons. |
| une petite pochette cirée | `preservation +2` | Même lorsque l’humidité ronge les réserves, la cire et les coutures tiennent les précieuses portions à l’abri. |
| Rouleau de corde | `strength +1, endurance +1` | Bien nouée autour d’une charge, elle épargne aux épaules des efforts inutiles sur les longues distances. |
| une trousse de soins au cuir craquelé | `medicine +1, empathy +1` | Devant ses linges propres, même une main tremblante peut consentir à se laisser soigner. |
| un vieux livre d’herboristerie aux pages tachées de sève | `pharmacology +2` | Des feuilles séchées marquent les pages où plantes, infusions et mélanges se répondent ; les recettes qui soignent y voisinent avec celles qui empoisonnent. |
| une courte matraque d’acier | `combat +2` | L’acier pèse dans la paume. Sa garde usée rappelle les heures passées à tenir une porte contre une foule en colère. |
| un mince carnet scellé | `observation +1, reasoning +1` | Les traces et les contradictions tiennent parfois sur une même page, pour qui prend le temps de les rapprocher. |
| un carnet de croquis relié de tissu | `crafting +1, appraisal +1` | Dans ses pages, on apprend à reconnaître ce qu’un débris vaut encore et la forme qu’il pourrait prendre. |
| un briquet à silex | `survival +1, fireHandling +1` | Une étincelle patiente pour qui part au-delà des murs encore chauds. |
| un registre de dettes marqué d’encoches | `streetwise +1, intimidation +1` | Chaque trait rappelle un débiteur, chaque page une visite qui pourrait mal finir. |
| un couteau pliant | `combat +1, survival +1` | Dans les ruelles comme au-delà des murs, une lame de poche peut éviter de finir les mains vides face au danger. |
| un insigne d’escorte usé à force d’être serré dans la main | `willpower +1, composure +1` | Quand les voix montent et que la foule se rapproche, son métal usé rappelle de tenir bon sans laisser voir la peur. |
| un porte-notes couvert d’arguments repris à la marge | `oratory +1, persuasion +1` | Les discours les plus assurés commencent parfois par des phrases raturées. |
| deux dés aux angles discrètement retravaillés | `commerce +1, streetwise +1` | Leur poids légèrement faussé rappelle que la valeur d’une mise se négocie autant dans les ruelles qu’autour d’une table. |
| un petit pied-de-biche | `stealth +1, agility +1` | Glissé au bon endroit et manié sans précipitation, il ouvre ce qui résistait sans réveiller toute la rue. |
| une longue sonde de fouille terminée par un crochet | `scavenging +2` | Sous les gravats, elle rencontre les vides et les objets enfouis bien avant que les doigts s’y risquent. |
| une ardoise d’étude aux bords ébréchés | `learning +2` | On y recommence cent fois le même signe, jusqu’au jour où la main le retrouve sans hésiter. |
| un cornet d’écoute façonné dans une tôle mince | `instinct +2` | Une vibration, un froissement derrière un mur : parfois le danger s’annonce à ceux qui savent écouter. |
| une liasse de laissez-passer aux cachets imités | `deception +2` | Les cachets sont imparfaits ; leur force vient surtout de l’assurance avec laquelle on tend ces papiers. |

## QA et limites

Contrôles ciblés : définitions, conversions et affinités, 4 langues, description indirecte, couverture des compétences et intégrité de l’inventaire. Chromium ciblé : outils, inventaire, infobulles (dont mobile). La suite complète Node fait l’objet du rapport QA séparé.

Limite : pas de test sur appareil Android physique ni de sauvegarde communautaire réelle. La livraison reste donc **candidate**.
