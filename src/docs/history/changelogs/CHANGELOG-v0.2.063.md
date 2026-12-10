# SOUPIR: The Bastion v0.2.063 — Witness-correct cross-generation follow-ups

- Fixed the player-known-resident follow-up index for cross-generation accounts: an indirectly affected resident is no longer treated as an eyewitness speaker merely because someone else discussed their reaction.
- The genuine witness remains eligible. A resident with a separate real firsthand youth/adult chapter remains eligible under the same universal `ResidentStories060` / `EventLedger` rules.
- Preserved the 20:8 ongoing/new story weights, existing player schedules, all world generators, survival mechanics, media and all eight frozen STANDARD V1 files unchanged.
- Investigated the historical conclusion gap using two full ten-run ablations: removing only the new dialogue actions yields 96 historical endings vs 86 in v062; removing the new intergenerational generator as well yields the v060 reference of 99. This identifies narrative attention and world divergence, not 13 deleted stories.
- A third ten-run trial of witness-only follow-ups yields 89 historical endings and 46 cross-generation endings vs 86 and 45 in v062; no guarantee of the same difference in other seeds.
- Tested prioritizing firsthand stories twice, including a policy preserving the 20:8 group draw; neither restored additional historical endings, so those variants were *not* adopted.
- The official code change in v063 is restricted to witness indexing. All other interventions remain QA-only diagnostic trials.
