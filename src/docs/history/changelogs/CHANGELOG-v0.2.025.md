# SOUPIR: The Bastion — v0.2.025

Retrospective changelog based on the verified v0.2.025 delivery report.

# SOUPIR: The Bastion - v0.2.025 release report

**Base:** v0.2.024. **Focus:** converge adult and youth social architectures into ONE social engine, preserve distinct age-appropriate narrative policies.

## Delivered implementation

1. A **single persistent social state** lives in `socialFabric021.streams`. Legacy `npcAutonomy` and `youthLives209` sections migrate and are deleted, without duplicating social clocks or episodes.
2. **One social daily engine** registers the adult and youth narrative policies, checks the map and shared daily gate. Two historical hook PRIORITIES are retained solely to keep the interleaving with other world systems unchanged.
3. **One social rumour listener** now validates real EventLedger provenance and when a reported name was actually spoken. The old two age-specific rumour handlers are deleted.
4. **One spoken account observer** validates matching display text, actual speaker and event participants before writing player knowledge to EventLedger. A documented youth companion disappearance remains supported without inventing an eyewitness.
5. The old adult/youth **story generators remain specialized**: adult economic and conflict stories vs youth peer stories, choice consequences and access rules. This is content specialization, NOT two standalone social engines.
6. No new population, no parallel memory engine, no extra automatic reveals. The existing total population remains 180 real residents.

## Results and limitations

| Check | Result |
| --- | --- |
| Selected social/rumour/youth/conversation tests | **209/209 PASS**, including 18 new v0.2.025 cases |
| Total registered functional tests | 1410; complete suite **not certified** (69-shard run timed out; partial logs kept) |
| 60-day parity against v0.2.024 | **Exact byte-for-byte match:** 73 adult events, 28 youth episodes |
| Static module manifest | PASS; 378 modules, no missing or undeclared JS |
| Commercial Tweego / SugarCube build | PASS |
| Chromium isolated UI | PASS on two runs, with one intermittent failure in the Council interview between them (not conclusively resolved) |
| Native F5 over persistent HTTP / Android | Not tested or certified |
| 66 source OGG files | 66/66 byte-identical |
| Original reference books | 8/8 byte-identical; book covers 3/3 unchanged |

## Source archive diff

- Base: 918 files; v0.2.025: **919 files**.
- **1 added, 8 modified, 0 removed**; 910 untouched.
- Added: `src/tests/suites/social-single-engine-025.test.mjs`.
- Modified files: 20-rumours-system.js, 53l-social-fabric-core-021.js, 54-npc-social-autonomy.js, 59-youth-lives-209.js, run-tests.mjs, npc-social-autonomy-225.test.mjs, social-consequences-024.test.mjs, version.json.

## Archives and SHA-256

| Archive | Files | Bytes | SHA-256 |
| --- | ---: | ---: | --- |
| `SOUPIR_The_Bastion_src_v0.2.025.zip` | 919 | 54575807 | `3c62aed3f9d90351284e2115d2506c41cdb2a146e26c53e1035d7ae27b0841ac` |
| `SOUPIR_The_Bastion_jouable_v0.2.025.zip` | 145 | 47460753 | `9e4f7d458b368c7f4977d806ea8c15130c62ae8cb89640d5b80148c000d92f6d` |
| `SOUPIR_v0.2.025_QA.zip` | 29 | 41804 | `686e031cc0339f794ac0bc4ff38796b607f5128d883fc2ffa794999609f0f89d` |

Compiled HTML SHA-256: `87694415747773f9b225df7d67b15328fe8f5b8ec90ef2b33d8548dad24280f0`; identical to `index.html` in playable ZIP. The playable ZIP contains 145 files, including 142 assets; source-only PDF/DOCX references are not included in playable. All ZIP entries passed CRC checks and source/executable payload comparison.

## Next stabilization step

- Fully isolate and reproduce the intermittent Council browser test path, potentially by introducing a deterministic witness transition in the test harness.
- Run the 1410 tests to completion on an environment without the previous batch timeout, then certify native F5 on a real browser origin and Android separately.
- Continue moving future narrative mechanics into the common SocialFabric policy interface; avoid recreating duplicated per-age event clocks, knowledge writers or rumour listeners.
