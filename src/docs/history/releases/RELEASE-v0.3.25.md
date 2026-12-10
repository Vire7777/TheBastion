# SOUPIR: The Bastion — v0.3.25 official

Base: complete v0.3.24 official sources. No rollback, no alteration of mission balance, rewards, or rank requirements.

## Mafia mission lifecycle in Record > Tasks

- Every accepted underworld assignment has its own stable, translated task entry: assignments from the boss, the Street lieutenant, and the mycelium-water lieutenant.
- Tasks remain Active after completing a delivery or another field operation while the report still needs to be submitted to the network.
- Once the report is genuinely accepted and credited, the entry becomes Completed. A report credited as an unsuccessful job becomes Failed; an operation that may be retried remains Active.
- Voluntary abandonment, final rejection, and loss of network membership move the corresponding entry to Failed. A payment or tribute shortfall cannot silently close the task; the player can still report after meeting requirements.
- Opening Record > Tasks repairs older saves with active underworld assignments missing their task entries. It does not reissue the assignment, change the contact, or duplicate rewards.
- Task identities survive a succession of bosses, and repeated refreshes never create duplicate entries.
- Existing missions and their original state machines remain authoritative. No separate source of truth for completion has been introduced.

## Verification

- Full Node regression suite: 2,885 / 2,885 passed, 16 / 16 shards, 0 failures.
- New mission-lifecycle regression: 11 / 11 passed.
- Focused underworld tests: 122 / 122 passed.
- Chromium isolated focuses `tasks325`, `boss323`, `lower322`, `chronicle324`: all pass against the final v0.3.25 build.
- JavaScript manifest validation: 563 modules, 13 districts, 103 required assets, 0 errors.
- Localization audit: 13,020 keys per language, 52,080 values, 4 languages: pass.
- Full commercial-rights Tweego 2.1.1 build: pass; 68 / 68 documented audio licenses.
- Deterministic rebuilt HTML SHA-256: `7d45b2862906194948e8805b7dc83998943750d654311d6e012ada7cbe23ea50`.

Unverified: physical Android devices and individual community save files have not been run here.

This is the **official development baseline v0.3.25**.
