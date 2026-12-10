# SOUPIR: The Bastion — v0.2.009

## A new autonomous social life for young residents

After the v0.2.008 convoy, kinship and dialogue corrections, this version deliberately returns to the living-world narrative roadmap. It does **not** add new Burner quotas, demographic categories, an off-screen population, a new save format, or additional sexual/intimate mechanics. It is a focused first instalment for the underrepresented social experiences of children and adolescents.

### What happens independently of the player

* Only **real, currently present, unrelated young residents** aged 6–17 who share a work or living location can become the protagonists of these incidents. Their names and identifiers remain persistent.
* Four initiating events: an act of help with chores, a false accusation about a chore, a welcome extended to a recent immigrant child, or exclusion of that newcomer from a work group.
* An event changes **both** young people's actual persistent social links (trust, affinity, resentment, fear and/or respect), not simply a short-lived narrative counter.
* A later consequence occurs 5–10 days after the incident, without requiring the player's presence: more mutual help, reconciliation, resistance or a worsening conflict. Player support can change the probabilities but cannot guarantee a perfect resolution.
* If one protagonist is genuinely taken by the Burners, an unfinished thread is interrupted and the surviving youngster may remember and name the missing peer. A temporary expedition absence is never treated as a Burner abduction; other permanent departures are not falsely attributed to the Burners.
* New immigrants have a higher chance of being included in the emerging peer network. This does not create anonymous children, instantly grant them friends, or bypass family and location constraints.

### How the player can discover it

* A minor can be asked a **non-spoiling**, once-per-week question about the other young residents. A person without a relevant experience does not need to invent a story.
* Real first-hand accounts are grounded in `EventLedger`; perspectives depend on which young person speaks. A speaker's own memory is not automatically the player's knowledge: the player learns the named event **only after the exact line was displayed**.
* Selected public accusations or exclusions can lead to local, fallible street rumours. Hearing one does not automatically prove its contents.
* A youngster describing an open mistreatment can receive the player's support or be left alone. Each decision is committed **once**, cannot be farmed and changes later consequences without guaranteeing success.

### Technical integration

* New `src/javascript/50-npc/59-youth-lives-209.js` module with a daily `WorldTimeHooks` callback, independent deterministic RNG, a conversation provider and local-rumour support.
* Dialogue display gate in `40-world/11-world-conversation-ui.js`, and rumour hearing gate in `41-rumours/20-rumours-system.js`.
* Independent incident scheduling is limited to at most one new event per eligible day with a 48% attempt probability; repeat pairings are delayed, and resolved local scheduler entries are pruned after 55 days. Historical `EventLedger` facts are not discarded by this pruning.
* Complete new text families in English, French, Spanish and Hungarian.
* New regression suite `tests/suites/youth-lives-209.test.mjs` and real-world `tests/youth-long-audit-209.mjs`.

### Verification and limits

* See `src/docs/history/qa-audits/QA-v0.2.009.md` and the accompanying external QA archive for exact test claims.
* In one fresh full-world 180-day simulation, **84 independent youth incidents** occurred (19 accusations, 22 mutual chore-help events, 22 exclusions, 21 welcomes), of which **63 involved at least one immigrant**. No demographic error, invented resident, or premature player knowledge was detected.
* The first version concentrates on **small-scale peer relationships**, not yet an entire infrastructure of gangs, child-led political groups or authored multi-month youth storylines. Future passes should deepen and vary these developments rather than make them mandatory for every game.
* A full 180-day simulation is not a 180-day browser-played campaign. Browser smoke verifies general integration; click-through for every new youth branch and Android/WebView require separate QA.

## Source and release discipline

The canonical game version is `src/version.json` (`0.2.009`). The complete delivery is source-only under `src/`. All files from `v0.2.008` are preserved. Save compatibility with past development builds is not a release condition at this stage.
