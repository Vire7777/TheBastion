# SOUPIR: The Bastion — Stability fixes v0.1.231

Base: complete v0.1.230 source archive. Save format: v3 (unchanged). No new stories or adult content.

## Corrected

- Durable emergency backup: the normal save path updates metadata for the **single written slot or autosave** without repeatedly decompressing the contents of every other slot. A legacy/untracked write still uses a one-time full summary. Tests cover eight occupied save slots with zero calls to `Save.slots.get` on the normal write path.
- Save deletion / emergency recovery: deletion intent remembers the original store and target slot; if the OS restores exactly that pre-deletion store after a crash, the selected deletion is reapplied. The deletion marker protects against stale emergency backups until a new explicit manual save has been backed up. Emergency recovery dialog refuses Escape/backdrop/generic closure and requires a choice.
- People's notebook: insert the original, known event's translation variables when describing a recorded social act (`actor`, `target`, `amount` etc.).
- Behaviour: use an actual character-dependent fear score, including migration for existing version-3 NPC profiles without this field.
- Social autonomy: residents away on expeditions, missing, or under a current work ban cannot initiate or take part in new autonomous acts. A victim whose wages are withheld remains able to resist socially.
- Resident reports: a non-player denunciation of recorded pressure can result in a review; if upheld, a real creditor's available tokens can be transferred as limited restitution, with a recorded sanction. Neither the denunciation nor the review invents guilt for another incident.
- Scapegoat: the score for selecting a suspect is no longer reused as the initial sentencing score. Previous punishment cannot amplify selection merely by making the same person a recurrent target; a silent bystander player no longer receives an unjustified resentment. First synthetic crisis happens later; newcomer cannot be nominated in the initial admission period. Existing v3 cases continue to load.
- Canon and localization: correct the Hungarian Bourdon reference and underdeveloped long Spanish and Hungarian lines identified by the full test suite.

## Verification performed

- JavaScript manifest checked and full Tweego build produced successfully (349 modules).
- Full JavaScript suite: **977/977 passed** across four complete non-overlapping shards (245 + 244 + 244 + 244). This is not only a selective regression run.
- Real Chromium/SugarCube smoke: narrative opportunities (v229) and Council witness/verdict/day-30 consequences (v224) passed with rendered game and real in-game UI actions.
- A persistent-browser HTTP/F5 test was attempted but **could not run** because this environment blocks 127.0.0.1 inside Chromium; it is not recorded as a pass. IndexedDB rollback and deletion tests here use instrumented JavaScript mocks.
- Real, full survivor simulation of 60 game days in medium difficulty **did not complete within available execution time** and is not claimed as validated. No benchmark under 0.5 seconds was established for changing location at day 60 with eight real saved games; no Android/WebView device test was performed.

## Scope and follow-up

Strictly corrective release. The v0.1.232 counterfactual test (same seed, same save, help vs ignore, compare actual NPC acts and dialogues thirty days later) remains a separate gameplay version. Observe actual save latency on Windows/Android with eight long-lived slots before declaring the save issue fully closed. All prior game assets and canonical manuscripts stay unchanged.
