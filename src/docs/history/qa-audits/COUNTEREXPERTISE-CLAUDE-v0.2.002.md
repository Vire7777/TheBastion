# Independent counter-audit brief — SOUPIR: The Bastion v0.2.002

Purpose: give an independent reviewer (including Claude, if the author chooses) the complete code, reproducible logs and adversarial questions. The developer did **not** query Claude during this release.

## Material

- Complete `SOUPIR_The_Bastion_src_v0.2.002.zip` with all `src` assets/novels.
- QA companion ZIP with logs for 32 Node shards, genuine Chromium CDP interactions, long demographics (two 120-day worlds, 60 and 45), performance baseline comparison, reproducible serialized checkpoints, and any non-passing smoke tests.
- Previous v0.2.001 source for exact diff; historical v0.1.249 canon remains relevant.

## Questions for critical review

1. **Population identity:** all victims and immigrants must be real residents. Confirm each age band is bounded by 80%–120% of 30/20/130 **without fake replenishment**; verify no duplicate names/IDs and historical losses persist through save/reload.
2. **Burner selection:** verify nominees are selected only when the list is announced, with variable weekly quotas influenced by diplomacy; key roles and 32 skill mentors remain available; resist player-centered narrative manipulation and prevent invented causality.
3. **Crew after abduction:** check that scheduled expedition crews never include residents taken by the Burners, while completed manifests retain their historical identity. Evaluate races between tribute, expedition time hooks and day changes.
4. **Family welfare:** inspect persistent emotional, economic, relational and occupational consequences, particularly child disappearance; ensure bereavement isn't the same reaction for every relative.
5. **Immigrant families:** investigate meaningful story diversity versus merely cosmetic eight origin themes, links to existing households, career vacancies and family integrity when some members disappear.
6. **Runtime/saves:** profile SocialAutonomy and NPCEconomy at 180–300 historical residents; ensure transient lookup scopes/snapshots don't persist into saves or survive a restored state incorrectly. Audit any equality of outcomes at fixed seeds, with test bots and normal gameplay kept separate.
7. **Browser:** verify true SugarCube click sequences, modal locks, French/English/Spanish/Hungarian, and native HTTP F5 storage on a machine with permission to use localhost. Isolated CDP storage injection is **not** native F5 certification.
8. **Canon/safety:** never resolve Matej/Maja/Jure; no sexual mechanisms involving minors, preserve all six book editions and 57 runtime assets, rights restrictions on market and lower-bar music.

## Reviewer reporting format

For each issue, give severity, exact path/line, reliable reproduction, seed/game day or browser steps, observed versus expected behavior, minimal remedy and potential save compatibility risk. Separate actual bugs from editorial suggestions and test-harness assumptions. Do not claim passed tests not executed; compare from identical source/bundle and the same seeds.
