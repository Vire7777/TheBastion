## SOUPIR: The Bastion - Rapport de refonte des objets v0.3.30

**Statut : candidate** - base intégrale officielle v0.3.29, version cible v0.3.30. Aucun changement appliqué à l'archive originale.

### Résultat global

Catalogue réduit de **105 à 56 objets actifs** : 14 matériaux de chantier (8 courants et 6 rares), 8 composants d'art, 10 reliques de l'Ancien Monde, 14 objets d'équipement (2 par emplacement, outil actif compris), 10 consommables (6 aliments et 4 boissons).

### Équipement : 6 emplacements et un outil actif

| Emplacement | Version de base | Version haut de gamme |
|---|---|---|
| Visage | Masque filtrant contre la cendre | un masque à cartouches serrées pour les fumées les plus lourdes |
| Torse | Manteau rapiécé | un lourd manteau doublé de pièces de métal |
| Bras | Manchettes résistantes à l’acide | des manchettes doublées d’une membrane presque étanche |
| Mains | Gants de travail | une paire de gants marqués par la chaleur |
| Ceinture | Ceinture à objets (+1 places) | une ceinture renforcée aux poches profondes (+2 places) |
| Dos | une solide sacoche en bandoulière (+3 places) | Sac à dos renforcé (+6 places) |
| Outil actif | Nécessaire de réparation compact | une trousse compacte d’outils |

Le petit sac apporte +3 places, le sac à dos supérieur +6. Les deux occupent le même emplacement : les avantages de deux sacs ne se cumulent pas. La ceinture possède sa propre progression de capacité.

### Cadeaux et préférences des PNJ

- Tous les objets ordinaires, équipements, reliques, aliments, boissons, composants artistiques et les **œuvres d'art individuelles** peuvent être offerts. Les matériaux de chantier ne sont jamais des cadeaux.
- La réaction dépend de la profession, de la personnalité, de la valeur et de l'historique des cadeaux. Un forgeron apprécie l'équipement de forge, un artiste les matériaux artistiques.
- Un matériau de récupération artistique est normalement mal perçu par un non-artiste.
- Une relique de l'Ancien Monde, même non liée au métier, et une véritable œuvre d'art sont fortement appréciées ; nourriture et eau sont des attentions plus modestes.
- Une œuvre offerte est transférée à son destinataire, ne devient pas une vente et ne peut pas être donnée une seconde fois. La bouteille de mycélium garde ses règles spécifiques de qualité.

### Matériaux de construction et recettes

**Courants :** Bois de récupération; Métal de récupération; Fournitures d’assemblage; Tuyaux et raccords; Tissus et cordages; Fils et câbles; Pièces mécaniques de chantier; Matériaux filtrants.
**Rares :** Mécanisme de serrure; Plaques translucides; Réservoir; Dynamo; Batterie; Régulateur.
Les anciennes quantités de matériaux ont une conversion dans les réserves de logement, casino et fosse à insectes. Les composants d'art restent des objets transportables distincts ; le fil métallique utilisé pour l'art ne se confond pas avec la famille des fils et câbles de chantier. Les 38 étapes de construction et les recettes artistiques ont été adaptées.

### Objets actifs : liste française intégrale

**Matériaux de chantier :** Bois de récupération; Métal de récupération; Fournitures d’assemblage; Tuyaux et raccords; Tissus et cordages; Fils et câbles; Pièces mécaniques de chantier; Matériaux filtrants; Mécanisme de serrure; Plaques translucides; Réservoir; Dynamo; Batterie; Régulateur.

**Composants artistiques :** Fil métallique; Pièces mécaniques; Pièce de métal récupérée utile; Épais morceau de tissu récupéré; Bol cabossé; Billes de verre; Radio silencieuse; Téléphone de verre noir.

**Reliques de l'Ancien Monde :** Mini-lampe électrique fonctionnelle; Aérosol irritant ancien; Petite sphère à arcs électriques; Manuel de survie illustré de l’Avant-Monde; Boussole de poche; Outil multifonction pliant; Thermomètre électronique; Briquet tempête; Couverture thermique argentée; Chargeur à manivelle.

**Aliments :** Une ration de nourriture de la taille d’un bol; Une portion fraîche de chair de Ronde; une barre dense de protéines d’insectes; une brochette de champignons du mycélium grillés; une galette de racines cuites sur la tôle; un bol de bouillon de champignons fumant.

**Boissons :** Une gourde remplie; Flacon d’eau de mycélium sans marque; une petite flasque d’alcool coupé; une flasque d’alcool fort et âpre.

### Traductions et libellés

Les **56 noms et les 56 descriptions courtes** sont présents dans les quatre langues FR/EN/ES/HU, soit 448 champs de noms/descriptions ciblés. Les anciens libellés français expressifs, y compris articles et tournures longues, sont conservés ; aucun raccourcissement systématique ne leur est appliqué. Les identifiants de code restent internes.

### Compatibilité des sauvegardes

- Les anciens objets supprimés dans les inventaires et stocks de logement sont migrés ou compensés une seule fois, sans création répétée de jetons.
- L'ancien grand sac est remplacé par l'équipement avancé conservé, y compris lorsqu'il était porté.
- Les anciennes livraisons et réserves des chantiers, du casino et de la fosse à insectes sont converties en familles matérielles cohérentes, sans doublon.
- Les œuvres conservées dans les sauvegardes restent individuellement identifiées.

### QA exécutée sur la candidate

- Node : **2 885 / 2 885 tests**, 16 groupes complets, 0 erreur (certains groupes longs ont ete decoupes sans omettre de test).
- Chromium : **inventory326**, **itemhints328**, **hintplace329** PASS, incluant un viewport mobile de 390 px.
- Regressions dediees v0.3.30 : catalogue, cadeaux, migration, alcool, consommation, œuvres et chantiers PASS.
- Validation JS : 567 modules, 13 quartiers, 103 ressources runtime, zero erreur.
- Traductions : **52 608 textes**, quatre langues, PASS.
- Tweego 2.1.1 / SugarCube et verification commerciale audio : PASS; HTML SHA-256 `3d7b8facf90a004774655ac6c6c7c3b7f86ae1b66d3976475fa65d8790a5c42a`.

### Limites et statut de validation

Ce changement touche plusieurs systèmes à la fois. Aucun téléphone Android physique ni sauvegarde réelle fournie par un joueur n'a été testé. La suite de régression n'est pas un nouvel audit de l'équilibrage économique à long terme. La livraison reste donc **candidate**, même si les contrôles automatiques sont verts.
