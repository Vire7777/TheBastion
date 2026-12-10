## État courant v0.2.087 — consolidation technique

Cette version ne modifie pas les règles de gameplay ni les anciennes sauvegardes. Les 8 redéfinitions de `NPC.updateAllLocations` sont remplacées par `NPCScheduleHooks`, qui exécute ses callbacks ordonnés **une fois par tick après la planification de base**. Les exceptions de ce registre sont levées ; les exceptions des `WorldTimeHooks` restent non bloquantes en jeu mais sont consignées dans un tampon non persistant et font échouer les tests s'il n'est pas vidé intentionnellement.

Les trois assertions historiques de tests qui échouaient en v0.2.086 ont été remplacées par des scénarios comportementaux. Les fonctions communes `CasualWorkOutcome.compute` et `IntimacyCore.filteredActions` évitent la duplication de calculs. Les tests v087 vérifient directement les hooks, les sorties, les calculs, les clés de traduction, les invariants et l'ordre.

```sh
node build/validate-javascript.mjs
TEST_FILTER='v087 consolidation' node tests/run-tests.mjs
TEST_FILTER='v086|v085|v084|v083|v082|v081|v080|npc schedule|housing|intimacy|workshops|mycelium' node tests/run-tests.mjs
# Une release complète exige en outre la suite Node en shards et Tweego + Chromium.
```

Ne pas supprimer aveuglément les 139 méthodes `setup.*` et 62 sélecteurs CSS signalés par l'audit statique : leurs usages via alias, accès dynamiques et code historique ne sont pas exclus. Voir `docs/current/ARCHITECTURE.md` et `docs/current/RELEASE-AND-QA.md`. Les notes v0.1.x figurant plus bas sont conservées comme historique, pas comme procédures actuelles.

---

## État courant v0.2.085 — équilibrage et vérification

La **population canonique actuelle est de 180 PNJ** ; les sections v0.1.205 ci-dessous décrivent seulement les anciennes mesures à 130. Les médias actuels comprennent **66 pistes audio avec manifeste et vérification des droits** ; les passages anciens sur 25 sons et des restrictions de l’époque sont conservés **comme historique**, et ne décrivent plus l’état courant du build.

Exécuter depuis `src/` :

```sh
node build/validate-javascript.mjs
TEST_FILTER='v085|casino E1:|v084' node tests/run-tests.mjs
node tests/casino-balance-audit.mjs --rounds=10000 --csv=/tmp/casino-448.csv
node tests/career-balance-audit.mjs --days 30 --runs 2 --difficulty easy,medium,hard --profile guard-veteran --seed balance085
node tests/browser-smoke-isolated.mjs --html ../build/index.html --expect-version 0.2.085 --focus gaming085 --timeout 24000
```

Le banc de survie consomme désormais, si besoin, une ration **réelle** pour libérer l’inventaire lorsque l’eau ne peut pas être achetée. Les données anciennes, réalisées avec l’automate sans cette précaution, restent dans le rapport pour transparence. Le panneau de probabilités est indicatif (mise 5 jetons, joueur et difficulté actifs), sans changement des paris. Les tests Chromium isolés **ne prouvent ni F5 natif ni Android**. Voir `docs/history/notes-techniques/EQUILIBRAGE-SURVIE-CASINO-v0.2.085.md`.

---

# Automated test suite

Run from the `src` directory.

## Routine core regression gate

```sh
node tests/run-all.mjs
```

This is the recommended fast gate after ordinary source changes. It runs the architecture/static validator and the deterministic functional/gameplay regression suite.

Before declaring a release/reference version, run the reference gate with the full integration environment. When `TWEEGO_BIN` is set, the gate compiles the complete story; when Chromium is available it also executes the automated real-browser smoke. Use `--require-integration` on release machines so missing Tweego/Chromium is a failure. The 30/60/100-day balance campaigns remain optional because they are much slower and should not make every small code edit expensive.

## Deterministic functional/regression suite

```sh
node tests/run-tests.mjs
```

The lightweight `run-tests.mjs` orchestrator loads the deterministic JavaScript bundle in a minimal SugarCube-compatible runtime, then registers the domain suites from `tests/suites/*.test.mjs`. It verifies architecture contracts plus representative technical and gameplay behavior. Coverage includes state/save replacement, seeded RNG replay, skills and XP, items and carrying capacity, translations, passages, survival and interrupted actions, housing/storage, tasks, dirty economy (bidirectional scarcity/abundance, availability, credit, debt and irregular wages), dynamic Burner tributes (3–7 day announcements, late revisions, gifts/distributions and world pressure) and reputation, social caps and conversation sessions, mentors, books, training, careers and recruitment, NPC schedules/death, stable behavioural profiles, dominant motivations, bounded social memory, favours/private loans, spontaneous NPC initiatives, visible wealth/poverty cues using Appraisal/Streetwise/Preservation/Crafting, inertial personal pseudo-economies with protected reserves and conserved food/water stocks, external Burner-tribute/sabotage pressure, reciprocal aid requests/repayments and anti-farming guardrails, district access/permits, missions/clues, autonomous Patient Root sabotage (weekly-biased cadence, at most two attempts in any seven-day window, real adult cell actors, access-weighted targets, partial/discovered/caught outcomes, temporary compromise, rumours and world-pressure consequences), player Patient Root operations (contextual briefings, real givers, bounded windows, optional preparations, two methods per target, independent success/detection, shared weekly operation slot, trust-led rewards and immediate Council investigation routing for discovered attempts), graded Council investigations (grade-1 desk files, grade-2 summoned-witness interviews, grade-3+ field scenes/real-NPC questioning, evidence/contradiction notebooks, early potentially-wrong reports and delayed fallout), conversation providers and district presentation, plus drug use/dependence/withdrawal, independent clandestine supply networks, and the complete Expedition Yard lifecycle (calendar, crews, enrollment, departures, choices, reports and persistence).

The tests are physically split by domain (architecture, learning/careers, content/save/debug, economy/events/NPC, recruitment, expeditions, world/survival/housing, social/Council, drugs/simulation). Original numeric ordering is preserved by the orchestrator, so existing slices and shards remain deterministic.

For slow local environments, the same deterministic suite can be executed in exact slices without changing test order:

```sh
TEST_START=0 TEST_LIMIT=30 node tests/run-tests.mjs
TEST_START=30 TEST_LIMIT=30 node tests/run-tests.mjs
```

A name filter is also available for focused work:

```sh
TEST_FILTER='drug|clandestine' node tests/run-tests.mjs
```

See `tests/TEST-COVERAGE.md` for the coverage matrix and the boundary between regression tests, browser smoke tests and balance simulations.

## Real-browser integration smoke

After a full Tweego build, run:

```sh
CHROMIUM_BIN=/usr/bin/chromium node tests/browser-smoke.mjs \
  --html ../build/SoupirTheBastion.html \
 
```

The script serves the compiled build over localhost and drives Chromium through
the DevTools protocol. It validates real SugarCube boot/rendering, including autonomous Patient Root sabotage/rumour, a player Patient Root method-selection/discovered-failure investigation path, and an advanced Council interrogation/report/fallout path, and fails on
page exceptions or browser log errors. This is the reproducible browser
integration layer; deterministic DOM fixtures remain the faster layer used by
`run-tests.mjs`.

## Long-run balance simulator

```sh
node tests/long-run-simulation.mjs
node tests/long-run-simulation.mjs --days 30 --runs 1 --difficulty medium --profile established --summary-only
node tests/long-run-simulation.mjs --days 30 --runs 1 --difficulty hard --profile established --summary-only
node tests/long-run-simulation.mjs --days 30 --runs 8 --difficulty medium --profile newcomer --max-death-rate 0.25 --summary-only
node tests/long-run-simulation.mjs --days 30 --runs 1 --difficulty hard --profile newcomer --max-death-rate 0 --summary-only
node tests/long-run-simulation.mjs --days 100 --runs 20 --difficulty hard
```

By default it runs 30-, 60- and 100-day campaigns across all four difficulty levels. The harness advances the real game clock and survival gauges while combining work XP, earnings, food/water purchases and consumption, sleep, a persistent NPC relationship, book purchases/reading, optional barracks training, and the persistent background expedition calendar/time hook. Simulation results are checked against strict invariants before being summarized: needs remain bounded, resources never become negative, skill levels/XP remain valid, death counts are coherent, and reported shifts agree with persisted career state. Summaries also expose a `deathRate` per cohort. Pass `--max-death-rate <0..1>` when mortality itself is a release contract; the command exits non-zero when any selected cohort exceeds that threshold.

The simulator has two built-in starting-state profiles. `newcomer` mirrors the real admission economy (12 tokens, 2 food rations and 1 water flask) and now uses the game's real archived-identity random character creator for every seeded run. Each newcomer therefore has a deterministic but varied legal age, sex, appearance, age-compatible former occupation, background, traits/age burdens and fully allocated starting skills instead of the old impossible all-zero placeholder. The profile still starts at the bottom of the standardized market career and follows a survival-first routine that uses the communal meal, buys portable supplies and rests rather than knowingly starting heavy work while exhausted; keeping the same career makes difficulty and character-build comparisons interpretable. `established` retains its historical fixed starting state so 60/100-day regression references remain comparable. Omit `--profile` to run both.

## Multi-career newcomer balance audit

```sh
node tests/career-balance-audit.mjs --days 50 --runs 10 --difficulty hard,impossible --profile forge-blacksmith --seed audit
node tests/career-balance-audit.mjs --days 50 --runs 10 --difficulty hard,impossible --profile insect-keeper --seed audit
node tests/career-balance-audit.mjs --days 50 --runs 10 --difficulty hard,impossible --profile guard-veteran --seed audit
```

This focused harness builds legal career-oriented Newcomers, runs the real career shifts and promotions, and snapshots days 1/10/30/50. By default (`--development smart`) a non-control character uses one weekly recovery day to improve a current-job skill through the real barracks training system or an accessible Council book when it can afford to do so. Use `--development none` to isolate work-only progression. The bot also buys essential food/water, pays infirmary debt as soon as it can after essentials, and treats expulsion as a terminal failure. `--runs N` reuses the same profile with N deterministic RNG suffixes, paired across requested difficulties. The intentionally mismatched control profile never receives smart development. Career comparisons must also include non-cash benefits: the harness snapshots active career perks and local employee discounts, and records free Guard training sessions plus their exact avoided fee and use of career-restricted learning books. Do not collapse route maps, archive clearance or permanent district access into invented token values. The valuation rules and the canonical perk matrix are documented in `../docs/current/CAREER-BENEFITS.md`.

### v0.1.191: real SugarCube 2.30 modal-state test

The standard `browser-smoke.mjs` navigates to an HTTP server on `127.0.0.1`, which can be inaccessible in some sandboxed CI environments. An alternate **real SugarCube** browser integration harness runs from `about:blank` and inserts the entire compiled game page through Chromium DevTools:

```sh
node tests/browser-smoke-isolated.mjs --html ../build/SoupirTheBastion.html --expect-version 0.1.191
```

The isolated harness verifies an actual modal click, a fresh SugarCube history snapshot, the `Config.saves.onSave` live-state copy, snapshot `State.unmarshalForSave` restoration, continued access to live object references, key gameplay flows and 390px mobile layout. It must **not** be described as a test of pressing F5: persistent browser session storage is unavailable under the isolated harness and should be checked in a normal HTTP/Android environment separately.

Focused age/save regressions:

```sh
TEST_FILTER='audit E1|audit E5|audit A' node tests/run-tests.mjs
```

## v0.1.201 : essai F5 à une vraie origine navigateur (non simulé)

Après la compilation Tweego, exécuter :

```sh
node tests/browser-save-reload.mjs --html ../build/SoupirTheBastion.html --browser /chemin/vers/chrome
```

Sur Windows, `tests/test-f5-windows.bat` tente de trouver Chrome ou Edge (nécessite Node.js et `build/SoupirTheBastion.html` compilé). Ce test sert une URL `http://127.0.0.1:<port>/SoupirTheBastion.html` sous profil isolé temporaire. Il ouvre le vrai navigateur avec **son vrai localStorage / sessionStorage**, consomme une ration par clic sur le vrai inventaire, recharge réellement la page (`Page.reload`, mêmes effets qu'un F5), vérifie nourriture/horloge/passage, crée une sauvegarde manuelle pendant une modale, recharge et charge le slot puis vérifie une autre modale fermée. Il refuse le résultat si le chargement HTTP est interdit ou si une variable a disparu.

**Limitation de l'environnement de validation fourni :** le navigateur Chromium est administré avec `URLBlocklist: ["*"]`. Le test échoue donc comme il se doit avec `PERSISTENT_ORIGIN_UNAVAILABLE` et **ne peut pas être annoncé comme réussi**. Le smoke Chromium `about:blank` reste utile pour l'intégration sans persistance, mais pas pour F5. On peut rendre ce contrôle obligatoire dans le release gate par `RELEASE_REQUIRE_F5=1` ; les environnements bloqués échoueront, pas de faux vert. L'APK Android réel reste à tester séparément.

## v0.1.201 : droits audio avant une version payante

```sh
node build/check-audio-rights.mjs
node build/check-audio-rights.mjs --commercial
```

Le contrôle compare les 25 fichiers OGG réels avec un registre d'empreintes et le manifeste du build. En l'état la vérification stricte échoue pour 10 fichiers : un extrait commercialement interdit (Nakhas) et neuf sons dont les droits sont inconnus. Un vrai build commercial échoue lui aussi avec `BASTION_COMMERCIAL_RELEASE=1`. Lire `../ATTRIBUTIONS-AUDIO.md`.

## v0.1.202 : provenance audio et déclarations sur les images

- `PROVENANCE-AUDIO.md` + `build/audio-rights.json` : 25 sons, noms reçus, auteurs, liens, licences et correspondances candidates ; 19 sources compatibles sous conditions ; 6 bloquées dont le marché NC.
- `ATTRIBUTIONS-IMAGES.md` : 29 images déclarées produites avec OpenAI, hashes et avertissement sur les droits éventuels de tiers.
- `tests/suites/audit-audio-provenance-202.test.mjs` : vérifie le tableau, l’identité des 4 sources corrigées, les candidats non validés, le blocage commercial et les empreintes des 29 illustrations.
- `tests/suites/audit-save-rights-201.test.mjs` mis à jour pour refléter les licences confirmées. Les fichiers sonores et visuels sont inchangés et l’essai F5 HTTP reste à réaliser sur une machine qui autorise une origine persistante.


## v0.1.203 - source audio confirmed by the creator (22 October 2026)

- No sound bytes or gameplay changed. Original/source identifiers confirmed for CHallSmith bar (Freesound 870550, CC0 source), mark646 press (209217, CC0), Malcolm_Wilson_Multimedia warehouse (841261, CC0). Duration differences match known 1.6 s crossfades (bar and warehouse) and 1.5 s press edit.
- For barracks and square, the author confirmed one of two stated sources, each independently CC0, but did not choose an exact Freesound ID. Registry retains both URLs and does not pretend one is definitive. Precise credits remain desirable.
- Copyright risk: CHallSmith expressly warns of possible third-party jukebox music. This source is marked CC0 at sound-page level but remains under independent **commercial hold**. Nakhas market CC BY-NC likewise stays blocked. This leaves **23/25** acceptable licensed assets and **2 commercial blockers**.
- The machine registry and commercial checker distinguish a source license from any embedded third-party-content hold; user-confirmed homogeneous CC0 alternatives must carry both URLs. New targeted tests check all these contracts.
- Real F5 with persistent origin/Android remains unconfirmed, unchanged from v0.1.201.

## v0.1.204 : preuve probabiliste du casino (É1)

```sh
TEST_FILTER='casino E1:' node tests/run-tests.mjs
node tests/casino-balance-audit.mjs --rounds=100000
# Facultatif : enregistrer les tableaux numériques dans un JSON de contrôle
node tests/casino-balance-audit.mjs --rounds=100000 --json=../casino-result.json
```

Le simulateur utilise les vraies fonctions de probabilité, de résultat et de
paiement de `UpperDistrict` : les 100 jets de chaque cas sont d'abord
énumérés **exactement**, puis 100 000 manches indépendantes sont tirées
avec une graine reproductible. Les 448 combinaisons (4 difficultés × 7
compétences × 2 états de fatigue × 2 jeux × 4 mises) doivent toutes avoir
un rendement espéré négatif pour le joueur. Le rapport de conception et de
comparaison aux salaires se trouve dans
`docs/history/notes-techniques/CASINO-EQUILIBRAGE-v0.1.204.md`.

Le smoke Chromium isolé inclut désormais un vrai clic sur le bouton de mise
20 jetons des **Cartes du registre**, puis vérifie un versement exceptionnel
et le refus sans paiement d'une manche à 1 h 45. C'est une vérification de
l'interface SugarCube réelle, pas une preuve de F5 sous origine persistante.

## v0.1.205 : performance et déterminisme des 130 PNJ

Les neuf régressions dédiées (`suites/audit-npc-performance-205.test.mjs`) vérifient notamment la sélection des équipages, les changements d'humeur, les compteurs RNG après rechargement, les membres du Patient Root tués/compromis et les 32 pas de quinze minutes d'un sommeil de huit heures :

```sh
TEST_FILTER='NPC performance' node tests/run-tests.mjs
```

Le benchmark séparé, **avec comparaison intégrale de la sauvegarde contre une ancienne version**, mesure cinq nuits de huit heures et ne contient aucun seuil de durée fragile pour l'intégration continue :

```sh
node tests/npc-performance-audit.mjs --baseline-src /chemin/vers/v204/src --seeds 5
```

Le rapport et ses limites figurent dans `docs/history/notes-techniques/PERFORMANCE-PNJ-v0.1.205.md`.

## v0.1.206 : taille des sauvegardes et compatibilité des profils PNJ

Les préférences d'apparence déterministes sont désormais calculées depuis l'identifiant du résident et mises en cache **hors de l'état sérialisé**. Les parties v3 de v0.1.205 chargées en v0.1.206 sont compactées seulement si les données sauvegardées sont strictement identiques à l'ancienne valeur générée ; les données personnalisées et toutes les relations PNJ restent intactes.

```sh
TEST_FILTER='NPC serialization 206' node src/tests/run-tests.mjs
node src/tests/npc-serialization-audit.mjs --baseline-src /chemin/vers/v0.1.205/src --seeds 3
```

Ces tests évaluent les sauvegardes en mémoire et les simulations de huit heures. Pour tester un **vrai F5** ou un chargement de partie sur disque, exécuter l'outil `browser-save-reload.mjs` dans un navigateur autorisant une véritable origine HTTP ; ne pas confondre avec le smoke Chromium isolé.

Rapport : `src/docs/history/notes-techniques/SERIALIZATION-PNJ-v0.1.206.md`.


## v0.1.207 : F5 reel et validation Android

Le lancement du navigateur gere maintenant correctement l'arret du processus Chromium **avant** l'effacement du profil temporaire. Il produit un rapport optionnel JSON avec `--report path.json` et tente un **redemarrage complet de Chrome** pour verifier la presence des sauvegardes manuelles dans `localStorage`. Il teste aussi la relation d'un PNJ, la restauration de ses preferences derivees, et les compteurs RNG apres F5. Ces controles sont executes uniquement sur un navigateur autorisant les origines HTTP locales.

Sur Windows, utiliser **Node.js 22 ou ulterieur** puis lancer `tests/test-f5-windows.bat` apres compilation : le resultat est ecrit dans `tests/dernier-test-f5.json`. Le test **echoue** (sans annoncer de resultat valide) si une politique de navigateur empeche `127.0.0.1`.

Protocole APK Android : `tests/ANDROID-SAUVEGARDES-QA-v207.md` (demande une verification **sur appareil**, non disponible dans cet environnement). Rapport de livraison et limites : `docs/history/notes-techniques/SAUVEGARDES-QA-v0.1.207.md`.

## v0.1.212 — réduction des commits de modales (N4) et fin du tueur (P8)

Exécuter les tests ciblés :

```sh
TEST_FILTER='Counteraudit 212' node src/tests/run-tests.mjs
```

Le smoke Chromium isolé exerce aussi la remontée d'un vrai clic DOM vers
`GameModal` (0 commit sur le titre, 1 sur une action, pas de doublon si l'action
avait déjà committé) et vérifie le panneau du Conseil après le décès du coupable.
Pour le stockage persistant F5, continuer à utiliser `tests/test-f5-windows.bat`
sur la nouvelle compilation ; le smoke isolé ne remplace pas cet essai.

## v0.1.214 — Mémoire durable du registre d'événements (E7)

```sh
TEST_FILTER='audit E7 archive|event ledger:|social ripples:' node tests/run-tests.mjs
node tests/event-memory-audit.mjs
```

Le test de charge publie 300 faits significatifs et 4 800 résultats ordinaires,
vérifie la taille du registre, la migration JSON v3, l'absence de révélations
secrètes et l'apprentissage d'un fait après éviction du journal récent de 384 entrées (640 avant v0.2.051).
`browser-smoke-isolated.mjs` reproduit également le dépassement de capacité
dans le vrai moteur SugarCube. Ce n'est **pas** une certification de F5
sous une origine HTTP persistante ni un test APK Android.

## v0.1.219 : bibliothèque officielle des romans

Depuis `src/`, vérifier les six éditions originales (3 PDF anglais, 3 DOCX français), les trois couvertures originales et les 44 chapitres anglais distribués :

```sh
node build/validate-book-library.mjs
TEST_FILTER='v219' node tests/run-tests.mjs
```

Dans l'intégration Chromium isolée, le test ouvre réellement le menu natif de SugarCube, affiche les couvertures, passe l'interface en français, charge le chapitre 1 du tome I via une URL `data:` locale, vérifie l'affichage du texte, le marque-page, la taille de caractères et la stabilité de la partie. Les trois romans restent hors du bundle de démarrage. Pour la validation finale en HTTP/WebView, vérifier également le chargement des fichiers `assets/books/en/...` sur l'origine de l'application.

### v0.2.086 : trait Chanceux et politiques de jeu

`TEST_FILTER='v086' node tests/run-tests.mjs` execute les 11 tests couvrant la selection du trait, les traductions, le casino, la roulette et la fosse. `node tests/gambling-luck-audit-086.mjs <sortie.json>` analyse 2 016 cas au casino et 990 cas de fosse. Le navigateur : `node tests/browser-smoke-isolated.mjs --html /chemin/index.html --expect-version 0.2.086 --focus gaming086 --timeout 25000`. Le test general doit rester distinct des tests cibles.

### v0.2.088 — canon et premiers pas politiques
Le texte contractuel des fondateurs est `src/docs/current/CANON-POLITIQUE-BASTION-v0.2.088.md`.
Exécuter `TEST_FILTER='v088 Council|Council initially|Council conducts' node src/tests/run-tests.mjs` ;
les tests couvrent la stabilité des sept sièges, la migration des anciennes sauvegardes,
l'immunité contre la Liste, l'exclusion du parrain, le refus de corruption,
les actions civiques conservant les ressources et le courrier sans promotion automatique.
