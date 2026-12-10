# SOUPIR: The Bastion — audit exhaustif des objets (v0.3.27)

**Source de vérité :** archive complète v0.3.26, après retrait des objets sans usage exploitable, modifications v0.3.27. Les recettes et propriétés sont extraites des modules `setup.Items`, `setup.Housing.PROJECTS`, `setup.Art107.RECIPES` et des appels réellement présents dans le moteur.

## Résumé chiffré

- Avant audit : **117 objets enregistrés** ; après audit : **105 objets** ; **12 retirés**.
- **30 reliques de l’Ancien Monde conservées**, y compris les simples objets de collection ou de revente.
- **38 étapes de construction** (dans 13 filières) et **7 recettes d’art** conservées avec tous leurs ingrédients.
- Un objet donnant une amélioration de compétence **+1** n’accorde pas automatiquement d’XP. Les gains d’expérience viennent des activités de jeu ou de la lecture ; les matériaux seuls ne donnent pas de compétence.
- Les objets `giftable` sont conservés : ils sont utilisables pour les relations avec les habitants. Leur utilité est **sociale**, pas nécessairement médicale ou martiale malgré leur apparence.

## Objets retirés

| Identifiant retiré | Justification / traitement |
|---|---|
| `ashScarf` | Foulard équipable sans protection exploitable ; retiré de l’étal. |
| `coarseSoap` | Aucun usage d’hygiène actif ; retiré du marché et des réquisitions. |
| `dentedPot` | Aucune recette ni action utilisant le pot ; retiré. |
| `humCharm` | Amulette sans effet actif ; la scène du vendeur donne désormais du fil récupérable `wire`. |
| `needleThread` | Aucun système de couture utilisant cet objet ; retiré. |
| `nuts` | Matériau absent des 38 recettes de construction ; retiré du marché des matériaux. |
| `rondeFuelVial` | Fiole de carburant sans consommation ni fabrication ; retirée du marché clandestin. Expédition exceptionnelle : une portion supplémentaire de Ronde utilisable. |
| `rondeSpear` | Lance équipable mais aucun effet de combat vérifié ; commande d’atelier ancienne convertie en kit de réparation de même prix. |
| `tallowCandle` | Aucun effet d’éclairage ; retirée du marché. |
| `wireBundle` | Doublon inactif du fil métallique ; remplacé par `wire` dans les fouilles. |
| `wornBlanket` | Aucun bonus de sommeil ou d’isolation ; retirée. |
| `worthlessChit` | Faux jeton de l’escroquerie, sans usage ultérieur ; la scène conserve sa conséquence, sans objet ajouté. |

**Sauvegardes anciennes :** les copies retirées du sac et du stockage sont converties en leur ancienne valeur de revente, une seule fois. Les récompenses non retirées sont remplacées par des matériaux utiles lorsqu’elles étaient concernées. Les objets `art107:*` et `story:*` ne sont pas supprimés.

## Recettes de construction, classées par usage et compétence

Les quantités ci-dessous sont les quantités réelles requises pour **chaque niveau de travaux**, et non le stock total à constituer. La construction sollicite les compétences associées à chaque filière ; posséder les matériaux ne fait pas progresser une compétence à lui seul.

### Toiture

**Compétences :** `crafting`, `survival`.

| Niveau | Matériaux requis | Travail |
|---|---|---|
| 1 | Planches × 4 (`planks`) ; Clous × 12 (`nails`) ; Produit d’étanchéité × 2 (`sealant`) | 12 h |
| 2 | Poutres × 2 (`beams`) ; Planches × 8 (`planks`) ; Plaques métalliques × 2 (`metalPlates`) ; Vis × 18 (`screws`) ; Produit d’étanchéité × 3 (`sealant`) | 30 h |
| 3 | Poutres × 4 (`beams`) ; Plaques métalliques × 6 (`metalPlates`) ; Boulons × 12 (`bolts`) ; Produit d’étanchéité × 6 (`sealant`) | 55 h |

### Fenêtres et isolation

**Compétences :** `crafting`, `metalworking`.

| Niveau | Matériaux requis | Travail |
|---|---|---|
| 1 | Planches × 3 (`planks`) ; Tissu épais × 2 (`thickCloth`) ; Clous × 8 (`nails`) | 10 h |
| 2 | Plaques translucides × 2 (`translucentPanels`) ; Charnières × 2 (`hinges`) ; Vis × 14 (`screws`) ; Produit d’étanchéité × 3 (`sealant`) | 24 h |
| 3 | Plaques translucides × 4 (`translucentPanels`) ; Plaques métalliques × 2 (`metalPlates`) ; Boulons × 8 (`bolts`) ; Produit d’étanchéité × 6 (`sealant`) | 40 h |

### Porte d’entrée

**Compétences :** `crafting`, `metalworking`.

| Niveau | Matériaux requis | Travail |
|---|---|---|
| 1 | Planches × 4 (`planks`) ; Clous × 10 (`nails`) ; Charnières × 2 (`hinges`) | 8 h |
| 2 | Plaques métalliques × 2 (`metalPlates`) ; Boulons × 10 (`bolts`) ; Charnières × 2 (`hinges`) ; Mécanisme de serrure × 1 (`lockMechanism`) | 22 h |
| 3 | Plaques métalliques × 5 (`metalPlates`) ; Boulons × 16 (`bolts`) ; Mécanisme de serrure × 2 (`lockMechanism`) ; Fil métallique × 2 (`wire`) | 45 h |

### Murs et plancher

**Compétences :** `crafting`, `strength`.

| Niveau | Matériaux requis | Travail |
|---|---|---|
| 1 | Planches × 6 (`planks`) ; Clous × 14 (`nails`) ; Produit d’étanchéité × 2 (`sealant`) | 16 h |
| 2 | Poutres × 3 (`beams`) ; Planches × 12 (`planks`) ; Plaques métalliques × 3 (`metalPlates`) ; Boulons × 12 (`bolts`) | 42 h |

### Literie

**Compétences :** `crafting`, `scavenging`.

| Niveau | Matériaux requis | Travail |
|---|---|---|
| 1 | Tissu épais × 4 (`thickCloth`) ; Corde × 2 (`rope`) | 6 h |
| 2 | Planches × 4 (`planks`) ; Tissu épais × 8 (`thickCloth`) ; Clous × 10 (`nails`) | 18 h |
| 3 | Planches × 6 (`planks`) ; Tissu épais × 12 (`thickCloth`) ; Corde × 3 (`rope`) ; Vis × 12 (`screws`) | 32 h |

### Coin cuisine

**Compétences :** `crafting`, `cooking`, `fireHandling`.

| Niveau | Matériaux requis | Travail |
|---|---|---|
| 1 | Planches × 3 (`planks`) ; Plaques métalliques × 1 (`metalPlates`) ; Clous × 8 (`nails`) | 8 h |
| 2 | Tuyaux × 2 (`pipes`) ; Plaques métalliques × 3 (`metalPlates`) ; Boulons × 8 (`bolts`) ; Charbon filtrant × 2 (`charcoal`) | 24 h |
| 3 | Plaques métalliques × 6 (`metalPlates`) ; Tuyaux × 4 (`pipes`) ; Maille filtrante × 1 (`filterMesh`) ; Engrenages × 2 (`gears`) | 45 h |

### Espace de vie

**Compétences :** `crafting`, `reasoning`.

| Niveau | Matériaux requis | Travail |
|---|---|---|
| 1 | Planches × 2 (`planks`) ; Clous × 6 (`nails`) | 6 h |
| 2 | Planches × 5 (`planks`) ; Tissu épais × 4 (`thickCloth`) ; Vis × 8 (`screws`) | 18 h |
| 3 | Planches × 8 (`planks`) ; Plaques métalliques × 2 (`metalPlates`) ; Câble électrique × 2 (`cable`) | 36 h |

### Rangements

**Compétences :** `crafting`, `appraisal`.

| Niveau | Matériaux requis | Travail |
|---|---|---|
| 1 | Planches × 4 (`planks`) ; Clous × 10 (`nails`) | 8 h |
| 2 | Planches × 8 (`planks`) ; Plaques métalliques × 2 (`metalPlates`) ; Mécanisme de serrure × 1 (`lockMechanism`) ; Vis × 12 (`screws`) | 20 h |

### Cachette secrète

**Compétences :** `crafting`, `stealth`.

| Niveau | Matériaux requis | Travail |
|---|---|---|
| 1 | Planches × 3 (`planks`) ; Clous × 6 (`nails`) | 10 h |
| 2 | Plaques métalliques × 2 (`metalPlates`) ; Charnières × 2 (`hinges`) ; Mécanisme de serrure × 1 (`lockMechanism`) ; Vis × 10 (`screws`) | 28 h |
| 3 | Plaques métalliques × 5 (`metalPlates`) ; Boulons × 12 (`bolts`) ; Mécanisme de serrure × 2 (`lockMechanism`) | 50 h |

### Chauffage

**Compétences :** `fireHandling`, `mechanics`.

| Niveau | Matériaux requis | Travail |
|---|---|---|
| 1 | Plaques métalliques × 2 (`metalPlates`) ; Tuyaux × 2 (`pipes`) ; Boulons × 6 (`bolts`) ; Charbon filtrant × 2 (`charcoal`) | 12 h |
| 2 | Plaques métalliques × 5 (`metalPlates`) ; Tuyaux × 5 (`pipes`) ; Boulons × 12 (`bolts`) ; Produit d’étanchéité × 3 (`sealant`) | 30 h |
| 3 | Plaques métalliques × 8 (`metalPlates`) ; Tuyaux × 8 (`pipes`) ; Engrenages × 2 (`gears`) ; Boulons × 18 (`bolts`) | 54 h |

### Récupération de l’eau de pluie

**Compétences :** `mechanics`, `survival`.

| Niveau | Matériaux requis | Travail |
|---|---|---|
| 1 | Planches × 2 (`planks`) ; Tuyaux × 3 (`pipes`) ; Produit d’étanchéité × 2 (`sealant`) ; Réservoir × 1 (`tank`) | 14 h |
| 2 | Tuyaux × 6 (`pipes`) ; Réservoir × 2 (`tank`) ; Maille filtrante × 1 (`filterMesh`) ; Boulons × 10 (`bolts`) | 32 h |
| 3 | Tuyaux × 10 (`pipes`) ; Réservoir × 3 (`tank`) ; Plaques métalliques × 3 (`metalPlates`) ; Boulons × 16 (`bolts`) | 60 h |

### Filtration de l’eau

**Compétences :** `mechanics`, `survival`, `pharmacology`.

| Niveau | Matériaux requis | Travail |
|---|---|---|
| 1 | Tissu épais × 2 (`thickCloth`) ; Charbon filtrant × 3 (`charcoal`) ; Sable propre × 4 (`sand`) ; Gravier propre × 4 (`gravel`) | 10 h |
| 2 | Tuyaux × 3 (`pipes`) ; Maille filtrante × 2 (`filterMesh`) ; Charbon filtrant × 6 (`charcoal`) ; Sable propre × 6 (`sand`) ; Gravier propre × 6 (`gravel`) | 28 h |
| 3 | Tuyaux × 6 (`pipes`) ; Maille filtrante × 4 (`filterMesh`) ; Charbon filtrant × 10 (`charcoal`) ; Réservoir × 1 (`tank`) | 52 h |

### Éolienne et électricité

**Compétences :** `mechanics`, `metalworking`, `learning`.

| Niveau | Matériaux requis | Travail |
|---|---|---|
| 1 | Poutres × 2 (`beams`) ; Plaques métalliques × 2 (`metalPlates`) ; Boulons × 12 (`bolts`) | 16 h |
| 2 | Plaques métalliques × 4 (`metalPlates`) ; Engrenages × 2 (`gears`) ; Roulements × 2 (`bearings`) ; Pièces mécaniques × 2 (`mechanicalParts`) | 24 h |
| 3 | Dynamo × 1 (`dynamo`) ; Câble électrique × 6 (`cable`) ; Fil métallique × 4 (`wire`) | 36 h |
| 4 | Batterie × 1 (`battery`) ; Régulateur × 1 (`regulator`) ; Câble électrique × 8 (`cable`) | 42 h |

## Recettes artistiques

Les deux premières œuvres sont réalisables dans l’atelier du logement ; toutes les œuvres sont possibles dans l’atelier collectif une fois découvert. Une œuvre est un objet unique conservé comme `art107:*` et peut être mis en dépôt ou vendu. Les prix sont variables : difficulté, qualité et demande.

| Œuvre | Ingrédients (1 unité de chaque) | Durée |
|---|---|---|
| Mobile de fer et de fil | Pièce de métal récupérée utile (`salvagedMetal`), Fil métallique (`wire`) | 120 min |
| Mosaïque de tissus et de verre | Épais morceau de tissu récupéré (`scrapCloth`), Billes de verre (`glassMarbles`) | 120 min |
| Oiseau d’engrenages | Pièces mécaniques (`mechanicalParts`), Pièce de métal récupérée utile (`salvagedMetal`) | 180 min |
| Jardin de fer blanc | Bol cabossé (`dentedBowl`), Épais morceau de tissu récupéré (`scrapCloth`) | 150 min |
| Sculpture d’ondes muettes | Radio silencieuse (`radioShell`), Fil métallique (`wire`) | 210 min |
| Voix d’un téléphone mort | Téléphone de verre noir (`deadTelephone`), Pièces mécaniques (`mechanicalParts`) | 210 min |
| Assemblage à quatre mains | Épais morceau de tissu récupéré (`scrapCloth`), Billes de verre (`glassMarbles`), Fil métallique (`wire`) | 240 min |

**Pratique de compétences :** fabriquer ces œuvres emploie les mécanismes artistiques et de fabrication ; le titre de l’objet ou ses ingrédients ne donnent pas, à eux seuls, un bonus de compétence permanent. L’assemblage à quatre mains suit en plus les conditions sociales de l’atelier.

## Inventaire intégral des objets restants (105 / 105)

### Matériaux de construction

| Nom dans le jeu (FR) | Identifiant | Usage réel vérifié |
|---|---|---|
| Batterie | `battery` | Construction : Éolienne et électricité |
| Poutres | `beams` | Construction : Murs et plancher, Toiture, Éolienne et électricité |
| Roulements | `bearings` | Construction : Éolienne et électricité |
| Boulons | `bolts` | Construction : Cachette secrète, Chauffage, Coin cuisine, Fenêtres et isolation, Murs et plancher, Porte d’entrée, Récupération de l’eau de pluie, Toiture, Éolienne et électricité |
| Câble électrique | `cable` | Construction : Espace de vie, Éolienne et électricité |
| Charbon filtrant | `charcoal` | Construction : Chauffage, Coin cuisine, Filtration de l’eau |
| Dynamo | `dynamo` | Construction : Éolienne et électricité |
| Maille filtrante | `filterMesh` | Construction : Coin cuisine, Filtration de l’eau, Récupération de l’eau de pluie |
| Engrenages | `gears` | Construction : Chauffage, Coin cuisine, Éolienne et électricité |
| Gravier propre | `gravel` | Construction : Filtration de l’eau |
| Charnières | `hinges` | Construction : Cachette secrète, Fenêtres et isolation, Porte d’entrée |
| Mécanisme de serrure | `lockMechanism` | Construction : Cachette secrète, Porte d’entrée, Rangements |
| Pièces mécaniques | `mechanicalParts` | Construction : Éolienne et électricité; Art : Oiseau d’engrenages, Voix d’un téléphone mort |
| Plaques métalliques | `metalPlates` | Construction : Cachette secrète, Chauffage, Coin cuisine, Espace de vie, Fenêtres et isolation, Murs et plancher, Porte d’entrée, Rangements, Récupération de l’eau de pluie, Toiture, Éolienne et électricité |
| Clous | `nails` | Construction : Cachette secrète, Coin cuisine, Espace de vie, Fenêtres et isolation, Literie, Murs et plancher, Porte d’entrée, Rangements, Toiture |
| Tuyaux | `pipes` | Construction : Chauffage, Coin cuisine, Filtration de l’eau, Récupération de l’eau de pluie |
| Planches | `planks` | Construction : Cachette secrète, Coin cuisine, Espace de vie, Fenêtres et isolation, Literie, Murs et plancher, Porte d’entrée, Rangements, Récupération de l’eau de pluie, Toiture |
| Régulateur | `regulator` | Construction : Éolienne et électricité |
| Corde | `rope` | Construction : Literie |
| Sable propre | `sand` | Construction : Filtration de l’eau |
| Vis | `screws` | Construction : Cachette secrète, Espace de vie, Fenêtres et isolation, Literie, Rangements, Toiture |
| Produit d’étanchéité | `sealant` | Construction : Chauffage, Fenêtres et isolation, Murs et plancher, Récupération de l’eau de pluie, Toiture |
| Réservoir | `tank` | Construction : Filtration de l’eau, Récupération de l’eau de pluie |
| Tissu épais | `thickCloth` | Construction : Espace de vie, Fenêtres et isolation, Filtration de l’eau, Literie |
| Plaques translucides | `translucentPanels` | Construction : Fenêtres et isolation |
| Fil métallique | `wire` | Construction : Porte d’entrée, Éolienne et électricité; Art : Assemblage à quatre mains, Mobile de fer et de fil, Sculpture d’ondes muettes |

### Objets ordinaires et composants d’art

| Nom dans le jeu (FR) | Identifiant | Usage réel vérifié |
|---|---|---|
| trois bâtons de craie | `chalkSticks` | Offrir à un PNJ : usage relationnel (tags : utility, writing) |
| un paquet de bâtons de fusain | `charcoalSticks` | Offrir à un PNJ : usage relationnel (tags : art, writing) |
| une bourse de tissu à cordon | `clothPouch` | Offrir à un PNJ : usage relationnel (tags : utility, container) |
| une bobine de cordelette fine | `cordCoil` | Offrir à un PNJ : usage relationnel (tags : utility, outdoors) |
| Bol cabossé | `dentedBowl` | Art : Jardin de fer blanc |
| un petit miroir de métal tenant dans la paume | `handMirror` | Offrir à un PNJ : usage relationnel (tags : personal, romantic) |
| une loupe rayée | `magnifyingLens` | Offrir à un PNJ : usage relationnel (tags : knowledge, appraisal) |
| Flacon d’eau de mycélium sans marque | `myceliumWaterFlask` | Eau de mycélium : consommation avec effets physiologiques et dépendance |
| un mince carnet scellé | `notebook` | Offrir à un PNJ : usage relationnel (tags : writing, knowledge) |
| un cordon de prière noué | `prayerCord` | Offrir à un PNJ : usage relationnel (tags : faith, personal) |
| Rouleau de corde | `ropeCoil` | Offrir à un PNJ : usage relationnel (tags : utility, outdoors) |
| un paquet de sel enveloppé de cire | `saltPacket` | Offrir à un PNJ : usage relationnel (tags : food, cooking) |
| Pièce de métal récupérée utile | `salvagedMetal` | Art : Mobile de fer et de fil, Oiseau d’engrenages |
| Épais morceau de tissu récupéré | `scrapCloth` | Art : Assemblage à quatre mains, Jardin de fer blanc, Mosaïque de tissus et de verre |
| une petite trousse de couture | `sewingKit` | Offrir à un PNJ : usage relationnel (tags : craft, useful) |
| une courte matraque de bois | `shortClub` | Offrir à un PNJ : usage relationnel (tags : weapon, guard) |
| un carnet de croquis relié de tissu | `sketchbook` | Offrir à un PNJ : usage relationnel (tags : art, writing) |
| une petite pochette cirée | `waxedPouch` | Offrir à un PNJ : usage relationnel (tags : utility, container, mycelium) |
| un petit livre très usé | `wornBook` | Offrir à un PNJ : usage relationnel (tags : knowledge, faith) |
| un nécessaire d’écriture cabossé | `writingKit` | Offrir à un PNJ : usage relationnel (tags : writing, official) |

### Équipement et protection

| Nom dans le jeu (FR) | Identifiant | Usage réel vérifié |
|---|---|---|
| Manchettes résistantes à l’acide | `acidSleeves` | réduit les brûlures acides et les coupures |
| Masque filtrant contre la cendre | `ashFilterMask` | réduit certains risques de brûlure par vapeur/chaleur |
| Sac à dos renforcé | `backpack` | capacité de portage +10 emplacements (équipé) |
| un couteau pliant | `foldingKnife` | Équipement à porter ; aucun bonus direct de combat/compétence vérifié; Offrir à un PNJ : usage relationnel (tags : tool, knife, useful) |
| un étroit couteau de récolte | `harvestingKnife` | Équipement à porter ; aucun bonus direct de combat/compétence vérifié; Offrir à un PNJ : usage relationnel (tags : tool, knife, mycelium) |
| un couteau de coupe recourbé | `hookedKnife` | Équipement à porter ; aucun bonus direct de combat/compétence vérifié; Offrir à un PNJ : usage relationnel (tags : tool, knife, ronde) |
| Manteau rapiécé | `patchedCoat` | réduit certaines blessures/ brûlures au travail |
| une paire de gants marqués par la chaleur | `protectiveGloves` | réduit le risque de coupures/écrasement au travail; Offrir à un PNJ : usage relationnel (tags : tool, forge, protection) |
| un petit pied-de-biche | `pryBar` | Équipement à porter ; aucun bonus direct de combat/compétence vérifié; Offrir à un PNJ : usage relationnel (tags : tool, scavenging) |
| Sac de transport renforcé | `reinforcedBag` | capacité de portage +10 emplacements (équipé) |
| Nécessaire de réparation compact | `repairKit` | réduit certains risques lors du travail avec outils |
| un couteau à dépecer usé | `skinningKnife` | Équipement à porter ; aucun bonus direct de combat/compétence vérifié; Offrir à un PNJ : usage relationnel (tags : tool, knife, hunting) |
| un marteau de forge compact | `smithingHammer` | Équipement à porter ; aucun bonus direct de combat/compétence vérifié; Offrir à un PNJ : usage relationnel (tags : tool, forge) |
| une solide sacoche en bandoulière | `sturdySatchel` | capacité de portage +4 emplacements (équipé); Offrir à un PNJ : usage relationnel (tags : utility, container) |
| une trousse compacte d’outils | `toolRoll` | Équipement à porter ; aucun bonus direct de combat/compétence vérifié; Offrir à un PNJ : usage relationnel (tags : tool, mechanic) |
| Ceinture à objets | `utilityBelt` | capacité de portage +3 emplacements (équipé) |
| Gants de travail | `workGloves` | réduit le risque de coupures/écrasement au travail |

### Outils transportables

| Nom dans le jeu (FR) | Identifiant | Usage réel vérifié |
|---|---|---|
| un briquet à silex | `fireStriker` | Offrir à un PNJ : usage relationnel (tags : tool, outdoors, useful) |
| une pince émoussée pour manipuler les insectes | `insectTongs` | Offrir à un PNJ : usage relationnel (tags : tool, insect) |
| une petite fiole d’huile mécanique | `oilFlask` | Offrir à un PNJ : usage relationnel (tags : tool, mechanic) |
| un rouleau de fil à collets | `snareWire` | Offrir à un PNJ : usage relationnel (tags : tool, hunting, outdoors) |
| une petite pierre à aiguiser | `whetstone` | Offrir à un PNJ : usage relationnel (tags : tool, knife, forge) |

### Fournitures médicales

| Nom dans le jeu (FR) | Identifiant | Usage réel vérifié |
|---|---|---|
| une fiole bouchée d’antiseptique | `antisepticVial` | Fourniture médicale obtenue en récompense ; pas de soin direct depuis l’inventaire prouvé; Offrir à un PNJ : usage relationnel (tags : medicine, useful) |
| un rouleau de bandage propre | `bandageRoll` | Fourniture médicale obtenue en récompense ; pas de soin direct depuis l’inventaire prouvé; Offrir à un PNJ : usage relationnel (tags : medicine, useful) |
| un jeu de petites cuillères doseuses | `measuringSpoon` | Fourniture médicale obtenue en récompense ; pas de soin direct depuis l’inventaire prouvé; Offrir à un PNJ : usage relationnel (tags : medicine, chemistry) |
| deux fioles de médicament vides | `medicineVials` | Fourniture médicale obtenue en récompense ; pas de soin direct depuis l’inventaire prouvé; Offrir à un PNJ : usage relationnel (tags : medicine, chemistry) |

### Consommables alimentaires et eau

| Nom dans le jeu (FR) | Identifiant | Usage réel vérifié |
|---|---|---|
| Une ration de nourriture de la taille d’un bol | `foodRation` | Ration de nourriture : réduit la faim |
| Une portion fraîche de chair de Ronde | `rondePortion` | Portion de Ronde : aliment, réduit la faim |
| Une gourde remplie | `waterFlask` | Flasque d’eau : réduit la soif |

### Reliques de l’Ancien Monde

| Nom dans le jeu (FR) | Identifiant | Usage réel vérifié |
|---|---|---|
| Carcasse d’appareil photo | `cameraShell` | Relique de l’Ancien Monde conservée, même sans usage actif |
| Téléphone de verre noir | `deadTelephone` | Art : Voix d’un téléphone mort; Relique de l’Ancien Monde conservée, même sans usage actif |
| Lampe électrique éteinte | `electricTorch` | Relique de l’Ancien Monde conservée, même sans usage actif |
| Billes de verre | `glassMarbles` | Art : Assemblage à quatre mains, Mosaïque de tissus et de verre; Relique de l’Ancien Monde conservée, même sans usage actif |
| Trousseau de clés inutiles | `keyRing` | Relique de l’Ancien Monde conservée, même sans usage actif |
| Couverts de métal assortis | `metalCutlery` | Relique de l’Ancien Monde conservée, même sans usage actif |
| Boîte à musique | `musicBox` | Relique de l’Ancien Monde conservée, même sans usage actif |
| Miroir ancien en verre argenté | `oldWorldHandMirror` | Relique de l’Ancien Monde conservée, même sans usage actif |
| Lampe de l’Avant-Monde | `oldWorldLamp` | Relique de l’Ancien Monde conservée, même sans usage actif |
| Flacon de parfum | `perfumeBottle` | Relique de l’Ancien Monde conservée, même sans usage actif |
| Jouet de plastique coloré | `plasticToy` | Relique de l’Ancien Monde conservée, même sans usage actif |
| Montre de poche | `pocketWatch` | Relique de l’Ancien Monde conservée, même sans usage actif |
| Tasse en porcelaine | `porcelainCup` | Relique de l’Ancien Monde conservée, même sans usage actif |
| Carte routière imprimée | `printedMap` | Relique de l’Ancien Monde conservée, même sans usage actif |
| Radio silencieuse | `radioShell` | Art : Sculpture d’ondes muettes; Relique de l’Ancien Monde conservée, même sans usage actif |
| Boîte métallique scellée | `sealedTin` | Relique de l’Ancien Monde conservée, même sans usage actif |
| Rasoir de sûreté | `shavingRazor` | Relique de l’Ancien Monde conservée, même sans usage actif |
| Anciennes lunettes | `spectacles` | Relique de l’Ancien Monde conservée, même sans usage actif |
| Armature de parapluie | `umbrellaFrame` | Relique de l’Ancien Monde conservée, même sans usage actif |
| Horloge murale | `wallClock` | Relique de l’Ancien Monde conservée, même sans usage actif |
| Mini-lampe électrique fonctionnelle | `peddlerPocketTorch` | lampe rechargeable : observation temporaire +1; Offrir à un PNJ : usage relationnel (tags : old-world, useful) |
| Aérosol irritant ancien | `peddlerIrritantSpray` | spray défensif utilisable pendant un combat |
| Petite sphère à arcs électriques | `peddlerStaticOrb` | effet social temporaire : persuasion/intimidation/tromperie +1; Offrir à un PNJ : usage relationnel (tags : old-world, curiosity) |
| Manuel de survie illustré de l’Avant-Monde | `peddlerSurvivalManual` | donne accès au livre de survie (lecture / apprentissage); Offrir à un PNJ : usage relationnel (tags : book, knowledge) |
| Boussole de poche | `peddlerCompass` | navigation +1; Offrir à un PNJ : usage relationnel (tags : tool, outdoors, useful) |
| Outil multifonction pliant | `peddlerMultitool` | crafting +1 et scavenging +1; Offrir à un PNJ : usage relationnel (tags : tool, useful) |
| Thermomètre électronique | `peddlerThermometer` | medicine +1 et pharmacology +1; Offrir à un PNJ : usage relationnel (tags : medical, useful) |
| Briquet tempête | `peddlerStormLighter` | fireHandling +1; Offrir à un PNJ : usage relationnel (tags : tool, fire, useful) |
| Couverture thermique argentée | `peddlerThermalBlanket` | enveloppe de récupération, consommations limitées; Offrir à un PNJ : usage relationnel (tags : outdoors, medical, useful) |
| Chargeur à manivelle | `peddlerHandCrank` | recharge les reliques compatibles; Offrir à un PNJ : usage relationnel (tags : tool, electric, useful) |

## Usages liés à des compétences : ce qui est réellement actif

| Usage | Objets | Effet vérifié |
|---|---|---|
| Travaux de logement | Les matériaux listés dans les 38 recettes | Dépense de matériaux, compétences de la filière sollicitée durant la construction |
| Fabrication artistique | Les ingrédients des 7 œuvres | Fabrication et réputation d’artiste ; pas de bonus passif du matériau |
| Protection au travail | `workGloves`, `protectiveGloves`, `patchedCoat`, `acidSleeves`, `ashFilterMask`, `repairKit` | Diminution de certains risques de blessure lorsqu’équipés, selon le contexte |
| Capacité de transport | `backpack`, `reinforcedBag`, `sturdySatchel`, `utilityBelt` | Augmentation de la taille du sac (respectivement +10, +10, +4, +3) |
| Bonus de compétence de reliques | `peddlerCompass`, `peddlerMultitool`, `peddlerThermometer`, `peddlerStormLighter` | Modificateur de compétence +1 (détails dans la section reliques) |
| Effets temporaires / combat | `peddlerPocketTorch`, `peddlerStaticOrb`, `peddlerIrritantSpray` | Observation, influence sociale ou option tactique ; charges limitées |
| Apprentissage | `peddlerSurvivalManual` | Débloque un livre dont la lecture participe au système d’apprentissage |
| Relations sociales | Tous les objets marqués `giftable` | Cadeaux pris en compte dans le moteur de relations, selon les préférences des PNJ |
| Besoins et drogues | `foodRation`, `rondePortion`, `waterFlask`, `myceliumWaterFlask` | Alimentation, hydratation ou effets de l’eau de mycélium |

## Points de conception à clarifier pour une prochaine évolution

1. **Couteaux et armes ordinaires :** le code permet de porter plusieurs outils, et certains peuvent être offerts, mais ne lie pas actuellement leur équipement à un bonus explicite de `combat`. Il serait trompeur de prétendre qu’ils entraînent le combat en étant simplement équipés. Une mécanique de combat/entraînement avec outils pourrait être développée ultérieurement.
2. **Fournitures de soin transportées :** les bandages, flacons et autres fournitures donnent principalement lieu à des récompenses et cadeaux ; les soins à l’infirmerie fonctionnent via leur propre système. Les avoir dans le sac ne constitue pas un soin utilisable directement. Une interaction explicite serait une nouvelle fonctionnalité.
3. **Objets relationnels :** les outils, souvenirs et objets de papeterie sans bonus passif sont maintenus uniquement parce que l’action de les offrir est réellement prise en charge par les relations sociales. Si tu souhaites supprimer aussi les cadeaux purement sociaux, ce serait un deuxième filtrage bien plus important.
4. **Objets de l’Ancien Monde :** tous conservés, y compris ceux dont la seule fonction actuelle est la collection ou la revente, conformément à ta consigne.

## Validation technique

Compilation Tweego et contrôleur JS, audit de traduction, tests de marché, recettes, compatibilité anciennes sauvegardes et suite de régression sont exécutés séparément. Le rapport de validation final est livré dans l’archive QA ; ne pas confondre usage décrit et effet effectif non implémenté.
