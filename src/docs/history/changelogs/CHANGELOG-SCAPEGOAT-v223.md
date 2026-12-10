# SOUPIR: The Bastion - v0.1.223 - Le bouc emissaire

## Purpose

The community seeks someone to blame after damage, even without evidence. The
new arrival is at a systematic disadvantage. The accusation, judgement and
underlying truth remain distinct, so no administrative verdict invents proof.
This builds on the real NPC biographies from v0.1.221 and the living stories
from v0.1.222 instead of hardcoding fictional witnesses.

## Gameplay

- Discovered sabotage can create a public accusation. If no earlier incident
  does, a cut-mycelium-plate accident offers the first accusation from day 5.
- At most one public accusation is open at once. A hearing closes after three
  days, even if the player does nothing. Later crises stay sparse.
- The accused and alternative are real adult residents, or the player; scores
  account for locality, marginality, personal biography and the outsider bias.
- In the Central Square and Council hall, ordinary inhabitants can consult a
  public board without joining the Council. Reading the board discloses a
  *public accusation*, not the hidden facts of the underlying incident.
- The player may inspect records (45 minutes), defend, support the accusation,
  divert the blame to another real adult, or remain silent (30 minutes).
- An accused adult resident can lose money and eight days of paid work. The
  work calendar, biographies, relational history and public rumours reflect
  the verdict. The player can instead suffer a fine, loss of standing and a
  Council sanction entry.
- The history persists beyond status expiration and is available for later
  stories. All public prose is written for French, English, Spanish, Hungarian.
- The player being the accused has distinct action labels and reactions.

## Technical modules

- `javascript/83-council-house/57-scapegoat-system.js`: systemic casting,
  truth separation, persistent cases, memory, consequences, daily hook.
- `javascript/83-council-house/58-scapegoat-texts.js`: four locales.
- `javascript/83-council-house/67-scapegoat-interface.js`: public SugarCube modal.
- `javascript/40-world/26-sabotage-system.js`: discovered sabotage hook.
- `javascript/50-npc/20-npc-schedule-system.js`: sanctioned work exclusion.
- Central Square / Council hall UI: discoverable actions.
- `tests/suites/scapegoat-223.test.mjs`: 16 deterministic new tests.
- `tests/browser-scapegoat-223.mjs`: real Chromium/SugarCube interaction smoke.

## Verification, boundaries and remaining work

- Real Tweego compilation and JS architecture validation: pass.
- 109 targeted tests passed on the first v223 implementation; after editorial
  polish, 31 directly relevant tests passed again. There are 853 total Node
  tests, not all of which completed in the final regression attempt.
- The focused Chromium test passes: age gate, real central square action,
  public board, self-defense, 45 + 30 minutes, and archival verdict.
- The older comprehensive browser smoke reached the drug-gift interaction
  before failing with a 'not well enough to hold a conversation' modal. This
  remains unresolved; do not call the entire browser suite successful.
- Physical Android device and persistent Windows F5 were not tested here.
- The sabotage system does not identify a culprit for these public accusations.
  This is intentional. A later version can connect actual evidence, witnesses,
  judicial proof and false testimony instead of manufacturing omniscience.
- Keep all scenes involving sexual violence or exploitation restricted to
  consenting/nonconsenting adults; do not involve children in sexual gameplay.
- Canon: Soupir I community/outsider injustice; mycelium plates, insect paste
  and the Bourdon are world texture. The Mange-Douce is never a drug.

Save format stays v3. All prior sources and the novels remain in the package.
