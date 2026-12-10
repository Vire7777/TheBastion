# SOUPIR : connaissances biologiques et frontière avec Haven (v0.2.040)

## Provenance vérifiée

- **SOUPIR, trois romans** : le registre `src/javascript/10-core/06-canon-registry.js` et `src/docs/current/CANON-SOUPIR-LECTURE.md` documentent les espèces et entités ci-dessous. Toujours vérifier la source avant d'écrire leur comportement.
- **SOUPIR: The Bastion** : le Voilard est une création propre au jeu (`gameOriginal`), pas une espèce explicitement confirmée par le roman.
- **SOUPIR: In Search of Haven, patch v0.0.158** : le fichier reçu le 1 novembre 2026 contient **uniquement** `settlement_view.gd`, `group_ui.gd`, les images d'interface du camp et le mode d'installation du patch sur v0.0.157. **Aucun bestiaire ni aucune nouvelle forme de vie n'y figurent.** Il serait incorrect d'attribuer de nouveaux organismes à ce patch. Pour une synchronisation fidèle, il faut la base complète de Haven ou les fichiers spécifiques au bestiaire.

## Espèces / entités connues, utilisables en récit avec prudence

| Nom canonique | Statut / référence | Contraintes rédactionnelles |
|---|---|---|
| Verriers | SOUPIR III ch.10, roman | Hybrides plante/animal/champignon, translucides et gélatineux, luisants, capturent/intègrent de petits insectes. Ni lézards ni spores. Leur présence dans un secteur précis du Bastion serait une **invention de jeu compatible**, non une scène attestée. |
| Ignifères | SOUPIR III ch.11, roman | Petits animaux proches de lézards, attirés par la chaleur, accélérations rapides, risque au contact. Ne pas décrire comme champignons. |
| Mange-Douce | SOUPIR II ch.5-6, roman | Masse vivante prédatrice, attraction sensorielle, engourdissement/paralysie et digestion. **Jamais une drogue**, jamais une « mascotte » domestique. |
| Crocheuses | Romans, canon | Prédateurs filamenteux dangereux ; présager par traces et prudence ; ne pas transformer en rencontre banale dans les quartiers. |
| Rondes | Romans, canon | Productions organiques du réseau ; récolte risquée. Ni insectes ni animaux familiers. |
| Voilards | The Bastion, `gameOriginal` | Petits mammifères gris des arbres, membrane de vol plané ; leur venue dans les défenses peut susciter curiosité, collecte de peaux ou désir de les préserver. **Ne pas présenter comme découverte provenant du patch Haven.** |
| Bourdon | Romans, canon | Vibration permanente du réseau vivant. Sa **cessation temporaire** est une hypothèse narrative extraordinaire inventée pour le jeu ; son interprétation religieuse est une croyance de PNJ, **pas un fait cosmologique prouvé**. |
| Mort Blanche / mycélium | Romans, canon | Réseau organique omniprésent. Ne pas confondre avec un animal isolé ni avec l'eau de mycélium. |

## Règles pour les événements publics v0.2.040+

1. Événement de foule = calendrier **seulement si le joueur reçoit effectivement l'information** (Gazette, rumeur affichée ou présence sur place). L'événement existe sans cela.
2. Ne jamais présupposer qu'un individu absent ou disparu participe : tous les figurants nommés doivent exister et être disponibles au lieu et à l'heure de la scène.
3. Le bestiaire n'est pas un catalogue de monstres à points de vie. Observer un Voilard, craindre un Ignifère et apercevoir un Verrier sont des situations biologiquement différentes.
4. L'interprétation religieuse du Bourdon silencieux demeure multiple et **indécidable** : peur, espoir, catastrophe annoncée, dysfonctionnement ou simple ignorance.
5. Aucune nouvelle espèce attribuée à Haven avant inspection de sa base réellement pertinente.

## Pistes de synchronisation lorsque la base Haven sera fournie

Importer **uniquement** les données confirmées des nouveaux organismes : nom canonique, source/zone du jeu, anatomie, comportement, écologie, danger, relations avec les humains, statut (canon des romans, invention Haven, spéculation en monde). Mettre à jour le registre `setup.Canon`, ce dossier et la batterie de tests de cohérence. Ne pas copier mécaniquement les scripts Godot dans SugarCube.


## Mise à jour vérifiée v0.2.041 — sources Haven intégrales

La source a été complétée : `Soupir_In_Search_Of_Haven_FULL_v0.0.160(1).zip` comprend réellement des définitions de terrains et de ressources. Le dossier autonome `src/reference/haven/bestiary-v0.0.160/` conserve le document complet, l'inventaire JSON, les scripts Godot pertinents et trois illustrations. Cette section **remplace l'ancienne conclusion** selon laquelle les formes de vie Haven étaient indisponibles. Le patch d'interface v0.0.158, lui, reste dépourvu de ces données.

Registre exécutable `src/javascript/10-core/07-haven-ecology-041.js` : `setup.HavenEcology041.ENTRIES` et `setup.Canon.entry('world.haven041.<id>')`. Ces entrées sont une **référence vérifiée**, pas des rencontres automatisées ou des composants d'inventaire jouables.

| Forme de vie / ressource | Habitat attesté dans Haven | Attestation / borne de connaissance |
|---|---|---|
| **Vipère de suie** | plaine, colline (rare), forêt, marais | Répertoriée comme danger potentiel dans les biomes ; aucune mécanique individualisée propre à la vipère identifiée. |
| **Criquets aux ailes dentelées** | plaine | Sur place plusieurs phases, peut détruire des vivres marqués locust_food dans le stock commun : exposition minimale 2 phases, probabilité initiale 30 % (croît par phase, plafonnée à 78 %), 1 à 3 unités selon exposition. |
| **Fleurs de verre** | plaine, colline, plaine brûlée (occasionnel) | Présentes dans les listes de dangers ; pas d’effet comportemental dédié identifié. |
| **Frelons-fumée** | colline, montagne | Dangers de terrain nommés ; aucune mécanique individualisée constatée. |
| **Tisseurs gris** | forêt, forêt dense (colonies massives) | Dangers de terrain nommés ; colonies massives évoquées en forêt dense ; aucune mécanique individualisée constatée. |
| **Mange-Fer** | montagne, forêt brûlée | Après au moins 3 phases sur une case concernée, peut détruire du matériel/objets marqués metal, y compris inventaires personnels : chance initiale 25 %, maximum 65 %, 1-2 unités selon exposition. |
| **Cendriers** | colline, montagne, plaine brûlée, forêt brûlée, mine abandonnée (fréquents) | Canon du roman *SOUPIR III*, ch. 8 : camouflage dans les débris et morsure douloureuse. |
| **Poche-Noire** | marais | Ressource récoltable. Combinée à des insectes en appâts pour chasse aux rongeurs (une Poche-Noire + un lot d’insectes donnent deux appâts). |
| **Broutemousse** | colline, zones rocheuses (description d’objet) | Ressource récoltable ; utilisée notamment dans une couverture de peaux avec Voilard et lianes. |

**Vigilance canonique :** seule l'entrée Cendriers est attestée dans les manuscrits parmi ces neuf nouvelles entrées. Les Fleurs de verre sont distinctes des Verriers. Poche-Noire et Broutemousse sont classés comme matériaux par Haven, et non comme animaux dotés de comportements autonomes. Aucun de ces noms ne justifie à lui seul une apparition à l'intérieur du Bastion. Les originaux sont fournis pour ne plus avoir besoin du ZIP Haven lors des prochaines évolutions.


## Mise à jour documentaire v0.3.50 (expéditions)

Le dossier transversal enrichi et sa version machine figurent dans `src/reference/bestiary/`. Il recoupe les trois romans français, le registre canonique du Bastion et les sources Godot d’Haven v0.0.160, en séparant faits établis, limites et questions de conception. Aucun changement de rencontres ou de mécaniques n’est apporté par cette documentation.
