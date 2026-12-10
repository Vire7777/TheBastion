# Three requested verification points - v0.2.004

**1. Save size / lost identities:** Original day180 state: 1,373,872 bytes; migrated v004 state: 1,279,569 bytes (**94,303 bytes saved, 6.86%**). All 155 captives are still archived and locatable; no redundant profiles regrew during the next daily tick. The overall state still grows over time: not fully solved in the sense of constant-size saves.

**2. Rescue of named captives:** PASS on engine integration and serialized state. Partial escape releases a known ID from the actual List; delivered people are distinct; the rescued person stays alive and survives the reload. Does not certify the UI minigame was completed by real browser clicks.

**3. Interrupted stories:** A bug was reproduced and corrected. The kidnapped child's mother now acknowledges the absence in the plush story; returned property belongs to the living mother; historic facts do not invent post-abduction actions by the child. An unfinished Living Story remains interrupted, but a surviving informed participant can name the missing person in a recollection. No private player knowledge is granted before the sentence is rendered. Four new automated tests pass.

**Regression:** 1,213/1,213 Node tests, Tweego build and targeted real Chromium CDP pass. Broad Chromium smoke is intermittent/incomplete, native F5 untested in this environment. A de novo v004 180-day run was not undertaken; the authentic v003 checkpoint was restored on v004 and advanced one day.

See `QA-v0.2.004.md` and the standalone QA bundle for method and reproduction.
