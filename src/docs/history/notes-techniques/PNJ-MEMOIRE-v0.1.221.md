# SOUPIR: The Bastion — mémoire des PNJ (v0.1.221)

## Objectif

Premier lot narratif après les corrections de sauvegarde v0.1.220. Préparer le cycle générique « accident → dette → action du joueur → témoignage au Conseil » de la version suivante, sans écrire une intrigue privilégiée pour un ouvrier précis.

## Fondations ajoutées

- **EventLedger.forActor(id, options)** : retrouve les faits récents ou archivés auxquels un PNJ a participé, y compris après le roulement des 640 derniers enregistrements et un rechargement v3. Index reconstruit en mémoire et **non dupliqué dans les sauvegardes**. La lecture normale est limitée aux faits connus de l'observateur ; `internal:true` est réservé aux règles du moteur. Filtrage par `tags`, `sinceDay` et `limit`.
- **NPCLife / NPCState.setStatus** : biographie compacte créée uniquement si un habitant est touché, plafonnée à **16 faits par PNJ** ; statuts `injured`, `indebted`, `bereaved`, avec expiration facultative. Une blessure ou un deuil affecte déjà l'humeur naturelle du PNJ. Les faits passés restent consultables même après expiration d'un état temporaire. Un deuil est créé automatiquement à la mort d'un proche adulte connu du graphe familial, sans divulguer cette mort au joueur.
- **Impact `npcLink`** : une conséquence issue du journal peut changer l'affinité, la confiance, le respect, la rancune ou la peur d'un PNJ envers un autre, de façon idempotente (événement à identifiant unique). La relation reste dans le graphe social existant. Aucun mineur ne peut être débiteur, créancier ou cible d'un tel impact ; l'ajout de liens est plafonné.
- **NPCLife.createDebt** : premier point d'entrée générique de dette entre adultes, avec identifiant d'événement et préférence de confidentialité. Une même dette ne peut pas être appliquée deux fois. Il ne s'agit pas encore d'un tick d'autonomie sociale ; les cas narratifs seront raccordés lors des versions suivantes.
- **LivingStories.findCast** : une description de rôle peut maintenant préciser `preferHistory` (une ou plusieurs étiquettes) et `withinDays` (par défaut 14). Le moteur privilégie un PNJ dont le passé correspond, sans exclure les autres si aucun candidat n'est disponible. Aucune action aléatoire supplémentaire lors des simples vérifications d'éligibilité.
- **Incident existant « ouvrier blessé » aux Ateliers** : émet maintenant un fait biographique vérifiable et connu du joueur, puis donne un état `injured` temporaire au personnage effectivement impliqué. Aucun personnage particulier n'est nommé en dur.
- **Carnet des personnes** : bouton dans la barre latérale après accès à la carte. Liste des habitants dont le nom est déjà connu, puis fiche présentant les faits **réellement appris** par le joueur. Quatre langues pour l'interface. La consultation ne modifie ni l'horloge ni l'état SugarCube, et n'effectue aucun commit coûteux sur clic de navigation. Les comptes rendus ne révèlent jamais la vérité secrète d'un événement.

## Compatibilité et limites

- Format externe des sauvegardes : **v3**, révision de schéma interne existante conservée.
- Les anciennes sauvegardes v3 ne reçoivent de champs `lifeHistory` qu'au moment où un événement concerne le PNJ. Les faits déjà détruits dans d'anciennes versions restent irrécupérables.
- Les statuts et la mémoire sont désormais exploitables par le casting, mais **la chaîne complète accident → dette → témoin au Conseil ne fait pas partie de cette livraison** : c'est l'objectif de v0.1.222.
- Pas encore de tick autonome entre PNJ, ni de généralisation aux 50 Vies entremêlées existantes, ni de simulation de 90 jours certifiant une augmentation de l'état sauvegardé inférieure à 10 %.
- Les essais F5 sous HTTP persistant Windows et les tests APK Android restent à valider sur les appareils réels. Un smoke Chromium isolé ne vaut pas une validation des redémarrages brutaux.

## Tests automatisés

Le nouveau test `tests/suites/npc-life-history-221.test.mjs` ajoute **8 scénarios** : observation d'une blessure, fait conservé au jour 30 après rotation du journal et aller-retour de sauvegarde v3, confidentialité, dette entre adultes exactement une fois, deuil d'un proche, plafond de biographie, casting basé sur le passé, exclusion des mineurs. Le parcours `tests/browser-smoke-isolated.mjs` vérifie aussi dans SugarCube 2.30 le carnet réel, l'affichage du fait appris, l'absence de fuite d'un secret, le passage et l'heure inchangés et **zéro commit inutile**.

Pour construire : `TWEEGO_PATH=tools/tweego/storyformats node src/build/build-story.mjs --tweego tools/tweego/tweego --output build/SoupirTheBastion.html` depuis la racine du projet. Le ZIP officiel contient `src/` seulement. Le contenu de la bibliothèque (trois romans anglais, manuscrits français et couvertures originales) est conservé.
