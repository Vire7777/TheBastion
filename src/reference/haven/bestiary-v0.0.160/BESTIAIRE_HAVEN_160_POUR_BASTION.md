# SOUPIR — Bestiaire transversal : référence vérifiée dans Haven v0.0.160

**Statut : dossier d’observation documentaire, pas nouvelle version de The Bastion.** Le ZIP `SOUPIR: The Bastion v0.2.040` n’a pas été modifié. Dossier à intégrer au futur `src/docs/history/notes-techniques/BESTIAIRE-TRANSVERSAL-SOUPIR-HAVEN.md` lors d’une version autorisée.

## Provenance et limites

- **Source inspectée** : archive **intégrale** Godot `Soupir_In_Search_Of_Haven_FULL_v0.0.160(1).zip` ; 325 entrées, contrôle CRC ZIP réussi.
- **Comparaison** : source de *The Bastion* v0.2.040, 959 fichiers, contrôle CRC réussi ; registre `src/javascript/10-core/06-canon-registry.js` et mémo `src/docs/history/notes-techniques/BESTIAIRE-TRANSVERSAL-SOUPIR-HAVEN.md`.
- Le **patch v0.0.158** n’était pas suffisant ; le jeu v0.0.160 complet fournit les sources.
- La présence d’un nom dans une **liste de dangers** ne prouve pas que la créature a un comportement autonome, un affrontement, une anatomie ou une illustration dédiée.
- La recherche nominale dans les **trois manuscrits français** (`src/reference/books/fr/SOUPIR-1/2/3-FR.docx`) ne permet pas de qualifier les nouveautés de canon littéraire, sauf les Cendriers (tome III, chapitre 8). Les noms de fiction doivent être traités comme inventions/éléments de Haven tant qu’ils ne sont pas confirmés autrement.

## Espèces et formes de vie supplémentaires non inscrites dans le registre v0.2.040

| Nom | Lieux recensés dans Haven | Certitude / mécanique |
|---|---|---|
| **Vipère de suie** | plaine, colline (rare), forêt, marais | Répertoriée comme danger potentiel dans les biomes ; aucune mécanique individualisée propre à la vipère identifiée. |
| **Criquets aux ailes dentelées** | plaine | Sur place plusieurs phases, peut détruire des vivres marqués locust_food dans le stock commun : exposition minimale 2 phases, probabilité initiale 30 % (croît par phase, plafonnée à 78 %), 1 à 3 unités selon exposition. |
| **Fleurs de verre** | plaine, colline, plaine brûlée (occasionnel) | Présentes dans les listes de dangers ; pas d’effet comportemental dédié identifié. |
| **Frelons-fumée** | colline, montagne | Dangers de terrain nommés ; aucune mécanique individualisée constatée. |
| **Tisseurs gris** | forêt, forêt dense (colonies massives) | Dangers de terrain nommés ; colonies massives évoquées en forêt dense ; aucune mécanique individualisée constatée. |
| **Mange-Fer** | montagne, forêt brûlée | Après au moins 3 phases sur une case concernée, peut détruire du matériel/objets marqués metal, y compris inventaires personnels : chance initiale 25 %, maximum 65 %, 1-2 unités selon exposition. |
| **Cendriers** | colline, montagne, plaine brûlée, forêt brûlée, mine abandonnée (fréquents) | **Canon roman III**. Menace de terrain dans Haven ; pas de routine individualisée détectée. Dans le roman III ch.8, organismes à corps segmenté, camouflés en débris, s’accrochant et mordant, douloureux. |
| **Poche-Noire** | marais | Ressource récoltable. Combinée à des insectes en appâts pour chasse aux rongeurs (une Poche-Noire + un lot d’insectes donnent deux appâts). |
| **Broutemousse** | colline, zones rocheuses (description d’objet) | Ressource récoltable ; utilisée notamment dans une couverture de peaux avec Voilard et lianes. |

**Important :** Les **Cendriers** apparaissent déjà dans quelques dialogues et documents du Bastion, mais ils n’ont pas de fiche biologique dans son registre canonique. Les **huit autres appellations** du tableau ne sont pas présentes nominativement dans les fichiers textuels `.js` et `.md` de la v0.2.040. Cela ne signifie pas que ces espèces n’existent pas dans l’univers ; seulement qu’elles n’y sont pas encore documentées/programmées par leur nom.

## Ressources iconographiques

Trois illustrations de Haven existent et sont incluses dans `illustrations/` de ce dossier : `black_pocket.png`, `broutemousse.png` et `voilard.png`. Elles donnent des **indices visuels**, pas des paramètres de comportement :

- **Poche-Noire** : poche sombre, organique et bulbeuse à excroissances ; le code classe son objet comme **matériau** de marais.
- **Broutemousse** : visuel de deux petits mammifères trapus, couverts de mousse ; le code classe l’objet comme **matériau** de colline, utile à la confection d’une couverture.
- **Voilard** : déjà classé `gameOriginal` par le canon du Bastion ; l’objet de Haven est une ressource de colline et peut être utilisé comme peau.

N’inférer ni régime alimentaire, ni reproduction, ni venin, ni pouvoir surnaturel de ces illustrations seules. D’éventuelles illustrations manquantes ne doivent pas être inventées et attribuées à Haven.

## Mécaniques réellement observées dans Haven

- **Criquets aux ailes dentelées** : `scripts/terrain_definitions.gd`, `PERSISTENT_DANGER_EFFECTS`; sur les plaines, une exposition ≥ 2 phases donne un risque de pertes de vivres dans l’inventaire commun (30 % initial, +12 points par phase, maximum 78 % ; jusqu’à 3 unités selon la durée). Exécution dans `scripts/game_state.gd`, fonction `resolve_environmental_inventory_hazards`.
- **Mange-Fer** : en montagne ou forêt brûlée, exposition ≥ 3 phases ; destruction de ressources/objets portant le tag `metal` dans l’inventaire partagé ou personnel (25 % initial, +10 points par phase, maximum 65 % ; jusqu’à 2 unités).
- **Autres nouvelles appellations** : listes de dangers affichées selon le biome ; aucune procédure propre de rencontre ni moteur d’IA des espèces identifié dans cette archive.
- **Poche-Noire / Broutemousse / Voilard** : apparition comme ressources de terrain, inventaire et recettes ; ne pas les confondre avec un simulateur de populations animales.

## Comparaison avec le canon actuel de The Bastion

Déjà intégrés au registre : **Verriers, Ignifères, Mange-Douce, Crocheuses, Rondes, Voilards**, Bourdon/mycélium. Le Voilard est explicitement une invention du jeu (`gameOriginal`), non une espèce attestée dans les romans. Parmi les découvertes de Haven, **Cendriers** a une source romanesque ferme : *SOUPIR III*, chapitre 8, décrit un organisme à corps segmenté, presque indistinct des débris, qui s’agrippe et mord. C’est une source de descriptions supérieure à toute improvisation à partir du nom.

**Aucune correspondance établie entre les Fleurs de verre et les Verriers** : conserver deux entrées distinctes tant qu’une source ne montre pas une relation.

## Règles de reprise pour une prochaine version du Bastion

1. Copier les **données constatées**, pas directement les scripts Godot dans SugarCube.
2. Préserver distinctement le canon des romans, les inventions de Haven et les créations du Bastion. Ne pas attribuer un comportement inventé à une source.
3. Faire le choix éditorial et technique : ajouter seulement des fiches encyclopédiques ou développer de vrais événements observables avec PNJ et conséquences.
4. Toute rencontre dans le Bastion doit respecter `ContextEvents/PublicEvents`, `EventLedger`, `SocialFabric021`, les présences réelles de PNJ, le calendrier et les tests existants. L’écologie des alentours ne signifie pas une apparition automatique à l’intérieur des murailles.
5. Ne jamais altérer le statut canonique ni la biologie de la Mange-Douce, des Verriers ou des Ignifères.
6. Incorporer ce dossier dans `src/build/` à l’occasion d’une future version, sans modifier rétrospectivement le ZIP officiel v0.2.040.

## Sources internes pour contrôle

`reperes_source/` inclut des copies exactes de : `terrain_definitions.gd`, `resource_definitions.gd`, `inventory_definitions.gd`, `special_tile_definitions.gd`, `crafting_definitions.gd`, `event_definitions.gd` et `game_state.gd` de Haven. Le manifeste JSON identifie les noms de fichiers, SHA-256, entrées et positions de code. Le dossier inclut également la version originale du bestiaire du Bastion en `bastion_actuel/`.
