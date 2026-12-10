# Extension narrative — Vies entremêlées

Le numéro de la livraison est défini uniquement dans `src/version.json`. Cette extension part de la base v0.1.171 et conserve tous ses fichiers, sons, images et systèmes météorologiques.

## Contenu

- 50 histoires inédites : 17 relations et dépendances, 17 pouvoir et corruption, 16 vie communautaire.
- 119 scènes et 305 choix écrits. Dix histoires en une scène ; quarante arcs de deux à cinq scènes, avec des embranchements qui peuvent éviter certaines étapes.
- Français, anglais, espagnol et hongrois : 906 clés narratives par langue, plus sept chaînes d'interface par langue.
- Rencontres avec des adultes persistants déjà présents dans le Bastion ; distribution compatible avec leurs métiers et leurs disponibilités, sans assimiler profession et morale.
- Conséquences sur les personnes concernées, rappels en conversation et, selon les choix, effets réels sur les besoins, les jetons, la réputation locale, l'espoir collectif et les pressions économiques temporaires.

## Fonctionnement

Les trois familles rejoignent le système ContextEvents par trois entrées agrégées. La chance générale de rencontre existante est préservée. Les suites se débloquent après un délai, puis doivent encore être tirées dans le pool lorsque leurs conditions sont réunies. Elles ne s'enchaînent pas automatiquement.

Le moteur conserve les rôles, les drapeaux des choix et les dernières conséquences. Six fils peuvent être ouverts à la fois ; les suites restent accessibles à cette limite. Une personne temporairement indisponible retarde la scène ; une personne morte n'est pas remplacée. Les choix terminaux ferment définitivement leur histoire.

Un acte secret ne donne pas aux PNJ un savoir automatique. Les témoins réagissent selon leur personnalité autant que selon les avantages qu'ils reçoivent. Il n'y a pas de nouveau score global du bien ou du mal.

## Édition et construction

Les onze fichiers `build/narratives/*.txt` regroupent les textes dans les quatre langues et la configuration des scènes. `build/build-living-stories.mjs` en produit les fichiers JavaScript et le catalogue technique, avec vérification des variables, destinations, rôles et durées. La construction JavaScript habituelle appelle ce compilateur avec le manifeste par défaut.

Le ZIP contient le code généré et ses sources éditoriales. Il n'ajoute pas de fichier binaire Tweego, de HTML compilé à distribuer ou d'APK. Les images et les neuf pistes audio de la base précédente sont inchangées.

## Contrôles

487 tests déterministes réussis sur 487, en huit lots : les 454 contrôles existants et 33 nouveaux. Le parcours exhaustif couvre les 119 scènes, les 305 choix distincts et 395 chemins structurels complets, pouvant aboutir à 165 identifiants d'issue. Cela ne signifie ni 395 récits indépendants ni 395 campagnes humaines.

Le bundle JavaScript contient 319 modules validés. Les nouveaux écrans ont été contrôlés dans Chromium avec SugarCube, sur écran large et mobile, dans les quatre langues. Pour les limites de cette vérification et les commandes reproductibles, voir `QA-LIVING-STORIES.md`.

Catalogue en français : `CATALOGUE-HISTOIRES.md`. Documentation du moteur et règles d'écriture : `LIVING-STORIES.md`.