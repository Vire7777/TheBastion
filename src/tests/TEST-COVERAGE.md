# SOUPIR: The Bastion - regression coverage matrix

This file describes what the automated gates are intended to protect. It is not a claim that every possible story branch is exhaustively tested; narrative combinations remain open-ended. The goal is to make regressions in shared systems and representative gameplay paths fail quickly and reproducibly.

| Domain | Deterministic regression coverage | Additional gate |
| --- | --- | --- |
| Module architecture | manifest/dependencies, missing or undeclared JS, cycles, setup collisions, syntax, basic zero-dependency JS style rules | `build/validate-javascript.mjs` |
| Assets | 29 declared runtime assets, source-reference parity, required-file verification during full build, including four dedicated room backgrounds | static validator + `build-story.mjs` |
| State discipline | direct SugarCube state bypasses, root writes, record/getter misuse, JSON state replacement | deterministic suite |
| RNG | no direct `Math.random`, seeded stream replay, daily/persistent rolls across reload | deterministic suite |
| Save compatibility | clean save format, version stamping, representative cross-system JSON replacement | deterministic suite |
| Character/skills | definitions, creation, XP thresholds, work XP 1-5, source multipliers | deterministic suite |
| Books/library | 34-volume simultaneous stock rules, purchase-only Council catalogue, hidden XP display, dynamic 1h/2h/5h inventory reading/progress | deterministic suite + long simulation |
| Training | trainable-skill rules, costs, XP, free-guard cases, no high-level XP penalty | deterministic suite + long simulation |
| Mentors | 32 unique mentors, discovery, friendly reveal, dialogue negotiation, prices/relations | deterministic suite |
| Drugs | split substance/effects/NPC/network/trade/conversation modules; mycelium-water consumption, quality, tolerance, dependence, withdrawal, adverse reactions, interaction penalties | deterministic suite + browser smoke |
| Clandestine networks | six independent discovery/trust/heat/debt chains, supplier secrecy, finite daily stock, credit, desperate adults, selective enforcement, save persistence | deterministic suite |
| Expeditions | rolling 7-day calendar, ~9 departures, progressive adult crews, enrollment/capacity, lenient caravan acceptance, dated tasks, exact departure window, no-show penalties, background departures/returns, player skill choices, expedition-time need suppression/recalculation, salary/loot and report persistence | deterministic suite + long simulation + browser smoke |
| Social | relation tiers, positive caps, uncapped penalties, persistent conversation sessions, extensible social-action registry/duplicate rejection | deterministic suite |
| Reputation/economy | Bastion/district reputation clamps and journal, commerce direction, seven-day economy invariants, bidirectional daily scarcity/abundance, real stock/meal/medical availability effects, predatory essential credit, ordinary debt penalties and irregular mixed/withheld wage settlements | deterministic suite + long simulation |
| Survival/time | hunger/thirst/fatigue/stress bounds, consumption conservation, global 15-minute gameplay grid, 15-minute interruption slices, escalating infirmary rescue debt and 48-hour expulsion deadline | deterministic suite + long simulation |
| Travel/world clock | movement cost, route recording, temporary access expiration | deterministic suite |
| Inventory | carrying capacity, equipped-capacity safety, queued rewards when full | deterministic suite |
| Housing | assignment/residency, tasks, item/supply storage, hidden-token conservation | deterministic suite |
| Careers | provider uniqueness, recruitment paths, shifts, XP, promotions, grade-specific perks, district-native career incidents, and audit-visible non-cash benefits/discounts | deterministic suite + long simulation; `docs/current/CAREER-BENEFITS.md` |
| Council investigations | grade-1 routine desk files; grade-2 station inquiries with real adult witnesses, selectable question order, evidence/contradictions and early conclusions; grade-3+ field cases with real NPC schedules and physical scene inspection; dynamic sabotage incidents; delayed supervisor/revenge consequences; morally distinct grade-4 conclusions | deterministic suite + browser smoke |
| NPC world | schedules, persistence, death and housing release, public facts, stable six-axis behavioural profiles, three dominant motivations, bounded significant social memory, private favours/loans, debt collection, grudges and spontaneous resident approaches; daily inertial pseudo-economy with occupation/status/household cash bands, Broke/Stable/Flush states, protected reserves and conserved spare food/water stocks; Bastion social pressure shifts aid/exploitation behaviour | deterministic suite + browser smoke |
| Districts | all 13 entry points/modules, common UI service, representative special mechanics | deterministic suite + browser smoke |
| Conversations | provider registry ordering/duplicates, provider modularity, extracted conversation UI dispatcher, session continuity, mentor/work/recruitment extensions | deterministic suite + browser smoke |
| Access/permits | Upper District invitation/temporary access, Council permit expiration | deterministic suite |
| Missions/secrets | sabotage persistence/effects, Assembly clues uniqueness/source/progress; autonomous Patient Root activity independent of player membership, weekly-biased cadence with a four-day absolute floor and no more than two attempts in any seven-day window, real adult cell-member actors, profession/location access, 13 shared sabotage targets, partial/hidden/discovered/caught outcomes, temporary cell-member compromise, non-omniscient rumours, and shared economic/expedition/Burner consequences; player Patient Root orders with contextual briefings, real NPC givers, 2–5 day operational windows, optional preparation, two sabotage methods per target, independent success/detection resolution, trust-led rewards, one shared operation cadence with autonomous activity, and immediate Council investigation cases for discovered failed/partial attempts; Burner tribute cycle with 3–7 day posting, final-48-hour revisions, tension-weighted tribute/generosity, independent distributions and fading economic/social pressure | deterministic suite + browser smoke |
| Localization | translation shape, duplicate-key rejection, dynamic key-family parity, placeholder parity, non-empty leaves, no copied English prose in FR/ES/HU, severe-abbreviation guard for long authored prose, canonical terminology registry | deterministic suite + browser language smoke |
| Navigation/passages | passage declarations and literal `Engine.play` destinations | deterministic suite + Tweego compile |
| Browser/UI integration | compiled SugarCube boot, version from `src/version.json`, language switching, real passage navigation, modal/inventory flows, rescue-debt flow, essential credit, spontaneous NPC-initiative rendering, visible NPC wealth cues, NPC pseudo-economy cash drift/resource conservation, external-pressure hardship requests/repayments, Burner tribute/revision/distribution rendering, autonomous Patient Root sabotage/rumour rendering, real player Patient Root method selection plus discovered-failure-to-Council-case flow, advanced Council station interrogation/conclusion/fallout flow, and desktop/mobile viewport checks | Chromium smoke before release |
| Multi-system balance | real time + survival + job + economy + XP + relation + books + training; career audits also expose active perks, local discounts and realized free-training savings | reference gate runs 30-day newcomer easy/medium/hard survival gates plus medium/hard established references; `--full-balance` adds the 30/60/100-day audit matrix |
| Simulation harness | output invariants, summary arithmetic and enforceable cohort mortality thresholds | deterministic suite |

## Test tiers

**Tier 1 - static/architecture:** fast failures for dependency, state-access and source-structure regressions. The same zero-dependency validator also rejects tabs, trailing whitespace and quoted identifier-safe keys in social dialogue tables.

**Tier 2 - deterministic gameplay:** seeded and isolated behavioral tests. These should be the main regression shield and must not depend on lucky random outcomes.

**Tier 3 - integration:** Tweego compilation and Chromium smoke verify that modules which pass the fixture also work in the real SugarCube/browser environment.

**Tier 4 - simulation/balance:** every reference release runs five canonical 30-day cohorts through `tests/reference-release-gate.mjs`: newcomer on easy/medium/hard and established on medium/hard. Each seeded newcomer is a complete legal random character generated by the same archived-identity path available in real character creation (age, sex, appearance, former occupation, background, traits/age burdens and all starting skill allocations), so the early-game sentinel no longer uses an impossible all-zero skill profile. The newcomer cohorts are true survival gates (`--max-death-rate 0`), so a deterministic early-game death now fails the release instead of merely appearing in JSON. Balance/systemic changes and milestone audits additionally run `--full-balance`, which executes the 30/60/100-day matrix across every supported difficulty and both newcomer/established profiles (one deterministic run per combination). This distinction is explicit so the documentation never implies that the expensive full matrix ran when it did not.

## What is intentionally not exhaustively asserted

Exact prose for every narrative event, every possible NPC/personality combination, and broad long-run survival percentages are not frozen as universal regression expectations. Those values are content/balance surfaces and can legitimately evolve. The exception is an explicitly requested simulation mortality contract such as the reference newcomer's zero-death canonical cohort; `--max-death-rate` makes that threshold executable rather than documentary.

## Reference release command

`node tests/reference-release-gate.mjs` is the canonical pre-release command. It
shards and executes every deterministic regression test, validates/builds the
manifest bundle, then runs newcomer easy/medium/hard survival gates and the canonical established medium/hard simulations.
`node tests/reference-release-gate.mjs --full-balance` keeps those gates and adds the complete
30/60/100-day matrix and is required for balance/systemic releases and milestone
audits. A reference archive should not be announced if the applicable command
fails. When `TWEEGO_BIN` is configured the canonical gate now invokes
`build/build-story.mjs`; if Chromium is available it immediately runs
`tests/browser-smoke.mjs` against that compiled story. `--require-integration`
turns missing Tweego/Chromium into a release failure, making the browser/build
layer an executable contract instead of a manual checklist.

### v0.1.200 release checks
- The adult declaration is an explicit bilingual/multilingual button choice with a negative exit and local acknowledgement; button events are covered by Node and true SugarCube 2.30 in Chromium.
- Browser-language autodetection never overrides a stored language setting.
- Weather includes the campaign seed without advancing any RNG counters; deferred interlude playback may restart a finished score only after a later scheduled selection.

### Isolated-Chromium release gate

In restricted execution environments where localhost navigation is unavailable,
set `RELEASE_BROWSER_SMOKE=isolated` alongside `TWEEGO_BIN` and `TWEGO_PATH`
and invoke the reference release gate with `--require-integration`. This runs
compiled SugarCube in Chromium without requiring an origin. The standard mode
remains the HTTP smoke test; isolated mode cannot prove durable F5 reload,
actual persisted `localStorage`, or Android WebView parity.

### v0.1.201 — persistence / copyright audit

- `audit-save-rights-201.test.mjs`: source files/hashes unchanged, commercial release failure is explicit, all audio assets tracked, direct modal snapshot unit regression.
- `browser-save-reload.mjs` (requires HTTP navigation): tests **actual full page reload**, real SugarCube sessionStorage, inventory action, Save.slots manual save/load inside modal and closure. **Not run successfully** in managed Chromium with `URLBlocklist: ["*"]`; failure there is an environmental block, not evidence of passing F5.
- `build/check-audio-rights.mjs --commercial`: fails on restricted/unknown licences; content and image rights remain separate questions.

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

### v0.1.205 — CPU de l'avance de temps / PNJ

Suite `audit-npc-performance-205.test.mjs` : neuf tests d'équivalence fonctionnelle des équipages, stabilité des tirages après chargement, normalisation d'humeur, sélection des malades par liens, index temporaire avec `finally`, journées de Patient Root, morts/compromission et maintien des 32 pas de 15 minutes sur 480 minutes. Benchmark séparé `tests/npc-performance-audit.mjs` avec comparaison byte pour byte de l'état complet contre v0.1.204 (sans seuil de performance en CI). La compression/clonage des sauvegardes PNJ et le vrai F5 restent non couverts.

## v0.2.012 — edited field ambience and owner-confirmed bar file

The six `audio-update-012.test.mjs` checks verify the actual new richwise OGG SHA, source CC0 attribution, byte-identical CHallSmith bar OGG, explicit retained historical music warning + owner attestation, updated runtime credits, current commercial preflight and rejection of unreviewed staged audio overrides. These tests complement the historical 201/202/203 cases, whose assertions now reflect the changed shipped assets. They do not prove a source-to-edit acoustic comparison or any third-party legal clearance.

### v0.2.023 — consolidated rendered account boundary

`social-observation-023.test.mjs` asserts that adult and younger residents share the same post-DOM render dispatcher and EventLedger knowledge writer, including preview non-disclosure, misleading rumour replacement by first-hand account, fake-speaker rejection, idempotence and saved knowledge. The direct adult-account test fixtures from earlier releases were updated to distinguish **preparing** a result from **actually rendering** it. Ordinary spontaneous recollections and age-specific eligibility remain tested by existing suites. Full native reload is not implied by the in-memory JSON serialization test.

### v0.2.024 — shared consequences and exact rendered commitment

`tests/suites/social-consequences-024.test.mjs` covers directed relationship impact payloads across four existing adult producers, shared youth/adult pair settlement with youth-only friendship/rivalry rules, the unchanged adult sequel-window cutoff versus indefinitely postponed youth follow-ups, and no save mutation/reward on merely staged youth support or non-intervention. It checks the wrong displayed speaker, exact text, already-resolved and expedition-absent participants, repeated rendering, JSON reload and pending mediation without an impossible resolution. Full deterministic 60-day parity with the v0.2.023 base is maintained as an external release proof rather than being hard-coded into every unit test.
