## Source canonique politique

Le canon politique **accepté par l’auteur** et la feuille de route du Conseil sont dans
`src/docs/current/CANON-POLITIQUE-BASTION.md`.
Lire aussi `src/docs/current/CONSEIL-CONCORDANCE.md` pour les preuves, le parrain candidat et les relations autonomes.
Ne pas réintroduire les élections tous les 90 jours ; utiliser les vacances réelles,
les principes fondateurs, la protection des conseillers et les relations avec le parrain.

# JavaScript build pipeline

The game JavaScript order is defined explicitly by `javascript-manifest.json`.
The numeric directory and file prefixes remain useful for humans, but they are
no longer the build contract.

The tools use only the Node.js standard library. No package installation is
required.

## Single version source

Career balance reports must account for non-cash privileges as well as wages. The canonical perk matrix and valuation rules live in `src/docs/current/CAREER-BENEFITS.md`; update that document whenever a career privilege changes.

The current game version is declared **only** in `src/version.json`. The
deterministic bundle injects `setup.GAME_VERSION` from that file at build time,
and tests/browser smoke read the same source. Do not hard-code the current
release number in runtime modules or tests.

## Runtime assets manifest

`src/build/assets-manifest.json` is the source contract for runtime assets. The
validator checks that every literal `assets/...` reference in JavaScript, Twee
and CSS is declared exactly once. When `build-story.mjs` receives an assets
directory, every manifest entry marked `required` must exist before Tweego is
invoked. Extra files may exist in a development assets directory, but undeclared
source references are a build error.

## Validate the source tree

Run from the project root, the directory that contains `src`:

```sh
node src/build/validate-javascript.mjs
```

The validator fails when:

- gameplay code reads or writes `State.variables` directly;
- gameplay code calls a domain `.root()` method;
- gameplay code chains a property directly from `record()`;
- a transitional `record()` view is used without an explicit ensure marker;
- code assigns to a semantic getter instead of using its mutation API;
- a manifest file is missing from `src/javascript`;
- a JavaScript source exists but is absent from the manifest;
- module IDs or paths are duplicated;
- an `after` dependency is missing, cyclic or placed in the wrong order;
- a source file contains invalid JavaScript syntax;
- two files assign the same `setup.*` symbol without an explicit allowance;
- an old collision allowance no longer corresponds to real code;
- JavaScript contains tab indentation or trailing whitespace;
- social dialogue tables quote identifier-safe object keys inconsistently;
- two translation source blocks declare the same language/key;
- runtime source references an asset absent from `assets-manifest.json`.

Intentional cross-file overrides must be documented in `allowedOverrides` with
the exact source file, destination file and reason. The current manifest lists **20 approved intentional overrides**. Eight former `NPC.updateAllLocations` wrappers were replaced in v0.2.087 by `NPCScheduleHooks` with explicit ordered registrations. Each is
explicitly documented in `javascript-manifest.json`, and the validator checks
that every allowance still corresponds to a real code override. Do not assume
that the module list is alphabetical or that there are no overrides.

## Build the deterministic bundle

```sh
node src/build/build-javascript.mjs
```

The default output is:

```text
build/the-bastion.js
build/the-bastion.js.sha256
```

The bundle contains every declared module in manifest order. It does not use a
timestamp, so identical sources and an identical manifest produce identical
bytes and the same SHA-256 hash.

A different output may be selected explicitly:

```sh
node src/build/build-javascript.mjs --output ../../temporary/the-bastion.js
```

The output path is resolved relative to `src/build`.

## Adding or moving JavaScript

1. Add or move the file under `src/javascript`.
2. Add or update its entry in `javascript-manifest.json`.
3. Place it at the exact required position in the `modules` array.
4. Declare important initialization dependencies in `after`.
5. Run the validator before building.

Do not add a file only by choosing a numeric prefix. An undeclared file is now
considered a build error.

## Tweego / build complet

Le build final est reproductible depuis le src avec le script dédié :

```sh
TWEEGO_BIN=/chemin/vers/tweego \
TWEGO_PATH=/chemin/vers/storyformats \
node src/build/build-story.mjs --output build/SoupirTheBastion.html
```

Le `src` inclut désormais les 29 illustrations requises et le favicon. Par défaut, le build
utilise `src/assets` et `src/favicon.ico` sans dépendre d'un ancien dossier `build`.
`--assets`, `--favicon`, `BASTION_ASSETS_DIR` ou `BASTION_FAVICON` permettent de les remplacer.
Le script valide d'abord l'architecture et le manifeste d'assets, reconstruit le bundle JavaScript
déterministe, vérifie puis copie les ressources locales, puis appelle
Tweego avec les passages, styles et bundle. Il écrit également un fichier
`.sha256` pour le HTML final. Les mêmes valeurs peuvent être passées avec
`--tweego`, `--storyformats`, `--assets` et `--favicon`.

## Packs de langue (chargement de la seule langue choisie)

Par défaut, le build sort les textes français, espagnols et hongrois du HTML :

- `build/SoupirTheBastion.html` contient le moteur et l'anglais (~10 Mo au lieu de ~16 Mo) ;
- `build/assets/i18n/fr.js`, `es.js` et `hu.js` contiennent chacun une langue (~1,9 Mo).

Un petit script placé dans `<head>` lit la langue retenue (`localStorage`
`soupir-the-bastion.language`, sinon la langue du navigateur) et charge le pack
correspondant avant le démarrage de SugarCube. Changer de langue en jeu charge le
pack demandé puis rafraîchit l'écran ; `setup.setLanguage()` renvoie une promesse
résolue une fois la bascule faite. Un pack dont la version ne correspond pas à
`setup.GAME_VERSION` est refusé.

`src/build/language-packs.mjs` choisit seul les modules à sortir : un module n'est
placé dans un pack que si toutes ses écritures de texte visent une seule langue
(fr, es ou hu). Il n'y a donc rien à déclarer quand on ajoute un fichier de textes.

Le HTML ne fonctionne donc plus seul : il faut distribuer le dossier `build/`
entier (HTML + `assets/`). Pour un fichier unique contenant les quatre langues
(test navigateur isolé, envoi rapide) :

```powershell
$env:BASTION_INLINE_LANGUAGES="1"; node src\build\build-story.mjs --tweego tools\tweego\tweego.exe --output build\SoupirTheBastion.html
```

## Distribution (itch.io, web, Android)

Avec les packs de langue, le jeu est un dossier : le HTML **et** `assets/`.
Ne distribuez jamais le HTML seul.

- `package-game.bat` (racine) produit `dist/SoupirTheBastion-vX.Y.Z-web.zip`
  à partir du dernier build : `index.html` (le HTML renommé), `assets/` et
  `favicon.ico`, sans les fichiers `.sha256`. Le dossier `dist/web/` permet de
  tester le contenu exact du zip. Sur itch.io : projet HTML, envoyer le zip et
  cocher « This file will be played in the browser ».
- Android : `mobile/.../mettre-a-jour-android.bat` appelle
  `node src/build/package-game.mjs --mobile www`, qui recopie le build dans
  le dossier `www` de Capacitor avant `npx cap sync android`.

Le script refuse un build dont la version diffère de `src/version.json`.

## Points d'extension (`setup.Extensions`)

Un module ne réaffecte plus une fonction appartenant à un autre fichier. Le module
propriétaire la déclare extensible, et chaque extension ajoute une couche :

```js
// module propriétaire
setup.Extensions.extensible("Warehouses.renderPanel");

// module qui l'enrichit
const previous = setup.Extensions.current("Warehouses.renderPanel");
setup.Extensions.wrap("Warehouses.renderPanel", "district.lower-district.underworld-fence", function (container) {
    previous.call(this, container);
    /* ajout */
});
```

`setup.Extensions.list("Warehouses.renderPanel")` montre les couches dans l'ordre.
`allowedOverrides` est vide et doit le rester : le validateur refuse toute
réaffectation d'une même fonction depuis deux fichiers.

## Noms de fichiers et d'espaces de noms

Un fichier ou un objet `setup.Xxx` porte le nom de ce qu'il fait, jamais le numéro
de la version qui l'a ajouté (`underworld-ethos.js`, `setup.UnderworldEthos`). Le
validateur refuse `setup.Xxx123` et les fichiers `…-123.js`. Les anciens noms
(`setup.SocialFabric021`, `setup.Art107`…) n’existent plus depuis la v0.3.92 :
les tests et les benchmarks utilisent les nouveaux noms.
Les clés de sauvegarde (`barJoinedBusiness082`, `clubInspected075`…) et les clés
de traduction gardent leur nom : les changer casserait les parties existantes.

Un quartier peut ranger ses modules en sous-dossiers : seul le manifeste fixe
l'ordre de chargement. Exemple : `81-lower-district/underworld/` (la pègre) et
`81-lower-district/underworld/copy/` (ses textes en quatre langues).

Les fichiers de `tests/suites` et les scripts d'analyse de `tests/` suivent la
même règle (`civic-council.test.mjs`, `qa-language.mjs`). Les scripts d'audit
ponctuels d'anciennes versions sont rangés dans `tests/archive/analysis/` et ne
sont plus lancés. Les dossiers `benchmark-standard-v1` à `v6` sont des
protocoles figés par empreinte SHA-256 (`PINNED_SHA256.json`) : on n'y change que
des noms, jamais la méthode, et on recalcule alors les empreintes en le notant
dans le champ `repinned`.

Les textes français, espagnols et hongrois ne doivent pas rester mêlés au code
dans le même fichier : ils vont dans un fichier par langue (`…-fr.js`,
`…-es.js`, `…-hu.js`), que la compilation range dans le pack de la langue.

## Console de débogage — compilation de développement uniquement (v0.1.217)

**Compilation normale** : le réglage DEBUG et son bouton sont absents du menu,
quand bien même un ancien navigateur aurait conservé `soupirDebug=true`. Les
outils internes ne sont pas actifs. C'est le profil à distribuer au public.

**Compilation locale de développement** (ne pas distribuer) : définir
`BASTION_DEV_TOOLS=1` pour le build, par exemple :

```sh
BASTION_DEV_TOOLS=1 TWEEGO_BIN=/chemin/vers/tweego \
TWEGO_PATH=/chemin/vers/storyformats \
node src/build/build-story.mjs --output build/SoupirTheBastion-dev.html
```

Cela rétablit l'option DEBUG (désactivée par défaut), sa console et les outils
de test. Le drapeau est inscrit dans le bundle au moment de la compilation et
les deux profils produisent des empreintes différentes. Activer une ancienne
préférence ne permet **pas** d'afficher les outils dans le build public.

Le smoke navigateur automatisé s'exécute ensuite sur un HTML compilé :

```sh
CHROMIUM_BIN=/usr/bin/chromium \
node src/tests/browser-smoke.mjs --html build/SoupirTheBastion.html
```

Le smoke démarre un serveur HTTP local, ouvre Chromium headless via CDP,
vérifie le boot réel de SugarCube, le titre, le marqueur de version et échoue
sur les exceptions/erreurs console observées.

## Direction narrative

Les principes confirmes pour les futures histoires a consequences figurent dans
`src/docs/current/NARRATIVE-ROADMAP.md`. Il s'agit d'un plan de contenu futur, non d'une
liste de fonctionnalites deja implementees.

## Architecture commune des quartiers

Les treize quartiers jouables suivent le même contrat de base. Chaque dossier
contient dix modules obligatoires : quatre fichiers de textes et six fichiers
mécaniques. Lorsqu'un de ces fichiers devient réellement trop volumineux, le
manifeste peut déclarer des modules d'extension explicites chargés après le
contrat standard ; ils restent exceptionnels et documentés.

```text
00-<quartier>-texts-en.js
01-<quartier>-texts-fr.js
02-<quartier>-texts-es.js
03-<quartier>-texts-hu.js
10-<quartier>-data.js
20-<quartier>-state.js
30-<quartier>-economy.js
40-<quartier>-career.js
50-<quartier>-events.js
60-<quartier>-interface.js
```

Responsabilités :

- `data` : constantes, catalogues et définitions immuables ;
- `state` : état sauvegardé, cycle de vie et fonctions communes ;
- `economy` : prix, achats, ventes, services, matériaux et petits travaux payés ;
- `career` : embauche, travail régulier, collègues, progression et promotions ;
- `events` : incidents, scènes sociales, enquêtes et activités contextuelles ;
- `interface` : rendu, fenêtres, boutons et macros SugarCube ;
- `texts-*` : textes localisés du quartier.

Une catégorie sans contenu possède tout de même un module explicite. Cela
garantit un emplacement prévisible pour les futures fonctionnalités.

La section `districtArchitecture` du manifeste décrit les treize quartiers. Le
validateur refuse désormais :

- un quartier auquel il manque une catégorie ;
- un nom de fichier non conforme ;
- un module supplémentaire qui n'est ni standard ni déclaré explicitement comme extension du quartier ;
- un ordre différent de `texts → data → state → economy → career → events → interface`.

Les détails du contrat sont également résumés dans
`src/docs/current/DISTRICT-ARCHITECTURE.md`.

### Services partagés à utiliser depuis les quartiers

Les modules de quartier ne doivent pas emprunter les helpers internes d’un
autre quartier. En particulier, la Place centrale n’est plus un pseudo-module
commun. Les primitives transversales vivent dans des services dédiés :

- `setup.DistrictUI` : boutons, lignes d’information, groupes d’actions et
  résultats visuels communs ;
- `setup.ConversationProviders` : registre des extensions de conversation ; chaque
  métier/quartier/système enregistre ses disclosures, groupes d’actions, modes ou
  résolveurs sans ajouter de branche spécialisée au dispatcher mondial ;
- `setup.SocialActions.registerAction()` : registre des actions sociales ; les actions
  communes et les futures extensions enregistrent leur handler sans rallonger un
  dispatcher central à branches `if (actionId === ...)` ;
- `setup.Utils.ensureDefaults()` / `setup.Utils.deepClone()` : initialisation
  sûre des branches d’état ;
- `setup.Careers.createState()` : état de carrière standard ;
- `setup.Careers.buildWorkConversationActions()` et
  `setup.Careers.markWorkConversationTopicClosed()` : plomberie commune des
  conversations de collègues ;
- `setup.Careers.peopleByOccupation()` : sélection cohérente des travailleurs
  persistants ;
- `setup.Careers.selectSupervisor()` et `setup.Careers.createWorkforceHelpers()` :
  résolution commune des responsables, équipes et travailleurs de carrière ;
- `setup.Careers.assessmentKey()` et les helpers de seuil associés : bandes
  d’évaluation professionnelle partagées ;
- `setup.SocialActions.changeRelation()` : mutation relationnelle commune des interactions sociales, avec plafonds anti-farming symétriques pour gains et pertes ;
- `setup.SocialActions.changeWorkRelation()` : conséquences relationnelles professionnelles appliquées intégralement à chaque résultat de travail, sans réutiliser le budget d’une conversation ;
- `setup.NPC.revealPublicName()`, `revealPublicOccupation()` et les helpers de
  faits publics : découverte persistante des informations sur les habitants.

Si un comportement apparaît dans plusieurs quartiers, il doit être ajouté à
un service transversal pertinent plutôt que copié ou rattaché arbitrairement
à un quartier existant.

## Contrats d’état, d’objets et de hasard

Le code de gameplay ne doit jamais lire ou écrire `State.variables`
directement. Les accès passent par l’une des cinq façades :

- `setup.PlayerState` ;
- `setup.WorldState` ;
- `setup.Economy` ;
- `setup.Reputation` ;
- `setup.NPCState`.

Le validateur refuse tout nouvel accès direct hors de
`javascript/10-core/00-state-access.js`. Il refuse également les appels `.root()`,
les chaînages directs depuis `record()` et les mutations de getters sémantiques.
Le contrat complet est décrit dans `src/docs/current/STATE-ACCESS-ARCHITECTURE.md`.

Les objets persistants et commercialisables sont déclarés dans le registre
`setup.Items`. Son API reste dans `40-world/05-items-registry.js`, tandis que
les définitions sont réparties par catégorie (`equipment`, `medical`,
`material`, `relic`, `object`, `tool`, `resource`). `setup.Items.ORDER` conserve
l'ordre historique du catalogue, de sorte que ce découpage ne modifie pas les
listes ou marchés. Les marchés utilisent les vues produites par ce registre au
lieu de maintenir leurs propres définitions concurrentes.

Tout hasard de gameplay passe par `setup.RNG`. `Math.random()` est interdit par
le validateur. Les flux séquentiels sont sauvegardés, les valeurs quotidiennes
sont dérivées de la graine de partie et du jour, et les offres importantes
peuvent être persistées sous une clé nommée. Le choix du type d’événement
contextuel utilise explicitement un flux volatil non sauvegardé : recharger une
même sauvegarde peut donc proposer une autre rencontre, tandis que les acteurs,
les tests et les conséquences d’une rencontre utilisent toujours les flux
persistants.

Les anciennes façades de réputation (`setup.DistrictReputation`,
`setup.BastionReputation`, etc.) sont interdites. Les trois couches de
réputation sont exposées sous `setup.Reputation`.

## Tests automatisés

Deux raccourcis à la racine du projet :

- `test-fast.bat` : validateur + suite sans les tests lents, en parallèle
  (environ 40 secondes). À lancer après chaque modification.
- `test-full.bat` : validateur + suite complète en parallèle (environ
  1 minute), puis les trois tests dans un vrai Chrome. À lancer avant une
  sortie, après `build-game.bat`. `NO_PAUSE=1` évite la pause finale.

Depuis le dossier `src`, les mêmes commandes à la main :

```sh
node tests/run-tests-parallel.mjs --fast      # tests rapides
node tests/run-tests-parallel.mjs             # suite complète
node tests/run-tests-parallel.mjs --workers 8 # moins de processus
node tests/run-tests.mjs                      # suite complète en série (~1 h)
```

`tests/slow-tests.json` liste les tests de plus de 1,5 s, exclus par `--fast`.
Après avoir ajouté des tests lourds, régénérez-le avec
`node tests/run-tests-parallel.mjs --record-timings`. Les variables
`TEST_FILTER`, `TEST_SHARD_COUNT`/`TEST_SHARD_INDEX` et `TEST_PROFILE=fast`
s'appliquent aussi à `run-tests.mjs`.

Tests dans un vrai navigateur (`CHROMIUM_BIN` = chemin de Chrome) :
`tests/browser-smoke.mjs`, `tests/browser-smoke-isolated.mjs` et
`tests/browser-save-reload.mjs`. Le premier fixe la graine du hasard pour que
chaque exécution joue le même monde. Les anciens tests Chrome écrits version
par version sont rangés dans `tests/archive/browser/` et ne sont plus lancés.

La suite charge le bundle dans un environnement SugarCube minimal et contrôle
notamment : le chargement de tous les modules, les compétences référencées, le
registre d’objets, les traductions, les passages, le format de sauvegarde courant, l’interdiction des actions romantiques avec un mineur, l’économie
sur sept jours, les routines de sommeil et de repas, le décès et la libération
d’un logement, la persistance d’une mission, le hasard déterministe et les
composants visuels communs aux quartiers.

## Présentation commune des quartiers

Les structures visuelles communes se trouvent dans
`styles/40-world/05-district-components.css` :

- `.district-shell` ;
- `.district-intro` ;
- `.district-panel` ;
- `.district-actions` ;
- `.district-result` ;
- `.district-roster` ;
- `.district-warning`.

Les feuilles de style des quartiers ne doivent définir que leurs grilles,
cartes ou accents réellement spécifiques. Une règle commune doit être déplacée
dans la feuille des composants plutôt que copiée dans plusieurs quartiers.

## Politique d'historique et rafraîchissements

Le jeu est un jeu à choix irréversibles. `setup.Navigation` configure donc
SugarCube avec un seul moment d'historique et masque les contrôles de retour.
Un rafraîchissement de gameplay doit passer par
`setup.Navigation.refresh(passage)` : cette fonction crée le moment de
remplacement unique afin que les mutations soient immédiatement incluses dans
les sauvegardes, sans conserver une pile de retours en arrière.

`Engine.play()` reste réservé aux véritables changements de lieu ou de passage.
`Engine.show()` et les navigations sans historique ne doivent être utilisés que
pour des changements purement visuels, comme un changement de langue.

Les journaux persistants passent par `setup.Journal`. Ils sont plafonnés sans
tronquer les collections actives qui ont une fonction de gameplay, comme les
sanctions en cours, les annonces immobilières ou les récompenses à récupérer.

## Gate de release de référence

Avant de déclarer une archive `src` comme nouvelle référence, exécuter :

```sh
node tests/reference-release-gate.mjs
```

Ce gate enchaîne la validation d'architecture, toute la suite déterministe en
shards parallèles, la construction du bundle JavaScript, deux simulations de
référence 30 jours `medium` / `hard` sur le profil `established` et deux gates
de survie `newcomer` en `easy` / `medium`. Ces derniers imposent
`--max-death-rate 0` : une mort déterministe de début de partie fait donc
échouer la release au lieu d'être seulement imprimée dans le JSON. Ces quatre
cohortes sont obligatoires avant toute archive de référence. Pour un changement touchant
l'équilibrage, la survie, l'économie ou une milestone, lancer en plus :

```sh
node tests/reference-release-gate.mjs --full-balance
```

Cette variante conserve les quatre cohortes obligatoires puis exécute en plus
la matrice multi-système 30/60/100 jours sur les quatre difficultés et les deux
profils.

Lorsque `TWEEGO_BIN` est configuré, le gate construit désormais également le jeu
complet via `build-story.mjs`; s'il trouve Chromium (ou `CHROMIUM_BIN`), il lance
automatiquement `tests/browser-smoke.mjs`. Pour une machine de release qui doit
obligatoirement fournir ces dépendances, utiliser :

```sh
node tests/reference-release-gate.mjs --require-integration
```

Dans ce mode, l'absence de Tweego ou de Chromium fait échouer la release au lieu
d'être signalée comme un smoke ignoré.

## Audio actuel (navigateur et APK)

Les neuf pistes, dont les deux musiques CC0, sont incluses dans
`src/assets/audio` ; aucun telechargement externe ou installateur n'est
necessaire. Les prises de son de vent, pluie, ateliers, insectes et geoles
sont des derives compresses et prepares pour le bouclage des fichiers fournis.
Le Bourdon utilise le son regulier retenu par le createur.

- Bourdon regulier ; ambiances localisees pour Ateliers, Insectes, Geoles
  et Maison des Assemblees ; pluie et vent en exterieur selon les evenements
  et la meteo persistante ; deux morceaux musicaux reserves a des scenes.
- Deux preferences distinctes, Ambiances sonores et Musique, reglables dans les
  Options SugarCube. Lecture audio apres le premier geste utilisateur.
- Les credits requis (CC BY 3.0 et 4.0) sont consultables depuis les Options.
  Verifier les droits exacts de « Pile of Bugs » avant une publication commerciale.
- Tous les sons et leurs licences/provenances figurent dans `src/SOURCES-AUDIO.md`.
- `src/ECOUTER-LES-SONS.html` permet une preecoute hors ligne des neuf pistes.

ATTENTION : apres le build Tweego, copier `build/assets` avec le HTML dans le
repertoire `www` de Capacitor avant `npx cap sync android`. Remplacer seulement
`www/index.html` ne copie pas les pistes audio.

### Récupération des ressources audio depuis un ancien build Windows

Certaines anciennes configurations utilisent `--assets C:\...\TheBastion\assets`
(ou `BASTION_ASSETS_DIR`) pour les images, sans inclure le dossier `audio`.
Le build complet complète désormais ce répertoire avec les fichiers présents
sous `src/assets` **avant** la validation des ressources : les fichiers
personnalisés conservés dans l'ancien répertoire `assets` ont la priorité,
mais les pistes audio manquantes sont automatiquement fournies par le `src`.
Il ne faut plus copier manuellement les neuf OGG pour compiler le jeu.
Si l'on souhaite les versions exactes des images incluses dans la référence,
utiliser les assets de `src/assets` sans répertoire de remplacement.

### Audio de la version courante

Les boucles de quartier, la musique d'accueil et les interludes sont déjà
rassemblés sous `src/assets/audio` et déclarés dans `assets-manifest.json`.
`build-story.mjs` les assemble automatiquement avec les images. Il ne faut pas
copier manuellement les OGG dans le dossier `assets` racine : si ce dossier
existe, il joue simplement le rôle d'override des fichiers personnels.

Sur Android/Capacitor, après le build Tweego, transférer **tout** le contenu de
`build/assets` vers `www/assets` en plus du HTML. La musique d'accueil
commence après une interaction du joueur (restriction d'autoplay Android/Web).
Les pistes complémentaires sont des créations sonores originales incluses
pour fonctionner hors ligne. Voir `SOURCES-AUDIO.md` et `ECOUTER-LES-SONS.html`.

## Sécurité du runtime et sauvegardes (v0.1.218)

Le bundle JavaScript compilé commence par une directive **`"use strict";`**, avant toute déclaration de version ou de module. Cela fait respecter le mode strict à l'ensemble des fichiers concaténés (E6).

Le format utilisateur demeure **v3**, sans changement de clé SugarCube. Les anciennes parties v3 passent automatiquement de `bastionSchemaRevision = 1` (ou absent) à `2` lors du chargement : migration additive de l'archive d'événements, sans perdre les relations ni les activités. Le module `setup.SaveSystem.SCHEMA_MIGRATIONS` explicite chaque étape. Les anciens formats v2 restent rejetés, faute de schéma authentique permettant de garantir une conversion sûre (E12).

Un moteur de sauvegardes renforcées `setup.SaveSystem.Durable` propose : autosauvegardes SugarCube uniquement aux changements de jour/quartier, copie de secours des slots SugarCube dans IndexedDB après leur écriture, transaction de durabilité stricte si disponible, et restauration **seulement sur consentement** si les slots principaux sont manquants. Il n'écrase pas un conteneur existant et ne récupère pas automatiquement les données après changement de domaine/origine ou désinstallation. La procédure et les limitations WebView figurent dans `docs/history/qa-audits/ANDROID-SAUVEGARDES-QA-v218.md`.

### v0.2.086 : trait Chanceux

Le trait `lucky`, achetable a la creation (5 points), ajuste les probabilites au casino, a la roulette et les chances de retournement de combats a la fosse. Le bonus est calcule au niveau de la mise reelle et depend des politiques des responsables. Le casino reste mathematiquement defavorable au joueur (cible 2, 5 ou 10 % d'avantage maison selon la politique ; variations d'arrondi). Une mise de fosse precedemment defavorable ne devient pas favorable grace au trait, mais certaines anciennes cotes de fosse etaient deja profitables : voir `docs/history/notes-techniques/PROBABILITES-CHANCEUX-v0.2.086.md`. La compilation et la verification utilisent l'environnement Tweego du projet et `TEST_FILTER='v086'`.
