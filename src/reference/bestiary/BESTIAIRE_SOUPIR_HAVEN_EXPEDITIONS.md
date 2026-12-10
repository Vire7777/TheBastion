# Bestiaire transversal SOUPIR / Haven — référence de conception des expéditions

**Version documentaire : v0.3.50 CANDIDATE — 22 novembre 2026.** Cette documentation n’active aucune nouvelle rencontre et ne modifie pas le jeu officiel. Elle est écrite pour guider la V2 de l’exploration hexagonale et les futurs convois, sans attribuer des faits inventés aux sources.

## Périmètre et priorité des sources

1. **Romans français SOUPIR I, II, III** contenus dans `src/reference/books/fr/` : référence supérieure pour les espèces littéraires (en particulier les tomes II-III).
2. **Registre du Bastion** `src/javascript/10-core/06-canon-registry.js` et `src/docs/current/CANON-SOUPIR-LECTURE.md` : concepts confirmés et distinctions entre canon romanesque et inventions du jeu.
3. **Haven FULL v0.0.160** (dernière archive complète retrouvée dans les travaux antérieurs) : dossier original conservé dans `src/reference/haven/bestiary-v0.0.160/`, avec fichiers Godot, descriptions de terrains, dangers, ressources, recettes et trois illustrations. Source identifiée : `Soupir_In_Search_Of_Haven_FULL_v0.0.160(1).zip` (325 entrées, SHA-256 `6a9643f450a796ad53f21cccad0ca08307fa7f489b20a9e3f43b121dde945bc6`). L’archive Godot originale n’a pas été retrouvée comme fichier autonome dans cette session ; les extraits déjà archivés dans Bastion ont été lus directement.
4. **Propositions pour le futur mini-jeu** : à ne jamais confondre avec une biologie attestée. Un lieu listant un danger n’implique ni la présence garantie d’une créature, ni un comportement autonome.

**Précaution :** les Brûleurs sont une faction humaine ; le Bourdon et la Mort Blanche relèvent du réseau mycélien. Ils doivent figurer dans les tables de rencontres et d’ambiance, mais pas être classés comme espèces animales.

## Inventaire de la documentation

- **Six fiches préexistantes** dans le registre principal : Rondes, Crocheuses, Mange-Douce, Verriers, Ignifères, Voilards.
- **Neuf fiches additionnelles** issues de l’audit Haven v0.0.160 : Vipère de suie, Criquets aux ailes dentelées, Fleurs de verre, Frelons-fumée, Tisseurs gris, Mange-Fer, Cendriers, Poche-Noire, Broutemousse.
- **15 fiches en tout**, dont certaines sont des ressources ou organismes de nature indéterminée et non des créatures animées.

## A. Espèces, organismes et productions déjà connus de The Bastion

### Rondes

- **Statut :** `novelCanon` — Production organique du réseau mycélien.
- **Description établie :** Excroissances vivantes du réseau ; elles peuvent gonfler, arriver à maturité et exploser. La récolte donne une ressource précieuse mais expose à des projections corrosives. Le sol et le Bourdon peuvent donner des signes avant-coureurs.
- **Habitat / contexte :** Extérieur, champs de Rondes ; dans Haven, ressource de marais (liste des ressources).
- **Rencontres compatibles à concevoir :** Récolte à décision : examiner, choisir la manière de prélever, renoncer. Une explosion peut menacer le groupe ou le véhicule. Pas une bête à combattre.
- **Sources :** SOUPIR I, scène de Ronde et Crocheuses ; SOUPIR II, ouverture ; SOUPIR III, ressources et dangers ; Haven resources:67 et events:169.
- **Limites impératives :** Les modalités numériques de la récolte relèvent de The Bastion. Une case exploitée ne produit plus de Rondes durant cette expédition.

### Crocheuses

- **Statut :** `novelCanon` — Prédateurs filamenteux associés au réseau.
- **Description établie :** Corps effilés, rapides, sans tête ni yeux reconnaissables ; filaments torsadés, chair et fibres d’aspect végétal. Elles peuvent se dissimuler dans le bois et fondre brutalement sur une proie ; leur attaque est extrêmement dangereuse.
- **Habitat / contexte :** Lisières, forêts, abords des Rondes ; Haven les associe à la forêt.
- **Rencontres compatibles à concevoir :** Privilégier traces, silence, dissimulation, fuite, abri ou protections plausibles. L’affrontement direct ne doit pas devenir un combat banal.
- **Sources :** SOUPIR I, scène d’observation d’une attaque (vers paragraphes 265-276 du DOCX FR) ; SOUPIR II, attaque de convoi ; Haven terrain_definitions.gd:59.
- **Limites impératives :** Toute échappatoire doit rester cohérente avec la vitesse et la gravité attestées dans les romans.

### Mange-Douce

- **Statut :** `novelCanon` — Masse vivante prédatrice.
- **Description établie :** Masse molle, jaunâtre, qui attire et apaise sa proie par une sensation trompeuse ; la lourdeur puis la paralysie s’installent avant la digestion. Elle n’est ni une drogue, ni une ressource de commerce ordinaire.
- **Habitat / contexte :** Dans Haven, danger possible en plaine, forêt, forêt dense et marais ; le roman II la montre en extérieur.
- **Rencontres compatibles à concevoir :** Observer à distance, identifier l’attraction, contourner ou tenter un secours. La menace peut être présente sans attaque immédiate.
- **Sources :** SOUPIR II, chapitres 5-6 ; Haven terrain_definitions.gd:19 et event_definitions.gd:52.
- **Limites impératives :** Ne pas inventer un effet hallucinogène de type potion ; ne pas rendre le contact sans danger.

### Verriers

- **Statut :** `novelCanon` — Hybrides plante/animal/champignon.
- **Description établie :** Organismes gélatineux translucides, très faiblement lumineux, adhérant aux parois ; l’intérieur montre des structures et de petits insectes lentement intégrés. Leur beauté silencieuse est une rencontre en soi, pas une menace automatique.
- **Habitat / contexte :** Parois et abris rocheux dans le roman III ; rencontre de route dans Haven.
- **Rencontres compatibles à concevoir :** Observation, admiration, toucher prudent, choix de ne pas les troubler. Ne pas en faire des lézards ni des fleurs de verre.
- **Sources :** SOUPIR III, chapitre 10 Les Verriers ; Haven event_definitions.gd:91.
- **Limites impératives :** Le roman ne justifie pas de les faire attaquer intentionnellement les humains ; un événement dangereux exigera une raison précise et validée.

### Ignifères

- **Statut :** `novelCanon` — Petits reptiles ou salamandres thermiques.
- **Description établie :** Animaux de la taille d’une paume, proches de petits lézards à longue queue ; ils s’immobilisent puis avancent par bonds ou accélérations brusques. Attirés par la chaleur, ils peuvent se rassembler massivement et s’agripper à la peau et aux vêtements, devenant mortels.
- **Habitat / contexte :** Secteurs très chauds, pierre chauffée, plaine brûlée, forêt brûlée ; mine/foyer du roman III.
- **Rencontres compatibles à concevoir :** Observer sans bouger dans certaines circonstances, gérer l’exposition thermique, fuir une concentration, renoncer à un passage. Ils peuvent être fascinants sans devenir inoffensifs.
- **Sources :** SOUPIR III, chapitre 11 Le feu purificateur ; Haven terrain_definitions.gd:138 et event_definitions.gd:134.
- **Limites impératives :** Leur danger dépend du contexte ; ne jamais les représenter comme des spores ou comme du mycélium.

### Voilards

- **Statut :** `gameOriginal` — Petits mammifères arboricoles gris à membrane de vol plané.
- **Description établie :** Petits mammifères gris pouvant planer entre les arbres. Le Bastion les traite comme gibier possible ; Haven les répertorie aussi parmi les ressources de colline, dont la peau sert à confectionner une couverture.
- **Habitat / contexte :** Arbres / bordure forestière dans The Bastion ; collines comme ressource dans Haven.
- **Rencontres compatibles à concevoir :** Rencontre calme, curiosité ou fuite ; chasse, piégeage ou préservation selon le choix. Ne pas forcer un combat.
- **Sources :** The Bastion, src/javascript/10-core/06-canon-registry.js (gameOriginal) ; Haven resources:32, items:302, craft:57 et illustration voilard.png.
- **Limites impératives :** Non attestés comme espèce des romans SOUPIR dans le registre actuel.

## B. Entrées supplémentaires retrouvées dans Haven v0.0.160

**Important :** les mentions ci-dessous reproduisent les observations documentées des fichiers d’Haven ; elles ne prouvent pas une IA ou une animation dédiée. La présence de noms évocateurs ne suffit pas à définir venin, attaques, nutrition, morphologie ou reproduction.

### Vipère de suie

- **Classification dans Haven :** danger / animal nommé ; statut documentaire `haven_v0160_source_sans_attestation_roman`.
- **Lieux attestés :** plaine, colline (rare), forêt, marais.
- **Description / aspect :** Aucune anatomie ou conduite vérifiable, hormis le nom de vipère et ses terrains.
- **Comportement ou mécanique vérifiés :** Répertoriée comme danger potentiel dans les biomes ; aucune mécanique individualisée propre à la vipère identifiée.
- **Attestation dans les romans :** Non attestée par recherche nominale dans les trois manuscrits français fournis.
- **Repères de code source :** `scripts/terrain_definitions.gd:16`, `scripts/terrain_definitions.gd:39`, `scripts/terrain_definitions.gd:60`, `scripts/terrain_definitions.gd:99`.
- **Question ou limite pour une rencontre narrative :** Le nom et les habitats sont attestés. Est-elle venimeuse ? Quelle taille, quel comportement et quels signes d’alerte souhaites-tu ? 

### Criquets aux ailes dentelées

- **Classification dans Haven :** danger / insectes ; statut documentaire `haven_v0160_source_sans_attestation_roman`.
- **Lieux attestés :** plaine.
- **Description / aspect :** La forme des ailes est donnée par le nom, pas de détail supplémentaire.
- **Comportement ou mécanique vérifiés :** Sur place plusieurs phases, peut détruire des vivres marqués locust_food dans le stock commun : exposition minimale 2 phases, probabilité initiale 30 % (croît par phase, plafonnée à 78 %), 1 à 3 unités selon exposition.
- **Attestation dans les romans :** Non attestés par recherche nominale dans les trois manuscrits français fournis.
- **Repères de code source :** `scripts/terrain_definitions.gd:17`, `scripts/terrain_definitions.gd:224`, `scripts/game_state.gd:2079`.
- **Question ou limite pour une rencontre narrative :** Les sources suffisent pour les faits décrits, mais ne définissent pas un moteur complet de rencontre.

### Fleurs de verre

- **Classification dans Haven :** danger / végétal ou organisme floral (type exact non établi) ; statut documentaire `haven_v0160_source_sans_attestation_roman`.
- **Lieux attestés :** plaine, colline, plaine brûlée (occasionnel).
- **Description / aspect :** Ne pas assimiler automatiquement aux Verriers, organismes canoniques distinctement nommés.
- **Comportement ou mécanique vérifiés :** Présentes dans les listes de dangers ; pas d’effet comportemental dédié identifié.
- **Attestation dans les romans :** Non attestées par recherche nominale dans les trois manuscrits français fournis.
- **Repères de code source :** `scripts/terrain_definitions.gd:18`, `scripts/terrain_definitions.gd:37`, `scripts/terrain_definitions.gd:140`.
- **Question ou limite pour une rencontre narrative :** Sont-elles un organisme passif, tranchant, toxique ou simplement sensible au contact ? Aucun de ces effets n’est encore prouvé par la source.

### Frelons-fumée

- **Classification dans Haven :** danger / insectes ; statut documentaire `haven_v0160_source_sans_attestation_roman`.
- **Lieux attestés :** colline, montagne.
- **Description / aspect :** La biologie et la relation à la fumée ne sont pas explicitées par les sources.
- **Comportement ou mécanique vérifiés :** Dangers de terrain nommés ; aucune mécanique individualisée constatée.
- **Attestation dans les romans :** Non attestés par recherche nominale dans les trois manuscrits français fournis.
- **Repères de code source :** `scripts/terrain_definitions.gd:38`, `scripts/terrain_definitions.gd:119`.
- **Question ou limite pour une rencontre narrative :** Leur anatomie, leur agressivité et le sens de « fumée » ne sont pas décrits. Ont-ils un lien réel avec la fumée ? 

### Tisseurs gris

- **Classification dans Haven :** danger / organisme colonial (taxonomie indéfinie) ; statut documentaire `haven_v0160_source_sans_attestation_roman`.
- **Lieux attestés :** forêt, forêt dense (colonies massives).
- **Description / aspect :** Le code ne dit pas que ce sont des araignées : ne pas attribuer de toile, de poison ou de morphologie inventés.
- **Comportement ou mécanique vérifiés :** Dangers de terrain nommés ; colonies massives évoquées en forêt dense ; aucune mécanique individualisée constatée.
- **Attestation dans les romans :** Non attestés par recherche nominale dans les trois manuscrits français fournis.
- **Repères de code source :** `scripts/terrain_definitions.gd:56`, `scripts/terrain_definitions.gd:78`.
- **Question ou limite pour une rencontre narrative :** Leur nom et leurs colonies sont attestés, mais pas leur morphologie. Sont-ils des insectes, des filaments, ou autre chose ? 

### Mange-Fer

- **Classification dans Haven :** danger / organisme non décrit ; statut documentaire `haven_v0160_source_sans_attestation_roman`.
- **Lieux attestés :** montagne, forêt brûlée.
- **Description / aspect :** Le code établit qu’il attaque le métal, sans établir sa morphologie, sa taille ou sa nature.
- **Comportement ou mécanique vérifiés :** Après au moins 3 phases sur une case concernée, peut détruire du matériel/objets marqués metal, y compris inventaires personnels : chance initiale 25 %, maximum 65 %, 1-2 unités selon exposition.
- **Attestation dans les romans :** Non attesté par recherche nominale dans les trois manuscrits français fournis.
- **Repères de code source :** `scripts/terrain_definitions.gd:121`, `scripts/terrain_definitions.gd:158`, `scripts/terrain_definitions.gd:235`, `scripts/game_state.gd:2080`.
- **Question ou limite pour une rencontre narrative :** Seul l’effet sur le métal est attesté. Quel aspect, taille et mode d’attaque voudrais-tu retenir ?

### Cendriers

- **Classification dans Haven :** insectes / prédateurs canoniques ; statut documentaire `canon_roman`.
- **Lieux attestés :** colline, montagne, plaine brûlée, forêt brûlée, mine abandonnée (fréquents).
- **Description / aspect :** Ne pas les décrire comme de simples résidus inertes : la dissimulation fait partie de leur danger.
- **Comportement ou mécanique vérifiés :** Menace de terrain dans Haven ; pas de routine individualisée détectée. Dans le roman III ch.8, organismes à corps segmenté, camouflés en débris, s’accrochant et mordant, douloureux.
- **Attestation dans les romans :** ATTESTÉS dans SOUPIR III, chapitre 8 « Les Cendriers » ; plusieurs scènes autour de la morsure et de leur camouflage.
- **Repères de code source :** `scripts/terrain_definitions.gd:36`, `scripts/terrain_definitions.gd:120`, `scripts/terrain_definitions.gd:139`, `scripts/terrain_definitions.gd:157`, `scripts/special_tile_definitions.gd:52`.
- **Question ou limite pour une rencontre narrative :** Les sources suffisent pour les faits décrits, mais ne définissent pas un moteur complet de rencontre.

### Poche-Noire

- **Classification dans Haven :** ressource naturelle nommée / nature biologique non définie dans le code ; statut documentaire `haven_v0160_source_sans_attestation_roman`.
- **Lieux attestés :** marais.
- **Description / aspect :** Illustration montrant une poche sombre bulbeuse organique ; classification biologique NON établie par la définition de l’objet.
- **Comportement ou mécanique vérifiés :** Ressource récoltable. Combinée à des insectes en appâts pour chasse aux rongeurs (une Poche-Noire + un lot d’insectes donnent deux appâts).
- **Attestation dans les romans :** Non attestée par recherche nominale dans les trois manuscrits français fournis.
- **Repères de code source :** `scripts/resource_definitions.gd:28`, `scripts/resource_definitions.gd:85`, `scripts/characters/inventory_definitions.gd:297`, `scripts/crafting_definitions.gd:61`.
- **Question ou limite pour une rencontre narrative :** Haven la classe comme ressource de marais. Est-ce une poche organique végétale, une production mycélienne ou autre chose ?

### Broutemousse

- **Classification dans Haven :** ressource naturelle nommée / silhouette animale sur illustration ; statut documentaire `haven_v0160_source_sans_attestation_roman`.
- **Lieux attestés :** colline, zones rocheuses (description d’objet).
- **Description / aspect :** Illustration représentant deux animaux trapus de type rongeur couverts de mousse ; le code le traite comme un matériau, sans comportement animal simulé.
- **Comportement ou mécanique vérifiés :** Ressource récoltable ; utilisée notamment dans une couverture de peaux avec Voilard et lianes.
- **Attestation dans les romans :** Non attesté par recherche nominale dans les trois manuscrits français fournis.
- **Repères de code source :** `scripts/resource_definitions.gd:36`, `scripts/resource_definitions.gd:82`, `scripts/characters/inventory_definitions.gd:307`, `scripts/crafting_definitions.gd:57`.
- **Question ou limite pour une rencontre narrative :** L’image représente deux animaux recouverts de mousse mais Haven les code comme ressource. Souhaites-tu en faire une espèce animale vivante explicitement rencontrable ?

## C. Autres ressources, milieux et entités génériques

Haven répertorie aussi **insectes**, **rongeurs**, **champignons**, **plantes médicinales**, **racines**, **lianes**, **bois**, **fer**, **pierre**, **charbon**, **ferraille**, etc. Ces termes sont des catégories de ressources ; on ne peut pas les convertir automatiquement en nouvelles espèces. Les milieux observables dans Haven comprennent plaine, colline, forêt, forêt dense, marais, montagne, plaine brûlée, forêt brûlée et eau. **Boue de cendre** et **sol instable** sont des propositions d’environnements pour le futur mini-jeu, distinctes d’une créature et à ne pas faire passer pour des types officiellement nommés par Haven.

## D. Contrat d’utilisation par les futures expéditions

1. **Séparer terrain et rencontre.** Une case porte un terrain (forêt, clairière, lac, colline, boue de cendre, sol instable, etc.) et peut contenir un organisme, une ressource ou une situation. Les rencontres précisent si elles sont paisibles, neutres, dangereuses ou inconnues ; ne pas limiter le bestiaire aux monstres.
2. **Respecter le canon.** Les Verriers peuvent être essentiellement contemplatifs ; les Crocheuses ne sont pas des petits ennemis ordinaires ; les Ignifères peuvent devenir mortels en nombre ; la Mange-Douce est une masse prédatrice ; les Fleurs de verre ne sont pas des Verriers.
3. **Difficulté moyenne, pas exclusion.** Une carte facile peut comporter un danger extrême localisé, mais les chances, la densité des menaces et la structure de la carte sont en moyenne moins rudes. Les ressources et créatures suivent les biomes plausibles.
4. **Une ressource finie ne renaît pas sur une revisite.** Toute case de Rondes exploitée, même partiellement, devient non récoltable pour le reste de l’expédition ; même principe pour les caches fouillées, les gisements consommés et les ressources limitées. Une seconde visite peut encore déclencher une conséquence persistante ou une menace, jamais recréer du butin.
5. **Revisite persistante.** Ne pas rejouer la scène initiale comme si rien ne s’était passé. Laisser une trace selon les choix : case exploitée, menace partie, menace encore présente, passage sécurisé, blessé déposé, obstacle toujours actif. Les nouveaux aléas restent mesurés et contextualisés.
6. **Séparer compétence cartographique et compétences narratives.** La seule compétence qui influence la visibilité des **contours noirs** des hexagones est `navigation`, affichée en FR comme **Orientation**. Niveau 1 = anneau de 1 case, niveau 5 = jusqu’à 5 cases, autour de la position actuelle, limité aux cases réellement présentes dans la forme irrégulière. Cette portée ne révèle **aucun** contenu, organisme, icône ni ressource. Les hexagones visités restent connus. **Observation, Survie, Mycologie, Instinct, etc.** n’influent pas sur cette portée : seulement sur les choix, les réussites, les indices et les effets d’événements.
7. **Choix conditionnels.** Les options dont les conditions de compétence ne sont pas remplies sont invisibles par défaut. Option persistante existante : « Afficher les choix même si non accessibles » pour les révéler grisées avec leur condition. Le texte de scène reste commun ; l’information cachée n’est donnée qu’après sélection d’un choix débloqué.
8. **Humains séparés du bestiaire.** Brûleurs, voyageurs, autres expéditionnaires et bandits sont des rencontres humaines dont les comportements relèvent du système social, pas de l’ecologie animale.
9. **Prototype distinct.** Ces règles sont des spécifications pour une future V2 du laboratoire TEST. La v0.3.50 ne modifie **aucune** rencontre et conserve les missions normales et le prototype v0.3.49.

## E. Questions à faire trancher par l’auteur avant une mise en jeu détaillée

Le dossier source permet de donner un lieu à chaque forme de vie, **pas** de lui prêter de nouvelles propriétés canoniques. Les interrogations prioritaires concernent :

- **Tisseurs gris :** quelle apparence et quel mode de vie ont-ils ? Les sources ne disent pas qu’ils tissent des toiles ni que ce sont des araignées.
- **Fleurs de verre :** quelle est leur nature et quel danger éventuel représentent-elles ?
- **Frelons-fumée :** d’où vient leur nom ? Sont-ils agressifs, et si oui dans quelles conditions ?
- **Vipère de suie :** morsure ou venin, chasse, taille : qu’est-ce qui est canon ?
- **Mange-Fer :** à quoi ressemble l’organisme responsable des pertes de métal ?
- **Poche-Noire et Broutemousse :** s’agit-il d’organismes exploitables, de ressources issues d’animaux, d’animaux vivants rencontrables ? Les illustrations ne tranchent pas toute la biologie.

Ces questions ne bloquent **pas** une documentation factuelle, mais doivent être arbitrées avant d’écrire des événements qui dépendent de leur physiologie.

## F. Fichiers source à conserver pour les contrôles

- `src/reference/haven/bestiary-v0.0.160/BESTIAIRE_HAVEN_160_POUR_BASTION.json` : relevé original 2026 (9 fiches Haven, preuves précises, SHA des extraits).
- `src/reference/haven/bestiary-v0.0.160/reperes_source/` : scripts Godot pertinents recopiés lors de l’audit.
- `src/reference/haven/bestiary-v0.0.160/illustrations/` : Poche-Noire, Broutemousse, Voilard ; aucune autre image ne doit être supposée présente.
- `src/javascript/10-core/06-canon-registry.js` : statut du canon des romans et des inventions du jeu.
- `src/javascript/10-core/07-haven-ecology-041.js` : entrées Haven intégrées comme références uniquement.
- `src/reference/books/fr/SOUPIR-1-FR.docx`, `SOUPIR-2-FR.docx`, `SOUPIR-3-FR.docx` : descriptions littéraires, notamment SOUPIR II ch. 5-6 ; SOUPIR III ch. 8, 10 et 11.

*Fin de référence. Les absences d’information sont intentionnelles et ne doivent pas être remplacées par des suppositions.*
